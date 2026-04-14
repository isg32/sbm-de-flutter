-- Fix: Add WITH CHECK to ALL policies for user_roles and flats

-- Drop and recreate user_roles admin policy with WITH CHECK
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;
CREATE POLICY "Admins can manage roles"
  ON public.user_roles
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Drop and recreate flats admin policy with WITH CHECK
DROP POLICY IF EXISTS "Admins can manage flats" ON public.flats;
CREATE POLICY "Admins can manage flats"
  ON public.flats
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));