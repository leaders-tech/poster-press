/*
This file checks the card's quick check in a real browser: type a headline, swap colors, save, and open the link in a fresh private browser.
Edit this file when the editor, the save flow, or the saved poster page changes.
Copy a test here when you add another browser flow.
*/

import { expect, test } from "@playwright/test";

test("swap colors, save, and open the link in a private browser", async ({ page, browser }) => {
  await page.goto("/make?template=concert");
  await page.getByLabel("Headline").fill("ROBOT\nDANCE");
  await page.getByLabel("Subtitle").fill("Tonight at 7");

  const poster = page.getByTestId("poster");
  const headline = poster.locator('[data-role="headline"]');
  const oldBackground = await poster.evaluate((node) => getComputedStyle(node).backgroundColor);
  await page.getByRole("button", { name: "⇄ Swap colors" }).click();
  await expect(headline).toHaveCSS("color", oldBackground);

  await page.getByRole("button", { name: "Save and get link" }).click();
  await expect(page).toHaveURL(/\/p\/[\w-]+$/);
  await expect(page.getByText("Saved!")).toBeVisible();
  const link = page.url();
  const savedBackground = await page.getByTestId("poster").evaluate((node) => getComputedStyle(node).backgroundColor);

  const privateContext = await browser.newContext();
  const privatePage = await privateContext.newPage();
  await privatePage.goto(link);
  const privatePoster = privatePage.getByTestId("poster");
  await expect(privatePoster.locator('[data-role="headline"]')).toHaveText("ROBOT\nDANCE");
  await expect(privatePoster.locator('[data-role="subtitle"]')).toHaveText("Tonight at 7");
  await expect(privatePoster).toHaveCSS("background-color", savedBackground);
  await expect(privatePoster.locator('[data-role="headline"]')).toHaveCSS("color", oldBackground);
  await privateContext.close();
});

test("added text can be dragged and is kept after saving", async ({ page }) => {
  await page.goto("/make?template=party");
  await page.getByRole("button", { name: "+ Add text" }).click();
  const added = page.getByTestId("poster").getByText("New text");
  const box = (await added.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 80, { steps: 5 });
  await page.mouse.up();
  const moved = (await added.boundingBox())!;
  expect(moved.y).toBeGreaterThan(box.y + 40);

  await page.getByRole("button", { name: "Save and get link" }).click();
  await expect(page.getByTestId("poster").getByText("New text")).toBeVisible();
});

test("empty headline cannot be saved", async ({ page }) => {
  await page.goto("/make");
  await page.getByLabel("Headline").fill("");
  await page.getByRole("button", { name: "Save and get link" }).click();
  await expect(page.getByRole("alert")).toHaveText("Write a headline first.");
});

test("unknown poster link shows a friendly message", async ({ page }) => {
  await page.goto("/p/does-not-exist");
  await expect(page.getByRole("heading", { name: "Poster not found" })).toBeVisible();
});
