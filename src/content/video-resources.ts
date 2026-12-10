/**
 * Third-party YouTube videos used by StackVeya lessons.
 *
 * Verification method: YouTube's public oEmbed endpoint
 * (https://www.youtube.com/oembed?url=<video url>&format=json) returns the title
 * and channel only for videos that are public AND allow embedding. Entries marked
 * "verified" returned a matching title/channel on the date in `checkedOn`.
 * Re-run `node scripts/verify-videos.mjs` before each semester.
 *
 * Rules: never invent IDs; never derive an ID from a search page; durations are
 * only shown when verified (none are stored yet); long courses are labelled
 * "extended" and students are told which topics to focus on, not timestamps.
 */
export type VideoStatus = "verified" | "needs-review";

export type ExternalVideo = {
  id: string;
  title: string;
  creator: string;
  channelUrl: string;
  url: string;
  /** Only present when the exact video was confirmed. */
  youtubeId?: string;
  status: VideoStatus;
  /**
   * Date of the oEmbed response that returned this exact title (`title`) and channel (`creator`).
   * Some 9 Dec 2026 checks were answered from a fetch cache, so the response date is recorded, not the request date.
   */
  checkedOn: string;
  stage: number;
  topic: string;
  difficulty: "beginner" | "intermediate";
  format: "short" | "extended";
  language: "English";
  objective: string;
  followUp: string;
  /** Teaching note, e.g. "uses MongoDB; map exercises to PostgreSQL". */
  note?: string;
  /** For extended tutorials: which parts to focus on (topic names, not unverified timestamps). */
  focus?: string;
};

export const externalVideos: ExternalVideo[] = [
  { id: "dan-vega-ai-studio-build", title: "Google's FREE Vibe Coding Studio Feature inside of AI Studio", creator: "Dan Vega", channelUrl: "https://www.youtube.com/@DanVega",
    url: "https://www.youtube.com/watch?v=11L34s72s6U", youtubeId: "11L34s72s6U", status: "verified", checkedOn: "2026-12-08", stage: 2, topic: "Google AI Studio Build mode", difficulty: "beginner", format: "short", language: "English",
    objective: "See how Google AI Studio's Build mode turns a description into a working prototype, and where its limits are.",
    followUp: "Generate a small prototype, then list three things in the generated code you would change before using it.",
    note: "Teach students to inspect generated code rather than copy it." },
  { id: "github-git-intro", title: "A brief introduction to Git for beginners | GitHub", creator: "GitHub", channelUrl: "https://www.youtube.com/@GitHub",
    url: "https://www.youtube.com/watch?v=r8jQ9hVA2qs", youtubeId: "r8jQ9hVA2qs", status: "verified", checkedOn: "2026-10-24", stage: 3, topic: "Git fundamentals", difficulty: "beginner", format: "short", language: "English",
    objective: "Understand staging, committing, branching and the difference between Git and GitHub.",
    followUp: "Initialise a repository, make three meaningful commits and push to GitHub." },
  { id: "supersimpledev-react-course", title: "React Tutorial Full Course - Beginner to Pro (React 19, 2025)", creator: "SuperSimpleDev", channelUrl: "https://www.youtube.com/@SuperSimpleDev",
    url: "https://www.youtube.com/watch?v=TtPXvEcE11E", status: "needs-review", checkedOn: "2026-12-09", stage: 4, topic: "React", difficulty: "beginner", format: "extended", language: "English",
    objective: "Learn React fundamentals: JSX, components, props, state and hooks.",
    followUp: "Build a component that renders a list from an array and updates with useState.",
    note: "Retired from lessons: oEmbed returned an error on two checks (2026-12-08 and 2026-12-09). Kept here only as an audit record; not shown to students.",
    focus: "JSX, components, props, state and hooks first; routing, backend data, tests and deployment later." },
  { id: "metics-ai-studio-firebase", title: "How to Build & Launch REAL Web Apps (Google AI + Firebase)", creator: "Metics Media", channelUrl: "https://www.youtube.com/@MeticsMedia",
    url: "https://www.youtube.com/watch?v=DC4nSUX9pCc", youtubeId: "DC4nSUX9pCc", status: "verified", checkedOn: "2026-12-08", stage: 4, topic: "AI-assisted prototyping with Google AI Studio", difficulty: "beginner", format: "short", language: "English",
    objective: "Follow a real app workflow from Google AI Studio prototype to a deployed app with a backend.",
    followUp: "Compare the video's Firebase backend with the course default (Express + PostgreSQL) in three bullet points.",
    note: "Uses Firebase, an alternative stack. It does not replace the course's PostgreSQL + Express default." },
  { id: "fcc-postgresql-course", title: "Learn PostgreSQL Tutorial - Full Course for Beginners", creator: "freeCodeCamp.org", channelUrl: "https://www.youtube.com/@freecodecamp",
    url: "https://www.youtube.com/watch?v=qw--VYLpxG4", youtubeId: "qw--VYLpxG4", status: "verified", checkedOn: "2026-10-21", stage: 5, topic: "PostgreSQL", difficulty: "beginner", format: "extended", language: "English",
    objective: "Learn tables, SQL, constraints, primary and foreign keys, relationships, joins and CRUD.",
    followUp: "Create two related tables for your project and write a JOIN query.",
    focus: "Creating tables, constraints, primary/foreign keys, relationships, joins and CRUD." },
  { id: "supabase-getting-started", title: "Getting Started with Supabase", creator: "Supabase", channelUrl: "https://www.youtube.com/@Supabase",
    url: "https://www.youtube.com/watch?v=i_bPeTZVlg0", youtubeId: "i_bPeTZVlg0", status: "verified", checkedOn: "2026-10-22", stage: 5, topic: "Supabase", difficulty: "beginner", format: "short", language: "English",
    objective: "Create a Supabase project and table, use the SQL editor, connect an app and understand Row Level Security.",
    followUp: "Enable RLS on one table and prove with two accounts that each user only sees their own rows." },
  { id: "fcc-node-express-backend", title: "Intro to Backend Web Development – Node.js & Express Tutorial for Beginners", creator: "freeCodeCamp.org", channelUrl: "https://www.youtube.com/@freecodecamp",
    url: "https://www.youtube.com/watch?v=KOutPbKc9UM", youtubeId: "KOutPbKc9UM", status: "verified", checkedOn: "2026-11-08", stage: 6, topic: "Node.js and Express", difficulty: "beginner", format: "extended", language: "English",
    objective: "Understand backend architecture, project setup, routes, controllers, authentication, CRUD and testing with Postman.",
    followUp: "Build CRUD endpoints for one resource of your project and test them in Postman.",
    note: "Uses MongoDB. The concepts transfer; do the database exercises with PostgreSQL as the course requires.",
    focus: "Project structure, routes and controllers, CRUD, authentication and Postman testing." },
  { id: "thisdot-playwright-intro", title: "Introduction to Playwright for End-to-End Testing with Debbie O'Brien | JS Drops", creator: "This Dot Media", channelUrl: "https://www.youtube.com/@ThisDotMedia",
    url: "https://www.youtube.com/watch?v=lCb9JoZFpHI", youtubeId: "lCb9JoZFpHI", status: "verified", checkedOn: "2026-12-08", stage: 8, topic: "Playwright", difficulty: "beginner", format: "short", language: "English",
    objective: "See the VS Code extension, test generator, multi-browser runs, reports and traces.",
    followUp: "Record one test of your main user journey with codegen and replace fragile selectors with getByRole." },
  { id: "vercel-deploy-nextjs", title: "Deploying Next.js to Vercel", creator: "Vercel", channelUrl: "https://www.youtube.com/@VercelHQ",
    url: "https://www.youtube.com/watch?v=AiiGjB2AxqA", youtubeId: "AiiGjB2AxqA", status: "verified", checkedOn: "2026-12-08", stage: 9, topic: "Vercel", difficulty: "beginner", format: "short", language: "English",
    objective: "Deploy a frontend from a template and from GitHub pushes, and use the Vercel CLI.",
    followUp: "Deploy your frontend and create a preview deployment from a feature branch." },
  { id: "throne8-render-express", title: "How to Deploy Backend on Render | Node.js / Express Deployment Step by Step | Easy Tutorial", creator: "Throne8", channelUrl: "https://www.youtube.com/@Throne8-t",
    url: "https://www.youtube.com/watch?v=fMiGadGO7jg", youtubeId: "fMiGadGO7jg", status: "verified", checkedOn: "2026-12-08", stage: 9, topic: "Render", difficulty: "beginner", format: "short", language: "English",
    objective: "Connect GitHub to Render, deploy an Express API, set environment variables and use automatic redeploys.",
    followUp: "Deploy your API and call it from Postman using the public URL.",
    note: "Render's dashboard changes over time; check the current UI against Render's documentation." },
  { id: "github-actions-beginners", title: "How to use GitHub Actions | GitHub for Beginners", creator: "GitHub", channelUrl: "https://www.youtube.com/@GitHub",
    url: "https://www.youtube.com/watch?v=BQrohJ3PT7I", youtubeId: "BQrohJ3PT7I", status: "verified", checkedOn: "2026-11-14", stage: 10, topic: "GitHub Actions", difficulty: "beginner", format: "short", language: "English",
    objective: "Understand workflows, actions and how to test a workflow.",
    followUp: "Add a CI workflow that runs your tests on every pull request." },
  { id: "helena-liu-user-stories-chatgpt", title: "How to Write User Stories Using ChatGPT", creator: "Helena Liu", channelUrl: "https://www.youtube.com/@HELENA-LIU",
    url: "https://www.youtube.com/watch?v=LY0DsQr3YSg", youtubeId: "LY0DsQr3YSg", status: "verified", checkedOn: "2026-12-09", stage: 1, topic: "Requirements and user stories with ChatGPT", difficulty: "beginner", format: "short", language: "English",
    objective: "See how to turn a feature idea into user stories with ChatGPT, and where human editing is still needed.",
    followUp: "Write five user stories for your own project with ChatGPT, then rewrite each acceptance criterion so it is testable.",
    note: "Product-management framing; apply it to a student web project, and keep the stories in your own words." },
  { id: "ms365-prompting-101", title: "Generative AI and prompting 101", creator: "Microsoft 365 Developer", channelUrl: "https://www.youtube.com/@Microsoft365Developer",
    url: "https://www.youtube.com/watch?v=PGI6oxbcYDc", youtubeId: "PGI6oxbcYDc", status: "verified", checkedOn: "2026-12-09", stage: 2, topic: "Prompt engineering basics", difficulty: "beginner", format: "short", language: "English",
    objective: "Understand what generative AI does with a prompt and how context, instructions and examples change the answer.",
    followUp: "Rewrite one weak prompt from your project using role, context, task, constraints and output format; compare the two answers." },
  { id: "ajsmart-figma-24min", title: "Figma UI Design Tutorial: Get Started in Just 24 Minutes!", creator: "AJ&Smart", channelUrl: "https://www.youtube.com/@AJSmart",
    url: "https://www.youtube.com/watch?v=FTFaQWZBqQ8", youtubeId: "FTFaQWZBqQ8", status: "verified", checkedOn: "2026-09-27", stage: 1, topic: "Figma basics", difficulty: "beginner", format: "short", language: "English",
    objective: "Learn frames, shapes, text, auto layout basics and how to lay out a first screen in Figma.",
    followUp: "Create low-fidelity desktop and mobile frames for your project's home page." },
  { id: "ajsmart-figma-redesign", title: "Figma UI Design Tutorial - How To Redesign Any Website (A Beginner's Guide)", creator: "AJ&Smart", channelUrl: "https://www.youtube.com/@AJSmart",
    url: "https://www.youtube.com/watch?v=fcWahZqGU44", youtubeId: "fcWahZqGU44", status: "verified", checkedOn: "2026-12-09", stage: 1, topic: "Figma layout practice", difficulty: "beginner", format: "short", language: "English",
    objective: "Practise layout, spacing and hierarchy by redesigning an existing page in Figma.",
    followUp: "Redesign one page of your wireframe and note two hierarchy decisions you made." },
  { id: "vscode-official-15min", title: "Learn Visual Studio Code in 15 minutes: 2026 Official Beginner Tutorial", creator: "Visual Studio Code", channelUrl: "https://www.youtube.com/@code",
    url: "https://www.youtube.com/watch?v=f8_uF_IDV50", youtubeId: "f8_uF_IDV50", status: "verified", checkedOn: "2026-10-13", stage: 3, topic: "VS Code setup", difficulty: "beginner", format: "short", language: "English",
    objective: "Open a folder, use the explorer, terminal, extensions, search and source control panels.",
    followUp: "Install the extensions listed in the lesson and open your project repository in VS Code." },
  { id: "fireship-react-100s", title: "React in 100 Seconds", creator: "Fireship", channelUrl: "https://www.youtube.com/@Fireship",
    url: "https://www.youtube.com/watch?v=Tn6-PIqc4UM", youtubeId: "Tn6-PIqc4UM", status: "verified", checkedOn: "2026-09-23", stage: 4, topic: "React overview", difficulty: "beginner", format: "short", language: "English",
    objective: "Get the big picture: components, JSX, props, state and why React re-renders.",
    followUp: "Name the components you will need for your project's main page and the state each one owns.",
    note: "A fast overview. Follow it with the official react.dev tutorial or the extended course." },
  { id: "fcc-react-course-2022", title: "React Course - Beginner's Tutorial for React JavaScript Library [2022]", creator: "freeCodeCamp.org", channelUrl: "https://www.youtube.com/@freecodecamp",
    url: "https://www.youtube.com/watch?v=bMknfKXIFA8", youtubeId: "bMknfKXIFA8", status: "verified", checkedOn: "2026-09-23", stage: 4, topic: "React", difficulty: "beginner", format: "extended", language: "English",
    objective: "Learn React fundamentals by building small projects: JSX, components, props, state, events and effects.",
    followUp: "Build a component that renders a list from an array and updates with useState.",
    note: "Recorded in 2022 (title). Core concepts are unchanged; for new projects follow react.dev's current setup (Vite) rather than older tooling.",
    focus: "JSX, components, props, state, event handlers and conditional rendering first; skip ahead once you can build a small interactive list." },
  { id: "fireship-tailwind-100s", title: "Tailwind in 100 Seconds", creator: "Fireship", channelUrl: "https://www.youtube.com/@Fireship",
    url: "https://www.youtube.com/watch?v=mr15Xzb1Ook", youtubeId: "mr15Xzb1Ook", status: "verified", checkedOn: "2026-11-03", stage: 4, topic: "Tailwind CSS overview", difficulty: "beginner", format: "short", language: "English",
    objective: "Understand the utility-first idea and how responsive and state variants work.",
    followUp: "Style one card from your wireframe using only utility classes, including an md: breakpoint.",
    note: "Configuration has changed in Tailwind v4 (CSS-first @import \"tailwindcss\" and @theme). Check the official docs for setup." },
  { id: "fcc-tailwind-course", title: "Learn Tailwind CSS – Course for Beginners", creator: "freeCodeCamp.org", channelUrl: "https://www.youtube.com/@freecodecamp",
    url: "https://www.youtube.com/watch?v=ft30zcMlFao", youtubeId: "ft30zcMlFao", status: "verified", checkedOn: "2026-11-20", stage: 4, topic: "Tailwind CSS", difficulty: "beginner", format: "extended", language: "English",
    objective: "Learn colours, typography, spacing, flexbox, grid, responsive layouts and dark mode with Tailwind utilities.",
    followUp: "Rebuild your project's header and a two-column section with Tailwind, mobile first.",
    note: "The Tailwind version is not stated. Setup and configuration steps may predate v4; the utility classes themselves still apply. Use tailwindcss.com/docs for installation.",
    focus: "Colours, typography, spacing, flex, grid and layouts; treat the setup and config sections as background only." },
  { id: "generalist-erd-explained", title: "ER Diagrams Explained (Design a Database Like an Engineer)", creator: "Generalist Programmer", channelUrl: "https://www.youtube.com/@generalistprogrammer3233",
    url: "https://www.youtube.com/watch?v=Vea8Fufn2zU", youtubeId: "Vea8Fufn2zU", status: "verified", checkedOn: "2026-10-21", stage: 5, topic: "ER diagrams", difficulty: "beginner", format: "short", language: "English",
    objective: "Learn entities, attributes, primary/foreign keys and one-to-many and many-to-many relationships.",
    followUp: "Draw the ERD for your project in dbdiagram.io and check every relationship has a foreign key." },
  { id: "fcc-postman-course", title: "Postman Beginner's Course - API Testing", creator: "freeCodeCamp.org", channelUrl: "https://www.youtube.com/@freecodecamp",
    url: "https://www.youtube.com/watch?v=VywxIQ2ZXw4", youtubeId: "VywxIQ2ZXw4", status: "verified", checkedOn: "2026-09-30", stage: 6, topic: "Postman", difficulty: "beginner", format: "extended", language: "English",
    objective: "Send requests, read responses, use variables and collections, and write simple Postman tests.",
    followUp: "Create a Postman collection for your API with one test per endpoint checking the status code.",
    focus: "Requests and responses, variables, collections and writing tests; automation with the collection runner is optional." },
];
export function getExternalVideo(id: string) { return externalVideos.find(v => v.id === id); }

/** Privacy-enhanced embed URL, only for verified IDs. */
export function embedUrl(video: ExternalVideo): string | null {
  if (video.status !== "verified" || !video.youtubeId || !/^[A-Za-z0-9_-]{11}$/.test(video.youtubeId)) return null;
  return `https://www.youtube-nocookie.com/embed/${video.youtubeId}`;
}

/** Serialisable shape for the client player. */
export function toEmbed(video: ExternalVideo) {
  return { id: video.id, youtubeId: video.youtubeId ?? null, title: video.title, creator: video.creator, channelUrl: video.channelUrl, url: video.url, embed: embedUrl(video), status: video.status, checkedOn: video.checkedOn, format: video.format, note: video.note, focus: video.focus, objective: video.objective, followUp: video.followUp };
}

/** Ordered, de-duplicated list of the lesson's playable candidates (verified + valid 11-char ID). */
export function lessonCandidates(videoIds: string[]): ExternalVideo[] {
  const seen = new Set<string>();
  return videoIds.map(getExternalVideo).filter((v): v is ExternalVideo => {
    if (!v || !embedUrl(v) || seen.has(v.youtubeId!)) return false;
    seen.add(v.youtubeId!);
    return true;
  });
}

/** "video": at least one verified embed; "link": only needs-review links; "coming-soon": none. */
export function lessonVideoState(videoIds: string[]): "video" | "link" | "coming-soon" {
  if (lessonCandidates(videoIds).length) return "video";
  return videoIds.some(id => getExternalVideo(id)) ? "link" : "coming-soon";
}
