CREATE TABLE public.saved_trips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  destination text NOT NULL CHECK (char_length(destination) BETWEEN 1 AND 200),
  country text,
  days integer NOT NULL CHECK (days BETWEEN 1 AND 30),
  itinerary jsonb NOT NULL,
  estimated_budget_usd numeric,
  map_locations jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX saved_trips_user_idx ON public.saved_trips(user_id, updated_at DESC);
ALTER TABLE public.saved_trips ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_trips TO authenticated;
CREATE POLICY "Owners read trips" ON public.saved_trips FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Owners create trips" ON public.saved_trips FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owners update trips" ON public.saved_trips FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owners delete trips" ON public.saved_trips FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE OR REPLACE FUNCTION public.saved_trips_touch() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); NEW.user_id = OLD.user_id; NEW.created_at = OLD.created_at; RETURN NEW; END $$;
CREATE TRIGGER saved_trips_touch BEFORE UPDATE ON public.saved_trips FOR EACH ROW EXECUTE FUNCTION public.saved_trips_touch();