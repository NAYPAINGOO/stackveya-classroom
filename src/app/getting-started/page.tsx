import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { PageIntro, SiteShell } from "@/components/site/site-shell";
import { RichText } from "@/components/site/rich-text";

export const metadata: Metadata = { title: "Set up your full-stack project", description: "Starter setup for the recommended StackVeya stack: React, Tailwind CSS, Node.js + Express, PostgreSQL/Supabase, GitHub, Playwright, Vercel and Render." };

const steps: { title: string; body: string[]; links: [string, string][] }[] = [
  { title: "Install the tools", body: ["Install VS Code, Node.js (LTS) and Git.", "Check them in a new terminal: `node -v`, `npm -v`, `git --version`."], links: [["VS Code", "https://code.visualstudio.com/docs"], ["Node.js", "https://nodejs.org/en/learn"], ["Git", "https://git-scm.com"]] },
  { title: "Create the repository", body: ["Create one GitHub repository for the team with a README and a Node .gitignore.", "Clone it: `git clone <your-repo-url>` and open the folder in VS Code.", "Use two folders: `client/` for React and `server/` for Express."], links: [["GitHub — get started", "https://docs.github.com/en/get-started"]] },
  { title: "Frontend: React + Tailwind CSS", body: ["In the repository folder: `npm create vite@latest client -- --template react`, then `cd client` and `npm install`.", "Add Tailwind CSS by following the official Vite guide.", "Run `npm run dev` and open the local URL it prints."], links: [["Vite", "https://vite.dev"], ["Tailwind CSS docs", "https://tailwindcss.com/docs"], ["React — Learn", "https://react.dev/learn"]] },
  { title: "Backend: Node.js + Express", body: ["`mkdir server`, `cd server`, `npm init -y`, `npm install express cors dotenv`.", "Create `src/server.js` with a `GET /api/health` route that returns JSON, and start it with `node src/server.js`.", "Keep secrets in `server/.env` (never committed) and list the names in `.env.example`."], links: [["Express getting started", "https://expressjs.com/en/starter/installing.html"]] },
  { title: "Database: PostgreSQL via Supabase", body: ["Create a Supabase project (or install PostgreSQL locally).", "Create your tables from your ERD in the SQL editor, with primary keys, foreign keys and constraints.", "Put the connection string in `server/.env`. Use parameterised queries or an ORM such as Prisma.", "If the browser talks to Supabase directly, enable Row Level Security on every table."], links: [["Supabase docs", "https://supabase.com/docs"], ["PostgreSQL tutorial", "https://www.postgresql.org/docs/current/tutorial.html"]] },
  { title: "Test: Postman and Playwright", body: ["Create a Postman collection for every endpoint, including failure cases.", "In `client/`: `npm init playwright@latest` and automate your main user journey."], links: [["Postman Learning Hub", "https://www.postman.com/learn/"], ["Playwright docs", "https://playwright.dev/docs/intro"]] },
  { title: "Deploy: Vercel + Render, then CI and monitoring", body: ["Deploy `server/` to Render as a web service and `client/` to Vercel, each with its environment variables.", "Allow the Vercel URL in the server's CORS settings.", "Add a GitHub Actions workflow that runs lint, tests and build on pull requests, and add Sentry for error monitoring."], links: [["Vercel docs", "https://vercel.com/docs"], ["Render docs", "https://render.com/docs"], ["GitHub Actions", "https://docs.github.com/en/actions"], ["Sentry docs", "https://docs.sentry.io"]] },
];

export default function GettingStartedPage() {
  return (
    <SiteShell>
      <PageIntro eyebrow="Project setup" title="Set up your real full-stack project."
        intro="StackVeya is where you learn, plan and record evidence. Your actual application is built and run on your own computer in VS Code, stored in GitHub, and hosted on services such as Supabase, Render and Vercel."
        crumbs={[{ label: "Resources", href: "/resources" }, { label: "Project setup" }]}>
        <Link href="/tools/selection" className="btn-tertiary">See the recommended stack</Link>
      </PageIntro>
      <section className="py-12">
        <div className="sv-container max-w-4xl">
          <div className="flex gap-3 rounded-2xl border border-peach bg-amber-50 p-5 text-sm leading-6 text-ink">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-terracotta-dark" />
            <p>These are starter instructions, not a downloadable template. Commands can change between tool versions, so check each official guide. The built-in <strong>Code Lab</strong> is only for beginner HTML/CSS practice; it is not a full-stack development environment.</p>
          </div>
          <ol className="mt-8 space-y-5">
            {steps.map((step, i) => (
              <li key={step.title} className="sv-card p-6">
                <h2 className="flex items-center gap-3 text-xl font-bold"><span className="grid h-9 w-9 place-items-center rounded-full bg-navy text-sm text-white">{i + 1}</span>{step.title}</h2>
                <ul className="mt-4 space-y-2">{step.body.map(b => <li key={b} className="text-sm leading-7 text-ink">• <RichText text={b} /></li>)}</ul>
                <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">{step.links.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-terracotta-dark underline">{label}<ExternalLink size={13} /><span className="sr-only">(opens in a new tab)</span></a>)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </SiteShell>
  );
}
