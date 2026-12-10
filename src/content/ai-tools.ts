export type AiKind = "assistant" | "agent" | "generator" | "platform";

export const aiKinds: { key: AiKind; label: string; description: string }[] = [
  { key: "assistant", label: "AI coding assistants", description: "Work inside your editor. They suggest code as you type and answer questions about the files you have open. You stay in control of every line." },
  { key: "agent", label: "AI development agents", description: "Take a goal, plan steps, edit several files and run commands. Powerful, but every change must be reviewed like a teammate's pull request." },
  { key: "generator", label: "AI website generators", description: "Turn a description into a whole working app or page. Great for exploring ideas quickly; risky if you submit code you cannot explain." },
  { key: "platform", label: "AI model experimentation platforms", description: "Developer consoles for testing prompts, system instructions and model settings before you use a model inside your own application." },
];

export type AiTool = {
  slug: string;
  kind: AiKind;
  capabilities: string[];
  stages: number[];
  howStudentsUse: string;
  appropriateWhen: string;
};

/** AI tools across the development journey. Names, URLs, advantages and limitations come from the Tool Library. */
export const aiTools: AiTool[] = [
  { slug: "github-copilot", kind: "assistant", capabilities: ["Inline code completion", "Chat about open files", "Generate tests and docs", "Pull request summaries"], stages: [3, 4, 6, 7, 8], howStudentsUse: "Turn it on after you can write the basics. Ask it to explain code and generate tests; read every suggestion before accepting.", appropriateWhen: "Repetitive code, test scaffolding and explanations of code you are studying." },
  { slug: "cursor", kind: "assistant", capabilities: ["Codebase-aware chat", "Inline multi-line edits", "Agent mode for multi-file changes"], stages: [4, 6, 7, 8], howStudentsUse: "Use chat to understand your codebase and make small, reviewed edits on a Git branch.", appropriateWhen: "Refactoring and exploring a project you already understand." },
  { slug: "windsurf", kind: "agent", capabilities: ["Agent that edits multiple files", "Runs terminal commands", "Context from the whole project"], stages: [4, 6, 7, 8], howStudentsUse: "Ask the agent to explain before it edits. Review the diff and run tests after every change.", appropriateWhen: "Larger refactors where you can verify results with tests." },
  { slug: "replit", kind: "generator", capabilities: ["Browser IDE", "Agent builds apps from prompts", "One-click hosting"], stages: [3, 4, 9], howStudentsUse: "Prototype or practise without local setup; download and study the code before reusing ideas.", appropriateWhen: "Quick experiments, or when you cannot install tools on your machine." },
  { slug: "lovable", kind: "generator", capabilities: ["Generate React apps from descriptions", "Supabase integration", "Visual iteration"], stages: [1, 4], howStudentsUse: "Turn a wireframe into a clickable prototype to test with users, then build your own implementation.", appropriateWhen: "Validating an idea with users before investing development time." },
  { slug: "bolt-new", kind: "generator", capabilities: ["Generate and run full-stack apps in the browser", "Edit via chat", "Export code"], stages: [1, 4], howStudentsUse: "Generate a prototype, export it, and use it as a reference while writing your own components.", appropriateWhen: "Early exploration of layouts and flows." },
  { slug: "v0", kind: "generator", capabilities: ["Generate React/Next.js + Tailwind UI", "Image-to-UI", "shadcn/ui components"], stages: [4], howStudentsUse: "Generate a component idea, then refactor it into a typed, accessible component you can explain.", appropriateWhen: "Exploring UI layout options for a page you have already wireframed." },
  { slug: "claude-code", kind: "agent", capabilities: ["Reads whole repositories", "Applies multi-file changes", "Runs tests and commands with permission"], stages: [6, 7, 8, 10], howStudentsUse: "Work on a branch, give small tasks with clear acceptance criteria, and review every diff.", appropriateWhen: "Later stages on a codebase you understand and can test." },
  { slug: "openai-codex", kind: "agent", capabilities: ["Delegated coding tasks", "Proposes changes for review", "Runs tests"], stages: [6, 7, 8, 10], howStudentsUse: "Delegate a well-defined task in a practice repository and write a review of the result.", appropriateWhen: "Clear, testable tasks where you will review the change." },
  { slug: "gemini-code-assist", kind: "assistant", capabilities: ["Code completion and generation", "Chat in IDE", "Google Cloud knowledge"], stages: [4, 6, 7], howStudentsUse: "Use like Copilot: explanations first, suggestions reviewed before acceptance.", appropriateWhen: "As a Copilot alternative, especially for Google Cloud projects." },
  { slug: "tabnine", kind: "assistant", capabilities: ["Code completion", "Chat", "Privacy-focused deployment options"], stages: [4, 6], howStudentsUse: "Code completion where code privacy rules apply.", appropriateWhen: "Organisations with strict privacy requirements." },
  { slug: "sourcegraph-cody", kind: "assistant", capabilities: ["Codebase search context", "Chat and generation", "Large repository understanding"], stages: [6, 7, 10], howStudentsUse: "Mainly relevant when an organisation provides it; check current availability.", appropriateWhen: "Understanding very large or multi-repository codebases." },
  { slug: "continue", kind: "assistant", capabilities: ["Open-source chat and autocomplete", "Choose any model, including local", "Custom rules"], stages: [4, 6, 7], howStudentsUse: "Configure with a model you have access to; useful for learning how AI assistants are wired together.", appropriateWhen: "When you want an open, configurable assistant." },
  { slug: "aider", kind: "agent", capabilities: ["Terminal pair programmer", "Edits files in Git", "Automatic commits"], stages: [6, 7, 10], howStudentsUse: "Give focused instructions; inspect each automatic commit and revert what you do not understand.", appropriateWhen: "Terminal-confident students working in Git." },
  { slug: "amazon-q-developer", kind: "assistant", capabilities: ["Code suggestions", "AWS service guidance", "Code transformation"], stages: [6, 9, 10], howStudentsUse: "Ask about AWS deployment and services if your project uses AWS.", appropriateWhen: "AWS-hosted projects." },
  { slug: "google-ai-studio", kind: "platform", capabilities: ["Prompt and system-instruction testing", "Structured output", "AI-assisted app prototyping", "API code export"], stages: [2, 4], howStudentsUse: "Stage 2: practise prompt design. Stage 4: generate a UI prototype, study it, and rebuild it in React yourself.", appropriateWhen: "Prompt experiments and quick interface prototypes you will learn from rather than submit." },
];
