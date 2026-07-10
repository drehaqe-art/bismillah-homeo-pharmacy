ALTER TABLE public.repertory_entries
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'Kent''s Repertory',
  ADD COLUMN IF NOT EXISTS notes text;

UPDATE public.repertory_entries SET source = 'Kent''s Repertory' WHERE source IS NULL OR source = '';