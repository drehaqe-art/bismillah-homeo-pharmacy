
ALTER TABLE public.app_branding ADD COLUMN IF NOT EXISTS login_logo_data_url text;
GRANT SELECT ON public.app_branding TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_branding TO authenticated;
GRANT ALL ON public.app_branding TO service_role;
