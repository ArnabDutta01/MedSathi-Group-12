# Progress (update at the end of every slice — keep it short)

## Done
- Design docs, schema, Slice 1: backend live on Render. Slice 1b: teal design signed off.
- Slice 2 DONE (local): medicine/schedule/drug routes + web list/search/filter/add/edit/refill/stop. 24 API + 26 headless UI checks pass on real Supabase.

## Next
- Slice 3 mobile shell (web token via postMessage goes in `web/src/auth.ts`).

## Known issues / decisions
- Live API: https://medsathi-group-12.onrender.com (sleeps after 15 idle min until cron is set up); has Slice 2 routes only after a push. Web not deployed yet. Slice 5 push needs Firebase (FCM).
- Slice 4: `/today` must skip inactive medicines (stop keeps schedules). Editing a time = new schedule row, old deleted.
- Drug search uses openFDA NDC (US names only). Assistant/Dashboard mockups are pre-redesign: follow DESIGN.md.
- Demo assumed morning of 29-Nov; code freeze 07:00. All under `Group-12/`; supabase-js with caller JWT.
