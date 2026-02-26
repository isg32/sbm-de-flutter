
-- Fix security scanner findings: add explicit authenticated-role policies for profiles and bills

-- Profiles: require authentication for SELECT
CREATE POLICY "Require authentication for profiles"
  ON public.profiles
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Bills: require authentication for SELECT  
CREATE POLICY "Require authentication for bills"
  ON public.bills
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Also allow users to insert their own profile (needed for registration flow)
CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);
