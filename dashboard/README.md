# Trade Desk — private dashboard

A private operations dashboard for the foam/mattress/upholstery trade desk,
restricted to a single Google account (**marwahsahil2003@gmail.com**), with
every table (customers, suppliers, catalogue, orders, quotations, quality
checks) read from and written to a Google Sheet.

- `client/` — React (Vite) frontend. Adapted from the original
  `tradedeskdashboard.jsx` mock: same look, but every screen now reads live
  data from the API and lets you add/edit/delete rows.
- `server/` — Express API. Verifies Google sign-in server-side, rejects
  every email except the one you configure, and proxies all reads/writes to
  the Google Sheet via a service account.

Access control lives on the **server**, not just the UI — even if someone
found the deployed frontend URL, the API refuses every request unless the
signed session belongs to the allowed email.

## How auth works

1. Frontend shows a "Sign in with Google" button (Google Identity Services).
2. On success, the ID token is sent to `POST /api/auth/google`.
3. The server verifies the token with Google, checks the email against
   `ALLOWED_EMAIL`, and — only if it matches — issues an httpOnly session
   cookie. Any other Google account gets a 403 and no cookie.
4. Every `/api/*` route (except `/api/auth/*`) requires that cookie.

## 1. Create the Google Sheet

Create a new Google Sheet (sheets.new). Copy the ID out of its URL:
`https://docs.google.com/spreadsheets/d/<THIS_PART>/edit`.

You don't need to create tabs or headers by hand — the seed script (step 4)
creates the `Customers`, `Suppliers`, `Products`, `Orders`, `Quotations`,
`QualityChecks`, and `Monthly` tabs with the right headers, and fills in the
same sample data the original mockup shipped with, so you have something to
look at immediately. It never overwrites a tab that already has rows, so
it's safe to re-run later.

## 2. Google Cloud setup

In [Google Cloud Console](https://console.cloud.google.com/):

1. Create a project (or reuse one).
2. **APIs & Services → Library** — enable the **Google Sheets API**.
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID**
   → Application type **Web application**.
   - Authorized JavaScript origins: `http://localhost:5173` and, once
     deployed, your production frontend URL.
   - No redirect URI needed (Google Identity Services uses the popup/One
     Tap flow). Copy the **Client ID** — you'll need it in both `.env` files.
   - On the **OAuth consent screen**, add `marwahsahil2003@gmail.com` as a
     test user if the app is in "Testing" publishing status.
4. **Credentials → Create Credentials → Service account.** Give it any
   name, no roles needed. Open it → **Keys → Add key → JSON** and download
   the key file.
5. Open your Google Sheet, click **Share**, and share it with the service
   account's email (looks like `...@...iam.gserviceaccount.com`) as
   **Editor**.

## 3. Configure environment variables

```
cd dashboard/server && cp .env.example .env
cd ../client && cp .env.example .env
```

Fill in `server/.env`:
- `GOOGLE_CLIENT_ID` — the OAuth client ID from step 2.3.
- `SESSION_SECRET` — a long random string, e.g. `openssl rand -hex 32`.
- `GOOGLE_SHEET_ID` — the sheet ID from step 1.
- `GOOGLE_SERVICE_ACCOUNT_JSON` — paste the **entire contents** of the
  downloaded key file on one line (or set `GOOGLE_SERVICE_ACCOUNT_FILE` to
  a path instead).
- `ALLOWED_EMAIL` — defaults to `marwahsahil2003@gmail.com`; change only if
  you want a different account to have access.
- `CLIENT_ORIGIN` — where the frontend runs (`http://localhost:5173`
  locally; your deployed frontend URL in production).

Fill in `client/.env`:
- `VITE_GOOGLE_CLIENT_ID` — the same OAuth client ID.
- `VITE_API_BASE_URL` — where the API runs (`http://localhost:8787`
  locally; your deployed API URL in production).

## 4. Seed the sheet and run locally

```
cd dashboard/server
npm install
npm run seed   # creates tabs + headers + sample rows
npm run dev    # http://localhost:8787
```

```
cd dashboard/client
npm install
npm run dev    # http://localhost:5173
```

Open `http://localhost:5173`, sign in with `marwahsahil2003@gmail.com`.
Any other Google account is rejected with a 403.

## 5. Editing data

Every table has **New**, **edit (pencil)**, and **delete (trash)** actions
that write straight to the Google Sheet through the API — open the sheet in
another tab and you'll see rows update in real time. The dashboard's KPIs,
"needs attention" list, and top-customers/products panels are computed
live from the sheet on every load (`GET /api/summary`).

Column headers in the sheet must stay exactly as the seed script writes
them (`server/src/sheetsSchema.js` is the source of truth) — reordering or
renaming a header will make that tab stop parsing correctly.

## 6. Deploying so you can reach it from anywhere

This repo doesn't include hosting credentials, so deployment is a manual
step you drive yourself. A simple, free-tier-friendly split:

- **API (`server/`)** → Render, Railway, or Fly.io. Set the same env vars
  as `server/.env`. Set `COOKIE_SECURE=true` and `CLIENT_ORIGIN` to your
  deployed frontend's URL (both must be HTTPS for cross-site cookies to
  work).
- **Frontend (`client/`)** → Vercel or Netlify. Build command `npm run
  build`, output directory `dist`. Set `VITE_GOOGLE_CLIENT_ID` and
  `VITE_API_BASE_URL` (pointing at your deployed API) as environment
  variables there.
- Add both URLs back into the Google Cloud OAuth client's **Authorized
  JavaScript origins**.

Because the server checks the signed-in email on every request, the
frontend URL can be public without exposing your data — anyone else who
opens it just sees the sign-in screen and can't get past it.
