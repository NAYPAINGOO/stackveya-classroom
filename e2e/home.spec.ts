import { test, expect } from "@playwright/test";

test("homepage explains StackVeya and links to learning and sign-up", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /learn how to build one/i })).toBeVisible();
  await expect(page.getByRole("link", { name: "Start Learning" })).toHaveAttribute("href", "/sign-up");
  await page.getByRole("link", { name: "Explore Learning Path" }).click();
  await expect(page).toHaveURL(/\/learning-path$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Ten stages");
});

test("all ten stages are reachable and include a knowledge check", async ({ page }) => {
  await page.goto("/learning-path");
  const stageLinks = page.locator('a[href^="/learning-path/"]').filter({ hasText: "Open stage" });
  await expect(stageLinks).toHaveCount(10);
  await page.goto("/learning-path/frontend-development");
  await expect(page.getByRole("heading", { name: "Knowledge check" })).toBeVisible();
  await expect(page.getByRole("link", { name: "React" }).first()).toBeVisible();
});

test("tool library search, filter and compare", async ({ page }) => {
  await page.goto("/tools");
  await page.getByLabel("Search tools").fill("postgres");
  await expect(page.getByRole("link", { name: "PostgreSQL", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Compare" }).first().click();
  await expect(page.getByText(/Compare 1 tool/)).toBeVisible();
  await page.goto("/tools/selection");
  await expect(page.getByRole("table")).toContainText("Google AI Studio");
});

test("mobile navigation opens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "PBL Projects" })).toBeVisible();
});

test("registration and login forms are reachable and accessible", async ({ page }) => {
  await page.goto("/sign-up");
  await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  await page.getByRole("link", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
});
