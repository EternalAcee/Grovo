# Grovo

Grovo lets kids try investing with simulated prices and demo money. A parent sets a Key covering companies, the maximum per order and the monthly limit. A child can ask for a one-time exception. Lessons and badges leave the Key unchanged.

## Try the two dashboards

Open [Eren’s dashboard](https://trygrovo.vercel.app/kid/dashboard?demo=1) and [James’s dashboard](https://trygrovo.vercel.app/parent/dashboard?demo=1) in two tabs of the same browser profile. A fresh private window starts with the default demo. Use fictional details throughout.

1. In Eren’s Explore tab, review $5 in Apple. Check the explanation, then go back without confirming.
2. Review $5 in Tesla. Ask for permission and switch to James’s Overview.
3. Choose **Allow once**. Return to Eren and confirm the order. Compare the cash and holdings on both dashboards.
4. Review another $5 in Tesla. It needs permission again. Check **Profile → My Key** to see the unchanged list.

Try Demo stores fictional activity in that browser. Separate personal spaces use server routes and Supabase. Market prices and trades are simulated throughout.

## Run locally

Use Node.js 22 and install the locked dependencies with `npm ci`. For Try Demo, run `npm run dev`, open http://localhost:3000 and choose **Try Demo**.

For linked test accounts, use a separate Supabase project.

1. Apply the SQL files under `supabase/migrations` in filename order. The legacy `supabase/seed.sql` is separate from the browser demo.
2. Copy `.env.example` to `.env.local`. Set `SUPABASE_URL`, a server-only `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`) and a stable random `PRACTICE_COOKIE_SECRET` of at least 32 characters. Keep secrets out of Git and browser code.
3. Restart the server. Use a fictional parent email and the public demo code shown on the sign-in page. Create a space with a different fictional child email, then use that exact email on the Kid page.
4. Use `npm run typecheck` and `npm run build` to check changes.

## Prototype access

The parent code is shared and kids enter an email only. Neither verifies who owns an address. Use test identities only. On the same browser profile, choosing the same role resumes its session while the 24-hour cookie is valid. Sign out of each role on shared devices. A one-time approval stays available after leaving review until used, subject to Money Mode being active and enough cash being available.
