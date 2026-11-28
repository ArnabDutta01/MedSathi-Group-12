# Progress (update at the end of every slice — keep it short)

## Done
- Design docs + `supabase/schema.sql` (14 grant/RLS checks pass in PGlite, old and new Supabase defaults). Public repo live.
- Slice 1 DONE: backend live on Render; `npm run verify` 15/15 against the live API + real Supabase.

## Next

- Slice 1b redesigned (teal, Atkinson only): tokens + Today reference mockup done; contrast passes. Needs sign-off, then restyle the other 3 mockups/screens. Then Slice 2.

## Known issues / decisions
- Live API: https://medsathi-group-12.onrender.com (sleeps after 15 idle min until cron is set up). Uses publishable/secret keys. Slice 5 push needs Firebase (FCM).
- Demo assumed morning of 29-Nov; code freeze 07:00. All under `Group-12/`; supabase-js with caller JWT.
