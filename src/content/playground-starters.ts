/**
 * Curated StackBlitz starter projects. Each starter is sent to StackBlitz only
 * when the learner presses a button (POST to https://stackblitz.com/run, the
 * same mechanism the official @stackblitz/sdk uses). Code runs on StackBlitz,
 * never on the StackVeya server.
 *
 * Templates: "html"/"javascript" use StackBlitz's EngineBlock runtime (works in
 * all modern browsers); "node" uses WebContainers (Chromium-based browsers and
 * Firefox work best; Safari support is limited — see /playground for guidance).
 */
export type StarterActivity = { try: string; observe: string; change: string; explain: string; evidence: string };
export type PlaygroundStarter = {
  slug: string;
  title: string;
  summary: string;
  template: "html" | "javascript" | "node";
  openFile: string;
  view: "editor" | "preview" | "default";
  /** npm script StackBlitz runs for node (WebContainers) projects. */
  startScript?: string;
  files: Record<string, string>;
  tools: string[];
  stage: number;
  milestones: string[];
  activity: StarterActivity;
};

const reactViteBase = (title: string, deps: Record<string, string> = {}) => ({
  "package.json": JSON.stringify({
    name: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), private: true, version: "0.0.0", type: "module",
    scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
    dependencies: { react: "^19.0.0", "react-dom": "^19.0.0", ...deps },
    devDependencies: { "@vitejs/plugin-react": "^4.3.4", vite: "^6.0.0" },
  }, null, 2),
  "vite.config.js": `import { defineConfig } from "vite";\nimport react from "@vitejs/plugin-react";\n\nexport default defineConfig({ plugins: [react()] });\n`,
  "index.html": `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${title}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.jsx"></script>\n  </body>\n</html>\n`,
  "src/main.jsx": `import { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\nimport App from "./App.jsx";\nimport "./index.css";\n\ncreateRoot(document.getElementById("root")).render(\n  <StrictMode>\n    <App />\n  </StrictMode>\n);\n`,
  "src/index.css": `body { font-family: system-ui, sans-serif; margin: 0; padding: 2rem; background: #F6EEE8; color: #151E2C; }\nbutton { font: inherit; padding: .5rem 1rem; border-radius: .5rem; border: 0; background: #AE6F58; color: white; cursor: pointer; }\nbutton:hover { background: #995C48; }\ninput { font: inherit; padding: .5rem; border: 1px solid #828A82; border-radius: .5rem; }\n.error { color: #9b1c1c; font-size: .9rem; }\n`,
});

export const playgroundStarters: PlaygroundStarter[] = [
  {
    slug: "html-css-card", title: "HTML & CSS profile card", template: "html", openFile: "index.html", view: "default",
    summary: "A semantic HTML card styled with CSS. Practise structure, spacing and a responsive layout.",
    tools: ["vscode", "tailwind"], stage: 4, milestones: ["frontend"],
    files: {
      "index.html": `<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>Profile card</title>\n  <link rel="stylesheet" href="styles.css" />\n</head>\n<body>\n  <main>\n    <article class="card">\n      <h1>Aina Rahman</h1>\n      <p class="role">2nd-year Software Engineering student</p>\n      <p>I build accessible websites and I am learning React and PostgreSQL.</p>\n      <ul class="skills">\n        <li>HTML</li><li>CSS</li><li>JavaScript</li>\n      </ul>\n      <a class="button" href="mailto:student@example.com">Contact me</a>\n    </article>\n  </main>\n</body>\n</html>\n`,
      "styles.css": `:root { --navy: #213147; --cream: #F6EEE8; --terracotta: #AE6F58; }\n* { box-sizing: border-box; }\nbody { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: system-ui, sans-serif; background: var(--cream); color: var(--navy); }\n.card { max-width: 22rem; margin: 1rem; padding: 1.5rem; border-radius: 1rem; background: white; box-shadow: 0 10px 30px rgb(0 0 0 / .08); }\n.role { color: #6C6A67; margin-top: -.5rem; }\n.skills { display: flex; gap: .5rem; padding: 0; list-style: none; }\n.skills li { padding: .25rem .75rem; border-radius: 999px; background: var(--cream); font-size: .85rem; }\n.button { display: inline-block; margin-top: 1rem; padding: .6rem 1rem; border-radius: .6rem; background: var(--terracotta); color: white; text-decoration: none; }\n.button:focus-visible { outline: 3px solid var(--navy); outline-offset: 2px; }\n`,
    },
    activity: {
      try: "Open the starter and look at the preview.",
      observe: "Which HTML elements give the card its structure (article, h1, ul)? Which CSS rule centres it?",
      change: "Add a second card for a teammate and make the two cards sit side by side on wide screens and stack on phones.",
      explain: "In two sentences, explain why semantic elements matter for screen-reader users.",
      evidence: "Paste your StackBlitz project URL (after you fork/save it) and a screenshot of both screen sizes into Milestone 11 (Frontend).",
    },
  },
  {
    slug: "js-dom", title: "JavaScript DOM: to-do list", template: "javascript", openFile: "index.js", view: "default",
    summary: "Select elements, handle events and update the page with plain JavaScript.",
    tools: ["javascript", "vscode"], stage: 4, milestones: ["frontend"],
    files: {
      "index.html": `<!doctype html>\n<html lang="en">\n<head><meta charset="UTF-8" /><title>DOM practice</title><link rel="stylesheet" href="style.css" /></head>\n<body>\n  <h1>My tasks</h1>\n  <form id="task-form">\n    <label for="task">New task</label>\n    <input id="task" name="task" required maxlength="80" />\n    <button type="submit">Add</button>\n  </form>\n  <p id="count" aria-live="polite"></p>\n  <ul id="list"></ul>\n</body>\n</html>\n`,
      "index.js": `const form = document.querySelector("#task-form");\nconst input = document.querySelector("#task");\nconst list = document.querySelector("#list");\nconst count = document.querySelector("#count");\nconst tasks = [];\n\nfunction render() {\n  list.replaceChildren(...tasks.map((text, index) => {\n    const li = document.createElement("li");\n    li.textContent = text; // textContent, not innerHTML: user input is never parsed as HTML\n    const remove = document.createElement("button");\n    remove.textContent = "Remove";\n    remove.addEventListener("click", () => { tasks.splice(index, 1); render(); });\n    li.append(" ", remove);\n    return li;\n  }));\n  count.textContent = \`\${tasks.length} task(s)\`;\n}\n\nform.addEventListener("submit", event => {\n  event.preventDefault();\n  const text = input.value.trim();\n  if (!text) return;\n  tasks.push(text);\n  input.value = "";\n  render();\n});\n\nrender();\n`,
      "style.css": `body { font-family: system-ui, sans-serif; padding: 2rem; background: #F6EEE8; color: #213147; }\nli { margin: .4rem 0; }\nbutton { margin-left: .5rem; }\n`,
    },
    activity: {
      try: "Add three tasks and remove one.",
      observe: "Find where the click handler is attached and why the code uses textContent instead of innerHTML.",
      change: "Add a 'Mark done' button that strikes through a task without removing it.",
      explain: "Explain in your own words what event.preventDefault() does in this form.",
      evidence: "Save your forked project URL and a short explanation in Milestone 11 (Frontend) or your AI Usage Journal if you used AI.",
    },
  },
  {
    slug: "react-component", title: "React component with props", template: "node", openFile: "src/App.jsx", view: "default", startScript: "dev",
    summary: "A reusable ProfileCard component rendered from an array with props.",
    tools: ["react", "vite"], stage: 4, milestones: ["frontend"],
    files: {
      ...reactViteBase("React component starter"),
      "src/ProfileCard.jsx": `export default function ProfileCard({ name, role, skills }) {\n  return (\n    <article style={{ background: "white", padding: "1rem", borderRadius: "1rem", marginBottom: "1rem" }}>\n      <h2>{name}</h2>\n      <p>{role}</p>\n      <ul>\n        {skills.map(skill => <li key={skill}>{skill}</li>)}\n      </ul>\n    </article>\n  );\n}\n`,
      "src/App.jsx": `import ProfileCard from "./ProfileCard.jsx";\n\nconst team = [\n  { name: "Aina", role: "Frontend", skills: ["React", "CSS"] },\n  { name: "Ben", role: "Backend", skills: ["Node.js", "PostgreSQL"] },\n];\n\nexport default function App() {\n  return (\n    <main>\n      <h1>Our team</h1>\n      {team.map(member => <ProfileCard key={member.name} {...member} />)}\n    </main>\n  );\n}\n`,
    },
    activity: {
      try: "Wait for the dev server to start, then read App.jsx and ProfileCard.jsx side by side.",
      observe: "How does data flow from the team array into each card? Why does each card need a key?",
      change: "Add a third team member and an optional 'github' prop that shows a link only when it is provided.",
      explain: "Explain the difference between props and state using this example.",
      evidence: "Save the StackBlitz URL of your fork and one screenshot in Milestone 11 (Frontend).",
    },
  },
  {
    slug: "react-form-validation", title: "React form with validation", template: "node", openFile: "src/App.jsx", view: "default", startScript: "dev",
    summary: "A controlled registration form with client-side validation messages.",
    tools: ["react", "vite"], stage: 4, milestones: ["frontend", "integration"],
    files: {
      ...reactViteBase("React form validation"),
      "src/App.jsx": `import { useState } from "react";\n\nfunction validate(values) {\n  const errors = {};\n  if (values.name.trim().length < 2) errors.name = "Name must be at least 2 characters.";\n  if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(values.email)) errors.email = "Enter a valid email address.";\n  if (!values.event) errors.event = "Choose an event.";\n  return errors;\n}\n\nexport default function App() {\n  const [values, setValues] = useState({ name: "", email: "", event: "" });\n  const [errors, setErrors] = useState({});\n  const [submitted, setSubmitted] = useState(false);\n\n  function update(event) {\n    setValues({ ...values, [event.target.name]: event.target.value });\n  }\n\n  function submit(event) {\n    event.preventDefault();\n    const found = validate(values);\n    setErrors(found);\n    setSubmitted(Object.keys(found).length === 0);\n  }\n\n  return (\n    <main>\n      <h1>Event registration</h1>\n      <form onSubmit={submit} noValidate>\n        <p>\n          <label htmlFor="name">Full name</label><br />\n          <input id="name" name="name" value={values.name} onChange={update} aria-invalid={!!errors.name} aria-describedby="name-error" />\n          {errors.name && <span id="name-error" className="error"> {errors.name}</span>}\n        </p>\n        <p>\n          <label htmlFor="email">Email</label><br />\n          <input id="email" name="email" type="email" value={values.email} onChange={update} aria-invalid={!!errors.email} aria-describedby="email-error" />\n          {errors.email && <span id="email-error" className="error"> {errors.email}</span>}\n        </p>\n        <p>\n          <label htmlFor="event">Event</label><br />\n          <select id="event" name="event" value={values.event} onChange={update}>\n            <option value="">Choose…</option>\n            <option value="hackathon">Hackathon</option>\n            <option value="workshop">Workshop</option>\n          </select>\n          {errors.event && <span className="error"> {errors.event}</span>}\n        </p>\n        <button type="submit">Register</button>\n      </form>\n      {submitted && <p role="status">Thanks, {values.name}! (Nothing was sent — this is a front-end exercise.)</p>}\n    </main>\n  );\n}\n`,
    },
    activity: {
      try: "Submit the empty form, then fill it in correctly.",
      observe: "Where are the validation rules, and how do aria-invalid and aria-describedby help screen-reader users?",
      change: "Add a 'student ID' field that must match the pattern of your university's IDs.",
      explain: "Explain why the server must validate the same data again even though the browser already did.",
      evidence: "Save your fork URL and a screenshot of the error messages in Milestone 11 (Frontend) or 15 (Integration).",
    },
  },
  {
    slug: "react-vite", title: "React + Vite starter", template: "node", openFile: "src/App.jsx", view: "default", startScript: "dev",
    summary: "A minimal React + Vite project — the same structure as the course's default frontend.",
    tools: ["react", "vite"], stage: 3, milestones: ["environment", "frontend"],
    files: {
      ...reactViteBase("React Vite starter"),
      "src/App.jsx": `import { useState } from "react";\n\nexport default function App() {\n  const [count, setCount] = useState(0);\n  return (\n    <main>\n      <h1>React + Vite</h1>\n      <p>Edit <code>src/App.jsx</code> and save to see the change instantly.</p>\n      <button onClick={() => setCount(c => c + 1)}>Clicked {count} time(s)</button>\n    </main>\n  );\n}\n`,
    },
    activity: {
      try: "Watch the terminal run npm install and the Vite dev server, then click the button.",
      observe: "Find package.json: which scripts and dependencies does a Vite React project need?",
      change: "Add a Reset button and a second piece of state for a step size.",
      explain: "Compare this online project with the same project created locally with npm create vite@latest in VS Code.",
      evidence: "Record in Milestone 9 (Environment) that you can run the same project locally; paste your terminal output or a screenshot.",
    },
  },
  {
    slug: "node-express-rest", title: "Node.js + Express REST API", template: "node", openFile: "server.js", view: "default", startScript: "start",
    summary: "An in-memory REST API for tasks with GET, POST, PATCH and DELETE routes and input validation.",
    tools: ["nodejs", "express", "postman"], stage: 6, milestones: ["backend", "api", "api_testing"],
    files: {
      "package.json": JSON.stringify({ name: "express-rest-starter", private: true, version: "0.0.0", type: "module", scripts: { start: "node server.js" }, dependencies: { express: "^4.21.2" } }, null, 2),
      "server.js": `import express from "express";\n\nconst app = express();\napp.use(express.json());\n\n// In-memory data: resets every time the server restarts. Your project will use PostgreSQL instead.\nlet nextId = 3;\nconst tasks = [\n  { id: 1, title: "Draw the ERD", done: true },\n  { id: 2, title: "Build the tasks API", done: false },\n];\n\napp.get("/", (_req, res) => res.send("Task API is running. Try GET /api/tasks"));\napp.get("/api/tasks", (_req, res) => res.json(tasks));\n\napp.get("/api/tasks/:id", (req, res) => {\n  const task = tasks.find(t => t.id === Number(req.params.id));\n  if (!task) return res.status(404).json({ error: "Task not found" });\n  res.json(task);\n});\n\napp.post("/api/tasks", (req, res) => {\n  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";\n  if (title.length < 3 || title.length > 100) return res.status(400).json({ error: "title must be 3-100 characters" });\n  const task = { id: nextId++, title, done: false };\n  tasks.push(task);\n  res.status(201).json(task);\n});\n\napp.patch("/api/tasks/:id", (req, res) => {\n  const task = tasks.find(t => t.id === Number(req.params.id));\n  if (!task) return res.status(404).json({ error: "Task not found" });\n  if (typeof req.body?.done !== "boolean") return res.status(400).json({ error: "done must be true or false" });\n  task.done = req.body.done;\n  res.json(task);\n});\n\napp.delete("/api/tasks/:id", (req, res) => {\n  const index = tasks.findIndex(t => t.id === Number(req.params.id));\n  if (index === -1) return res.status(404).json({ error: "Task not found" });\n  tasks.splice(index, 1);\n  res.status(204).end();\n});\n\napp.listen(3000, () => console.log("API listening on port 3000"));\n`,
      "README.md": `# Express REST starter\n\nRoutes:\n\n| Method | Path | Result |\n|---|---|---|\n| GET | /api/tasks | list tasks |\n| GET | /api/tasks/:id | one task or 404 |\n| POST | /api/tasks | create (body: {"title": "..."}) → 201 or 400 |\n| PATCH | /api/tasks/:id | update done (body: {"done": true}) |\n| DELETE | /api/tasks/:id | 204 or 404 |\n\nThe preview URL is public while the project is open. To test with Postman, copy the preview URL from StackBlitz.\n`,
    },
    activity: {
      try: "Let the server start, then open /api/tasks in the preview.",
      observe: "Which status codes does the API return for success, invalid input and missing tasks?",
      change: "Add a GET /api/tasks?done=true filter and a validation rule that rejects duplicate titles.",
      explain: "Explain why this data disappears when the server restarts, and what PostgreSQL changes.",
      evidence: "Export a Postman collection testing each route (success and error cases) and attach it to Milestone 16 (API testing).",
    },
  },
];

export function getStarter(slug: string) { return playgroundStarters.find(s => s.slug === slug); }
