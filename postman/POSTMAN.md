# Postman guide — ds-express-errors test API

Importable collection: [`ds-express-errors-test.postman_collection.json`](./ds-express-errors-test.postman_collection.json)

Use this to manually exercise every success and failure path the test app hits through `ds-express-errors`.

## Import

1. Open Postman → **Import** → choose `postman/ds-express-errors-test.postman_collection.json`.
2. Confirm collection variables:
   - `baseUrl` → `http://127.0.0.1:3000`
   - `registerEmail` / `registerPassword` / `registerName` → change if you re-run register often
   - `accessToken`, `userId`, `taskId` → filled by test scripts after successful auth/create

## Start the API

```bash
cp .env.example .env
# set MONGODB_URI + JWT_SECRET
npm run dev
```

Keep `NODE_ENV=development` first so error bodies include `method`, `url`, and `stack`. Optionally restart with `NODE_ENV=production` and re-hit a failure request to compare the stripped response.

## Suggested run order

| Step | Request | What you should see |
|------|---------|---------------------|
| 1 | **Health → GET /health — success** | `200` `{ "ok": true }` |
| 2 | **Auth → Register — success** | `201` + token; `accessToken` saved |
| 3 | **Auth → Register — Zod validation failure** | `400` Zod mapper message |
| 4 | **Auth → Register — duplicate email** | `409` Mongoose duplicate-key mapper |
| 5 | **Auth → Login — success** | `200` + token refreshed |
| 6 | **Auth → Login — wrong password** | `401` `Errors.Unauthorized` |
| 7 | **Auth → Login — Zod validation failure** | `400` |
| 8 | **Tasks → POST — success** | `201`; `taskId` saved |
| 9 | **Tasks → POST — Zod validation failure** | `400` |
| 10 | **Tasks → POST — missing Authorization** | `401` |
| 11 | **Tasks → GET list — success** | `200` |
| 12 | **Tasks → GET — invalid JWT** | `401` JWT mapper |
| 13 | **Tasks → GET — expired JWT** | `401` (see note below) |
| 14 | **Tasks → GET :id — success** | `200` |
| 15 | **Tasks → GET :id — bad ObjectId** | `400` CastError mapper |
| 16 | **Tasks → GET :id — missing task** | `404` `Errors.NotFound` |
| 17 | **Debug → async boom** | `500` `status: "error"` |
| 18 | **Debug → sync boom** | `500` |
| 19 | **Catch-all → /no-such-route** | `404` |

Each request also has **saved Examples** in Postman (right panel → Examples) showing the expected JSON shape without sending.

## Generating a real expired JWT

The “expired JWT” request ships with a placeholder token. For a true `TokenExpiredError`, run this with the same `JWT_SECRET` as `.env`:

```bash
node --input-type=module -e "
import jwt from 'jsonwebtoken';
console.log(jwt.sign(
  { sub: '000000000000000000000001', email: 'tester@example.com' },
  process.env.JWT_SECRET || 'replace-me-with-a-long-random-string',
  { expiresIn: -10 }
));
"
```

Paste the printed token into that request’s Bearer field, then Send.

## What “good” library behaviour looks like here

- Client mistakes (Zod / bad id / duplicates / auth) → `status: "fail"` and 4xx
- Unexpected throws → `status: "error"` and 500; `/health` still works afterward
- Server logs include `Operational: true|false`
- Production responses omit `stack` / `method` / `url`

## Endpoints map

| Method | Path | Auth |
|--------|------|------|
| GET | `/health` | no |
| POST | `/auth/register` | no |
| POST | `/auth/login` | no |
| POST | `/tasks` | Bearer |
| GET | `/tasks` | Bearer |
| GET | `/tasks/:id` | Bearer |
| GET | `/__debug/boom` | no |
| GET | `/__debug/sync-boom` | no |
| any | unknown | no → 404 |
