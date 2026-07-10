
CREATE TABLE public.app_branding (
  id INT PRIMARY KEY DEFAULT 1,
  logo_data_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id),
  CONSTRAINT app_branding_singleton CHECK (id = 1)
);

INSERT INTO public.app_branding (id) VALUES (1);

GRANT SELECT ON public.app_branding TO anon, authenticated;
GRANT INSERT, UPDATE ON public.app_branding TO authenticated;
GRANT ALL ON public.app_branding TO service_role;

ALTER TABLE public.app_branding ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read branding"
  ON public.app_branding FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can update branding"
  ON public.app_branding FOR UPDATE
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated users can insert branding"
  ON public.app_branding FOR INSERT
  TO authenticated
  WITH CHECK (true);
