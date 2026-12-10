# Paid services and accounts

StackVeya itself needs only a Supabase project and a host for the Next.js app. Everything else is a third-party service that students use with **their own** accounts. Plans and limits change; check each provider's pricing page before the semester. Nothing here is a recommendation to buy.

## Services the institution runs StackVeya on

| Service | Needed for | Free option | When it costs money | Secrets involved |
|---|---|---|---|---|
| Supabase (StackVeya's own project) | Auth, database, private evidence storage | Free plan (limits on size and activity; inactive free projects may pause) | Larger classes, storage, backups or no pausing → paid plan | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (public by design). The service-role key is **not** used by the app |
| Vercel (or another Next.js host) | Hosting StackVeya | Hobby plan is for personal, non-commercial use | An institution deployment should use a paid/team plan or another host that permits it | None in the browser |
| OpenAI API (optional) | AI Learning Assistant, prompt review | None — usage is billed | Every request | `OPENAI_API_KEY` server-side only; app works without it (assistant shows as unavailable) |
| Email (Supabase Auth SMTP) | Sign-up confirmation, password reset | Supabase's built-in sender has low rate limits | Custom SMTP provider for real classes | SMTP credentials in Supabase dashboard only |

## Services students use from the Playground and lessons

| Service | Mode in StackVeya | Free for students? | Watch out for |
|---|---|---|---|
| StackBlitz | Starters (browser-playground) | Yes for public projects; account only needed to save | Private projects and teams are paid |
| Figma | View-only embed | Free Starter plan; free Education plan for verified students | Team libraries/Dev Mode are paid |
| PGlite SQL sandbox | In-browser | Yes, no account | — |
| GitHub / github.dev | External | Yes | — |
| GitHub Codespaces | External (optional) | Monthly free quota for personal accounts | Usage beyond the quota is billed; stop idle codespaces |
| Google AI Studio | External | Free tier with rate limits | Paid API usage for production; check data-use terms of the free tier |
| ChatGPT | External | Free plan with limits | Paid plans |
| OpenAI Playground | External | No — API usage is billed | Requires a billing-enabled API account; keep keys private |
| Postman | External | Free individual plan | Team features are paid |
| Supabase (student project) | External | Free plan | Pausing of inactive projects; never share the service-role key |
| Vercel (student deploy) | External | Hobby plan (non-commercial) | Commercial use requires a paid plan |
| Render (student API) | External | Free instance types with limits (sleep when idle) | Always-on services and databases beyond free limits are paid |
| dbdiagram.io | External | Free plan | Private diagrams/advanced features paid |
| VS Code, Node.js, Git, Playwright | Local install | Free | — |

The course's default stack (React + Vite, Node.js + Express, PostgreSQL via Supabase, Vercel + Render, GitHub Actions) can be completed entirely on free plans. OpenAI Playground and Codespaces beyond the quota are the only items that may incur cost, and both are optional.
