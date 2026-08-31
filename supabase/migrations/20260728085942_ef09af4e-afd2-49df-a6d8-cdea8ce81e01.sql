CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile" ON public.profiles FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'), NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  patient_name TEXT,
  age INTEGER,
  gender TEXT,
  height_cm NUMERIC,
  weight_kg NUMERIC,
  symptoms TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  dosha TEXT,
  condition TEXT,
  summary TEXT,
  severity TEXT,
  medicines JSONB NOT NULL DEFAULT '[]'::jsonb,
  yoga JSONB NOT NULL DEFAULT '[]'::jsonb,
  lifestyle JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assessments TO authenticated;
GRANT ALL ON public.assessments TO service_role;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own assessments" ON public.assessments FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_messages TO service_role;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own messages" ON public.chat_messages FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  experience_years INTEGER NOT NULL DEFAULT 5,
  languages TEXT[] NOT NULL DEFAULT '{}',
  fee INTEGER NOT NULL DEFAULT 500,
  rating NUMERIC NOT NULL DEFAULT 4.5,
  bio TEXT,
  is_online BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.doctors TO anon;
GRANT SELECT ON public.doctors TO authenticated;
GRANT ALL ON public.doctors TO service_role;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "doctors public read" ON public.doctors FOR SELECT USING (true);

CREATE TABLE public.consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES public.doctors ON DELETE CASCADE,
  scheduled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'scheduled',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.consultations TO authenticated;
GRANT ALL ON public.consultations TO service_role;
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own consultations" ON public.consultations FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

INSERT INTO public.doctors (name, specialty, experience_years, languages, fee, rating, bio, is_online) VALUES
('Dr. Ananya Sharma', 'Panchakarma & Detox', 14, ARRAY['English','Hindi'], 600, 4.9, 'Classical Panchakarma specialist focusing on chronic digestive and skin disorders.', true),
('Dr. Rajeev Menon', 'Kayachikitsa (Internal Medicine)', 21, ARRAY['English','Malayalam','Hindi'], 800, 4.8, 'Three decades of Kerala Ayurveda practice in metabolic and joint conditions.', true),
('Dr. Kavita Deshmukh', 'Stri Roga (Women''s Health)', 11, ARRAY['English','Marathi','Hindi'], 550, 4.7, 'Hormonal balance, PCOS and prenatal care through herbal and dietary protocols.', false),
('Dr. Suresh Iyer', 'Rasayana & Rejuvenation', 17, ARRAY['English','Tamil'], 700, 4.9, 'Immunity building, stress and sleep disorders using Rasayana therapy.', true),
('Dr. Neha Bansal', 'Twak Roga (Skin & Hair)', 9, ARRAY['English','Hindi','Punjabi'], 500, 4.6, 'Treats eczema, psoriasis, acne and hair fall with personalised herbal regimens.', true),
('Dr. Vikram Joshi', 'Asthi Sandhi (Ortho & Joints)', 19, ARRAY['English','Hindi','Gujarati'], 750, 4.8, 'Arthritis, back pain and sports injury recovery with Abhyanga and Basti therapy.', false);