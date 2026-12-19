CREATE TABLE public.settings (
  key text PRIMARY KEY,
  value numeric NOT NULL
);
GRANT SELECT ON public.settings TO anon, authenticated;
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read settings" ON public.settings FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.bales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number integer NOT NULL UNIQUE,
  label text NOT NULL,
  drop_at timestamptz NOT NULL
);
CREATE INDEX bales_drop_at_idx ON public.bales (drop_at);
GRANT SELECT ON public.bales TO anon, authenticated;
GRANT ALL ON public.bales TO service_role;
ALTER TABLE public.bales ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read bales" ON public.bales FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bale_id uuid REFERENCES public.bales(id) ON DELETE SET NULL,
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('jacket','jeans','tee','dress')),
  size text NOT NULL,
  price integer NOT NULL CHECK (price > 0),
  brand text,
  condition text NOT NULL,
  measurements jsonb NOT NULL DEFAULT '{}'::jsonb,
  color text NOT NULL DEFAULT '#8A8F98',
  photos text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','held','sold')),
  hold_expires_at timestamptz,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX items_status_idx ON public.items (status);
CREATE INDEX items_bale_id_idx ON public.items (bale_id);
GRANT SELECT ON public.items TO anon, authenticated;
GRANT ALL ON public.items TO service_role;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read items" ON public.items FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.holds (
  item_id uuid PRIMARY KEY REFERENCES public.items(id) ON DELETE CASCADE,
  session_id uuid NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX holds_session_id_idx ON public.holds (session_id);
CREATE INDEX holds_expires_at_idx ON public.holds (expires_at);
GRANT ALL ON public.holds TO service_role;
ALTER TABLE public.holds ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number bigint GENERATED ALWAYS AS IDENTITY (START WITH 1001),
  session_id uuid NOT NULL,
  customer_name text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  subtotal integer NOT NULL,
  delivery_fee integer NOT NULL,
  total integer NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_phone_created_idx ON public.orders (phone, created_at DESC);
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.order_items (
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  item_id uuid NOT NULL UNIQUE REFERENCES public.items(id),
  price integer NOT NULL,
  PRIMARY KEY (order_id, item_id)
);
GRANT ALL ON public.order_items TO service_role;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

INSERT INTO public.settings (key, value) VALUES
  ('delivery_fee', 7),
  ('hold_minutes', 15),
  ('max_bag', 8);

INSERT INTO public.bales (id, number, label, drop_at) VALUES
  ('00000000-0000-0000-0000-000000000047', 47, 'BALA N°47', '2026-12-18 17:00:00+00');
INSERT INTO public.bales (number, label, drop_at)
SELECT 47 + n, 'BALA N°' || (47 + n), timestamptz '2026-12-18 17:00:00+00' + (n * interval '7 days')
FROM generate_series(1, 52) AS n;

CREATE OR REPLACE FUNCTION public.sweep_holds()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  WITH expired AS (
    DELETE FROM public.holds h
    WHERE h.item_id IN (
      SELECT h2.item_id FROM public.holds h2
      WHERE h2.expires_at <= now()
      FOR UPDATE SKIP LOCKED
    )
    RETURNING h.item_id
  )
  UPDATE public.items i
  SET status = 'available', hold_expires_at = NULL
  WHERE i.id IN (SELECT item_id FROM expired) AND i.status = 'held';
END;
$$;
REVOKE EXECUTE ON FUNCTION public.sweep_holds() FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.hold_item(p_item uuid, p_session uuid)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_minutes numeric;
  v_max numeric;
  v_count integer;
  v_status text;
  v_hold public.holds%ROWTYPE;
  v_expires timestamptz;
BEGIN
  IF p_item IS NULL OR p_session IS NULL THEN
    RAISE EXCEPTION 'unavailable';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(p_session::text, 0));

  SELECT i.status INTO v_status FROM public.items i WHERE i.id = p_item FOR UPDATE;
  IF NOT FOUND OR v_status = 'sold' THEN
    RAISE EXCEPTION 'unavailable';
  END IF;

  SELECT * INTO v_hold FROM public.holds h WHERE h.item_id = p_item;
  IF FOUND AND v_hold.expires_at > now() THEN
    IF v_hold.session_id = p_session THEN
      RETURN v_hold.expires_at;
    END IF;
    RAISE EXCEPTION 'unavailable';
  END IF;

  SELECT COALESCE((SELECT s.value FROM public.settings s WHERE s.key = 'hold_minutes'), 15) INTO v_minutes;
  SELECT COALESCE((SELECT s.value FROM public.settings s WHERE s.key = 'max_bag'), 8) INTO v_max;

  SELECT count(*) INTO v_count FROM public.holds h
  WHERE h.session_id = p_session AND h.expires_at > now();
  IF v_count >= v_max THEN
    RAISE EXCEPTION 'bag_full';
  END IF;

  v_expires := now() + (v_minutes * interval '1 minute');

  INSERT INTO public.holds (item_id, session_id, expires_at)
  VALUES (p_item, p_session, v_expires)
  ON CONFLICT (item_id) DO UPDATE SET session_id = EXCLUDED.session_id, expires_at = EXCLUDED.expires_at;

  UPDATE public.items SET status = 'held', hold_expires_at = v_expires WHERE id = p_item;

  RETURN v_expires;
END;
$$;

CREATE OR REPLACE FUNCTION public.release_item(p_item uuid, p_session uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted integer;
BEGIN
  DELETE FROM public.holds h WHERE h.item_id = p_item AND h.session_id = p_session;
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  IF v_deleted > 0 THEN
    UPDATE public.items SET status = 'available', hold_expires_at = NULL
    WHERE id = p_item AND status = 'held';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_bag(p_session uuid)
RETURNS TABLE (
  item_id uuid,
  name text,
  brand text,
  category text,
  size text,
  price integer,
  color text,
  photos text[],
  expires_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.sweep_holds();
  RETURN QUERY
  SELECT i.id, i.name, i.brand, i.category, i.size, i.price, i.color, i.photos, h.expires_at
  FROM public.holds h
  JOIN public.items i ON i.id = h.item_id
  WHERE h.session_id = p_session AND h.expires_at > now()
  ORDER BY h.expires_at;
END;
$$;

CREATE OR REPLACE FUNCTION public.place_order(
  p_session uuid,
  p_name text,
  p_phone text,
  p_address text,
  p_city text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text := btrim(COALESCE(p_name, ''));
  v_address text := btrim(COALESCE(p_address, ''));
  v_city text := btrim(COALESCE(p_city, ''));
  v_phone text := regexp_replace(COALESCE(p_phone, ''), '[^0-9+]', '', 'g');
  v_recent integer;
  v_ids uuid[];
  v_subtotal integer;
  v_fee integer;
  v_order_id uuid;
  v_order_number bigint;
BEGIN
  IF p_session IS NULL THEN
    RAISE EXCEPTION 'empty_bag';
  END IF;
  IF length(v_name) < 2 OR length(v_name) > 120 THEN
    RAISE EXCEPTION 'invalid_name';
  END IF;

  v_phone := regexp_replace(v_phone, '^(\+216|00216)', '');
  IF length(v_phone) = 11 AND left(v_phone, 3) = '216' THEN
    v_phone := substr(v_phone, 4);
  END IF;
  IF v_phone !~ '^[2-9][0-9]{7}$' THEN
    RAISE EXCEPTION 'invalid_phone';
  END IF;

  IF length(v_address) < 5 OR length(v_address) > 300 THEN
    RAISE EXCEPTION 'invalid_address';
  END IF;
  IF length(v_city) < 2 OR length(v_city) > 80 THEN
    RAISE EXCEPTION 'invalid_city';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(p_session::text, 0));

  SELECT count(*) INTO v_recent FROM public.orders o
  WHERE o.phone = v_phone AND o.created_at > now() - interval '24 hours';
  IF v_recent >= 3 THEN
    RAISE EXCEPTION 'too_many_orders';
  END IF;

  SELECT array_agg(i.id), COALESCE(sum(i.price), 0)::integer
  INTO v_ids, v_subtotal
  FROM (
    SELECT i2.id, i2.price
    FROM public.items i2
    JOIN public.holds h ON h.item_id = i2.id
    WHERE h.session_id = p_session AND h.expires_at > now() AND i2.status = 'held'
    FOR UPDATE OF i2
  ) i;

  IF v_ids IS NULL OR array_length(v_ids, 1) IS NULL THEN
    RAISE EXCEPTION 'empty_bag';
  END IF;

  SELECT COALESCE((SELECT s.value FROM public.settings s WHERE s.key = 'delivery_fee'), 7)::integer INTO v_fee;

  INSERT INTO public.orders (session_id, customer_name, phone, address, city, subtotal, delivery_fee, total)
  VALUES (p_session, v_name, v_phone, v_address, v_city, v_subtotal, v_fee, v_subtotal + v_fee)
  RETURNING id, order_number INTO v_order_id, v_order_number;

  INSERT INTO public.order_items (order_id, item_id, price)
  SELECT v_order_id, i.id, i.price FROM public.items i WHERE i.id = ANY (v_ids);

  UPDATE public.items SET status = 'sold', hold_expires_at = NULL WHERE id = ANY (v_ids);
  DELETE FROM public.holds h WHERE h.item_id = ANY (v_ids);

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total', v_subtotal + v_fee
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.hold_item(uuid, uuid) FROM public;
REVOKE EXECUTE ON FUNCTION public.release_item(uuid, uuid) FROM public;
REVOKE EXECUTE ON FUNCTION public.get_bag(uuid) FROM public;
REVOKE EXECUTE ON FUNCTION public.place_order(uuid, text, text, text, text) FROM public;
GRANT EXECUTE ON FUNCTION public.hold_item(uuid, uuid) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.release_item(uuid, uuid) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_bag(uuid) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.place_order(uuid, text, text, text, text) TO anon, authenticated, service_role;

ALTER PUBLICATION supabase_realtime ADD TABLE public.items;