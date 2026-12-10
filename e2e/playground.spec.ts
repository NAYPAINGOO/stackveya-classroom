import { test, expect } from "@playwright/test";

test("playground lists sections and labels external tools honestly", async ({ page }) => {
  await page.goto("/playground");
  await expect(page.getByRole("heading", { name: "Code starters" })).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0); // nothing third-party loads until a button is pressed
  const studio = page.getByTestId("integration-google-ai-studio");
  await expect(studio).toContainText("Opens official site");
  await expect(studio.getByRole("link", { name: /Open Google AI Studio/ })).toHaveAttribute("href", "https://aistudio.google.com/");
  await page.getByLabel("Search").fill("Postman");
  await expect(page.getByTestId("integration-postman")).toBeVisible();
  await expect(page.getByTestId("integration-vercel")).toHaveCount(0);
});

test("StackBlitz starter posts only to stackblitz.com", async ({ page, context }) => {
  await page.goto("/playground");
  const popupPromise = context.waitForEvent("page");
  const requestPromise = context.waitForEvent("request", r => r.url().startsWith("https://stackblitz.com/run"));
  await page.getByTestId("starter-html-css-card").getByRole("button", { name: /Open in StackBlitz/ }).click();
  const request = await requestPromise;
  expect(request.method()).toBe("POST");
  expect(request.postData()).toContain("project%5Btemplate%5D=html");
  (await popupPromise).close();
});

test("Figma preview rejects non-Figma links and embeds only embed.figma.com", async ({ page }) => {
  await page.goto("/playground#figma");
  const input = page.getByLabel(/Figma file, prototype or FigJam link/);
  await input.fill("https://evil.example.com/design/AbCdEfGhIj1234");
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("alert")).toContainText("Only links from figma.com");
  await expect(page.locator("iframe")).toHaveCount(0);
  await input.fill("https://www.figma.com/design/AbCdEfGhIj1234/Wireframes");
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.locator('iframe[src^="https://embed.figma.com/design/AbCdEfGhIj1234?embed-host=stackveya"]')).toHaveCount(1);
});

test("SQL sandbox runs real PostgreSQL in the browser: CRUD, keys, joins, constraints, reset", async ({ page }) => {
  test.slow(); // first load downloads the PGlite WebAssembly bundle from StackVeya
  const cdn: string[] = [];
  page.on("request", r => { if (/jsdelivr|unpkg|esm\.sh/.test(r.url())) cdn.push(r.url()); });
  await page.goto("/playground#sql");
  await page.getByRole("button", { name: "Start SQL sandbox" }).click();
  await expect(page.getByText("Sandbox ready")).toBeVisible({ timeout: 60000 });
  const run = async (sql: string) => { await page.locator("#sql-input").fill(sql); await page.getByRole("button", { name: "Run SQL" }).click(); };

  await run("SELECT version() AS v;");
  await expect(page.getByRole("cell", { name: /PostgreSQL/ })).toBeVisible(); // real PostgreSQL, not SQLite

  await run(`CREATE TABLE rooms (id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE bookings (id SERIAL PRIMARY KEY, room_id INT NOT NULL REFERENCES rooms(id), who TEXT NOT NULL);
INSERT INTO rooms (name) VALUES ('Lab A'), ('Lab B');
INSERT INTO bookings (room_id, who) VALUES (1, 'Aina'), (1, 'Ben'), (2, 'Chloe');
UPDATE bookings SET who = 'Benjamin' WHERE who = 'Ben';
DELETE FROM bookings WHERE who = 'Chloe';
SELECT r.name, COUNT(b.id) AS n FROM rooms r LEFT JOIN bookings b ON b.room_id = r.id GROUP BY r.name ORDER BY r.name;`);
  await expect(page.getByRole("row", { name: /Lab A\s+2/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /Lab B\s+0/ })).toBeVisible();

  await run("INSERT INTO bookings (room_id, who) VALUES (99, 'Ghost');");
  await expect(page.getByRole("alert")).toContainText(/foreign key/i);
  await run("INSERT INTO rooms (name) VALUES ('Lab A');");
  await expect(page.getByRole("alert")).toContainText(/unique|duplicate/i);

  await page.getByLabel("Exercise").selectOption("select-year2");
  await run("SELECT full_name, email FROM students WHERE year_of_study = 2 ORDER BY full_name;");
  await expect(page.getByText(/Correct/)).toBeVisible();

  await page.getByRole("button", { name: "Reset sample data" }).click();
  await expect(page.getByText("Sandbox ready")).toBeVisible({ timeout: 60000 });
  await page.getByLabel("Exercise").selectOption("");
  await run("SELECT count(*) AS n FROM information_schema.tables WHERE table_name = 'rooms';");
  await expect(page.getByRole("cell", { name: "0", exact: true })).toBeVisible(); // reset removed the learner's tables
  expect(cdn).toEqual([]); // bundled locally, no CDN
});

test("each tab gets its own isolated SQL database", async ({ browser }) => {
  test.slow();
  const ctx = await browser.newContext();
  const [a, b] = [await ctx.newPage(), await ctx.newPage()];
  for (const p of [a, b]) { await p.goto("/playground#sql"); await p.getByRole("button", { name: "Start SQL sandbox" }).click(); await expect(p.getByText("Sandbox ready")).toBeVisible({ timeout: 60000 }); }
  await a.locator("#sql-input").fill("DELETE FROM students;"); await a.getByRole("button", { name: "Run SQL" }).click();
  await b.locator("#sql-input").fill("SELECT count(*) AS n FROM students;"); await b.getByRole("button", { name: "Run SQL" }).click();
  await expect(b.getByRole("cell", { name: "4", exact: true })).toBeVisible();
  await ctx.close();
});

test("StackBlitz starter opens in the live editor (needs internet)", async ({ page, context }) => {
  test.skip(!process.env.E2E_LIVE_PROVIDERS, "Set E2E_LIVE_PROVIDERS=1 to test the real StackBlitz service.");
  test.slow();
  await page.goto("/playground#code");
  const popup = context.waitForEvent("page");
  await page.getByTestId("starter-js-dom").getByRole("button", { name: /Open in StackBlitz/ }).click();
  const sb = await popup;
  await sb.waitForURL(/stackblitz\.com\/edit\//, { timeout: 60000 });
  await expect(sb.getByText("index.js").first()).toBeVisible({ timeout: 60000 });
  await page.getByTestId("starter-html-css-card").getByRole("button", { name: /Load editor here/ }).click();
  const frame = page.frameLocator('iframe[name="stackblitz-html-css-card"]');
  await expect(frame.getByText("index.html").first()).toBeVisible({ timeout: 60000 });
});

test("tool library access filters and Try this tool card", async ({ page }) => {
  await page.goto("/tools");
  await page.getByRole("button", { name: /Try inside StackVeya \(/ }).click();
  await expect(page.getByRole("link", { name: "Figma", exact: true })).toBeVisible();
  await page.goto("/tools/postman");
  const card = page.getByTestId("try-this-tool");
  await expect(card).toContainText("Opens the official site");
  await expect(card).toContainText("Evidence");
});

test("served security headers restrict frames to the allowlist on every page type", async ({ request }) => {
  for (const path of ["/", "/learning-path", "/learning-path/database-development", "/tools/figma", "/videos/react-intro", "/playground", "/sign-in"]) {
    const res = await request.get(path);
    expect(res.status(), path).toBeLessThan(400);
    const h = res.headers();
    expect(h["content-security-policy"], path).toBe("frame-src 'self' https://www.youtube-nocookie.com https://stackblitz.com https://embed.figma.com; frame-ancestors 'none'; object-src 'none'; base-uri 'self'");
    expect(h["x-frame-options"], path).toBe("DENY");
    expect(h["cross-origin-embedder-policy"], path).toBeUndefined(); // COOP/COEP deliberately not set globally
  }
});
