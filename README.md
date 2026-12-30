# Family Investing Lab

This practice-investing demo has separate dashboards for a fictional parent and child. It uses Next.js 14, TypeScript, Tailwind CSS, Framer Motion, and Supabase.

## Run locally

Use Node.js 22 and install the locked dependencies with `npm ci`.

1. Create a Supabase project for this demo. In its SQL Editor, run both files in `supabase/migrations` in filename order, then run `supabase/seed.sql`.
2. Copy `.env.example` to `.env.local` and set `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. The server also accepts Vercel’s legacy integration variables `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Keep the server key out of Git and browser code.
3. Run `npm run dev` and open `http://localhost:3000`.

Choose **Try Demo** to open either dashboard directly. The separate email entry pages also accept the fictional demo addresses they display.

The demo opens the seeded James and Eren profiles. In James’s dashboard, create a child’s space and set its Key with allowed assets, a per-trade limit, a total budget, and rules. New spaces use a browser-specific demo session, with unique child emails within that session. An email is a record identifier and does not verify identity. Use fictional data in this deployment.

## Change the name and logo

Set `APP_NAME` for a deployment-specific name, or edit the default in `lib/brand.ts`. Replace `public/brand-mark.svg` to update both the app mark and browser icon. The repository and Vercel project names are independent of the displayed name.

## Deploy

Set the same database environment variables in Vercel before deploying. The application reads the seeded dashboards on the server and uses Supabase for persistence.
