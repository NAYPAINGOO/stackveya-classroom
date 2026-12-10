import { test, expect } from "@playwright/test";

const widths = [390, 768, 1024, 1280, 1440];
const pages = ["/", "/learning-path", "/learning-path/frontend-development", "/tools", "/tools/postman", "/videos/react-intro", "/playground", "/pbl-projects"];

for (const width of widths) {
  test(`no horizontal overflow and working navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of pages) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBeLessThan(400);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${path} overflows by ${overflow}px at ${width}`).toBeLessThanOrEqual(0);
    }
    await page.goto("/");
    if (width < 1280) {
      await page.getByRole("button", { name: /menu/i }).click();
      await expect(page.getByRole("link", { name: "Playground" }).last()).toBeVisible();
    } else {
      await expect(page.getByRole("navigation").getByRole("link", { name: "Playground" }).first()).toBeVisible();
    }
  });
}
