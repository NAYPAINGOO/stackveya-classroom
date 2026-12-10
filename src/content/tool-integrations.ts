/**
 * Tool integration registry: how each tool can be tried from StackVeya.
 *
 * Modes (be honest — a mode describes what actually happens):
 * - embedded            A provider-documented embed is shown inside StackVeya after a click (Figma file viewer).
 * - browser-playground  Code runs in the learner's browser or on the provider's sandbox, started from StackVeya
 *                       (StackBlitz starters, the PGlite SQL sandbox). Nothing runs on the StackVeya server.
 * - api-integrated      StackVeya calls the provider's API from the server with the institution's key (AI assistant).
 * - external-launch     A link opens the official site in a new tab. StackVeya does not embed or proxy it.
 * - local-install       The tool is installed on the learner's computer; StackVeya gives instructions.
 * - not-supported       Deliberately not integrated (reason given in `limitations`).
 *
 * `tested` records what has really been checked. "automated" = covered by unit/E2E tests in this repo;
 * "manual-required" = needs a person with a network-connected browser to confirm (see docs/TOOL_PLAYGROUND.md).
 */
export type IntegrationMode = "embedded" | "browser-playground" | "api-integrated" | "external-launch" | "local-install" | "not-supported";
export type PlaygroundArea = "code" | "design" | "database" | "versioning" | "ai" | "services";

export type ToolIntegration = {
  slug: string;
  /** Tool Library slug this entry describes (most entries: same as slug). */
  toolSlug: string;
  name: string;
  mode: IntegrationMode;
  area: PlaygroundArea;
  launchUrl: string;
  docsUrl: string;
  accountRequired: "no" | "optional" | "required";
  cost: string;
  providerSignIn?: string;
  access: "editable" | "view-only" | "not-applicable";
  browserRequirements: string;
  privacyNotes: string;
  limitations: string;
  fallback: string;
  /** Where the learner's work is saved. */
  savedWhere: string;
  /** One sentence: what happens when the learner presses the button. */
  whatHappens: string;
  tested: { status: "automated" | "manual-required"; note: string };
  stages: number[];
  milestones: string[];
  activity: { try: string; observe: string; change: string; explain: string; evidence: string };
};

export const integrationModeLabels: Record<IntegrationMode, string> = {
  "embedded": "Try inside StackVeya (embed)",
  "browser-playground": "Try inside StackVeya (playground)",
  "api-integrated": "Built into StackVeya (API)",
  "external-launch": "Opens the official site",
  "local-install": "Install on your computer",
  "not-supported": "Not integrated",
};

/** Origins StackVeya may place in an <iframe>. Used by the embed components AND the CSP frame-src header. */
export const allowedFrameOrigins = [
  "https://www.youtube-nocookie.com",
  "https://stackblitz.com",
  "https://embed.figma.com",
] as const;

export function isAllowedFrameUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && (allowedFrameOrigins as readonly string[]).includes(u.origin) && !u.username && !u.password;
  } catch { return false; }
}

const tbd = { status: "manual-required" as const, note: "Link target checked by URL format only; open it once from a networked browser before each semester." };

export const toolIntegrations: ToolIntegration[] = [
  {
    slug: "stackblitz", toolSlug: "stackblitz", name: "StackBlitz", mode: "browser-playground", area: "code",
    launchUrl: "https://stackblitz.com", docsUrl: "https://developer.stackblitz.com/platform/api/post-api",
    accountRequired: "optional", cost: "Free for public projects; paid plans add private projects and teams.", providerSignIn: "GitHub or email (only needed to save/fork)",
    access: "editable", browserRequirements: "HTML/JavaScript starters work in all modern browsers. Node.js starters use WebContainers: use a current Chrome, Edge or Firefox; Safari support is limited. Allow third-party cookies for stackblitz.com if the editor shows a storage error.",
    privacyNotes: "Pressing a starter button sends that starter's files to StackBlitz (a third-party service). Nothing else from StackVeya is sent. Do not paste secrets or real API keys into StackBlitz projects.",
    limitations: "Starters are unsaved until you sign in to StackBlitz and fork/save them. Node.js projects run in the browser, not on a real server.",
    fallback: "If the embedded editor does not load, use “Open in StackBlitz” (new tab). If neither works, copy the files shown on the page into a local VS Code project.",
    savedWhere: "Nowhere until you fork/save the project on StackBlitz; then in your StackBlitz account.",
    whatHappens: "Your browser sends the starter files to stackblitz.com, which opens an editor with a live preview.",
    tested: { status: "manual-required", note: "Form fields and URLs are unit-tested; the live StackBlitz editor must be checked from a networked browser." },
    stages: [3, 4, 6], milestones: ["environment", "frontend", "backend", "api"],
    activity: { try: "Open the React + Vite starter.", observe: "Find package.json and the dev script.", change: "Add a button with state.", explain: "How does this differ from running Vite locally?", evidence: "Your forked StackBlitz URL in the matching milestone." },
  },
  {
    slug: "figma", toolSlug: "figma", name: "Figma", mode: "embedded", area: "design",
    launchUrl: "https://www.figma.com", docsUrl: "https://developers.figma.com/docs/embeds/embed-figma-file/",
    accountRequired: "required", cost: "Free Starter plan; Education plan free for verified students/educators; paid plans for teams.", providerSignIn: "Figma account (Google or email)",
    access: "view-only", browserRequirements: "Any modern browser. Viewing an embed may ask you to sign in to Figma depending on the file's sharing setting.",
    privacyNotes: "The embed loads from embed.figma.com only after you press “Preview”. Figma sees that the file was viewed. Only share files whose link-sharing you control.",
    limitations: "You cannot edit inside StackVeya: design files and boards are view-only; prototypes can be clicked through. Only figma.com design, prototype and FigJam board links are accepted. The file must be shared so the viewer can open it.",
    fallback: "Use “Open in Figma” to view or edit in a new tab.",
    savedWhere: "In your Figma account. StackVeya saves only the link, and only when you press “Save as PBL Evidence” or paste it into a milestone.",
    whatHappens: "StackVeya checks the link is a figma.com file, then shows Figma's official view-only embed.",
    tested: { status: "automated", note: "URL validation and embed URL building are unit-tested; the live embed needs a shared Figma file to confirm." },
    stages: [1], milestones: ["wireframes", "flows"],
    activity: { try: "Paste your wireframe link and preview it.", observe: "Does the mobile frame show the same content priority as desktop?", change: "Fix one hierarchy problem in Figma, then refresh the preview.", explain: "Why are wireframes reviewed before coding?", evidence: "Press “Save as PBL Evidence” to attach the link to Milestone 7 (Wireframes)." },
  },
  {
    slug: "postgresql-sandbox", toolSlug: "postgresql", name: "PostgreSQL (SQL sandbox)", mode: "browser-playground", area: "database",
    launchUrl: "/playground#sql", docsUrl: "https://pglite.dev/docs/",
    accountRequired: "no", cost: "Free. Runs in your browser.",
    access: "editable", browserRequirements: "A current desktop browser with WebAssembly. Downloads about 3–4 MB from StackVeya the first time you start it.",
    privacyNotes: "Runs entirely in your browser tab (PGlite, PostgreSQL compiled to WebAssembly and served by StackVeya). Nothing you type is sent to StackVeya, Supabase or any database server.",
    limitations: "Practice only: in memory, cleared when you reset or reload. Not your Supabase project and never connected to it. Some extensions and server features are not available. A very slow query can freeze the tab until you reload.",
    fallback: "Install PostgreSQL locally or use a free Supabase project's SQL editor for your real project database.",
    savedWhere: "Nowhere — the sandbox is temporary. Copy SQL you want to keep into your repository.",
    whatHappens: "Your browser downloads PGlite and starts a private, temporary PostgreSQL database with sample tables.",
    tested: { status: "manual-required", note: "Exercise checking and SQL guards are unit-tested; PGlite execution is covered by e2e/playground.spec.ts and must be run with installed dependencies." },
    stages: [5], milestones: ["database"],
    activity: { try: "Run the sample SELECT.", observe: "How do the foreign keys connect the three tables?", change: "Write a JOIN that lists each student with their course titles.", explain: "What does a foreign key prevent?", evidence: "Paste your final SQL into Milestone 12 (Database) with a short explanation." },
  },
  {
    slug: "github", toolSlug: "github", name: "GitHub", mode: "external-launch", area: "versioning",
    launchUrl: "https://github.com/", docsUrl: "https://docs.github.com/en/get-started",
    accountRequired: "required", cost: "Free for public and private repositories; paid plans add team features.", providerSignIn: "GitHub account",
    access: "editable", browserRequirements: "Any modern browser.",
    privacyNotes: "Opens github.com in a new tab. StackVeya stores only the repository URL you save in your project.",
    limitations: "StackVeya does not connect to your GitHub account or read your repositories.",
    fallback: "Use Git from the VS Code terminal and push with the GitHub CLI or VS Code.",
    savedWhere: "In your GitHub repository.",
    whatHappens: "Opens GitHub in a new tab.", tested: tbd,
    stages: [3, 10], milestones: ["repository", "documentation"],
    activity: { try: "Create a repository with a README and .gitignore.", observe: "What does the commit history show?", change: "Make a branch, commit, open a pull request.", explain: "Why work on branches?", evidence: "Repository URL saved in the PBL Workspace; PR link in Milestone 10." },
  },
  {
    slug: "github-dev", toolSlug: "github", name: "github.dev (web editor)", mode: "external-launch", area: "versioning",
    launchUrl: "https://github.dev/", docsUrl: "https://docs.github.com/en/codespaces/the-githubdev-web-based-editor",
    accountRequired: "required", cost: "Free.", providerSignIn: "GitHub account",
    access: "editable", browserRequirements: "A current desktop browser.",
    privacyNotes: "Opens GitHub's web editor in a new tab. Code stays in your repository.",
    limitations: "No terminal and no running code — for editing files and committing only.",
    fallback: "Clone the repository and edit in VS Code.",
    savedWhere: "In your GitHub repository when you commit.",
    whatHappens: "Opens your repository in VS Code for the Web (press . on any GitHub repository page).", tested: tbd,
    stages: [3], milestones: ["repository"],
    activity: { try: "Open your repository and press the . key.", observe: "Which VS Code features are missing?", change: "Edit README.md and commit.", explain: "When is github.dev enough and when do you need local VS Code?", evidence: "The README commit link." },
  },
  {
    slug: "codespaces", toolSlug: "github", name: "GitHub Codespaces (optional)", mode: "external-launch", area: "versioning",
    launchUrl: "https://github.com/codespaces", docsUrl: "https://docs.github.com/en/codespaces/overview",
    accountRequired: "required", cost: "Monthly free quota for personal accounts; usage beyond it is billed. Check your GitHub billing settings first.", providerSignIn: "GitHub account",
    access: "editable", browserRequirements: "A current desktop browser.",
    privacyNotes: "Runs a cloud development machine owned by GitHub under your account.",
    limitations: "Optional: can use paid compute after the free quota. Stop codespaces you are not using.",
    fallback: "Local VS Code with Node.js installed.",
    savedWhere: "In the codespace until deleted; commit and push to keep work.",
    whatHappens: "Opens GitHub Codespaces in a new tab; you choose a repository to start a cloud environment.", tested: tbd,
    stages: [3], milestones: ["environment"],
    activity: { try: "Start a codespace for your repository.", observe: "Which Node.js version is installed?", change: "Run npm install and npm run dev.", explain: "Compare Codespaces with local setup.", evidence: "Screenshot of the running app in Milestone 9." },
  },
  {
    slug: "vscode", toolSlug: "vscode", name: "Visual Studio Code", mode: "local-install", area: "versioning",
    launchUrl: "https://code.visualstudio.com/", docsUrl: "https://code.visualstudio.com/docs",
    accountRequired: "no", cost: "Free.",
    access: "editable", browserRequirements: "Windows, macOS or Linux. Install Node.js LTS and Git separately.",
    privacyNotes: "Runs on your computer. Extensions may send telemetry; review settings.",
    limitations: "Must be installed. StackVeya cannot run VS Code inside the browser.",
    fallback: "github.dev for editing; StackBlitz for quick experiments.",
    savedWhere: "On your computer and in Git.",
    whatHappens: "Opens the official download page in a new tab.", tested: tbd,
    stages: [3], milestones: ["environment"],
    activity: { try: "Install VS Code, Node.js LTS and Git.", observe: "Run node -v and git --version in the terminal.", change: "Install ESLint and Prettier extensions.", explain: "Why is the integrated terminal useful?", evidence: "Screenshot of versions in Milestone 9 (Environment)." },
  },
  {
    slug: "ai-assistant", toolSlug: "openai-api", name: "StackVeya AI Learning Assistant", mode: "api-integrated", area: "ai",
    launchUrl: "/assistant", docsUrl: "https://platform.openai.com/docs",
    accountRequired: "required", cost: "Free to students; the institution pays for API usage.", providerSignIn: "Your StackVeya account",
    access: "editable", browserRequirements: "Any modern browser.",
    privacyNotes: "Your question is sent from the StackVeya server to OpenAI's API when you press Ask. The API key stays on the server. Do not include personal data or secrets.",
    limitations: "Only available when the administrator has configured OPENAI_API_KEY. Answers can be wrong — verify them.",
    fallback: "Use the written lessons, official documentation or ask your lecturer.",
    savedWhere: "Requests are logged in StackVeya for usage limits; record useful answers in your AI Usage Journal.",
    whatHappens: "Sends your question to the StackVeya server, which asks the configured AI model and returns hints.",
    tested: { status: "automated", note: "Schema and limits unit-tested; live answers need OPENAI_API_KEY." },
    stages: [2], milestones: ["documentation"],
    activity: { try: "Ask for hints on an error message.", observe: "Does it give hints before a full answer?", change: "Add the exact error and code to your question.", explain: "How did you check the answer?", evidence: "An AI Usage Journal entry." },
  },
  ...([
    ["google-ai-studio", "Google AI Studio", "ai", "https://aistudio.google.com/", "https://ai.google.dev/gemini-api/docs", "Free tier with usage limits; paid API usage for production.", "Google account", "Prompts and uploaded content are sent to Google. Check the current terms on whether free-tier data may be used to improve products; never paste secrets or personal data.", [2, 4], ["idea", "frontend"], "Generate a small prototype, then list what you would change before using it."],
    ["chatgpt", "ChatGPT", "ai", "https://chatgpt.com/", "https://help.openai.com", "Free plan with limits; paid plans available.", "OpenAI account (optional for basic use)", "Conversations are sent to OpenAI. Check data controls; never paste secrets or personal data.", [1, 2], ["idea", "requirements", "stories"], "Draft five user stories, then edit them yourself."],
    ["openai-playground", "OpenAI Playground", "ai", "https://platform.openai.com/playground", "https://platform.openai.com/docs", "Requires an API account; usage is billed per request.", "OpenAI platform account", "Prompts are sent to OpenAI's API under your account. Keep keys private; never put them in browser code.", [2], ["documentation"], "Compare one prompt with two different system instructions."],
    ["postman", "Postman", "services", "https://www.postman.com/", "https://learning.postman.com/docs/introduction/overview/", "Free plan for individuals; paid plans for teams.", "Postman account (web version); desktop app works without sign-in for basic use", "Requests you send go from Postman to your API. Do not store real credentials in shared collections.", [6], ["api", "api_testing"], "Create a collection with one success and one error test per endpoint."],
    ["supabase", "Supabase", "services", "https://supabase.com/dashboard", "https://supabase.com/docs", "Free plan with limits (projects may pause when inactive); paid plans available.", "Supabase account (GitHub or email)", "Your project data lives in your Supabase project. Never share the service-role key, and never put it in browser code or in StackVeya.", [5, 6], ["database", "backend"], "Create a table with RLS and prove two users only see their own rows."],
    ["vercel", "Vercel", "services", "https://vercel.com/dashboard", "https://vercel.com/docs", "Free Hobby plan for personal, non-commercial projects; paid plans for teams.", "Vercel account (GitHub recommended)", "Vercel builds and hosts your code from your Git repository. Set secrets as environment variables, not in code.", [9], ["deployment"], "Deploy your frontend and create a preview deployment from a branch."],
    ["render", "Render", "services", "https://dashboard.render.com/", "https://render.com/docs", "Free instance types with limits (free web services sleep when idle); paid plans available.", "Render account (GitHub recommended)", "Render runs your backend from your Git repository. Store secrets as environment variables.", [9], ["deployment"], "Deploy your Express API and call it from Postman."],
    ["dbdiagram", "dbdiagram.io", "design", "https://dbdiagram.io/", "https://dbml.dbdiagram.io/docs/", "Free plan; paid plans add private diagrams and features.", "Optional account to save diagrams", "Diagrams are stored by dbdiagram.io when saved.", [5], ["database"], "Draw your ERD and export it as an image."],
  ] as const).map(([slug, name, area, launchUrl, docsUrl, cost, signIn, privacy, stages, milestones, task]): ToolIntegration => ({
    slug, toolSlug: slug, name, mode: "external-launch", area, launchUrl, docsUrl,
    accountRequired: slug === "chatgpt" || slug === "dbdiagram" || slug === "postman" ? "optional" : "required", cost, providerSignIn: signIn,
    access: "editable", browserRequirements: "Any modern browser.",
    privacyNotes: `Opens ${new URL(launchUrl).hostname} in a new tab. ${privacy}`,
    limitations: `${name} is not embedded in StackVeya — it opens on the provider's own website.`,
    fallback: "Use the official documentation link if the site is unavailable.",
    savedWhere: `In your ${name} account.`,
    whatHappens: `Opens ${name} in a new tab.`, tested: tbd,
    stages: [...stages], milestones: [...milestones],
    activity: { try: `Open ${name} and sign in if required.`, observe: "Which features are free, and which need a paid plan?", change: task, explain: `When would you use ${name} in your project, and what are its limits?`, evidence: "A screenshot or exported file in the matching PBL milestone." },
  })),
  {
    slug: "supabase-studio-embed", toolSlug: "supabase", name: "Supabase Studio inside StackVeya", mode: "not-supported", area: "services",
    launchUrl: "https://supabase.com/dashboard", docsUrl: "https://supabase.com/docs/guides/database/overview",
    accountRequired: "required", cost: "—", access: "not-applicable", browserRequirements: "—",
    privacyNotes: "StackVeya never asks for your Supabase password or service-role key.",
    limitations: "Not embedded or proxied: Supabase Studio is a privileged admin console for your own project and must be used on supabase.com.",
    fallback: "Use “Open Supabase” (new tab) or the SQL sandbox for practice.", savedWhere: "—",
    whatHappens: "Nothing — this option is intentionally unavailable.", tested: { status: "automated", note: "No iframe origin for Supabase exists in the allowlist (unit-tested)." },
    stages: [5], milestones: ["database"],
    activity: { try: "—", observe: "—", change: "—", explain: "Why should an admin console not be embedded in another website?", evidence: "—" },
  },
];

export function integrationsForTool(toolSlug: string) { return toolIntegrations.filter(i => i.toolSlug === toolSlug && i.mode !== "not-supported"); }
export function getIntegration(slug: string) { return toolIntegrations.find(i => i.slug === slug); }

/** Tools that need installing locally (in addition to registry entries). Everything else defaults to "external-launch". */
const localInstallTools = new Set(["vscode", "git", "nodejs", "playwright", "cypress", "selenium", "webstorm", "cursor", "windsurf", "claude-code", "insomnia", "bruno", "jenkins", "mysql", "docker", "python", "django", "fastapi", "laravel"]);
const inStackVeyaTools: Record<string, IntegrationMode> = {
  figma: "embedded", postgresql: "browser-playground", react: "browser-playground", vite: "browser-playground",
  javascript: "browser-playground", nodejs: "browser-playground", express: "browser-playground", "openai-api": "api-integrated",
};

/** How a Tool Library entry can be tried. Every tool has exactly one primary access mode. */
export function toolAccessMode(toolSlug: string): IntegrationMode {
  if (inStackVeyaTools[toolSlug]) return inStackVeyaTools[toolSlug];
  if (localInstallTools.has(toolSlug)) return "local-install";
  return "external-launch";
}

/** Where on /playground a tool can be tried inside StackVeya, if anywhere. */
export function playgroundAnchorForTool(toolSlug: string): string | null {
  if (toolSlug === "figma") return "/playground#figma";
  if (toolSlug === "postgresql") return "/playground#sql";
  if (["react", "vite", "javascript", "nodejs", "express", "tailwind", "vscode"].includes(toolSlug)) return "/playground#code";
  return null;
}

/** Playground sections that support a PBL milestone (for links from the PBL Workspace). */
export function playgroundLinksForMilestone(milestoneKey: string): { href: string; label: string }[] {
  const links: { href: string; label: string }[] = [];
  const add = (href: string, label: string) => { if (!links.some(l => l.href === href)) links.push({ href, label }); };
  for (const i of toolIntegrations) {
    if (!i.milestones.includes(milestoneKey)) continue;
    if (i.slug === "stackblitz") add("/playground#code", "Code starters");
    if (i.slug === "figma") add("/playground#figma", "Figma preview");
    if (i.slug === "postgresql-sandbox") add("/playground#sql", "SQL sandbox");
  }
  return links;
}
