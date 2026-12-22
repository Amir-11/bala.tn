DROP POLICY "Anyone can view piece photos" ON storage.objects;
CREATE POLICY "Admins can list piece photos" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'piece-photos' AND (select public.has_role((select auth.uid()), 'admin')));