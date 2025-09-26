-- Add policy for admins to update user roles
CREATE POLICY "Admins can update user roles" ON public.profiles
  FOR UPDATE USING (public.is_admin());


