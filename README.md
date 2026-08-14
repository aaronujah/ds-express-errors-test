# Task API

Small Express 5 + TypeScript API for users, JWT auth, and tasks. Errors are handled with [`ds-express-errors`](https://ds-express-errors.dev).

## Stack

- Node.js 22+
- Express 5
- TypeScript (strict)
- Mongoose / MongoDB
- Zod
- jsonwebtoken
- ds-express-errors

## Setup

```bash
cp .env.example .env
# set MONGODB_URI and JWT_SECRET
npm install
```

| Script | Command |
|--------|---------|
| Dev | `npm run dev` |
| Typecheck | `npm run typecheck` |
| Tests | `npm test` |
| Build | `npm run build` |
| Start | `npm start` |

MongoDB must be running for `npm run dev`. Tests use `mongodb-memory-server`.

## Environment

See `.env.example`. Do not commit `.env`.

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default `3000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | Mongo connection string |
| `JWT_SECRET` | Signing secret |
| `JWT_EXPIRES_IN` | Token lifetime (default `1h`) |

## Endpoints

| Method | Path | Auth |
|--------|------|------|
| GET | `/health` | no |
| POST | `/auth/register` | no |
| POST | `/auth/login` | no |
| POST | `/tasks` | Bearer |
| GET | `/tasks` | Bearer |
| GET | `/tasks/:id` | Bearer |

```bash
curl -s localhost:3000/health

curl -s -X POST localhost:3000/auth/register \
  -H 'content-type: application/json' \
  -d '{"email":"you@example.com","password":"password123","name":"You"}'
```

Postman collection: [`postman/ds-express-errors-test.postman_collection.json`](postman/ds-express-errors-test.postman_collection.json)  
Guide: [`postman/POSTMAN.md`](postman/POSTMAN.md)
