/**
 * Canonical website/project types — the ONE definition used by onboarding, the
 * project create/edit schema, the project form, recommendation logic, brief
 * creation and PBL project mapping. Do not redeclare this list elsewhere.
 *
 * The database stores the key as text (projects.website_type has only a length
 * check; profiles.website_type has a CHECK with exactly these keys, see 0006).
 * Older projects may contain the legacy values below; they are read through
 * `normalizeWebsiteType` and are never rewritten automatically.
 */
export const websiteTypeKeys = [
  "portfolio", "business", "booking", "ecommerce", "inventory", "student_management",
  "lms", "event_registration", "food_ordering", "ai_powered", "other",
] as const;
export type WebsiteType = (typeof websiteTypeKeys)[number];

export type WebsiteTypeInfo = {
  key: WebsiteType;
  label: string;
  /** Matching guided PBL project in src/content/pbl-projects.ts, if any. */
  project: string | null;
  /** Short hint shown under the option. */
  hint: string;
};

export const websiteTypes: readonly WebsiteTypeInfo[] = [
  { key: "portfolio", label: "Personal Portfolio", project: "personal-portfolio", hint: "Show your skills, projects and contact details." },
  { key: "business", label: "Business Website", project: null, hint: "Services, enquiries, location and opening hours." },
  { key: "booking", label: "Booking / Appointment System", project: "student-appointment-booking", hint: "Time slots, bookings, cancellations." },
  { key: "ecommerce", label: "E-commerce Website", project: "e-commerce", hint: "Products, cart, test-mode checkout, orders." },
  { key: "inventory", label: "Inventory Management System", project: "inventory-management", hint: "Stock records, movements, low-stock alerts." },
  { key: "student_management", label: "Student Management System", project: "student-management-system", hint: "Students, courses, enrolments, grades." },
  { key: "lms", label: "Learning Management System", project: "learning-management-system", hint: "Courses, lessons, assignments, roles." },
  { key: "event_registration", label: "Event Registration System", project: "event-registration", hint: "Event listings, registration, capacity." },
  { key: "food_ordering", label: "Online Food Ordering System", project: "online-food-ordering", hint: "Menu, cart, orders, kitchen status." },
  { key: "ai_powered", label: "AI-Powered Website", project: "ai-chatbot-website", hint: "An AI feature called safely from the server." },
  { key: "other", label: "Other", project: null, hint: "Describe it in the problem and goals fields." },
];

/** Legacy values written by the original 7-step project form. Read-only compatibility. */
export const legacyWebsiteTypes: Record<string, WebsiteType> = {
  restaurant: "food_ordering",
  event: "event_registration",
  education: "lms",
};

export function isWebsiteType(value: unknown): value is WebsiteType {
  return typeof value === "string" && (websiteTypeKeys as readonly string[]).includes(value);
}

/** Map any stored value (current or legacy) to a canonical key; unknown values become "other". */
export function normalizeWebsiteType(value: unknown): WebsiteType {
  if (isWebsiteType(value)) return value;
  if (typeof value === "string" && value in legacyWebsiteTypes) return legacyWebsiteTypes[value];
  return "other";
}

export function websiteTypeLabel(value: unknown): string {
  const raw = typeof value === "string" ? value : "";
  const info = websiteTypes.find(t => t.key === normalizeWebsiteType(raw));
  if (!info) return "Website";
  // Make legacy values visible rather than silently relabelling them.
  return raw && !isWebsiteType(raw) && raw in legacyWebsiteTypes ? `${info.label} (originally “${raw}”)` : info.label;
}

export function pblProjectForType(value: unknown): string | null {
  return websiteTypes.find(t => t.key === normalizeWebsiteType(value))?.project ?? null;
}
