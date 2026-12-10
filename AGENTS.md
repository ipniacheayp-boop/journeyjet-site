# Architecture rules

- Use the shared useLanguage external store and authored en/es dictionaries for interface translations; never maintain per-component language state or translate provider identifiers, because selection must update immediately without resetting booking state.

- Keep Auth state listeners synchronous and defer server validation/profile hydration until after the auth lock is released; protected redirects wait for hydration, and registration profile metadata is persisted by the existing creation trigger.

- Vercel must serve existing static files and prerendered pages before falling back to the Vite entry document, so direct authentication links work without replacing SEO assets.

- Keep flight bookings on the existing Duffel card/3DS pipeline; hotel/car payment architecture is separate to prevent cross-provider regressions.
- Store temporary flight passenger drafts only in tab-scoped session storage with expiry and guarded writes; keep payment-recovery capabilities separate from passenger data so interrupted payments remain recoverable.
- Revalidate Duffel offers at checkout without persistent price caching; the Deals listing may serve a shared display-only snapshot of unexpired offers (refreshed in the background) because cold re-shopping every route takes ~18s.
- Treat pending/unknown flight payments as recovery-only until authoritative reconciliation; never automatically repeat a money-moving request after a network failure.
- Offer optional hotels inside Duffel checkout using the shared hotel selector and embed the existing hotel payment stage after authoritative flight confirmation; itemize hotel charges without including them in Duffel's flight total to keep providers isolated.- Hotel display prices come only from SerpApi google_hotels matched to Places records (name + coordinates); charge only an Amadeus-confirmed rate signed by prebooking-validate and verified at booking creation, so estimated prices can never be charged or tampered with.

- Trip planner: AI (Lovable AI Gateway, trip-planner function) only proposes places; every place shown with an address/map pin must come from a Google Places match near the destination, and unmatched names stay flagged "Not verified", so itineraries never present invented venues. Saved trips live in saved_trips with owner-only access; guests preview via tab session storage.

- Site reviews: all reads/writes go through site-reviews-get/create/update functions (service role, Zod, admin check via user_roles); public queries filter approved+non-demo+non-deleted, so unmoderated or generated reviews can never reach visitors.
