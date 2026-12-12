# Summit Air Heating & Cooling (Demo Company)

Never Lose a Lead demo: a fictional HVAC company website with a working
quote form, auto-reply generation, owner lead dashboard, and labelled
automation simulations. Built by **Farhan Mazhar**. No real services,
reviews, customers, or results are shown.

## Run locally

```bash
cd app
npm install
npm run dev
```

Open http://localhost:3000

No database setup is needed locally. With no `DATABASE_URL` set, the app
uses an in-memory seeded store (3 sample leads, labelled as sample data).
In-memory data is local only and resets when the server restarts.

Production build:

```bash
npm run build
npm start
```

## Demo login

The dashboard is intentionally public so visitors can test the full loop:

- URL: `/admin/login`
- Email: `demo@summitair.example`
- Password: `summit-demo`

Override with `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Sample data only. Never
enter real personal details in the demo form.

## Environment variables

See `.env.example`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string. Empty locally means in-memory seeded store. |
| `SESSION_SECRET` | Long random string signing the dashboard session cookie. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Dashboard login (demo defaults above). |
| `RESEND_API_KEY` / `EMAIL_FROM` | Optional free-tier Resend email. Empty means the auto-reply is simulated and preview-only, and the dashboard says so honestly. |

## Deploy to Neon + Vercel (free)

Needs Farhan Mazhar's own free GitHub, Neon, and Vercel accounts and approval.

1. Push this `app/` folder to a new GitHub repository.
2. Create a free Neon project and copy the pooled connection string.
   No tables to create. The app creates its schema and seeds sample leads
   on first request.
3. Import the repository into Vercel (Hobby/free plan).
4. In Vercel environment variables add `DATABASE_URL`, `SESSION_SECRET`,
   and optionally `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
5. Optional real auto-reply email: create a free Resend account, verify a
   sending domain, then add `RESEND_API_KEY` and `EMAIL_FROM`. Without
   these, auto-replies stay simulated previews.
6. Deploy, then verify the loop: submit a quote, sign in at `/admin/login`,
   see the lead, change its status, run the simulations.

## Honest limitations

- Missed-call text-back, Day 1 / Day 3 follow-ups, and the review request
  are simulations with exact message previews. No real SMS or WhatsApp.
- Email is only really sent when Resend is configured. Otherwise the
  dashboard records the auto-reply as simulated/not sent.
