CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Emails that become admin on their first verified sign-in. Private: no app access at all.
CREATE TABLE public.admin_emails (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.admin_emails TO service_role;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.grant_admin_from_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  BEGIN
    IF NEW.email IS NOT NULL AND NEW.email_confirmed_at IS NOT NULL
       AND EXISTS (SELECT 1 FROM public.admin_emails a WHERE lower(a.email) = lower(NEW.email)) THEN
      INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin')
      ON CONFLICT (user_id, role) DO NOTHING;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    -- Never block a sign-in because of the role lookup.
    NULL;
  END;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.grant_admin_from_email() FROM public, anon, authenticated;

CREATE TRIGGER bala_grant_admin_from_email
  AFTER INSERT OR UPDATE OF email, email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.grant_admin_from_email();

-- Admins edit pieces; only the columns a person should change by hand.
GRANT UPDATE (name, category, size, price, brand, condition, measurements, color, photos, status, position)
  ON public.items TO authenticated;
CREATE POLICY "Admins can update items" ON public.items
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

-- Keeps holds and availability in step whoever changes a piece's status.
CREATE OR REPLACE FUNCTION public.items_status_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status = 'held' THEN
      IF NOT EXISTS (SELECT 1 FROM public.holds h WHERE h.item_id = NEW.id) THEN
        RAISE EXCEPTION 'invalid_status';
      END IF;
    ELSE
      IF OLD.status = 'sold' AND NEW.status = 'available'
         AND EXISTS (SELECT 1 FROM public.order_items oi WHERE oi.item_id = NEW.id) THEN
        RAISE EXCEPTION 'already_ordered';
      END IF;
      NEW.hold_expires_at := NULL;
      DELETE FROM public.holds h WHERE h.item_id = NEW.id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.items_status_guard() FROM public, anon, authenticated;

CREATE TRIGGER items_status_guard
  BEFORE UPDATE OF status ON public.items
  FOR EACH ROW EXECUTE FUNCTION public.items_status_guard();

-- Photo files: shoppers view them through the public bucket, only admins add or remove.
CREATE POLICY "Admins can add piece photos" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'piece-photos' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins can list piece photos" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'piece-photos' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins can remove piece photos" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'piece-photos' AND (select public.has_role((select auth.uid()), 'admin')));