ALTER POLICY "Owners read trips" ON public.saved_trips USING ((select auth.uid()) = user_id);
ALTER POLICY "Owners create trips" ON public.saved_trips WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Owners update trips" ON public.saved_trips USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Owners delete trips" ON public.saved_trips USING ((select auth.uid()) = user_id);