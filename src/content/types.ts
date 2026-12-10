export type CategoryKey = "planning" | "frontend" | "backend" | "testing";

export type QuizQuestion = {
  question: string;
  options: string[];
  /** Index of the correct option. Stage quizzes are self-checks, so answers are shipped to the browser. */
  answer: number;
  explanation: string;
};

export type Activity = {
  title: string;
  task: string;
  expectedResult: string;
};

export type LearningStep = { title: string; detail: string };

/** The six-step StackVeya teaching structure used on every stage. */
export type PracticeCycle = {
  watch: string;
  understand: string;
  explore: string;
  practise: string;
  apply: string;
  reflect: string;
};

export type Stage = {
  slug: string;
  number: number;
  title: string;
  shortTitle: string;
  category: CategoryKey;
  summary: string;
  objectives: string[];
  intro: string[];
  whyItMatters: string;
  primaryTools: string[];
  alternativeTools: string[];
  supportingTools: { group: string; tools: string[] }[];
  toolNotes: { tool: string; note: string }[];
  videos: string[];
  /** "Students must learn" topics. Each is a trackable progress item. */
  learn: string[];
  steps: LearningStep[];
  practice: PracticeCycle;
  activities: Activity[];
  outputs: string[];
  quiz: QuizQuestion[];
  habits: string[];
  responsibleAI: string;
};

export type ToolCategory =
  | "ai" | "planning" | "design" | "editors" | "frontend" | "styling" | "databases" | "db-management"
  | "backend" | "api" | "version-control" | "testing" | "deployment" | "cicd" | "monitoring";

export type Tool = {
  slug: string;
  name: string;
  category: ToolCategory;
  url: string;
  /** One-line introduction. */
  summary: string;
  usedFor: string;
  whenToUse: string;
  advantages: string[];
  limitations: string[];
  alternatives: string[];
  tags?: string[];
  /** Present on fully documented ("guided") tools. */
  detail?: {
    whatIs: string;
    whyDevelopers: string;
    worksWith: string;
    tutorial: string[];
    activity: string;
  };
};
