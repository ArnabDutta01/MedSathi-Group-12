# Progress (update at the end of every slice — keep it short)

## Done
- Design docs, schema, Slice 1 (backend on Render), 1b (teal design). Slices 1–2 pushed 28-Nov.
- Slice 2: medicine/schedule/drug API + web screens (24 API + 26 headless UI checks).
- Slice 3 DONE: Expo SDK 58 shell, biometric lock, settings, WebView token bridge. Dev APK (EAS, arnabdutta01) verified on phone 28-Nov. Live API has Slice 2 routes.

- Slice 4 code done, phone check pending: `/today`, take, sync; native Today, SQLite cache + outbox, reminders, offline start. 16 API checks (local API) + offline sync test (mocked phone modules) pass.

- Slice 7 DONE and live (28-Nov, `verify:agent` passes against Render, model claude-sonnet-5-5): agent tools, loop, proposal store. `npm run verify:agent` (real Claude, openFDA, Supabase) passes; plan took 10–18 s.
- Slice 8 code done, phone check pending: web Assistant (browser only; 13 headless checks pass with real Claude, reject + approve) and native Assistant tab with voice (type-checks, Metro bundles; mic and speech NOT yet run on a phone).
- Slice 6 code done, not deployed, phone check pending: invite/accept, dashboard, alert ack, web Caregiver pages, app caregiver tabs + CaregiverLock. `npm run verify:care` (26 checks, local API + real Supabase) and 20 headless UI checks pass; app type-checks and bundles.

## Next
- Slice 6: after the user pushes (Render deploys new routes), phone check. Caregiver: asked to unlock (also after leaving the app), dashboard loads, no Today tab or reminders. Patient: code button under Medicines.
- Slice 8 phone check: spoken goal → read aloud; "approve" → times on Today and Medicines; "cancel" saves nothing; also with TalkBack and 2x text (four tabs wrap).
- Slice 4 DONE: reminder, airplane-mode take and TalkBack confirmed on phone 28-Nov. Offline start with expired token not yet checked.
- Order: 8 and 6 phone checks, then 5 if time (cuttable, push needs FCM), then 10. CRON_SECRET: not on Render yet, local is the placeholder; set a random one in Slice 5.
- Slice 10: also seed the care link and dose history (alerts come only from Slice 5 or the seed). Seed medicines need frequency in `instructions`, else the agent asks.

## Known issues / decisions
- Dashboard counts doses 30 min late as missed without writing. A time added after its hour today shows as missed. No unlinking yet.
- Live API https://medsathi-group-12.onrender.com sleeps after 15 idle min.
- Phone loads dev web over http: no HTTPS-only browser APIs (broke "Add a time", fixed). Laptop IP change: update mobile/.env WEB_URL, restart Expo with --clear.
- Web not deployed. Dev: `VITE_API_URL=<live>/api npm run dev -- --host`; mobile/.env WEB_URL = laptop LAN IP. Preview APK needs hosted https web + EAS env vars (`eas env:create`).
- All native modules for later slices are already in the build. Slice 5 push needs Firebase (FCM). Everyone signs in once more after Slice 4 (new session key).
- Slice 5 tick must create the day's events itself, and skip inactive medicines and `schedule_id` null (both can leave pending rows). Editing a time = new schedule row. openFDA US names only (unknown names show "could not be checked"). Conflict table covers only a few label-sourced pairs (`agent/conflicts.ts`). Assistant/Dashboard mockups pre-redesign: follow DESIGN.md.
- Voice is tap-to-talk (en-IN); only exact phrases like "approve"/"cancel" count. After approval the app reloads the Medicines page (drops a half-filled form).
- No undo for a take. Offline sign-out with an expired token may not work. Reminders cover today + tomorrow.
- Demo assumed morning of 29-Nov; code freeze 07:00. All under `Group-12/`.
