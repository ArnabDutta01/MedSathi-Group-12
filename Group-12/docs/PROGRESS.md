# Progress (update at the end of every slice — keep it short)

## Done
- Design docs + `supabase/schema.sql` (10 RLS checks passed locally in PGlite). Public repo pushed once.
- Slice 1 code: backend scaffold, auth middleware, `/health`, `/me`. Builds; smoke-tested against a fake Supabase.

## Next
- Finish Slice 1: create Supabase project, run schema, fill `backend/.env`, verify `/me` + RLS, deploy to Render. Then 1b.

## Known issues / decisions
- Slice 1 NOT yet verified on real Supabase or Render. Later pushes need user OK.
- Demo assumed morning of 29-Nov; code freeze 07:00. All under `Group-12/`; supabase-js with caller JWT.
