import { expect, test } from "@playwright/test";

test("Fibonacci exposes repeated calls, cache hits and the bottom-up table", async ({
  page,
}) => {
  await page.goto("/#dp/fibonacci");
  await expect(
    page.getByRole("heading", { name: "Fibonacci", level: 1 }),
  ).toBeVisible();
  await page.getByLabel("Highlight state").selectOption("4");
  await page.getByRole("button", { name: "Next call" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Call F(4)" }),
  ).toContainText("called 1 time");
  const step = page.getByRole("slider", { name: "Playback step" });
  await step.press("End");
  await expect(page.locator(".dp-stats")).toContainText("Calls made67");

  await page.getByRole("button", { name: "Memoization" }).click();
  await step.press("End");
  await expect(page.locator(".dp-stats")).toContainText("Calls made15");
  await expect(page.locator(".dp-stats")).toContainText("Cache hits6");
  await expect(page.locator('.dp-tree [data-status="hit"]')).toHaveCount(6);

  await page.getByRole("button", { name: "Tabulation" }).click();
  await step.press("End");
  await expect(page.locator(".dp-caption")).toHaveText("F(8) = 21.");
  await page.getByRole("button", { name: "Previous step" }).click();
  await expect(page.locator(".dp-cell.dependency span")).toHaveText([
    "F(6)",
    "F(7)",
  ]);
});

test("Home and the DP guide reach Factorial at phone width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 850 });
  await page.goto("/#home");
  await page.getByRole("link", { name: "Explore Dynamic Programming" }).click();
  await page.getByRole("link", { name: "Start Factorial" }).click();
  await expect(
    page.getByRole("heading", { name: "Factorial", level: 1 }),
  ).toBeVisible();
  await expect(page.locator('#breadcrumb [aria-current="page"]')).toHaveText(
    "Factorial",
  );
  await page.getByLabel("Input n").fill("0");
  await page.getByRole("button", { name: "Apply" }).click();
  await page.getByRole("slider", { name: "Playback step" }).press("End");
  await expect(page.locator(".dp-caption")).toHaveText("fact(0) = 1.");
  await page.getByRole("link", { name: "Fibonacci", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Fibonacci", level: 1 }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Navigation menu" }).click();
  const drawer = page.getByRole("dialog", { name: "DSA Lab" });
  await expect(drawer.locator('[aria-current="page"]')).toHaveText("Fibonacci");
});

test("the DP overview teaches the fixed Fibonacci example before the visualizers", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 850 });
  await page.goto("/#dp");
  const preview = page.getByRole("figure", { name: "Follow F(4)" });
  await expect(preview.getByRole("status")).toContainText(
    "Each F(2) makes its own calls",
  );
  await preview.getByRole("button", { name: "Memoization" }).click();
  await expect(preview.getByRole("status")).toContainText(
    "two child calls disappear",
  );
  await expect(preview.locator(".dp-mini-children")).toHaveCount(1);
  await preview.getByRole("button", { name: "Tabulation" }).click();
  await expect(preview.locator(".dp-mini-table strong")).toHaveText([
    "0",
    "1",
    "1",
    "2",
    "3",
  ]);
  await expect(
    page.getByRole("heading", { name: "Compare with factorial" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Top-down with memoization" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Bottom-up with tabulation" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);
  await page.getByRole("link", { name: "Start Fibonacci" }).click();
  await expect(
    page.getByRole("heading", { name: "Fibonacci", exact: true, level: 1 }),
  ).toBeVisible();
});
