export type VideoLesson = {
  slug: string;
  title: string;
  stage: number;
  /**
   * Ordered candidate IDs from video-resources.ts: the first is the primary video,
   * the rest are alternates the learner can switch to. Only verified, embeddable
   * candidates are played. Empty = "No currently verified embeddable video".
   */
  videoIds: string[];
  /** Official written resources, always shown so no lesson depends on video alone. */
  officialResources: { label: string; url: string }[];
  objectives: string[];
  description: string;
  steps: string[];
  takeaways: string[];
  activity: string;
  relatedTools: string[];
  next?: string;
};

export const videos: VideoLesson[] = [
  { slug: "chatgpt-website-planning", title: "Introduction to ChatGPT for Website Planning", stage: 1, videoIds: ["helena-liu-user-stories-chatgpt", "ms365-prompting-101"], officialResources: [{ label: "OpenAI Help Center — using ChatGPT", url: "https://help.openai.com" }],
    objectives: ["Use ChatGPT to question a website idea", "Draft user stories with acceptance criteria", "Decide what to keep and what to reject"],
    description: "A walkthrough of turning a vague idea (\"a booking website for consultations\") into objectives, users and draft user stories using ChatGPT as a thinking partner.",
    steps: ["Give ChatGPT a requirements-analyst role.", "Describe the idea in two sentences.", "Ask for questions you have not answered.", "Ask for five user stories with acceptance criteria.", "Edit them yourself and remove anything out of scope."],
    takeaways: ["AI is a thinking partner, not the decision maker", "Acceptance criteria make stories testable", "Write a 'not in scope' list"],
    activity: "Repeat the process for your own project and save three edited user stories.", relatedTools: ["chatgpt", "claude", "notion"], next: "figma-wireframing" },
  { slug: "better-prompts", title: "How to Write Better Prompts", stage: 2, videoIds: ["ms365-prompting-101", "helena-liu-user-stories-chatgpt"], officialResources: [{ label: "OpenAI prompt engineering guide", url: "https://platform.openai.com/docs/guides/prompt-engineering" }],
    objectives: ["Apply role, context, task, constraints and format", "Refine prompts iteratively", "Spot unreliable answers"],
    description: "Shows the same request written three ways and compares the answers, then demonstrates iterative refinement for a debugging problem.",
    steps: ["Start with a weak prompt and note the problems in the answer.", "Add role and context.", "Add constraints and output format.", "Iterate using the actual error message.", "Verify the final answer against documentation."],
    takeaways: ["Specific context beats clever wording", "One task per prompt", "Always verify"],
    activity: "Rewrite \"make me a login page\" into a strong prompt and improve it twice.", relatedTools: ["chatgpt", "openai-playground", "google-ai-studio"], next: "google-ai-studio-intro" },
  { slug: "google-ai-studio-intro", title: "Introduction to Google AI Studio", stage: 2, videoIds: ["dan-vega-ai-studio-build", "metics-ai-studio-firebase"], officialResources: [{ label: "Google AI Studio Build mode documentation", url: "https://ai.google.dev/gemini-api/docs/aistudio-build-mode" }],
    objectives: ["Navigate Google AI Studio", "Write a system instruction", "Compare outputs from different settings"],
    description: "A tour of Google AI Studio: chat prompts, system instructions, model settings and exporting code for the Gemini API.",
    steps: ["Sign in at aistudio.google.com.", "Write a system instruction for a tutoring assistant.", "Test three student questions.", "Change a setting and compare.", "View the generated API code (keep keys server-side)."],
    takeaways: ["System instructions shape every answer", "Developer consoles expose settings the chat app hides"],
    activity: "Design a tutor that gives hints before answers and test it with three questions.", relatedTools: ["google-ai-studio", "openai-playground"], next: "google-ai-studio-frontend" },
  { slug: "google-ai-studio-frontend", title: "Building a Frontend Interface Using Google AI Studio", stage: 4, videoIds: ["metics-ai-studio-firebase", "dan-vega-ai-studio-build"], officialResources: [{ label: "Google AI Studio Build mode documentation", url: "https://ai.google.dev/gemini-api/docs/aistudio-build-mode" }],
    objectives: ["Generate an interface prototype from a description", "Read and evaluate generated code", "Rebuild the useful parts as your own React components"],
    description: "Generates a booking-page prototype in Google AI Studio, reviews the code for structure, accessibility and hard-coded data, then rebuilds the form in a Vite React project.",
    steps: ["Describe the interface with requirements from your wireframe.", "Run the prototype and test it on a narrow screen.", "List the components and state in the generated code.", "Note problems (accessibility, duplication, fake data).", "Rebuild one component yourself and record it in your AI Usage Journal."],
    takeaways: ["Google AI Studio is for prototyping; React is the framework you maintain", "Generated code needs review", "Rebuild to understand"],
    activity: "Generate a prototype, then rebuild its main form as your own validated React component.", relatedTools: ["google-ai-studio", "react", "v0", "vite"], next: "react-intro" },
  { slug: "figma-wireframing", title: "Introduction to Figma Wireframing", stage: 1, videoIds: ["ajsmart-figma-24min", "ajsmart-figma-redesign"], officialResources: [{ label: "Figma Help Center", url: "https://help.figma.com" }],
    objectives: ["Create mobile and desktop frames", "Wireframe with simple shapes and labels", "Link frames into a prototype"],
    description: "Builds a low-fidelity wireframe of a home page and booking page, then links them into a clickable flow.",
    steps: ["Create a Figma design file.", "Add phone and desktop frames.", "Block out header, content and footer.", "Label every element.", "Link frames in Prototype mode and share."],
    takeaways: ["Structure before style", "Every user story needs a screen"],
    activity: "Wireframe your two most important pages for mobile and desktop.", relatedTools: ["figma", "balsamiq", "penpot"], next: "better-prompts" },
  { slug: "vscode-setup", title: "Setting Up VS Code", stage: 3, videoIds: ["vscode-official-15min"], officialResources: [{ label: "VS Code — Getting started", url: "https://code.visualstudio.com/docs" }],
    objectives: ["Install VS Code and Node.js", "Add essential extensions", "Use the integrated terminal"],
    description: "Installs VS Code, Node.js and Git, adds Prettier, ESLint, Error Lens and GitLens, and creates a first Vite project.",
    steps: ["Install VS Code, Node.js LTS and Git.", "Install extensions and enable Format on Save.", "Open the terminal and check versions.", "Create a Vite React project.", "Run npm run dev."],
    takeaways: ["Check installs with version commands", "Format on save keeps code consistent"],
    activity: "Set up your environment and run a Vite project locally.", relatedTools: ["vscode", "nodejs", "prettier", "eslint"], next: "git-github" },
  { slug: "react-intro", title: "Introduction to React", stage: 4, videoIds: ["fireship-react-100s", "fcc-react-course-2022"], officialResources: [{ label: "React — Learn (official)", url: "https://react.dev/learn" }],
    objectives: ["Explain components, props and state", "Create and reuse a component", "Render a list"],
    description: "Explains why React uses components and builds a Card component rendered from an array.",
    steps: ["Explore a Vite React project.", "Create Card.jsx.", "Pass props.", "Add state with useState.", "Render a list with map() and keys."],
    takeaways: ["Components are functions returning UI", "Props in, state inside"],
    activity: "Build a ProductCard and render five from an array.", relatedTools: ["react", "vite", "javascript"], next: "tailwind-intro" },
  { slug: "tailwind-intro", title: "Introduction to Tailwind CSS", stage: 4, videoIds: ["fireship-tailwind-100s", "fcc-tailwind-course"], officialResources: [{ label: "Tailwind CSS documentation", url: "https://tailwindcss.com/docs" }],
    objectives: ["Install Tailwind in Vite", "Style with utilities", "Make layouts responsive"],
    description: "Tailwind CSS is a utility-first CSS framework: instead of writing a separate stylesheet, you style elements with small classes such as p-4, rounded-xl and md:grid-cols-2. This lesson styles a responsive card grid and shows how breakpoint prefixes and theme colours work in Tailwind v4.",
    steps: ["Install Tailwind in your Vite project by following the official Tailwind v4 guide (it uses @import \"tailwindcss\" in your CSS).", "Style one card with spacing (p-6), rounded corners, a border and text colours.", "Put three cards in a grid that is one column on phones (grid gap-4).", "Add md: and lg: variants so the grid becomes two and then three columns on wider screens.", "Define your brand colours once with @theme and use them as classes such as bg-brand."],
    takeaways: ["Learn CSS first, then Tailwind", "Mobile-first with responsive prefixes"],
    activity: "Build a three-column grid that collapses to one column on phones.", relatedTools: ["tailwind", "css3", "tailwind-intellisense"], next: "postgresql-intro" },
  { slug: "postgresql-intro", title: "Understanding PostgreSQL", stage: 5, videoIds: ["fcc-postgresql-course", "supabase-getting-started"], officialResources: [{ label: "PostgreSQL tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html" }, { label: "Supabase documentation", url: "https://supabase.com/docs" }],
    objectives: ["Explain tables, rows and keys", "Create tables with constraints", "Run CRUD queries"],
    description: "Uses the Supabase SQL editor to create two related tables and run INSERT, SELECT with JOIN, UPDATE and DELETE.",
    steps: ["Create a Supabase project.", "Create a table with a primary key.", "Add a related table with a foreign key.", "Insert sample rows.", "Query with JOIN."],
    takeaways: ["Constraints protect data", "Foreign keys link tables"],
    activity: "Create two related tables for your project and write a JOIN query.", relatedTools: ["postgresql", "supabase", "pgadmin"], next: "create-erd" },
  { slug: "create-erd", title: "Creating an ERD", stage: 5, videoIds: ["generalist-erd-explained", "fcc-postgresql-course"], officialResources: [{ label: "dbdiagram.io", url: "https://dbdiagram.io" }],
    objectives: ["Identify entities and relationships", "Show cardinality", "Export an ERD"],
    description: "Turns requirements into entities and draws an ERD in dbdiagram.io, including a many-to-many join table.",
    steps: ["Underline nouns in requirements.", "Define tables and keys in dbdiagram.io.", "Add relationships.", "Resolve many-to-many with a join table.", "Export the diagram."],
    takeaways: ["Nouns become entities", "M:N needs a join table"],
    activity: "Draw your project's ERD and add it to your PBL Workspace.", relatedTools: ["dbdiagram", "drawio", "lucidchart"], next: "node-express-intro" },
  { slug: "node-express-intro", title: "Introduction to Node.js and Express", stage: 6, videoIds: ["fcc-node-express-backend"], officialResources: [{ label: "Express getting started", url: "https://expressjs.com/en/starter/installing.html" }],
    objectives: ["Create an Express server", "Define REST routes", "Handle JSON and errors"],
    description: "Creates an Express API with health, list and create endpoints, validation and an error handler.",
    steps: ["npm init and install Express.", "Create the server and JSON middleware.", "Add GET and POST routes.", "Validate the body.", "Add error-handling middleware."],
    takeaways: ["Routes map URLs to handlers", "Validate on the server"],
    activity: "Build a Notes API with CRUD endpoints.", relatedTools: ["nodejs", "express", "postman"], next: "postman-api-testing" },
  { slug: "postman-api-testing", title: "Testing APIs Using Postman", stage: 6, videoIds: ["fcc-postman-course", "fcc-node-express-backend"], officialResources: [{ label: "Postman Learning Hub", url: "https://www.postman.com/learn/" }],
    objectives: ["Send requests", "Use environments", "Write simple tests"],
    description: "Builds a Postman collection for the Notes API including success, validation error and unauthorised cases.",
    steps: ["Create a collection.", "Add an environment with baseUrl.", "Send GET and POST requests.", "Add status-code tests.", "Run the collection."],
    takeaways: ["Test failures as well as success", "Save collections as evidence"],
    activity: "Create a tested collection for one resource in your project.", relatedTools: ["postman", "insomnia", "bruno"], next: "git-github" },
  { slug: "git-github", title: "Understanding Git and GitHub", stage: 3, videoIds: ["github-git-intro"], officialResources: [{ label: "GitHub — Git and GitHub learning resources", url: "https://docs.github.com/en/get-started/start-your-journey/git-and-github-learning-resources" }],
    objectives: ["Commit with meaningful messages", "Use branches", "Open and merge a pull request"],
    description: "Explains repositories, commits, branches and pull requests, and shows a team workflow on GitHub.",
    steps: ["git init and first commit.", "Create a GitHub repository and push.", "Create a feature branch.", "Open a pull request.", "Review and merge."],
    takeaways: ["Commit small and often", "Main branch stays working"],
    activity: "Merge one feature through a pull request in your PBL repository.", relatedTools: ["git", "github", "github-desktop", "gitlens"], next: "playwright-intro" },
  { slug: "playwright-intro", title: "Introduction to Playwright", stage: 8, videoIds: ["thisdot-playwright-intro"], officialResources: [{ label: "Microsoft Learn — Build with Playwright", url: "https://learn.microsoft.com/en-us/training/modules/build-with-playwright/" }, { label: "Playwright documentation", url: "https://playwright.dev/docs/intro" }],
    objectives: ["Install Playwright", "Record and edit a test", "Read the HTML report"],
    description: "Installs Playwright, records a sign-in journey with codegen, cleans up selectors and runs tests in three browsers.",
    steps: ["npm init playwright@latest.", "Run codegen against your local app.", "Replace fragile selectors with getByRole.", "Add assertions.", "Run tests and open the report."],
    takeaways: ["Test user journeys, not implementation details", "Role-based selectors are stable"],
    activity: "Automate your project's main user journey.", relatedTools: ["playwright", "cypress", "chrome-devtools"], next: "deploy-vercel-render" },
  { slug: "deploy-vercel-render", title: "Deploying a Website Using Vercel and Render", stage: 9, videoIds: ["vercel-deploy-nextjs", "throne8-render-express"], officialResources: [{ label: "Vercel Academy — Vercel foundations", url: "https://vercel.com/academy/vercel-foundations" }, { label: "Render documentation", url: "https://render.com/docs" }],
    objectives: ["Deploy a backend to Render", "Deploy a frontend to Vercel", "Configure environment variables and CORS"],
    description: "Deploys an Express API and PostgreSQL database on Render and a React frontend on Vercel, then connects them.",
    steps: ["Deploy the API on Render with environment variables.", "Note the API URL.", "Import the frontend on Vercel with the API URL variable.", "Allow the Vercel origin in CORS.", "Smoke test production."],
    takeaways: ["Secrets stay server-side", "Production URLs differ from localhost"],
    activity: "Deploy your project and record the URL in your PBL Workspace.", relatedTools: ["vercel", "render", "netlify", "railway"], next: "github-actions-intro" },
  { slug: "github-actions-intro", title: "Introduction to GitHub Actions", stage: 10, videoIds: ["github-actions-beginners"], officialResources: [{ label: "GitHub Actions documentation", url: "https://docs.github.com/en/actions" }],
    objectives: ["Explain what a CI workflow does", "Write a workflow that runs on pull requests", "Read a failing run and fix it"],
    description: "Introduces workflows, triggers, jobs and steps, then adds a CI workflow that installs, lints, tests and builds your project.",
    steps: ["Create .github/workflows/ci.yml.", "Trigger on push and pull_request.", "Add checkout and setup-node steps.", "Run install, lint, test and build.", "Open a pull request and read the check results."],
    takeaways: ["Automate checks instead of relying on memory", "A red check blocks broken code from main"],
    activity: "Add a CI workflow to your PBL repository and link a passing run as evidence.", relatedTools: ["github-actions", "github", "gitlab-ci"] },
];

export function getVideo(slug: string) { return videos.find(v => v.slug === slug); }
