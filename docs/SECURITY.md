# Security notes and initial threat model

## Assets
Account sessions, private project briefs, prompts, generated files, deployment URLs, AI provider credentials and administrative controls.

## Threats and controls
- Cross-account access: ownership-based RLS, composite ownership foreign keys and server-side authorization. Stage 4 extends these guards to reflections and launch records. Integration checks with two users are still required.
- Forged role claims/client role escalation: role table writes restricted; admin checks use trusted database state.
- XSS from generated HTML: Stage 3 strips scripts, iframes, forms, unsafe HTML attributes and unsupported tags; rejects CSS escapes and external resources; preview uses an opaque-origin `<iframe sandbox="">` without script or same-origin permission, a restrictive CSP, and no referrer. The exported site is sanitized but must still be security-reviewed before publication.
- Secret exposure: provider keys server-only; no service-role key in browser environment.
- AI cost abuse: Stage 3 reserves a server-verified AI usage event with a 10-call rolling 24-hour limit, bounded prompts, a 35-second provider timeout and no automatic retries. Failed requests consume a reservation. Production launch still requires edge/IP-level abuse and cost monitoring.
- Prompt injection: treat project/user content as data; never grant model output access to tools, secrets or infrastructure.
- CSRF/open redirects: validate origins and redirect destinations for state-changing routes and auth callbacks.
- Quiz integrity: direct SELECT of answer keys/explanations and direct score insertion are revoked from learners. A trusted PostgreSQL RPC performs grading.
- Admin privacy: no blanket admin RLS access to private learner data; aggregate metrics use a role-checked SECURITY DEFINER function; database triggers record curriculum writes.
- Learner-submitted website URLs: accept HTTPS only, reject credentials, loopback/private-looking hosts and unusual ports, **never fetch the URL server-side**; display as self-reported and use `rel="noopener noreferrer"` when linking to it.
- Portfolio accuracy: no generated achievements, user counts or performance figures. Export exact learner-authored reflections with actual database progress and clear verification labels.
- Account recovery: Supabase password reset uses the configured trusted `APP_URL` with an allowlisted Auth callback; password changes require a valid recovery/session context. Live email delivery and PKCE callback behavior still need testing.
- Release: the shipped Next.js app sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and a minimal `Content-Security-Policy` (`frame-src` allowlist of youtube-nocookie.com, stackblitz.com and embed.figma.com; `frame-ancestors 'none'`; `object-src 'none'`; `base-uri 'self'`). A strict `script-src` needs Next.js nonces and remains production-review work, as do dependency review and edge-level abuse prevention.
- Tool Playground: no server-side code execution, shell endpoint or package installation (a source-scan unit test fails the build on `child_process`, `eval(`, `new Function(`, `spawn(`). StackBlitz receives only a curated starter's files after a click; the SQL sandbox (PGlite) runs in the learner's tab with no connection to Supabase; Figma links are parsed and rebuilt into the documented embed URL, never framed as typed.
- Figma evidence: `saveFigmaEvidence` re-validates the URL server-side, checks project ownership and stores only the canonical figma.com URL plus provider/type/timestamp in `evidence_links`; RLS and the composite `(project_id, user_id)` foreign key still decide ownership (DB-tested). Provider metadata cannot be added by typing into the evidence box.
- Client bundle: `npm run check:bundle` (CI, after `next build`) fails if any server-only secret value or secret-looking key appears under `.next/static`. A source-scan unit test restricts `NEXT_PUBLIC_` variables to the public Supabase URL/publishable key, contact email, evidence limit and app URL.
- External links: every `target="_blank"` link uses `rel="noopener noreferrer"` (source-scan unit test).

## Limitations
These measures are source-code controls, not a security audit. **They are not verified against a live Supabase project or a production build in a real browser yet** (see `docs/QA_REPORT.md`, 10 December 2026). HTML/CSS validation deliberately supports a limited static subset; it is not a general-purpose sanitizer for arbitrary websites or JavaScript projects. Even sanitized exported pages need review if hosted publicly. Production launch requires two-learner RLS/RPC tests across all four migrations, browser CSP/XSS tests, Auth callback/session and email recovery testing, dependency review, backup/restore verification, monitoring and an application security review. Do not treat these as passed merely because unit tests pass.
