# Progress (update at the end of every slice — keep it short)

## Done
- Design docs + `supabase/schema.sql` (14 grant/RLS checks pass in PGlite, old and new Supabase defaults). Public repo live.
- Slice 1 code: backend scaffold, auth middleware, `/health`, `/me`. Builds; smoke-tested against a fake Supabase.

## Next
- Finish Slice 1: deploy to Render (user is doing it). Then 1b (design system).

## Known issues / decisions
- Slice 1: `npm run verify` 15/15 on real Supabase; Render not yet verified. Uses publishable/secret keys. Slice 5 push needs Firebase (FCM).
- Demo assumed morning of 29-Nov; code freeze 07:00. All under `Group-12/`; supabase-js with caller JWT.
