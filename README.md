# Grovo

This practice-investing demo has separate dashboards for a fictional parent and child. It uses Next.js 14, TypeScript, Tailwind CSS, Framer Motion, and Supabase.

## Run locally

Use Node.js 22 and install the locked dependencies with `npm ci`.

1. Create a Supabase project for this demo. In its SQL Editor, run the files in `supabase/migrations` in filename order, then run `supabase/seed.sql`.
2. Copy `.env.example` to `.env.local` and set `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. The server also accepts Vercel’s legacy integration variables `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Keep the server key out of Git and browser code.
3. Run `npm run dev` and open `http://localhost:3000`.

Choose **Try Demo** to open either dashboard directly. The separate email entry pages also accept the fictional demo addresses they display.

The demo opens the seeded James and Eren profiles. In the parent view, create a child’s space for ages 8–16 and set its Key. Demo spaces use a browser-specific session and fictional data.

## Personal dashboards

Parents verify their email with a one-time code on new devices. Kids enter the email their parent assigned to an existing practice space. Anyone who knows that email can view the linked practice portfolios. Use fictional child details for this public demo. Kid access never authorizes parent actions.

Use SUPABASE_URL and SUPABASE_ANON_KEY for Supabase Auth. Keep SUPABASE_SECRET_KEY server-only for database access. Set PRACTICE_COOKIE_SECRET to a random value of at least 32 characters. In Auth, enable Email and confirmation, use six digits, and include {{ .Token }} in both Confirm signup and Magic link email templates. The default email provider is for team testing only.
