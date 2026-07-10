
-- Global sequence for patient registration numbers (never reused)
CREATE SEQUENCE IF NOT EXISTS public.patient_reg_no_seq
  START WITH 1 INCREMENT BY 1 MINVALUE 1 NO CYCLE;

GRANT USAGE ON SEQUENCE public.patient_reg_no_seq TO authenticated, service_role;

-- Backfill existing patients that either have no code, or have a legacy non-6-digit code.
-- Assign sequential numbers in creation order.
DO $$
DECLARE
  r RECORD;
  n BIGINT;
BEGIN
  FOR r IN
    SELECT id FROM public.patients
    WHERE patient_code IS NULL
       OR patient_code !~ '^[0-9]{6}$'
    ORDER BY created_at ASC, id ASC
  LOOP
    n := nextval('public.patient_reg_no_seq');
    UPDATE public.patients
      SET patient_code = lpad(n::text, 6, '0')
      WHERE id = r.id;
  END LOOP;
END $$;

-- Advance the sequence past the highest existing 6-digit code so future values never collide
SELECT setval(
  'public.patient_reg_no_seq',
  GREATEST(
    (SELECT COALESCE(MAX(patient_code::bigint), 0) FROM public.patients WHERE patient_code ~ '^[0-9]{6,}$'),
    (SELECT last_value FROM public.patient_reg_no_seq)
  )
);

-- Enforce global uniqueness of the registration number
DROP INDEX IF EXISTS public.patients_user_code_unique;
CREATE UNIQUE INDEX IF NOT EXISTS patients_patient_code_unique
  ON public.patients (patient_code) WHERE patient_code IS NOT NULL;

-- Trigger: auto-assign a 6-digit registration number on INSERT if none provided,
-- and prevent updates to the registration number once set.
CREATE OR REPLACE FUNCTION public.assign_patient_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Always assign server-side; ignore any client-supplied value.
    NEW.patient_code := lpad(nextval('public.patient_reg_no_seq')::text, 6, '0');
  ELSIF TG_OP = 'UPDATE' THEN
    -- Registration number is immutable.
    IF NEW.patient_code IS DISTINCT FROM OLD.patient_code THEN
      NEW.patient_code := OLD.patient_code;
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS patients_assign_code ON public.patients;
CREATE TRIGGER patients_assign_code
  BEFORE INSERT OR UPDATE ON public.patients
  FOR EACH ROW EXECUTE FUNCTION public.assign_patient_code();
