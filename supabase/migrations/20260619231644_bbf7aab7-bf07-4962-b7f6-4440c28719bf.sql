
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE public.repertory_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  symptom TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'অন্যান্য',
  remedies JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, symptom)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.repertory_entries TO authenticated;
GRANT ALL ON public.repertory_entries TO service_role;

ALTER TABLE public.repertory_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own repertory" ON public.repertory_entries
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX repertory_entries_user_cat_idx ON public.repertory_entries(user_id, category);
CREATE INDEX repertory_entries_symptom_trgm ON public.repertory_entries USING GIN (symptom gin_trgm_ops);

CREATE TRIGGER update_repertory_entries_updated_at
  BEFORE UPDATE ON public.repertory_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
