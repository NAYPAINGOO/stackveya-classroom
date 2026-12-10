# Release preflight

Run `npm run check:release` from the project root after copying `.env.example` to `.env.local` and adding the Supabase project URL, publishable key and `APP_URL`. CI runs the same source-file checks with `npm run check:release -- --source-only`, which deliberately skips local secrets and environment values.

The command checks:

- Node.js 22 or newer.
- Presence of the six ordered SQL migrations (0001–0006), the policy test suite, seed file and deployment/setup guides; a warning if `package-lock.json` is missing.
- `NEXT_PUBLIC_EVIDENCE_MAX_MB` is 1–25 when set; a warning when `NEXT_PUBLIC_CONTACT_EMAIL` is not set.
- Supabase URL validity and HTTPS outside localhost.
- `APP_URL` is an origin only and uses HTTPS outside localhost.
- The public Supabase key variable does not contain a service-role or secret key.
- Whether dependencies and the optional OpenAI key are present.

A missing OpenAI key is a warning, not a failure. Template generation, rule-based prompt feedback and static export are designed to work without it.

This is a local configuration guardrail. It cannot connect to your Supabase project, execute SQL, verify RLS policies, send recovery emails, call OpenAI, run Chromium or deploy the app. Those remain separate release gates.
