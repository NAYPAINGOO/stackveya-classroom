import { test, expect, type Page } from "@playwright/test";

/**
 * Signed-in classroom journeys. These need a DISPOSABLE Supabase test project with
 * migrations 0001-0006 applied and these pre-created, email-confirmed accounts:
 *   E2E_LECTURER_EMAIL / E2E_LECTURER_PASSWORD  (has the lecturer role)
 *   E2E_LECTURER2_EMAIL / E2E_LECTURER2_PASSWORD (a second lecturer)
 *   E2E_STUDENT_EMAIL / E2E_STUDENT_PASSWORD
 *   E2E_STUDENT2_EMAIL / E2E_STUDENT2_PASSWORD
 * Without them every test here is skipped (reported as skipped, never as passed).
 */
const env = (k: string) => process.env[k] ?? "";
const configured = ["E2E_LECTURER_EMAIL", "E2E_LECTURER_PASSWORD", "E2E_LECTURER2_EMAIL", "E2E_LECTURER2_PASSWORD", "E2E_STUDENT_EMAIL", "E2E_STUDENT_PASSWORD", "E2E_STUDENT2_EMAIL", "E2E_STUDENT2_PASSWORD"].every(k => env(k));
test.skip(!configured, "Classroom E2E needs a disposable Supabase test project and E2E_* accounts (see docs/TESTING.md).");
test.describe.configure({ mode: "serial" });

const stamp = Date.now();
const className = `E2E class ${stamp}`;
const assignmentTitle = `E2E ERD ${stamp}`;
let joinCode = ""; let projectUrl = ""; let classUrl = ""; let assignmentUrl = ""; let submissionUrl = "";

async function signIn(page: Page, who: "LECTURER" | "LECTURER2" | "STUDENT" | "STUDENT2") {
  await page.goto("/sign-in");
  await page.getByLabel("Email address").fill(env(`E2E_${who}_EMAIL`));
  await page.getByLabel("Password").fill(env(`E2E_${who}_PASSWORD`));
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL(/dashboard|onboarding/);
}

test("student completes onboarding and creates a PBL project", async ({ page }) => {
  await signIn(page, "STUDENT");
  await page.goto("/onboarding");
  await page.getByLabel("Booking / Appointment System").check();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/What problem should the website solve/).fill("Students struggle to book consultation slots with lecturers.");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/Who will use it/).fill("students and lecturers");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel(/What should users be able to do/).fill("sign in, book and cancel slots");
  await expect(page.getByText("Sign-in / roles")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("What should we call you?").fill("E2E Student");
  await page.getByRole("button", { name: "Save my answers" }).click();
  await page.waitForURL(/dashboard/);
  await page.goto("/projects/new");
  const fill = (name: string, value: string) => page.locator(`[name="${name}"]`).fill(value);
  await fill("name", `E2E Booking ${stamp}`);
  await expect(page.locator("#website_type")).toHaveValue("booking"); // carried over from onboarding
  await fill("problem", "Students struggle to book consultation slots with lecturers.");
  await fill("audience", "Students and lecturers");
  await fill("user_roles", "Student, lecturer");
  await fill("goals", "Let students book consultation slots without email back-and-forth.");
  await fill("pages", "Home, Slots, My bookings");
  await fill("features", "Sign in, book, cancel");
  await page.locator('input[name="needs_accounts"][value="yes"]').check();
  await page.locator('input[name="needs_data_storage"][value="yes"]').check();
  await page.getByRole("button", { name: "Create project and open PBL Workspace" }).click();
  await page.waitForURL(/projects\/[0-9a-f-]{36}\/workspace\?created=1/);
  await expect(page.getByRole("heading", { name: /Project created/ })).toBeVisible();
  await expect(page.locator("ol > li[id]")).toHaveCount(19); // all nineteen PBL milestones
  projectUrl = page.url().split("/workspace")[0];
});

test("student previews a Figma link and saves it as Milestone 7 evidence in one click", async ({ page }) => {
  await signIn(page, "STUDENT");
  await page.goto(`${projectUrl}/workspace`);
  const wireframes = page.locator("#wireframes");
  await wireframes.locator("details").evaluate(d => { (d as HTMLDetailsElement).open = true; });
  await wireframes.getByRole("link", { name: /Preview a Figma link and save it here/ }).click();
  await page.waitForURL(/playground\?project=.*milestone=wireframes/);
  const figmaUrl = process.env.E2E_FIGMA_URL ?? "https://www.figma.com/design/AbCdEfGhIj1234/E2E-Wireframes";
  await page.getByLabel(/Figma file, prototype or FigJam link/).fill(figmaUrl);
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.locator('iframe[src^="https://embed.figma.com/"]')).toHaveCount(1);
  await expect(page.locator("#evidence-milestone")).toHaveValue("wireframes");
  await page.getByRole("button", { name: "Save link" }).click();
  await expect(page.getByText("Saved to your PBL Workspace.")).toBeVisible();
  await page.getByRole("link", { name: "View it in the milestone" }).click();
  const box = page.locator("#wireframes");
  await box.locator("details").evaluate(d => { (d as HTMLDetailsElement).open = true; });
  await expect(box.getByText("saved from the Playground")).toBeVisible();
  // Saving the same link again is refused rather than duplicated.
  await page.goto(`/playground?project=${projectUrl.split("/").pop()}&milestone=wireframes#figma`);
  await page.getByLabel(/Figma file, prototype or FigJam link/).fill(figmaUrl);
  await page.getByRole("button", { name: "Preview" }).click();
  await page.getByRole("button", { name: "Save link" }).click();
  await expect(page.getByRole("alert")).toContainText("already saved");
});

test("lecturer creates a class and an assignment", async ({ page }) => {
  await signIn(page, "LECTURER");
  await page.goto("/lecturer");
  await page.getByLabel("New class name").fill(className);
  await page.getByRole("button", { name: "Create class" }).click();
  const card = page.locator("li", { hasText: className });
  joinCode = (await card.locator(".font-mono").innerText()).trim();
  await card.getByRole("link", { name: "Assignments" }).click();
  classUrl = page.url();
  await page.getByLabel("Title").fill(assignmentTitle);
  await page.getByLabel("Instructions").fill("Upload your ERD as a PDF and link your SQL file.");
  await page.getByRole("button", { name: "Publish to students" }).click();
  await page.waitForURL(/lecturer\/assignments\//);
  assignmentUrl = page.url().split("?")[0];
});

test("student joins, saves a draft, attaches a URL and a private file, and submits", async ({ page }) => {
  await signIn(page, "STUDENT");
  await page.goto("/dashboard#classes");
  await page.getByLabel("Class code").fill(joinCode);
  await page.getByRole("button", { name: "Join class" }).click();
  await page.goto("/assignments");
  await page.getByRole("link", { name: new RegExp(assignmentTitle) }).click();
  await page.getByLabel(/Written response/).fill("My ERD covers students, slots and bookings.");
  await page.getByLabel(/^Links/).fill("SQL | https://github.com/example/repo/blob/main/schema.sql");
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "erd.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n% e2e test file\n") });
  await expect(page.getByText("Uploaded erd.pdf")).toBeVisible({ timeout: 30000 });
  await page.locator('input[type="file"]').setInputFiles({ name: "virus.exe", mimeType: "application/x-msdownload", buffer: Buffer.from("MZ") });
  await expect(page.getByRole("alert")).toContainText("not accepted");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("Submitted. Your lecturer will review it.")).toBeVisible();
  submissionUrl = page.url().split("?")[0];
});

test("another student cannot open the first student's assignment page submission", async ({ page }) => {
  await signIn(page, "STUDENT2");
  await page.goto(submissionUrl); // not in the class: RLS hides the assignment entirely
  await expect(page.getByText(/not found|404/i)).toBeVisible();
});

test("lecturer reviews the submission and returns it for revision", async ({ page }) => {
  await signIn(page, "LECTURER");
  await page.goto(assignmentUrl);
  await page.getByRole("link", { name: /Review/ }).first().click();
  await expect(page.getByRole("link", { name: "erd.pdf" })).toBeVisible();
  await page.getByLabel("Feedback").fill("Add cardinality to each relationship.");
  await page.getByRole("button", { name: "Return for revision" }).click();
  await expect(page.getByText("Returned to the student for revision.")).toBeVisible();
});

test("a second lecturer cannot access the first lecturer's class", async ({ page }) => {
  await signIn(page, "LECTURER2");
  await page.goto(classUrl.split("?")[0]);
  await expect(page.getByText(/not found|404/i)).toBeVisible();
});

test("student sees feedback, resubmits, updates a milestone and records AI usage", async ({ page }) => {
  await signIn(page, "STUDENT");
  await page.goto(submissionUrl);
  await expect(page.getByText("Add cardinality to each relationship.")).toBeVisible();
  await page.getByRole("button", { name: "Resubmit" }).click();
  await expect(page.getByText(/Submitted/)).toBeVisible();
  await page.goto(`${projectUrl}/workspace`);
  const idea = page.locator("#idea");
  await idea.locator("details").evaluate(d => { (d as HTMLDetailsElement).open = true; });
  await idea.getByLabel("Completed").check();
  await idea.getByLabel("Project notes").fill("Problem statement agreed with the team.");
  await idea.getByRole("button", { name: "Save milestone" }).click();
  await expect(page.getByText("Milestone saved.")).toBeVisible();
  await page.goto("/journal");
  await page.getByLabel("Which AI tool did you use?").fill("ChatGPT");
  await page.getByLabel("What problem were you solving?").fill("Understanding ERD cardinality");
  await page.getByLabel("What prompt did you provide?").fill("Explain one-to-many vs many-to-many with examples");
  await page.getByLabel("What output did the AI generate?").fill("An explanation with a booking example");
  await page.getByLabel("What did you understand?").fill("A slot has many bookings");
  await page.getByLabel("What did you modify?").fill("Added a join table");
  await page.getByLabel("How did you test the result?").fill("Checked the ERD in dbdiagram");
  await page.getByLabel("What did you learn?").fill("How to model many-to-many");
  await page.getByRole("button", { name: "Save journal entry" }).click();
  await expect(page.getByText("Journal entry saved.")).toBeVisible();
});
