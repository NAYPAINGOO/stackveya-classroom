/** Software engineering habits (reinforced in every stage) and the PBL workflow milestones. */

export const habitGroups: { title: string; stages: number[]; habits: { name: string; why: string }[] }[] = [
  { title: "Plan before you build", stages: [1, 2], habits: [
    { name: "Requirements engineering", why: "Agree what you are building and how you will know it works." },
    { name: "Project planning", why: "Break the semester into milestones so problems surface early." },
    { name: "Task management", why: "Every piece of work has an owner and a status on a shared board." },
    { name: "User stories", why: "Describe features from the user's point of view with testable acceptance criteria." },
    { name: "Wireframing", why: "Agree layout before spending time on code and styling." },
  ] },
  { title: "Write code others can read", stages: [3, 4, 6], habits: [
    { name: "Modular programming", why: "Small modules with one responsibility are easier to test and change." },
    { name: "Proper project folder structures", why: "Teammates can find code without asking." },
    { name: "Naming conventions", why: "Clear names explain intent better than comments." },
    { name: "Reusable components", why: "Fix a bug once, not in five copies." },
    { name: "Code documentation", why: "Explain why decisions were made, not what each line does." },
  ] },
  { title: "Collaborate with version control", stages: [3, 7, 10], habits: [
    { name: "Git version control", why: "Every change is recorded and reversible." },
    { name: "Meaningful commit messages", why: "\"Add booking cancellation endpoint\" beats \"update\"." },
    { name: "Branch management", why: "Main stays working; features are reviewed in pull requests." },
  ] },
  { title: "Prove it works", stages: [6, 7, 8], habits: [
    { name: "Debugging", why: "Reproduce, isolate, fix and add a test so it stays fixed." },
    { name: "Unit testing", why: "Fast checks for individual functions and components." },
    { name: "Integration testing", why: "Checks that parts (API + database) work together." },
    { name: "End-to-end testing", why: "Checks real user journeys in a browser." },
    { name: "API documentation", why: "Frontend and backend agree on requests and responses." },
  ] },
  { title: "Ship safely", stages: [7, 9, 10], habits: [
    { name: "Environment variable management", why: "Secrets never appear in code or Git history." },
    { name: "Security fundamentals", why: "Validate input, check authorisation, protect data." },
    { name: "README documentation", why: "Anyone can set up and run the project." },
    { name: "Deployment documentation", why: "Anyone on the team can redeploy." },
  ] },
];

export const projectChecklist: { group: string; items: string[] }[] = [
  { group: "Planning", items: ["Problem statement and objectives written", "Target users described", "Functional and non-functional requirements listed", "User stories have acceptance criteria", "Wireframes cover every key user story", "Out-of-scope list agreed"] },
  { group: "Code quality", items: ["Repository has README and .gitignore", "Prettier and ESLint configured", "Folder structure is consistent", "Components and functions have clear names", "No duplicated logic copied between files"] },
  { group: "Collaboration", items: ["Every teammate commits regularly", "Commit messages describe the change", "Features developed on branches and merged via pull requests", "Tasks tracked on a shared board"] },
  { group: "Data and backend", items: ["ERD matches the database", "Foreign keys and constraints in place", "Server validates all input", "Authorisation checked on every protected route", "Secrets stored only in environment variables"] },
  { group: "Testing", items: ["Manual test cases written from user stories", "Unit tests for key logic", "API tested for success and failure cases", "Main user journey automated end to end", "Lighthouse accessibility and performance reviewed"] },
  { group: "Delivery", items: ["Deployed to a public URL", "Environment variables documented in .env.example", "Deployment steps documented", "AI usage documented in the AI Usage Journal", "Reflection written"] },
];

/**
 * The PBL workflow used by the PBL Workspace. Keys are stored in the database
 * (pbl_milestones.milestone_key) and must never be renamed; new keys need a migration.
 * Covers every item of the lecturer's 17-point workspace list (objectives/scope and
 * target users are kept as two milestones, and backend vs API documentation as two).
 */
export type PblMilestone = {
  key: string; title: string; stage: number; purpose: string; instructions: string;
  checklist?: string[]; tools: string[]; evidence: string; acceptance: string[]; allowFiles: boolean;
};

export const pblMilestones: PblMilestone[] = [
  { key: "idea", title: "Project idea and problem statement", stage: 1, purpose: "Everything later depends on a clear, real problem.", instructions: "Describe the real problem your website solves, who experiences it and how they cope today.", tools: ["chatgpt", "notion"], evidence: "Problem statement (one paragraph)", acceptance: ["States who has the problem", "Explains why current solutions are not good enough", "Fits in one paragraph"], allowFiles: true },
  { key: "objectives", title: "Objectives and scope", stage: 1, purpose: "Agree what success looks like and what you will not build.", instructions: "List 3–5 measurable objectives and an explicit out-of-scope list.", tools: ["notion", "trello"], evidence: "Objectives and scope section", acceptance: ["Objectives are measurable", "Out-of-scope list exists", "Achievable within the semester"], allowFiles: true },
  { key: "users", title: "Target users", stage: 1, purpose: "Design decisions depend on who the users are.", instructions: "Describe each user type (for example student, lecturer, admin), their goals and constraints.", tools: ["miro", "figjam"], evidence: "User descriptions or personas", acceptance: ["Every role in the system is listed", "Each has goals and constraints"], allowFiles: true },
  { key: "requirements", title: "Functional and non-functional requirements", stage: 1, purpose: "Requirements are what you will build and test against.", instructions: "Write numbered, testable functional requirements and non-functional requirements (performance, security, accessibility).", tools: ["chatgpt", "notion"], evidence: "Requirements specification", acceptance: ["Each requirement is testable", "Non-functional requirements cover security and accessibility", "Requirements are numbered for traceability"], allowFiles: true },
  { key: "stories", title: "User stories and acceptance criteria", stage: 1, purpose: "Turn requirements into user-centred, testable work items.", instructions: "Write user stories (As a…, I want…, so that…) with acceptance criteria. Link each to a requirement.", tools: ["trello", "jira"], evidence: "User stories with acceptance criteria", acceptance: ["Each story has acceptance criteria", "Stories trace back to requirements"], allowFiles: true },
  { key: "flows", title: "Use cases and user flow", stage: 1, purpose: "Show who does what, and the path through your screens.", instructions: "Draw a use case diagram and a user flow for your most important task.", tools: ["drawio", "figjam", "whimsical"], evidence: "Use case diagram and user flow diagram", acceptance: ["All actors and main use cases shown", "The flow covers success and at least one error path"], allowFiles: true },
  { key: "wireframes", title: "Figma wireframes", stage: 1, purpose: "Agree layout before writing code.", instructions: "Wireframe key pages for mobile and desktop in Figma. Link the frames into a clickable prototype.", tools: ["figma", "balsamiq", "penpot"], evidence: "Figma link and/or exported images", acceptance: ["Mobile and desktop versions", "Every user story has a screen", "Shared link opens without sign-in issues"], allowFiles: true },
  { key: "stack", title: "Technology-stack decision with reasons", stage: 2, purpose: "A consistent, justified stack avoids mid-project rewrites.", instructions: "Use the Technology Stack page for this project: keep the recommended default or choose a lecturer-approved alternative, with reasons.", tools: ["react", "nodejs", "postgresql"], evidence: "Submitted stack decision (approved by your lecturer if you chose an alternative)", acceptance: ["Every layer has a choice", "Each alternative has a reason", "Alternatives approved by the lecturer"], allowFiles: false },
  { key: "environment", title: "Local development environment checklist", stage: 3, purpose: "Everyone in the team can run the project the same way.", instructions: "Install and verify the tools below on every team member's computer.", checklist: ["VS Code installed with Prettier and ESLint", "Node.js LTS installed (`node -v` works)", "Git installed and configured with your name and email", "Database available (Supabase project or local PostgreSQL)", "Project runs locally with `npm run dev`", "`.env.example` lists every variable (no secrets)"], tools: ["vscode", "nodejs", "git"], evidence: "Screenshot of versions and the running local app", acceptance: ["All checklist items done by every member"], allowFiles: true },
  { key: "repository", title: "GitHub repository and README", stage: 3, purpose: "Your repository is the real home of your code and its history.", instructions: "Create the team repository, add a README (overview, setup, environment variables, team) and invite your lecturer.", tools: ["github", "git"], evidence: "Repository URL and README link", acceptance: ["README explains setup", "Every member has commits", "No secrets committed"], allowFiles: false },
  { key: "frontend", title: "Frontend implementation", stage: 4, purpose: "Build the interface from your wireframes.", instructions: "Build responsive pages from your wireframes using reusable components.", tools: ["react", "tailwind", "vite"], evidence: "Screenshots (mobile and desktop) and component list", acceptance: ["Matches wireframes", "Works at phone width", "Keyboard accessible"], allowFiles: true },
  { key: "database", title: "ERD and database schema", stage: 5, purpose: "A sound data model makes the backend simpler and safer.", instructions: "Design and normalise the ERD, then create the tables with keys and constraints.", tools: ["postgresql", "supabase", "dbdiagram"], evidence: "ERD image and SQL/migration files", acceptance: ["ERD matches the database", "Primary and foreign keys defined", "Constraints protect data"], allowFiles: true },
  { key: "backend", title: "Backend implementation", stage: 6, purpose: "Enforce business rules and security on the server.", instructions: "Implement business logic, validation, authentication and authorisation.", tools: ["nodejs", "express"], evidence: "Link to backend code", acceptance: ["Server validates input", "Protected routes check roles", "Errors handled centrally"], allowFiles: false },
  { key: "api", title: "API endpoint documentation", stage: 6, purpose: "Frontend and backend must agree on every request and response.", instructions: "Document every endpoint: method, path, body, responses and who may call it (Swagger/OpenAPI or a table).", tools: ["swagger", "postman"], evidence: "API documentation", acceptance: ["Every endpoint documented", "Error responses included"], allowFiles: true },
  { key: "integration", title: "Frontend–backend integration", stage: 7, purpose: "Prove the whole system works with real data.", instructions: "Connect the UI to real data with full CRUD, roles, loading and error states.", tools: ["react", "fetch-api", "tanstack-query"], evidence: "Demo video link or screenshots of working CRUD", acceptance: ["Data persists after refresh", "Role restrictions enforced on the server"], allowFiles: true },
  { key: "api_testing", title: "API testing", stage: 8, purpose: "Show your API rejects bad requests as well as accepting good ones.", instructions: "Create a Postman collection testing success, validation and permission failures for each resource.", tools: ["postman", "insomnia", "bruno"], evidence: "Exported collection and run results", acceptance: ["Covers success and failure cases", "Collection runs green"], allowFiles: true },
  { key: "testing", title: "Unit, integration and end-to-end tests", stage: 8, purpose: "Automated tests protect your work from regressions.", instructions: "Write unit tests for key logic, integration tests for the API and Playwright tests for main journeys. Record issues found and fixed.", tools: ["vitest", "playwright", "supertest"], evidence: "Test reports and issue log", acceptance: ["Main user journey automated", "Failing tests investigated and fixed"], allowFiles: true },
  { key: "deployment", title: "Deployment URL and notes", stage: 9, purpose: "A public URL proves it works outside your laptop.", instructions: "Deploy frontend, backend and database, smoke-test production and write deployment notes.", tools: ["vercel", "render", "supabase"], evidence: "Deployment URL and DEPLOYMENT notes", acceptance: ["Public URL works", "Environment variables documented (names only)"], allowFiles: true },
  { key: "documentation", title: "Reflection and AI usage journal", stage: 10, purpose: "Show what you learned and how you used AI responsibly.", instructions: "Complete the AI Usage Journal and write a team reflection: what went well, what you would change, and what you learned.", tools: ["github", "chatgpt"], evidence: "Reflection document and AI Usage Journal entries", acceptance: ["Reflection is specific", "Significant AI use recorded"], allowFiles: true },
];
