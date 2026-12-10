/** The recommended primary-tool and alternatives matrix from the lecturer's curriculum. */
export type MatrixRow = {
  area: string;
  stage: number;
  primary: string[];
  primaryReason: string;
  alternatives: { tool: string; chooseWhen: string }[];
  difference: string;
};

export const toolMatrix: MatrixRow[] = [
  { area: "Website Planning", stage: 1, primary: ["chatgpt"], primaryReason: "Accessible conversational assistant that is good at questioning ideas and drafting requirements and user stories.",
    alternatives: [{ tool: "claude", chooseWhen: "You want to paste long documents and get careful, structured feedback." }, { tool: "gemini", chooseWhen: "Your team works in Google Docs/Drive or you want answers grounded in current web information." }],
    difference: "All three are general AI assistants; they differ mainly in integrations, how they handle long inputs and writing style. Pick one, then compare when you need a second opinion." },
  { area: "Prompt Engineering", stage: 2, primary: ["chatgpt"], primaryReason: "Conversation history makes iterative refinement easy to practise.",
    alternatives: [{ tool: "openai-playground", chooseWhen: "You want to test system messages and model settings directly." }, { tool: "google-ai-studio", chooseWhen: "You want free experimentation with Gemini, structured output and app prototyping." }],
    difference: "ChatGPT is a consumer chat app; the Playground and AI Studio are developer consoles that expose system instructions and settings used when building AI features." },
  { area: "Wireframing", stage: 1, primary: ["figma"], primaryReason: "Industry standard with real-time collaboration and a free education plan.",
    alternatives: [{ tool: "balsamiq", chooseWhen: "You want very fast, sketch-style low-fidelity wireframes." }, { tool: "penpot", chooseWhen: "You prefer free, open-source tools or need self-hosting." }],
    difference: "Figma covers wireframes to high-fidelity prototypes; Balsamiq is intentionally low-fidelity; Penpot is the open-source option with CSS-like layout." },
  { area: "Code Editor", stage: 3, primary: ["vscode"], primaryReason: "Free, extensible and the most common editor in web development.",
    alternatives: [{ tool: "cursor", chooseWhen: "You are confident in VS Code and want deeper AI integration." }, { tool: "webstorm", chooseWhen: "You want a full IDE with powerful refactoring and have licence access." }],
    difference: "Cursor is built on VS Code with AI at its core; WebStorm is a heavier IDE with more built-in analysis." },
  { area: "AI Coding", stage: 4, primary: ["github-copilot"], primaryReason: "Integrated into VS Code and available to verified students through GitHub Education.",
    alternatives: [{ tool: "claude-code", chooseWhen: "You need an agent for multi-file tasks on a codebase you understand." }, { tool: "openai-codex", chooseWhen: "You want to delegate well-defined tasks and review the resulting changes." }, { tool: "windsurf", chooseWhen: "You want an AI-native editor with an agent built in." }],
    difference: "Copilot mainly suggests code as you type and answers questions; Claude Code, Codex and Windsurf's agent can plan and apply multi-step changes, which demands stronger review skills." },
  { area: "Frontend", stage: 4, primary: ["react"], primaryReason: "Largest ecosystem and job market; component model is widely transferable.",
    alternatives: [{ tool: "vue", chooseWhen: "You prefer HTML-like templates and a gentle learning curve." }, { tool: "angular", chooseWhen: "You want a complete, opinionated TypeScript framework for large apps." }, { tool: "svelte", chooseWhen: "You want minimal boilerplate and small bundles." }],
    difference: "React is a UI library you combine with other tools; Angular is a full framework; Vue sits between; Svelte compiles components away at build time." },
  { area: "Styling", stage: 4, primary: ["tailwind"], primaryReason: "Fast, consistent custom designs with responsive utilities.",
    alternatives: [{ tool: "bootstrap", chooseWhen: "You need ready-made components quickly and a standard look is fine." }, { tool: "material-ui", chooseWhen: "You are building a React dashboard and want production-ready components." }],
    difference: "Tailwind gives building blocks for your own design; Bootstrap and MUI give finished components with their own visual style." },
  { area: "Database", stage: 5, primary: ["postgresql"], primaryReason: "Powerful, free, standards-compliant relational database widely hosted.",
    alternatives: [{ tool: "mysql", chooseWhen: "Your hosting, course or framework (often PHP/Laravel) expects MySQL." }, { tool: "mongodb", chooseWhen: "Your data is document-shaped and changes structure often." }, { tool: "sqlite", chooseWhen: "You are learning SQL locally or building a small single-user app." }],
    difference: "PostgreSQL and MySQL are client–server relational databases; SQLite is a single file; MongoDB stores flexible documents rather than tables." },
  { area: "Database Management", stage: 5, primary: ["supabase"], primaryReason: "Hosted PostgreSQL plus auth, storage and row-level security in one platform.",
    alternatives: [{ tool: "neon", chooseWhen: "You only need hosted PostgreSQL with branching." }, { tool: "firebase", chooseWhen: "You want a real-time NoSQL platform with Google services." }],
    difference: "Supabase and Neon are PostgreSQL-based; Firebase uses NoSQL Firestore with its own security rules." },
  { area: "Backend", stage: 6, primary: ["nodejs", "express"], primaryReason: "Same language as the frontend and a minimal framework that shows how servers work.",
    alternatives: [{ tool: "django", chooseWhen: "Your team prefers Python and wants a built-in admin and auth." }, { tool: "fastapi", chooseWhen: "You want a Python API with automatic docs and validation." }, { tool: "laravel", chooseWhen: "Your team knows PHP or targets PHP hosting." }],
    difference: "Express is minimal and unopinionated; Django and Laravel are batteries-included; FastAPI focuses on typed, documented APIs." },
  { area: "API Testing", stage: 6, primary: ["postman"], primaryReason: "Industry standard for sending, organising and testing API requests.",
    alternatives: [{ tool: "insomnia", chooseWhen: "You want a lighter, simpler interface." }, { tool: "bruno", chooseWhen: "You want collections stored as files in Git without an account." }],
    difference: "All three send HTTP requests; they differ in collaboration model, storage (cloud vs files) and interface weight." },
  { area: "Version Control", stage: 3, primary: ["github"], primaryReason: "Largest platform, student benefits and integration with deployment tools.",
    alternatives: [{ tool: "gitlab", chooseWhen: "Your institution uses GitLab or you want built-in CI/CD and self-hosting." }, { tool: "bitbucket", chooseWhen: "Your team plans work in Jira." }],
    difference: "All host Git repositories; they differ in integrations (GitHub Actions, GitLab CI, Jira) and community size." },
  { area: "Testing", stage: 8, primary: ["playwright"], primaryReason: "Tests all major browser engines with auto-waiting and excellent debugging tools.",
    alternatives: [{ tool: "cypress", chooseWhen: "You prefer an interactive runner with time-travel debugging." }, { tool: "selenium", chooseWhen: "Your team writes tests in Java, Python or C#." }],
    difference: "Playwright and Cypress are modern JavaScript-first tools; Selenium is older, language-agnostic and based on WebDriver." },
  { area: "Deployment", stage: 9, primary: ["vercel", "render"], primaryReason: "Vercel serves frontends globally; Render runs backend services and PostgreSQL. Both deploy from GitHub.",
    alternatives: [{ tool: "netlify", chooseWhen: "You want an alternative frontend host with built-in forms." }, { tool: "railway", chooseWhen: "You want backend, database and services together in one project view." }],
    difference: "Vercel and Netlify specialise in frontends; Render and Railway run long-running servers and databases." },
  { area: "CI/CD", stage: 10, primary: ["github-actions"], primaryReason: "Built into GitHub with a large marketplace of reusable steps.",
    alternatives: [{ tool: "gitlab-ci", chooseWhen: "Your code is on GitLab." }, { tool: "jenkins", chooseWhen: "Your organisation self-hosts and needs full control." }],
    difference: "GitHub Actions and GitLab CI are integrated with their platforms; Jenkins is a standalone server you maintain." },
  { area: "Monitoring", stage: 10, primary: ["sentry"], primaryReason: "Simple setup for React and Node error tracking with a free developer tier.",
    alternatives: [{ tool: "datadog", chooseWhen: "You need full observability (metrics, logs, traces) at scale." }, { tool: "new-relic", chooseWhen: "You want full-stack monitoring with a generous free tier." }],
    difference: "Sentry focuses on errors and performance in your code; Datadog and New Relic cover infrastructure and full observability." },
];
