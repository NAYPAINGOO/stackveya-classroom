/** Kept separate from learning-assistant.ts so client components do not bundle the whole tool library. */
export const assistantModes = [
  { key: "term", label: "Explain a development term" },
  { key: "tool", label: "What does a tool do / which tool should I use?" },
  { key: "compare", label: "Compare two technologies" },
  { key: "prompt", label: "Improve my prompt" },
  { key: "code", label: "Explain my code" },
  { key: "debug", label: "Help me debug" },
] as const;
export type AssistantMode = (typeof assistantModes)[number]["key"];
