import { z } from "zod";

export const promptInputSchema = z.string().trim().min(15, "Write at least 15 characters so there is something useful to evaluate.").max(5000);

export type RubricDimension = { name: string; score: number; max: 4; explanation: string; nextStep: string };
export type PromptRubric = { total: number; max: 20; dimensions: RubricDimension[]; method: "transparent_rule_based" };

const criteria = [
  { name: "Clarity", checks: [/(create|build|design|write|develop|fix|improve|make|generate|implement)/i, /\b(website|page|app|site|layout|component|html|css)\b/i, /\b(for|to help|so that|in order to)\b/i, /[\s\S]{100,}/], nextStep: "State exactly what you want to build and who it helps." },
  { name: "Completeness", checks: [/\b(act as|you are|role:)\b/i, /\b(audience|visitors|users|customers|students|parents|recruiters)\b/i, /\b(output|return|deliver|files|provide)\b/i, /\b(requirements|include|features|sections|pages)\b/i], nextStep: "Add a role, target audience, concrete requirements and expected output." },
  { name: "Specificity", checks: [/\b(home|about|contact|menu|project|hero|footer|header|navigation)\b/i, /\b(html|css|javascript|mobile|tablet|desktop|responsive)\b/i, /\b(color|font|spacing|size|style|design|layout)\b/i, /\b(\d+|at least|exactly|include|such as|for example)\b/i], nextStep: "Name the sections, files, technologies and concrete design choices." },
  { name: "Constraints", checks: [/\b(must not|do not|avoid|without|only|no external|no framework)\b/i, /\b(accessible|semantic|keyboard|contrast|aria|security)\b/i, /\b(responsive|mobile-friendly|small screens)\b/i, /\b(limit|constraint|under|maximum|simple|beginner)\b/i], nextStep: "Add scope, accessibility, responsive and dependency constraints." },
  { name: "Verifiability", checks: [/\b(must|should|acceptance|pass|verify|test|check)\b/i, /\b(open|load|work|function|render|run|download)\b/i, /\b(browser|phone|screen|viewport|keyboard)\b/i, /\b(no errors|success|valid|at least|exactly)\b/i], nextStep: "Describe observable acceptance tests a beginner can perform." },
] as const;

export const promptExamples = [
  { title: "Layout", text: "Act as a front-end mentor. Create a responsive portfolio homepage for recruiters with a header, project grid and contact section. Return index.html and styles.css using semantic HTML. The page must be readable at 375px and keyboard navigable." },
  { title: "Accessibility", text: "Review this HTML for accessibility. Identify missing labels, heading order issues and keyboard barriers. Give an example fix for each issue and a checklist I can verify in a browser." },
  { title: "Troubleshooting", text: "Act as a CSS debugging mentor. On a 375px screen, the project cards overflow horizontally. Explain the likely cause, show a minimal CSS fix and tell me how to verify it without changing the desktop layout." },
  { title: "Database design", text: "Act as a database architect. Design a small schema for a tutoring center with learners, classes and enrollments. Return SQL tables, foreign keys, privacy considerations and 3 queries to verify relationships." },
  { title: "Deployment", text: "Guide a beginner through deploying a static HTML/CSS site to GitHub Pages. Include prerequisites, each action, expected results and a post-deployment checklist. Avoid asking for access tokens in chat." },
];

export function evaluatePrompt(prompt: string): PromptRubric {
  const dimensions = criteria.map(c => {
    const score = c.checks.reduce<number>((n, check) => n + (check.test(prompt) ? 1 : 0), 0);
    return {
      name: c.name, score, max: 4 as const,
      explanation: `${score} of 4 observable signals found. This is a teaching heuristic, not a scientific assessment.`,
      nextStep: score < 4 ? c.nextStep : "Good coverage. Check that your requirements do not conflict.",
    };
  });
  return { total: dimensions.reduce((sum, item) => sum + item.score, 0), max: 20, dimensions, method: "transparent_rule_based" };
}

export function improvePromptWithoutAI(original: string, rubric: PromptRubric) {
  const missing = rubric.dimensions.filter(d => d.score < 3);
  const guide = missing.length ? missing.map(d => `- ${d.name}: ${d.nextStep}`).join("\n") : "- Review all acceptance criteria and explain any technical assumptions.";
  const improved = `Role: Act as a patient, accessibility-aware front-end development mentor.\n\nObjective and current instructions:\n${original.trim()}\n\nTarget audience: [Describe the visitors and their needs.]\n\nRequirements and constraints:\n${guide}\n- Build a small, beginner-friendly static website with semantic HTML and responsive CSS. Do not add a backend or external packages unless explicitly requested.\n\nExpected output: Provide clearly named files and explain each key design decision in plain English.\n\nAcceptance criteria:\n- The result works on narrow and wide screens without horizontal overflow.\n- Keyboard navigation and visible focus states work.\n- Every link and button has an understandable purpose.\n- Describe how to test the result in a browser.`;
  return improved.slice(0, 8000);
}

export function deterministicReview(text: string) {
  const rubric = evaluatePrompt(text);
  return {
    rubric,
    feedback: `Your prompt covers ${rubric.total}/20 teaching signals. Focus next on: ${rubric.dimensions.filter(d => d.score < 3).map(d => d.name.toLowerCase()).join(", ") || "checking your acceptance tests"}. The score is rule-based and not a calibrated AI quality rating.`,
    improved_prompt: improvePromptWithoutAI(text, rubric),
    source: "rule_based" as const,
  };
}
