# MedSathi API contract (source of truth — change here before code)

## §Conventions
- Base path `/api`. Auth: `Authorization: Bearer <supabase access_token>` on everything except health and internal.
- Errors: `{"error":{"code":"...","message":"..."}}` — 400 `bad_request`, 401 `unauthorized`, 403 `forbidden`, 404 `not_found`, 409 `conflict`, 502 `upstream`.
- JSON, snake_case. Timestamps ISO-8601; `time_of_day` is `HH:MM` in the patient's profile timezone; the server converts.
- `days_of_week`: 0=Sunday … 6=Saturday.

## §Auth & Profile
| Endpoint | Body | Response |
|---|---|---|
| `GET /health` | – | `{"ok":true}` |
| `GET /me` | – | profile row `{id,role,full_name,timezone,theme,high_contrast,text_scale,voice_mode,push_token,notify_caregiver_on_missed}` |
| `PATCH /me` | any of `{full_name,timezone,theme,high_contrast,text_scale,voice_mode,push_token,notify_caregiver_on_missed}` | updated profile |

- Sign-up/sign-in happen client-side with Supabase Auth; sign-up metadata `{role,full_name}` creates the profile.

## §Care
| Endpoint | Body | Response |
|---|---|---|
| `POST /care/invites` (patient) | – | `{"code":"K7PQ2M"}` |
| `POST /care/accept` (caregiver) | `{"code":"K7PQ2M"}` | `{"patient_id":"uuid"}` |
| `GET /care/patients` (caregiver) | – | `[{"id","full_name","adherence_7d":86}]` |

## §Medications
- Medication: `{id,name,generic_name,strength,form,instructions,fda_set_id,stock_qty,refill_threshold,active}`.

| Endpoint | Body | Response |
|---|---|---|
| `GET /medications?q=&active=true` | – | `[medication]` (own only; `q` matches name or generic name) |
| `POST /medications` | `{name, …optional medication fields}` | 201 medication |
| `PATCH /medications/:id` | partial medication | medication |
| `DELETE /medications/:id` | – | 204 (soft delete: `active=false`) |
| `POST /medications/:id/refill` | `{"qty":30}` | medication (stock increased) |
| `GET /drugs/search?q=metf` | – | `[{"name","generic_name","set_id"}]` (openFDA proxy) |

- List is sorted by name; omit `active` for both active and stopped. `GET /schedules` is own only, sorted by time; omit `medication_id` for all.
- `PATCH` also accepts `active` (`true` restarts a stopped medicine). `refill.qty` is a whole number ≥ 1; 409 if stock changed meanwhile.
- Drug search: at least 2 characters (else `[]`), at most 8 de-duplicated results; 502 if openFDA is unavailable.

## §Schedules
- Schedule: `{id,medication_id,time_of_day,days_of_week,dose_qty,with_food,source}`.

| Endpoint | Body | Response |
|---|---|---|
| `GET /schedules?medication_id=` | – | `[schedule]` |
| `POST /schedules` | `{medication_id,time_of_day,days_of_week?,dose_qty?,with_food?}` | 201 schedule |
| `DELETE /schedules/:id` | – | 204 |

## §Doses
- `GET /today?date=YYYY-MM-DD` → `[{"dose_event_id","medication":{"id","name","strength"},"scheduled_for","time":"08:00","dose_qty":1,"with_food":true,"status":"pending"}]` (creates the day's events on first read).
- `POST /doses/:id/take` body `{"taken_at":"…","client_id":"uuid"}` → `{"dose_event_id","status":"taken","taken_at"}` (repeat with same `client_id` is a no-op).
- `POST /doses/sync` body `{"events":[{"client_id","dose_event_id","status":"taken|skipped","taken_at"}]}` → `{"applied":["client_id"],"skipped":["client_id"]}`.

- `date` defaults to today in the profile timezone. Events are created only for today up to 7 days ahead (never for past dates). Sorted by time. `time` is in the profile timezone.
- `/today` skips stopped medicines, and pending doses whose time was removed. Taken, missed and skipped doses stay.
- `pending` and `missed` doses can be taken or skipped. `/take` is 409 if another `client_id` already resolved the dose, 404 if not the caller's.
- `sync`: at most 100 events. `applied` includes repeats already stored with that `client_id`; `skipped` means the dose is gone or already resolved, so the client drops both. A `taken_at` in the future is stored as now.

## §Dashboard
- `GET /patients/:id/dashboard?days=7` (patient or linked caregiver) → `{"adherence_pct":86,"missed":[{"dose_event_id","medication_name","scheduled_for"}],"low_stock":[{"medication_id","name","stock_qty","refill_threshold"}],"alerts":[alert],"daily":[{"date","taken":3,"missed":1}]}`.
- `GET /alerts?patient_id=` → `[{"id","kind","message","created_at","acknowledged_at"}]`.
- `POST /alerts/:id/ack` (caregiver) → alert.

## §Agent
- Proposal shape: see `AGENT.md` §Proposal shape.

| Endpoint | Body | Response |
|---|---|---|
| `POST /agent/plan` | `{"goal","medication_ids"?,"wake_time"?:"07:00","sleep_time"?:"22:00"}` | proposal |
| `GET /agent/proposals/:id` | – | proposal |
| `POST /agent/proposals/:id/approve` | `{"step_ids":["s1"]}` | `{"status":"executed","results":[{"step_id","ok":true,"created":2}]}` |
| `POST /agent/proposals/:id/reject` | – | `{"status":"rejected"}` |

- `plan`: `goal` is 1–500 characters. `medication_ids` defaults to all active medicines; 400 if one is not yours or not active, or if there are none. Takes 10–45 s. 502 if the assistant is unavailable. A proposal may have no executable step (for example when a frequency is unknown: the `summary` asks).
- `approve`: `step_ids` must be executable steps of the proposal (400). Repeating it returns the stored result. If saving fails, the result is `{"status":"failed",…}` with `ok:false` and nothing is written. `created` leaves out times the medicine already has. 409 if rejected, expired or still being saved.
- `reject`: repeating it is fine; 409 after approval or expiry.

## §Internal
- `POST /internal/tick` header `X-Cron-Secret` → `{"missed_marked","alerts_created","pushes_sent"}`.
- cron-job.org calls it every 5 minutes (also keeps the Render free instance awake).
