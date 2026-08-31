CREATE SEQUENCE IF NOT EXISTS public.patient_id_seq START 2356;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS patient_id text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS gender text,
  ADD COLUMN IF NOT EXISTS date_of_birth date,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS blood_group text,
  ADD COLUMN IF NOT EXISTS updated_at timestamp with time zone NOT NULL DEFAULT now();

CREATE OR REPLACE FUNCTION public.generate_patient_id()
RETURNS text
LANGUAGE sql
VOLATILE
SET search_path = public
AS $$
  SELECT 'AY-' || lpad(((nextval('public.patient_id_seq') / 10000)::int)::text, 3, '0')
      || '-' || lpad(((currval('public.patient_id_seq') % 10000))::text, 4, '0');
$$;

REVOKE EXECUTE ON FUNCTION public.generate_patient_id() FROM PUBLIC, anon, authenticated;

UPDATE public.profiles SET patient_id = public.generate_patient_id() WHERE patient_id IS NULL;

ALTER TABLE public.profiles ALTER COLUMN patient_id SET DEFAULT public.generate_patient_id();
ALTER TABLE public.profiles ALTER COLUMN patient_id SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_patient_id_key ON public.profiles (patient_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, patient_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.email,
    public.generate_patient_id()
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $function$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();