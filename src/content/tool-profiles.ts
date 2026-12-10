import type { QuizQuestion } from "@/content/types";

/**
 * Extra teaching material for every PRIMARY tool in the lecturer's matrix
 * (plus TypeScript, Stage 10's primary). Combined with tools-guided.ts this
 * gives each primary tool: what/why/when, core concepts, docs, activity,
 * expected output and a knowledge check.
 */
export type ToolProfile = {
  docsUrl: string;
  docsLabel: string;
  concepts: { term: string; explanation: string }[];
  expectedOutput: string;
  quiz: QuizQuestion[];
};

export const toolProfiles: Record<string, ToolProfile> = {
  chatgpt: {
    docsUrl: "https://help.openai.com", docsLabel: "OpenAI Help Center",
    concepts: [
      { term: "Prompt", explanation: "The instruction you type. Better context and constraints give better answers." },
      { term: "Conversation context", explanation: "Earlier messages in the same chat are remembered, so you can refine an answer step by step." },
      { term: "Hallucination", explanation: "A confident answer that is wrong or invented. Always verify facts, APIs and code." },
    ],
    expectedOutput: "A draft list of requirements and user stories that you have edited and justified yourself, with the prompt recorded in your AI Usage Journal.",
    quiz: [
      { question: "What should you do with user stories ChatGPT drafts for your project?", options: ["Submit them unchanged", "Review, edit and keep only those that match your real requirements", "Ask it to grade them", "Delete them"], answer: 1, explanation: "AI drafts are a starting point; the requirements are your team's decision." },
      { question: "Which should never be pasted into ChatGPT?", options: ["A description of your idea", "An error message", "Your database password or API key", "A user story"], answer: 2, explanation: "Secrets and personal data must never be shared with AI tools." },
    ],
  },
  figma: {
    docsUrl: "https://help.figma.com", docsLabel: "Figma Help Center",
    concepts: [
      { term: "Frame", explanation: "A container representing a screen (for example a 390px phone or 1440px desktop)." },
      { term: "Auto layout", explanation: "Makes elements stack and resize like CSS Flexbox, so designs adapt to content." },
      { term: "Components", explanation: "Reusable design elements (a button, a card). Change the main component and every copy updates." },
      { term: "Prototype", explanation: "Links between frames that let you click through a flow before any code exists." },
    ],
    expectedOutput: "Mobile and desktop wireframes for your key pages, linked into a clickable user flow, shared as a Figma link.",
    quiz: [
      { question: "Which Figma feature behaves most like CSS Flexbox?", options: ["Frames", "Auto layout", "Comments", "Plugins"], answer: 1, explanation: "Auto layout arranges children in a row or column with spacing, like Flexbox." },
      { question: "What is a low-fidelity wireframe for?", options: ["Final colours", "Agreeing layout and content before styling", "Generating backend code", "Hosting the site"], answer: 1, explanation: "Low fidelity keeps discussion on structure, not visual polish." },
    ],
  },
  vscode: {
    docsUrl: "https://code.visualstudio.com/docs", docsLabel: "VS Code documentation",
    concepts: [
      { term: "Workspace", explanation: "The project folder you open. Settings and extensions can apply per workspace." },
      { term: "Integrated terminal", explanation: "A command line inside the editor for npm, Git and running servers." },
      { term: "Extensions", explanation: "Add-ons such as Prettier, ESLint and GitLens that add language support and tools." },
      { term: "Command Palette", explanation: "Ctrl/Cmd + Shift + P: search and run any editor command." },
    ],
    expectedOutput: "A configured editor with Prettier, ESLint and Git working, and a running local project.",
    quiz: [
      { question: "Which shortcut opens the Command Palette?", options: ["Ctrl/Cmd + Shift + P", "Ctrl/Cmd + S", "F5", "Ctrl/Cmd + Z"], answer: 0, explanation: "The Command Palette gives access to every command." },
      { question: "Where do you run `npm run dev` inside VS Code?", options: ["Settings", "Integrated terminal", "Extensions view", "Explorer"], answer: 1, explanation: "The integrated terminal runs commands in your project folder." },
    ],
  },
  "github-copilot": {
    docsUrl: "https://docs.github.com/en/copilot", docsLabel: "GitHub Copilot documentation",
    concepts: [
      { term: "Inline suggestion", explanation: "Grey ghost text proposing code as you type. Tab accepts; read it first." },
      { term: "Copilot Chat", explanation: "Ask questions about selected code, request explanations or tests." },
      { term: "Context", explanation: "Copilot uses open files and nearby code. Clear names and comments improve suggestions." },
    ],
    expectedOutput: "A function you wrote, an AI-suggested alternative, and a short written comparison of which is better and why.",
    quiz: [
      { question: "What is the safest way to use a Copilot suggestion?", options: ["Accept everything quickly", "Read it, understand it, test it and then keep or change it", "Never test it", "Copy it into other projects"], answer: 1, explanation: "You are responsible for every line you submit." },
      { question: "When is it sensible to turn Copilot off?", options: ["When practising a new concept you need to learn", "When writing tests", "Always", "Never"], answer: 0, explanation: "Writing it yourself first builds understanding." },
    ],
  },
  react: {
    docsUrl: "https://react.dev/learn", docsLabel: "React — Learn",
    concepts: [
      { term: "JSX", explanation: "HTML-like syntax inside JavaScript that describes what a component renders." },
      { term: "Props", explanation: "Inputs passed from a parent component, read-only inside the child." },
      { term: "State (useState)", explanation: "Data that changes over time; updating it re-renders the component." },
      { term: "Effects (useEffect)", explanation: "Code that runs after render, for example fetching data from your API." },
    ],
    expectedOutput: "Reusable components (navigation, card, form) rendering data from an array or API, working on mobile and desktop.",
    quiz: [
      { question: "Where should data that changes when a user types live?", options: ["In a CSS file", "In component state", "In props only", "In the HTML file"], answer: 1, explanation: "State holds changing data and triggers re-renders." },
      { question: "What must each item rendered with .map() have?", options: ["A stable key", "An id attribute", "A class", "A style"], answer: 0, explanation: "Keys help React track list items between renders." },
    ],
  },
  tailwind: {
    docsUrl: "https://tailwindcss.com/docs", docsLabel: "Tailwind CSS documentation",
    concepts: [
      { term: "Utility classes", explanation: "Small single-purpose classes (p-4, flex, text-lg) combined in markup." },
      { term: "Responsive prefixes", explanation: "md:, lg: apply styles from a breakpoint upwards (mobile-first)." },
      { term: "Theme", explanation: "Central design tokens (colours, spacing, fonts) your classes use." },
      { term: "State variants", explanation: "hover:, focus:, disabled: style interactive states." },
    ],
    expectedOutput: "A responsive layout using your project's colour tokens, with visible focus states.",
    quiz: [
      { question: "What does `md:grid-cols-3` mean?", options: ["Three columns on all screens", "Three columns from the medium breakpoint upwards", "Three columns only on phones", "Medium-sized columns"], answer: 1, explanation: "Tailwind is mobile-first; prefixes apply at that size and above." },
      { question: "Why learn plain CSS Flexbox and Grid first?", options: ["Tailwind doesn't support them", "So you understand what the utility classes actually do", "It is faster", "It isn't necessary"], answer: 1, explanation: "Utilities are shortcuts for CSS properties." },
    ],
  },
  postgresql: {
    docsUrl: "https://www.postgresql.org/docs/current/tutorial.html", docsLabel: "PostgreSQL tutorial",
    concepts: [
      { term: "Table, row, column", explanation: "Tables hold records (rows); columns are typed attributes." },
      { term: "Primary and foreign keys", explanation: "A primary key identifies a row; a foreign key references another table's primary key." },
      { term: "Constraints", explanation: "NOT NULL, UNIQUE, CHECK and FOREIGN KEY rules the database enforces for you." },
      { term: "JOIN", explanation: "Combines related rows from several tables in one query." },
    ],
    expectedOutput: "A normalised schema with keys and constraints, created in PostgreSQL, plus CRUD and JOIN queries saved in your repository.",
    quiz: [
      { question: "Which constraint stops two users registering with the same email?", options: ["CHECK", "UNIQUE", "DEFAULT", "INDEX only"], answer: 1, explanation: "UNIQUE rejects duplicate values." },
      { question: "How should user input be placed in SQL queries?", options: ["String concatenation", "Parameterised queries", "Inside comments", "It doesn't matter"], answer: 1, explanation: "Parameters prevent SQL injection." },
    ],
  },
  supabase: {
    docsUrl: "https://supabase.com/docs", docsLabel: "Supabase documentation",
    concepts: [
      { term: "Project", explanation: "Your hosted PostgreSQL database plus Auth, Storage and APIs." },
      { term: "Row Level Security (RLS)", explanation: "Database policies deciding which rows each signed-in user can read or change." },
      { term: "Publishable key vs secret key", explanation: "The publishable key can be used in the browser; secret/service keys must stay on the server." },
      { term: "Auth", explanation: "Sign-up, sign-in and sessions; auth.uid() identifies the current user in policies." },
    ],
    expectedOutput: "A Supabase project with your tables, RLS enabled and tested with two accounts, connected to your app.",
    quiz: [
      { question: "Which key must never appear in frontend code?", options: ["Project URL", "Publishable key", "Service role / secret key", "Anon key used with RLS"], answer: 2, explanation: "Secret keys bypass RLS and must stay server-side." },
      { question: "What does RLS protect?", options: ["CSS files", "Which database rows each user can access", "Build speed", "Domain names"], answer: 1, explanation: "Policies run inside the database for every query." },
    ],
  },
  nodejs: {
    docsUrl: "https://nodejs.org/en/learn", docsLabel: "Node.js — Learn",
    concepts: [
      { term: "Runtime", explanation: "Node.js runs JavaScript outside the browser, on your computer or a server." },
      { term: "npm and package.json", explanation: "package.json lists dependencies and scripts; npm installs and runs them." },
      { term: "Modules", explanation: "Code split into files that import/export functions." },
      { term: "Async I/O", explanation: "Network and database calls don't block; use async/await." },
    ],
    expectedOutput: "Node.js LTS installed, a project initialised with package.json and scripts that run.",
    quiz: [
      { question: "Which file lists a Node project's dependencies?", options: ["index.html", "package.json", ".gitignore", "README.md"], answer: 1, explanation: "package.json records dependencies and scripts." },
      { question: "Which Node version should students install?", options: ["The newest experimental build", "The current LTS release", "Any version", "Version 1"], answer: 1, explanation: "LTS versions are stable and supported." },
    ],
  },
  express: {
    docsUrl: "https://expressjs.com/en/starter/installing.html", docsLabel: "Express getting started",
    concepts: [
      { term: "Route", explanation: "An HTTP method plus a path (GET /api/bookings) mapped to a handler." },
      { term: "Middleware", explanation: "Functions that run before handlers: parse JSON, check auth, log requests." },
      { term: "req and res", explanation: "req holds the incoming request; res sends the response and status code." },
      { term: "Error handler", explanation: "Central middleware that turns failures into safe responses." },
    ],
    expectedOutput: "A REST API with CRUD routes, validation, authorisation middleware and a central error handler, tested in Postman.",
    quiz: [
      { question: "Which method should update part of a booking?", options: ["GET", "PATCH", "DELETE", "OPTIONS"], answer: 1, explanation: "PATCH applies a partial update." },
      { question: "Where should you check that a user may delete a record?", options: ["Only in the React UI", "In server-side middleware or the handler", "In CSS", "Nowhere"], answer: 1, explanation: "Authorisation must be enforced on the server." },
    ],
  },
  postman: {
    docsUrl: "https://www.postman.com/learn/", docsLabel: "Postman Learning Hub",
    concepts: [
      { term: "Request", explanation: "Method, URL, headers and body sent to an API." },
      { term: "Collection", explanation: "A saved group of requests for a project, shareable with the team." },
      { term: "Environment variables", explanation: "Values such as {{baseUrl}} so the same requests work locally and in production." },
      { term: "Tests", explanation: "Scripts that check status codes and response data automatically." },
    ],
    expectedOutput: "An exported Postman collection testing success, validation-error and permission-error cases for each resource.",
    quiz: [
      { question: "Why use an environment variable for the base URL?", options: ["It looks nicer", "To switch between local and deployed APIs without editing each request", "Postman requires it", "To hide the API"], answer: 1, explanation: "Environments make collections reusable." },
      { question: "Which cases should your API tests include?", options: ["Only success", "Success and failure cases such as invalid input and missing permission", "Only failures", "None"], answer: 1, explanation: "Good tests prove the API rejects bad requests too." },
    ],
  },
  github: {
    docsUrl: "https://docs.github.com/en/get-started/start-your-journey/git-and-github-learning-resources", docsLabel: "GitHub learning resources",
    concepts: [
      { term: "Repository", explanation: "Your project's code and history, hosted online." },
      { term: "Branch", explanation: "A separate line of work so main stays stable." },
      { term: "Pull request", explanation: "A request to merge a branch, reviewed by teammates." },
      { term: "Issues", explanation: "Tracked tasks and bugs, linkable to commits and pull requests." },
    ],
    expectedOutput: "A team repository with README, .gitignore, protected main branch and merged pull requests from every member.",
    quiz: [
      { question: "What is the difference between Git and GitHub?", options: ["None", "Git tracks history locally; GitHub hosts repositories and adds collaboration", "GitHub is a code editor", "Git is a website"], answer: 1, explanation: "Git is the tool; GitHub is a hosting and collaboration platform." },
      { question: "Why work on a branch?", options: ["It is faster", "To develop safely without breaking main and to enable review", "GitHub requires it", "To hide code"], answer: 1, explanation: "Branches isolate work until it is reviewed." },
    ],
  },
  playwright: {
    docsUrl: "https://playwright.dev/docs/intro", docsLabel: "Playwright documentation",
    concepts: [
      { term: "Test and expect", explanation: "test() defines a scenario; expect() asserts what should be true." },
      { term: "Locators", explanation: "getByRole, getByLabel find elements the way users perceive them." },
      { term: "Auto-waiting", explanation: "Playwright waits for elements to be ready, reducing flaky tests." },
      { term: "Trace viewer", explanation: "A recording of a failed test showing every step." },
    ],
    expectedOutput: "Automated end-to-end tests of your main user journeys passing in at least one browser, with the HTML report saved as evidence.",
    quiz: [
      { question: "Which locator is most robust?", options: ["A long CSS path", "getByRole('button', { name: 'Book' })", "An XPath index", "A random class name"], answer: 1, explanation: "Role-based locators match how users and assistive tech see the page." },
      { question: "What does an end-to-end test check?", options: ["One function", "A complete user journey through the real UI", "Code formatting", "Database indexes"], answer: 1, explanation: "E2E tests drive the app like a user." },
    ],
  },
  vercel: {
    docsUrl: "https://vercel.com/docs", docsLabel: "Vercel documentation",
    concepts: [
      { term: "Git integration", explanation: "Every push to GitHub triggers a build and deployment." },
      { term: "Preview deployment", explanation: "Each branch or pull request gets its own URL for review." },
      { term: "Environment variables", explanation: "Configured per environment in the dashboard; never committed." },
    ],
    expectedOutput: "Your frontend live on an https:// URL that redeploys when you push to main.",
    quiz: [
      { question: "What happens when you push a branch connected to Vercel?", options: ["Nothing", "A preview deployment is created", "Production is deleted", "The domain changes"], answer: 1, explanation: "Branches get preview URLs." },
      { question: "Where should the production API URL be configured?", options: ["Hard-coded in components", "As an environment variable in Vercel", "In the README only", "In package.json"], answer: 1, explanation: "Environment variables keep configuration out of code." },
    ],
  },
  render: {
    docsUrl: "https://render.com/docs", docsLabel: "Render documentation",
    concepts: [
      { term: "Web service", explanation: "A long-running server such as your Express API." },
      { term: "Build and start commands", explanation: "How Render installs dependencies and starts your server." },
      { term: "Managed PostgreSQL", explanation: "A hosted database with a connection string for your backend." },
      { term: "Sleeping free instances", explanation: "Free services may pause when idle, so the first request can be slow." },
    ],
    expectedOutput: "Your API deployed with environment variables, reachable from Postman and your frontend.",
    quiz: [
      { question: "Why might the first request to a free Render service be slow?", options: ["Bad code", "The free instance was sleeping and had to start", "DNS is broken", "Postman is slow"], answer: 1, explanation: "Free instances spin down when idle." },
      { question: "Where does the database connection string belong?", options: ["React code", "Render environment variables for the backend", "Public GitHub README", "Browser localStorage"], answer: 1, explanation: "Secrets stay in server-side configuration." },
    ],
  },
  "github-actions": {
    docsUrl: "https://docs.github.com/en/actions", docsLabel: "GitHub Actions documentation",
    concepts: [
      { term: "Workflow", explanation: "A YAML file in .github/workflows describing automated jobs." },
      { term: "Trigger (on)", explanation: "Events that start a workflow, such as push or pull_request." },
      { term: "Job and steps", explanation: "Jobs run on a machine; steps run commands or reusable actions." },
      { term: "Secrets", explanation: "Encrypted values available to workflows without appearing in code." },
    ],
    expectedOutput: "A CI workflow that installs, lints, tests and builds on every pull request, with a visible passing check.",
    quiz: [
      { question: "Where do workflow files live?", options: ["src/workflows", ".github/workflows", "public/", "node_modules"], answer: 1, explanation: "GitHub reads YAML files from .github/workflows." },
      { question: "What is CI for?", options: ["Designing logos", "Automatically checking every change before merging", "Hosting databases", "Writing user stories"], answer: 1, explanation: "Continuous integration catches problems early." },
    ],
  },
  sentry: {
    docsUrl: "https://docs.sentry.io", docsLabel: "Sentry documentation",
    concepts: [
      { term: "DSN", explanation: "The project identifier the SDK uses to send events (configure via environment variable)." },
      { term: "Issue", explanation: "Grouped occurrences of the same error with stack traces." },
      { term: "Release", explanation: "Links errors to the deployed version and commit." },
      { term: "Data scrubbing", explanation: "Remove personal data before events leave the app." },
    ],
    expectedOutput: "Sentry connected to your deployed app, with one captured test error and personal data scrubbing reviewed.",
    quiz: [
      { question: "What does Sentry help you find?", options: ["Design inspiration", "Errors real users hit in production", "Domain names", "Wireframes"], answer: 1, explanation: "It reports production errors with context." },
      { question: "What must you avoid sending to Sentry?", options: ["Stack traces", "Release names", "Passwords and unnecessary personal data", "Browser names"], answer: 2, explanation: "Monitoring must respect privacy." },
    ],
  },
  typescript: {
    docsUrl: "https://www.typescriptlang.org/docs/", docsLabel: "TypeScript documentation",
    concepts: [
      { term: "Type annotation", explanation: "Declaring what a value should be: name: string." },
      { term: "Interface / type", explanation: "Describes the shape of objects such as API responses." },
      { term: "Type checking", explanation: "tsc reports mistakes before the code runs." },
    ],
    expectedOutput: "Key components and API calls typed, with `tsc --noEmit` passing in CI.",
    quiz: [
      { question: "When does TypeScript catch type errors?", options: ["Only in production", "At compile/type-check time, before running", "Never", "Only in the browser"], answer: 1, explanation: "Type checking happens before execution." },
      { question: "Is TypeScript a different runtime from JavaScript?", options: ["Yes", "No, it compiles to JavaScript", "It only runs on servers", "It replaces HTML"], answer: 1, explanation: "TypeScript is compiled to plain JavaScript." },
    ],
  },
};

const beginner = new Set(["html5", "css3", "javascript", "chatgpt", "claude", "gemini", "microsoft-copilot", "perplexity", "notion", "trello", "miro", "figjam", "whimsical", "drawio", "figma", "balsamiq", "canva", "vscode", "notepad-plus-plus", "chrome", "firefox", "edge", "live-server", "prettier", "error-lens", "auto-rename-tag", "git", "github", "github-desktop", "npm", "bootstrap", "tailwind", "sqlite", "postman", "thunder-client", "vercel", "netlify", "github-pages", "lovable", "bolt-new", "v0", "replit", "wix-ai", "framer-ai", "lighthouse", "chrome-devtools", "firefox-devtools", "dbdiagram", "lucide", "google-ai-studio", "react", "nodejs", "supabase", "render", "fetch-api"]);
const advanced = new Set(["kubernetes", "terraform", "jenkins", "grafana", "prometheus", "opentelemetry", "datadog", "new-relic", "burp-suite", "sonarqube", "cockroachdb", "oracle", "keycloak", "cognito", "aws", "azure", "gcp", "k6", "jmeter", "langsmith", "promptfoo", "flowise", "langflow", "aider", "claude-code", "openai-codex", "spring-boot", "aspnet-core", "go", "gin", "nestjs", "typeorm", "redis", "planetscale", "chromatic", "anthropic-console", "sql-server", "redux-toolkit", "flyio", "digitalocean", "snyk", "owasp-zap"]);

export type ToolLevel = "beginner" | "intermediate" | "advanced";
export function toolLevel(slug: string): ToolLevel {
  return beginner.has(slug) ? "beginner" : advanced.has(slug) ? "advanced" : "intermediate";
}
