# Progress (update at the end of every slice — keep it short)

## Done
- Design docs, schema, Slice 1 (backend on Render), 1b (teal design). Slices 1–2 pushed 28-Nov.
- Slice 2: medicine/schedule/drug API + web screens (24 API + 26 headless UI checks).
- Slice 3 CODE done, NOT yet run on a phone: Expo SDK 58 shell, login, biometric lock, settings, WebView token bridge. tsc, Android bundle, expo-doctor 20/20, 11 headless bridge checks pass.

## Next
- Slice 3 on device: `npx eas-cli login`, then in mobile/ `eas init`, `eas build -p android --profile development`; check unlock, WebView login, dark + high contrast. Then Slice 4.

## Known issues / decisions
- Live API https://medsathi-group-12.onrender.com still 404s on Slice 2 routes after push: deploy manually in Render. Sleeps after 15 idle min.
- Web not deployed. Dev: `VITE_API_URL=<live>/api npm run dev -- --host`; mobile/.env WEB_URL = laptop LAN IP. Preview APK needs hosted https web + EAS env vars (`eas env:create`).
- All native modules for later slices are already in the build. Slice 5 push needs Firebase (FCM). Slice 4: offline start with an expired token shows Login; fix with SQLite cache.
- Slice 4: `/today` must skip inactive medicines. Editing a time = new schedule row. openFDA US names only. Assistant/Dashboard mockups pre-redesign: follow DESIGN.md.
- Demo assumed morning of 29-Nov; code freeze 07:00. All under `Group-12/`.
