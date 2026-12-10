/** Onboarding website types and a rule-based starting recommendation (no AI involved). */
import { websiteTypes, type WebsiteType } from "@/content/website-types";

// Re-exported so existing imports keep working; the canonical list lives in src/content/website-types.ts.
export { websiteTypes, type WebsiteType };

const base: Record<WebsiteType, { features: string[]; backend: boolean; database: boolean; auth: boolean }> = {
  portfolio: { features: ["About and skills sections", "Project gallery with case studies", "Contact form or email link"], backend: false, database: false, auth: false },
  business: { features: ["Services and pricing pages", "Contact or enquiry form", "Location and opening hours"], backend: false, database: false, auth: false },
  booking: { features: ["Accounts for customers and staff", "Available time slots", "Book, cancel and reschedule", "Prevent double booking"], backend: true, database: true, auth: true },
  ecommerce: { features: ["Product catalogue with search", "Cart and checkout (payment provider in test mode)", "Order history", "Admin product management"], backend: true, database: true, auth: true },
  inventory: { features: ["Product and supplier records", "Stock in/out movements", "Low-stock alerts", "Reports"], backend: true, database: true, auth: true },
  student_management: { features: ["Student and course records", "Enrolments", "Grades", "Role-based access"], backend: true, database: true, auth: true },
  lms: { features: ["Courses and lessons", "Enrolment", "Assignments and submissions", "Lecturer and student roles"], backend: true, database: true, auth: true },
  event_registration: { features: ["Event listings", "Registration form with validation", "Capacity limits", "Confirmation email"], backend: true, database: true, auth: false },
  food_ordering: { features: ["Menu with categories", "Cart and order placement", "Order status for staff", "Menu management"], backend: true, database: true, auth: true },
  ai_powered: { features: ["Chat or AI feature calling an API from the server", "Usage limits", "Clear 'AI can be wrong' notice", "Feedback on answers"], backend: true, database: true, auth: true },
  other: { features: [], backend: false, database: false, auth: false },
};

const signals: { re: RegExp; backend?: boolean; database?: boolean; auth?: boolean; feature?: string }[] = [
  { re: /\b(log ?in|sign ?in|sign ?up|register|account|profile)\b/i, backend: true, database: true, auth: true, feature: "User accounts and sign-in" },
  { re: /\b(book|appointment|reserv|schedul)/i, backend: true, database: true, feature: "Booking with availability" },
  { re: /\b(pay|checkout|cart|order|purchase)/i, backend: true, database: true, feature: "Orders and payments (test mode)" },
  { re: /\b(save|store|record|history|track|manage|dashboard|report)/i, backend: true, database: true },
  { re: /\b(admin|role|staff|lecturer|teacher|manager)\b/i, backend: true, auth: true, feature: "Role-based access for different users" },
  { re: /\b(upload|file|image|photo)\b/i, backend: true, feature: "File uploads with validation" },
  { re: /\b(email|notif)/i, backend: true, feature: "Email notifications" },
  { re: /\b(search|filter)\b/i, feature: "Search and filters" },
  { re: /\b(ai|chatbot|gpt|gemini)\b/i, backend: true, feature: "AI feature with the API key kept on the server" },
];

export function recommendProject(type: WebsiteType | "", problem: string, users: string, wants: string) {
  const start = type ? base[type] : base.other;
  let { backend, database, auth } = start;
  const features = [...start.features];
  const text = `${problem} ${users} ${wants}`;
  for (const s of signals) {
    if (!s.re.test(text)) continue;
    backend ||= !!s.backend; database ||= !!s.database; auth ||= !!s.auth;
    if (s.feature && !features.includes(s.feature)) features.push(s.feature);
  }
  if (/\b(admin|staff|lecturer|teacher|manager|customer|student)s?\b.*\b(and|,)\b/i.test(users)) { auth = true; backend = true; }
  const project = websiteTypes.find(t => t.key === type)?.project ?? null;
  return {
    features: features.slice(0, 8),
    frontend: true, backend, database, auth,
    explanation: !backend
      ? "A frontend-only site (HTML, CSS, JavaScript or React) may be enough if it only displays information. Add a backend later if users need to save data."
      : "Users need to save or change data, so you will need a backend (Node.js + Express) and a database (PostgreSQL), plus authentication if people sign in.",
    project,
  };
}
