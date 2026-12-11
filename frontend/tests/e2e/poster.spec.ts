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
  const added = page.getByTestId("poster").locator('[data-role="extra"]', { hasText: "New text" });
  const box = (await added.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 80, { steps: 5 });
  await page.mouse.up();
  const moved = (await added.boundingBox())!;
  expect(moved.y).toBeGreaterThan(box.y + 40);

  await page.getByRole("button", { name: "Save and get link" }).click();
  await expect(page.getByTestId("poster").locator('[data-role="extra"]', { hasText: "New text" })).toBeVisible();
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

test("shapes stretch with handles, snap to the wall, and can be deleted", async ({ page }) => {
  await page.goto("/make?template=party");
  await page.getByRole("button", { name: "Add arrow" }).click();
  const poster = page.getByTestId("poster");
  const shape = poster.locator('[data-role="shape"]');
  const before = (await shape.boundingBox())!;

  // Pull the right handle: the arrow gets longer but not taller.
  const handle = page.locator('[data-handle="x"]').last();
  const handleBox = (await handle.boundingBox())!;
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(handleBox.x + 80, handleBox.y + handleBox.height / 2, { steps: 5 });
  await page.mouse.up();
  const stretched = (await shape.boundingBox())!;
  expect(stretched.width).toBeGreaterThan(before.width + 100);
  expect(Math.round(stretched.height)).toBe(Math.round(before.height));

  // Drag it close to the left wall: it sticks right against the wall.
  const posterBox = (await poster.boundingBox())!;
  const grabX = stretched.x + stretched.width - 15;
  const grabY = stretched.y + stretched.height / 2;
  await page.mouse.move(grabX, grabY);
  await page.mouse.down();
  await page.mouse.move(grabX - (stretched.x - posterBox.x) + 4, grabY + 120, { steps: 10 });
  const guide = page.locator(".bg-fuchsia-400.w-0\\.5");
  await expect(guide).toBeVisible();
  await page.mouse.up();
  const snapped = (await shape.boundingBox())!;
  expect(Math.abs(snapped.x - posterBox.x)).toBeLessThan(1);

  // The Delete key removes the selected shape.
  await page.keyboard.press("Delete");
  await expect(shape).toHaveCount(0);
});

test("text can line up on the left and sit right against the right edge", async ({ page }) => {
  await page.goto("/make?template=concert");
  await page.getByLabel("Headline").click();
  await page.getByRole("button", { name: "Align left" }).click();
  const headline = page.getByTestId("poster").locator('[data-role="headline"]');
  await expect(headline).toHaveCSS("text-align", "left");
  await page.getByRole("button", { name: "Right edge ⇥" }).click();
  const posterBox = (await page.getByTestId("poster").boundingBox())!;
  const box = (await headline.boundingBox())!;
  expect(Math.abs(box.x + box.width - (posterBox.x + posterBox.width))).toBeLessThan(1.5);
});

test("a shape moved with the position buttons is saved and shown on the link", async ({ page }) => {
  await page.goto("/make?template=wanted");
  await page.getByRole("button", { name: "Add star" }).click();
  await page.getByRole("button", { name: "⤒ Top edge" }).click();
  await page.getByRole("button", { name: "⇤ Left edge" }).click();
  await page.getByRole("button", { name: "Save and get link" }).click();
  await expect(page).toHaveURL(/\/p\/[\w-]+$/);
  const poster = page.getByTestId("poster");
  const star = poster.locator('[data-role="shape"]');
  await expect(star).toHaveCount(1);
  const posterBox = (await poster.boundingBox())!;
  const starBox = (await star.boundingBox())!;
  expect(Math.abs(starBox.x - posterBox.x)).toBeLessThan(1);
  expect(Math.abs(starBox.y - posterBox.y)).toBeLessThan(1);
});
