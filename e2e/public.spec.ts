import { test, expect } from "@playwright/test";

test("all ten learning stage pages open", async ({ page }) => {
  await page.goto("/learning-path");
  const links = await page.locator('a[href^="/learning-path/"]').filter({ hasText: "Open stage" }).evaluateAll(as => as.map(a => (a as HTMLAnchorElement).getAttribute("href")!));
  expect(links).toHaveLength(10);
  for (const href of links) {
    await page.goto(href);
    await expect(page.getByRole("heading", { name: "Knowledge check" })).toBeVisible();
  }
});

test("tool library level filter and primary tool profile", async ({ page }) => {
  await page.goto("/tools");
  await page.getByRole("button", { name: "advanced", exact: true }).click();
  await expect(page.getByRole("link", { name: "Kubernetes", exact: true })).toBeVisible();
  await page.goto("/tools/react");
  await expect(page.getByRole("heading", { name: "Core concepts for beginners" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Knowledge check" })).toBeVisible();
});

test("video lessons show a click-to-load player with alternates and a clear fallback", async ({ page }) => {
  await page.goto("/videos/postgresql-intro");
  await expect(page.getByRole("link", { name: /Watch on YouTube/ }).first()).toHaveAttribute("href", /youtube\.com\/watch\?v=qw--VYLpxG4/);
  await expect(page.locator("iframe")).toHaveCount(0); // nothing loads from YouTube until the learner presses play
  await page.getByRole("button", { name: /Play video/ }).click();
  await expect(page.locator('iframe[src*="youtube-nocookie.com/embed/qw--VYLpxG4"]')).toBeVisible({ timeout: 15000 });

  // If the IFrame API is blocked, the plain embed is used and the learner is told; switching is manual.
  await page.route("https://www.youtube.com/iframe_api", route => route.abort());
  await page.goto("/videos/react-intro");
  const player = page.getByTestId("lesson-player");
  await expect(player).toHaveAttribute("data-video-id", "fireship-react-100s");
  await page.getByRole("button", { name: /Play video/ }).click();
  await expect(page.getByText(/can't be detected automatically/)).toBeVisible();
  await expect(player).toHaveAttribute("data-video-id", "fireship-react-100s"); // no auto-rotation
  await page.getByRole("button", { name: "Try another video" }).first().click();
  await expect(player).toHaveAttribute("data-video-id", "fcc-react-course-2022");
  await page.reload();
  await expect(page.getByTestId("lesson-player")).toHaveAttribute("data-video-id", "fcc-react-course-2022"); // remembered for the session

  // When every candidate failed this session, the lesson says so and keeps the written resources.
  await page.evaluate(() => sessionStorage.setItem("stackveya:video:vscode-setup", JSON.stringify({ selected: null, failed: ["vscode-official-15min"] })));
  await page.goto("/videos/vscode-setup");
  await expect(page.getByText("No currently verified embeddable video")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Official written resources" })).toBeVisible();
});

test("setup guide explains that real code is built in VS Code", async ({ page }) => {
  await page.goto("/getting-started");
  await expect(page.getByText(/not a full-stack development environment/)).toBeVisible();
});

test("health endpoint reports configuration without secrets", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body.app).toBe("ok");
  expect(JSON.stringify(body)).not.toMatch(/sk-|eyJ|service_role/);
});
