export type PblProject = {
  slug: string;
  number: number;
  title: string;
  focus: string;
  level: "Starter" | "Intermediate" | "Advanced";
  description: string;
  problem: string;
  users: string[];
  features: string[];
  stack: { layer: string; tools: string[] }[];
  database: string[];
  frontend: string[];
  backend: string[];
  stagePlan: { stage: number; focus: string }[];
  challenges: string[];
};

export const pblProjects: PblProject[] = [
  {
    slug: "personal-portfolio", number: 1, title: "Personal Portfolio Website", focus: "HTML, CSS and JavaScript", level: "Starter",
    description: "A personal site that presents who you are, your skills and your projects, with a working contact method.",
    problem: "Employers and lecturers need a quick, credible way to see a student's work, but a CV alone cannot show projects.",
    users: ["Recruiters and employers", "Lecturers", "The student (owner)"],
    features: ["Home with introduction", "Projects gallery with case studies", "Skills section", "Contact form or mailto link", "Responsive navigation", "Downloadable CV"],
    stack: [{ layer: "Frontend", tools: ["html5", "css3", "javascript"] }, { layer: "Hosting", tools: ["github-pages", "netlify"] }, { layer: "Tools", tools: ["vscode", "git", "figma"] }],
    database: ["None required; project data can live in a JavaScript array or JSON file"],
    frontend: ["Semantic HTML pages", "Responsive Flexbox/Grid layout", "Accessible navigation and focus states", "Light JavaScript interactivity (menu toggle, project filter)"],
    backend: ["None required; optional form service such as Netlify Forms"],
    stagePlan: [{ stage: 1, focus: "Define audience and pages" }, { stage: 3, focus: "Repository and local setup" }, { stage: 4, focus: "Build responsive pages" }, { stage: 8, focus: "Lighthouse and accessibility checks" }, { stage: 9, focus: "Deploy to GitHub Pages or Netlify" }],
    challenges: ["Writing honest, specific project descriptions", "Responsive images", "Achieving good accessibility scores"],
  },
  {
    slug: "student-appointment-booking", number: 2, title: "Student Appointment Booking", focus: "React, database, API and authentication", level: "Intermediate",
    description: "Students book consultation slots with lecturers; lecturers publish availability and approve bookings.",
    problem: "Booking consultations by email causes double bookings, missed messages and no record of meetings.",
    users: ["Students", "Lecturers", "Administrator"],
    features: ["Sign up and login", "Lecturers publish time slots", "Students book and cancel", "Lecturer approve/decline", "Booking history", "Email or in-app notifications (optional)"],
    stack: [{ layer: "Frontend", tools: ["react", "tailwind"] }, { layer: "Backend", tools: ["nodejs", "express"] }, { layer: "Database", tools: ["postgresql", "supabase"] }, { layer: "Auth", tools: ["supabase-auth"] }],
    database: ["users (with role)", "time_slots (lecturer_id, start, end)", "bookings (slot_id, student_id, status)", "Unique constraint to prevent double booking"],
    frontend: ["Calendar or list of available slots", "Booking form with validation", "Role-specific dashboards"],
    backend: ["REST endpoints for slots and bookings", "Role checks (only lecturers create slots)", "Transaction or constraint to stop double booking"],
    stagePlan: [{ stage: 1, focus: "User stories for each role" }, { stage: 5, focus: "ERD with bookings and slots" }, { stage: 6, focus: "Booking API with authorisation" }, { stage: 7, focus: "Connect React dashboards" }, { stage: 8, focus: "E2E test booking journey" }, { stage: 9, focus: "Vercel + Render deployment" }],
    challenges: ["Preventing double booking under concurrent requests", "Time zones", "Clear role permissions"],
  },
  {
    slug: "online-food-ordering", number: 3, title: "Online Food Ordering", focus: "Full-stack development and CRUD", level: "Intermediate",
    description: "Customers browse a menu, build a cart and place orders that staff manage through an order dashboard.",
    problem: "Small food outlets lose orders and time with phone and chat ordering.",
    users: ["Customers", "Restaurant staff", "Restaurant admin"],
    features: ["Menu with categories", "Cart and checkout", "Order status tracking", "Staff order board", "Admin menu management (CRUD)"],
    stack: [{ layer: "Frontend", tools: ["react", "tailwind", "zustand"] }, { layer: "Backend", tools: ["nodejs", "express", "prisma"] }, { layer: "Database", tools: ["postgresql"] }],
    database: ["menu_items, categories", "orders, order_items (snapshot price at order time)", "users with roles"],
    frontend: ["Cart state management", "Responsive menu grid", "Order status page"],
    backend: ["CRUD for menu items", "Order creation with server-side price calculation", "Status update endpoint for staff"],
    stagePlan: [{ stage: 1, focus: "Ordering user flow" }, { stage: 4, focus: "Menu and cart UI" }, { stage: 5, focus: "Orders schema" }, { stage: 6, focus: "Order API" }, { stage: 7, focus: "Integrate cart and orders" }, { stage: 8, focus: "Test checkout" }],
    challenges: ["Never trusting prices sent from the browser", "Order status workflow", "Cart persistence"],
  },
  {
    slug: "e-commerce", number: 4, title: "E-commerce Website", focus: "Database, payment integration and authentication", level: "Advanced",
    description: "An online shop with product catalogue, accounts, cart, checkout with a payment provider in test mode and order management.",
    problem: "Small sellers need an online store they control, with secure payments and order records.",
    users: ["Shoppers", "Store admin"],
    features: ["Product catalogue with search and filters", "Accounts and addresses", "Cart and checkout", "Payment provider in test mode", "Order history", "Inventory updates"],
    stack: [{ layer: "Frontend", tools: ["nextjs", "tailwind"] }, { layer: "Backend", tools: ["nodejs", "express", "prisma"] }, { layer: "Database", tools: ["postgresql", "supabase"] }, { layer: "Auth", tools: ["supabase-auth", "clerk"] }],
    database: ["products, categories, inventory", "carts, orders, order_items, payments", "users, addresses"],
    frontend: ["Product listing and detail pages", "Checkout flow", "Account area"],
    backend: ["Payment session creation and webhook verification", "Stock checks inside transactions", "Admin product CRUD"],
    stagePlan: [{ stage: 1, focus: "Scope MVP carefully" }, { stage: 5, focus: "Normalised commerce schema" }, { stage: 6, focus: "Checkout and webhook endpoints" }, { stage: 8, focus: "Payment test cases" }, { stage: 10, focus: "Security review" }],
    challenges: ["Payment webhooks and idempotency", "Keeping secret keys server-side", "Scope control"],
  },
  {
    slug: "student-management-system", number: 5, title: "Student Management System", focus: "Database, backend and frontend", level: "Intermediate",
    description: "Manages student records, courses, enrolments and grades with role-based access.",
    problem: "Spreadsheets for student records are error-prone, hard to share safely and lack access control.",
    users: ["Administrators", "Lecturers", "Students"],
    features: ["Student and course records", "Enrolment management", "Grade entry by lecturers", "Students view their own results", "Search and export"],
    stack: [{ layer: "Frontend", tools: ["react", "material-ui"] }, { layer: "Backend", tools: ["nodejs", "express"] }, { layer: "Database", tools: ["postgresql"] }],
    database: ["students, courses, lecturers", "enrolments (M:N join table)", "grades with constraints"],
    frontend: ["Data tables with search and pagination", "Forms with validation", "Role-based navigation"],
    backend: ["CRUD with role checks", "Students can only read their own records", "Audit fields (created_by, updated_at)"],
    stagePlan: [{ stage: 5, focus: "Many-to-many enrolments" }, { stage: 6, focus: "Role-protected APIs" }, { stage: 7, focus: "Admin and student views" }, { stage: 8, focus: "Permission tests" }],
    challenges: ["Data privacy", "Many-to-many relationships", "Pagination of large lists"],
  },
  {
    slug: "inventory-management", number: 6, title: "Inventory Management System", focus: "CRUD, reporting and database", level: "Intermediate",
    description: "Tracks products, stock levels, suppliers and stock movements with low-stock alerts and reports.",
    problem: "Businesses lose money from stockouts and over-ordering when stock is tracked manually.",
    users: ["Store staff", "Managers", "Administrators"],
    features: ["Product and supplier CRUD", "Stock in/out movements", "Low-stock alerts", "Reports (stock value, movements by period)", "CSV export"],
    stack: [{ layer: "Frontend", tools: ["react", "ant-design"] }, { layer: "Backend", tools: ["nodejs", "express", "prisma"] }, { layer: "Database", tools: ["postgresql"] }],
    database: ["products, suppliers", "stock_movements (never edit stock directly)", "Views or queries for reports"],
    frontend: ["Tables, filters and charts", "Movement forms"],
    backend: ["Transactions for stock movements", "Reporting endpoints with aggregation"],
    stagePlan: [{ stage: 5, focus: "Movement-based stock model" }, { stage: 6, focus: "Transactional APIs" }, { stage: 7, focus: "Reports UI" }, { stage: 8, focus: "Test stock calculations" }],
    challenges: ["Consistent stock under concurrent updates", "Meaningful reports", "Data validation"],
  },
  {
    slug: "learning-management-system", number: 7, title: "Learning Management System", focus: "User roles, authentication and course management", level: "Advanced",
    description: "Lecturers create courses and lessons; students enrol, study and submit work; admins manage users.",
    problem: "Course materials and submissions scattered across chat and email are hard to track.",
    users: ["Students", "Lecturers", "Administrators"],
    features: ["Course and lesson management", "Enrolment", "Assignments and submissions", "Grading and feedback", "Progress tracking"],
    stack: [{ layer: "Frontend", tools: ["nextjs", "tailwind"] }, { layer: "Backend & Auth", tools: ["supabase", "supabase-auth"] }, { layer: "Database", tools: ["postgresql"] }],
    database: ["courses, lessons, enrolments", "assignments, submissions, grades", "Row-level security per role"],
    frontend: ["Role-based dashboards", "Lesson pages", "Submission upload"],
    backend: ["Authorisation rules per role", "File storage for submissions", "Progress calculations"],
    stagePlan: [{ stage: 1, focus: "Roles and permissions matrix" }, { stage: 5, focus: "RLS policies" }, { stage: 7, focus: "Role-based integration" }, { stage: 10, focus: "Security and documentation" }],
    challenges: ["Complex permissions", "File uploads security", "Scope"],
  },
  {
    slug: "ai-chatbot-website", number: 8, title: "AI-Powered Chatbot Website", focus: "AI API integration", level: "Advanced",
    description: "A website with a domain-specific chatbot (for example a campus FAQ assistant) that calls an AI API from the backend.",
    problem: "Students repeatedly ask the same campus questions; staff time is limited.",
    users: ["Students", "Content administrators"],
    features: ["Chat interface", "System prompt tuned to the domain", "FAQ knowledge base", "Conversation feedback (helpful / not helpful)", "Usage limits"],
    stack: [{ layer: "Frontend", tools: ["react", "tailwind"] }, { layer: "Backend", tools: ["nodejs", "express"] }, { layer: "AI", tools: ["openai-playground", "google-ai-studio"] }, { layer: "Database", tools: ["postgresql"] }],
    database: ["faq_entries", "conversations, messages (consider privacy)", "feedback, usage_events"],
    frontend: ["Accessible chat UI with loading states", "Clear 'AI can be wrong' notice"],
    backend: ["API key only on the server", "Rate limiting and input length limits", "Prompt design and evaluation"],
    stagePlan: [{ stage: 2, focus: "System prompt design and testing" }, { stage: 6, focus: "Secure AI proxy endpoint" }, { stage: 8, focus: "Evaluate answers with test questions" }, { stage: 10, focus: "Monitoring and cost control" }],
    challenges: ["Hallucinated answers", "Protecting API keys and costs", "Privacy of conversations"],
  },
  {
    slug: "event-registration", number: 9, title: "Event Registration System", focus: "Forms, database and email integration", level: "Intermediate",
    description: "Organisers publish events; attendees register, receive confirmation emails and check in.",
    problem: "Event sign-ups through spreadsheets and chat lose data and cannot enforce capacity.",
    users: ["Attendees", "Event organisers"],
    features: ["Event listing and detail", "Registration form with validation", "Capacity limits and waiting list", "Confirmation email", "Attendee list export and check-in"],
    stack: [{ layer: "Frontend", tools: ["react", "tailwind"] }, { layer: "Backend", tools: ["nodejs", "express"] }, { layer: "Database", tools: ["postgresql", "supabase"] }],
    database: ["events (capacity)", "registrations (unique per email per event)", "check_ins"],
    frontend: ["Accessible registration forms", "Organiser dashboard"],
    backend: ["Capacity enforcement", "Transactional email service integration", "Spam protection"],
    stagePlan: [{ stage: 1, focus: "Registration user flow" }, { stage: 4, focus: "Validated forms" }, { stage: 6, focus: "Capacity and email" }, { stage: 8, focus: "Form and capacity tests" }],
    challenges: ["Race conditions at capacity", "Email deliverability", "Form spam"],
  },
  {
    slug: "hospital-appointment", number: 10, title: "Hospital Appointment System", focus: "Complex workflows and role-based access", level: "Advanced",
    description: "Patients book appointments with doctors across departments; reception manages schedules; doctors view their day.",
    problem: "Manual scheduling causes long waits, double booking and poor visibility of doctor availability.",
    users: ["Patients", "Doctors", "Receptionists", "Administrators"],
    features: ["Departments and doctor schedules", "Appointment booking, rescheduling and cancellation", "Reception approval and walk-ins", "Doctor daily view", "Notifications", "Audit trail"],
    stack: [{ layer: "Frontend", tools: ["react", "material-ui"] }, { layer: "Backend", tools: ["nodejs", "express", "prisma"] }, { layer: "Database", tools: ["postgresql"] }, { layer: "Auth", tools: ["auth0", "supabase-auth"] }],
    database: ["patients, doctors, departments", "schedules, appointments (status workflow)", "audit_logs", "Strict access control on personal data"],
    frontend: ["Role-specific workflows", "Calendar views", "Accessible forms"],
    backend: ["Appointment state machine", "Fine-grained authorisation", "Audit logging"],
    stagePlan: [{ stage: 1, focus: "Workflow diagrams per role" }, { stage: 5, focus: "Scheduling schema" }, { stage: 6, focus: "State machine and permissions" }, { stage: 8, focus: "Workflow tests" }, { stage: 10, focus: "Security and privacy review" }],
    challenges: ["Complex status workflows", "Privacy of health-related data (use only fictional data)", "Concurrency in scheduling"],
  },
];

export function getPblProject(slug: string) { return pblProjects.find(p => p.slug === slug); }
