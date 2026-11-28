# MedSathi — Group 12

A hybrid mobile + web app that helps elderly people take their medicines on time, with caregiver
oversight, a bounded AI assistant, and accessibility-first design (voice-first mode for blind users).

Built for the Microland Hackathon, 28–29 Nov 2026.

## Structure
Everything lives in [`Group-12/`](Group-12/).
- `mobile/` — Expo (React Native) native shell
- `web/` — React caregiver dashboard (also rendered inside the app's WebView)
- `backend/` — Express API + Postgres + AI agent
- `supabase/` — database schema and row-level security
- `docs/` — case study, plan, API contract, agent design

## Running locally
Copy `Group-12/.env.example` values into `backend/.env`, `web/.env` and `mobile/.env`, then see each folder's README.

## Team
_TODO: team name and members_
