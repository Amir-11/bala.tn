DROP POLICY "Admins can list piece photos" ON storage.objects;
CREATE POLICY "Anyone can view piece photos" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'piece-photos');