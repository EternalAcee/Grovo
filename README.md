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

To enable email delivery, set `MAILERSEND_API_TOKEN` to a MailerSend token with permission to send email and set `MAILERSEND_FROM` to `no-reply@` followed by your MailerSend test domain or a verified sending domain. Also set a random `EMAIL_CODE_SECRET` of at least 32 characters. Keep the token and secret in `.env.local`. MailerSend Sandbox supports two test recipients before account approval.

## Change the name and logo

Set `APP_NAME` for a deployment-specific name, or edit the default in `lib/brand.ts`. Replace `public/brand-mark.svg` to update both the app mark and browser icon. The repository and Vercel project names are independent of the displayed name.

## Deploy

Set the same database environment variables in Vercel before deploying. The application reads the seeded dashboards on the server and uses Supabase for persistence.
