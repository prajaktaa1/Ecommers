# ShopAI Backend

## Setup

1. Copy `.env.example` to `.env`
2. Set `MONGODB_URI` and `JWT_SECRET`. Optionally set `ADMIN_EMAILS` to a comma-separated list of email addresses; accounts registered with those addresses receive the `admin` role.
3. Install dependencies with `npm install`
4. Start with `npm run dev` or `npm start`

For local development only, run `npm run seed:local-demo` from the backend directory to create or update the demo customer (`demo@shopai.local` / `ShopAI@123`). The command requires a direct local MongoDB URI with an explicit database, refuses production mode, and only updates the password of an existing customer with that email. It never runs automatically.

## Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/health`
- `GET /api/products` and `GET /api/products/:id`
- Admin only: `POST /api/products`, `PUT/PATCH/DELETE /api/products/:id`
- `POST /api/ai/recommend` — set either `OPENAI_API_KEY` (optional `OPENAI_MODEL`) or `GEMINI_API_KEY` (optional `GEMINI_MODEL`) in the backend environment. Keys are never sent to the frontend.
