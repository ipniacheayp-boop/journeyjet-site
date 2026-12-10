ALTER TABLE public.site_reviews
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'other',
  ADD COLUMN IF NOT EXISTS moderation_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'customer',
  ADD COLUMN IF NOT EXISTS verification_status text NOT NULL DEFAULT 'unverified',
  ADD COLUMN IF NOT EXISTS booking_reference text,
  ADD COLUMN IF NOT EXISTS moderated_at timestamptz,
  ADD COLUMN IF NOT EXISTS moderated_by uuid;

UPDATE public.site_reviews SET demo = true WHERE user_id IS NULL AND demo = false;

CREATE OR REPLACE FUNCTION public.validate_site_review()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.category NOT IN ('flights','hotels','car_rentals','holiday_deals','other') THEN
    RAISE EXCEPTION 'invalid category';
  END IF;
  IF NEW.moderation_status NOT IN ('pending','approved','rejected') THEN
    RAISE EXCEPTION 'invalid moderation_status';
  END IF;
  IF NEW.source NOT IN ('customer','admin') THEN
    RAISE EXCEPTION 'invalid source';
  END IF;
  IF NEW.verification_status NOT IN ('unverified','verified') THEN
    RAISE EXCEPTION 'invalid verification_status';
  END IF;
  IF NEW.verification_status = 'verified' AND NEW.booking_reference IS NULL THEN
    RAISE EXCEPTION 'verified reviews need a booking reference';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS site_reviews_validate ON public.site_reviews;
CREATE TRIGGER site_reviews_validate BEFORE INSERT OR UPDATE ON public.site_reviews
  FOR EACH ROW EXECUTE FUNCTION public.validate_site_review();

DROP POLICY IF EXISTS "Anyone can view active site reviews" ON public.site_reviews;
DROP POLICY IF EXISTS "Authenticated users can create site reviews" ON public.site_reviews;
DROP POLICY IF EXISTS "Users can delete their own site reviews" ON public.site_reviews;
DROP POLICY IF EXISTS "Users can update their own site reviews" ON public.site_reviews;
DROP POLICY IF EXISTS "Admins can delete any site review" ON public.site_reviews;

CREATE POLICY "Public reads approved site reviews" ON public.site_reviews
  FOR SELECT TO anon
  USING (is_deleted = false AND demo = false AND moderation_status = 'approved');

CREATE POLICY "Signed-in read approved, own or admin" ON public.site_reviews
  FOR SELECT TO authenticated
  USING (
    (is_deleted = false AND demo = false AND moderation_status = 'approved')
    OR user_id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'admin'))
  );

CREATE INDEX IF NOT EXISTS site_reviews_public_idx
  ON public.site_reviews (moderation_status, created_at DESC)
  WHERE is_deleted = false AND demo = false;
CREATE INDEX IF NOT EXISTS site_reviews_user_idx ON public.site_reviews (user_id, created_at DESC);