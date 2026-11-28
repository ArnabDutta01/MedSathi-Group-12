# MedSathi API

## Setup
1. Create a Supabase project and run `../supabase/schema.sql` in its SQL editor.
2. Put the `backend/.env` block of `../.env.example` into `backend/.env`.
3. `npm install && npm run dev`, then `curl localhost:4000/api/health`.

## Deploy (Render web service)
- Root directory: `Group-12/backend`
- Build: `npm ci --include=dev && npm run build`
- Start: `npm start`
- Health check path: `/api/health`
- Environment: the `backend/.env` variables (Render sets `PORT`).
