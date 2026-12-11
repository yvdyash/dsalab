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

test("Climbing Stairs shows all three routes and their last jumps", async ({
  page,
}) => {
  await page.goto("/#dp");
  await page.getByRole("link", { name: "Start Climbing Stairs" }).click();
  const lesson = page.getByRole("region", {
    name: "Climbing Stairs visualizer",
  });
  await lesson.getByRole("button", { name: "Tabulation" }).click();
  await page.getByRole("button", { name: "Jump to result" }).click();
  const jumps = page.getByRole("region", { name: "Jump decisions" });
  await expect(jumps).toContainText("Stair 2 → 3 (1 step) 2 routes");
  await expect(jumps).toContainText("Stair 1 → 3 (2 steps) 1 route");
  await expect(jumps).toContainText("1 + 1 + 1 · 2 + 1 · 1 + 2");
});

test("Frog 1 validates edits and sends the applied heights and selected code to Playground", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 850 });
  await page.goto("/#dp/frog-1");
  await page.getByRole("button", { name: "Jump to result" }).click();
  const jumps = page.getByRole("region", { name: "Jump decisions" });
  await expect(jumps).toContainText("30 + 20 = 50");
  await expect(jumps).toContainText("20 + 10 = 30 · Chosen");
  await expect(jumps).toContainText("Cheapest route 1 → 2 → 4");

  const heights = page.getByLabel("Stone heights");
  await heights.fill("10 0 25");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByRole("alert")).toContainText("Enter 2–12 heights");
  await expect(jumps).toContainText("Cheapest route 1 → 2 → 4");
  await heights.fill("10, 30, 11, 25");
  await page.getByRole("button", { name: "Apply" }).click();
  await page.getByRole("button", { name: "Tabulation" }).click();
  await page.getByRole("button", { name: "Jump to result" }).click();
  await expect(jumps).toContainText("Cheapest route 1 → 3 → 4");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBeLessThanOrEqual(1);

  await page.getByRole("button", { name: "View code" }).click();
  const code = page.getByRole("dialog", { name: "Frog 1 code" });
  await expect(code.locator("code")).toContainText("print(cost[-1])");
  await code.getByLabel("Language").selectOption("cpp");
  await expect(code.locator("code")).toContainText("std::min");
  await code.getByRole("link", { name: "Open in Playground" }).click();
  await expect(
    page.getByRole("main").getByRole("combobox", { name: "Language" }),
  ).toHaveValue("cpp");
  await expect(page.getByLabel("Program standard input")).toHaveValue(
    "4\n10 30 11 25\n",
  );
  await expect(
    page.getByRole("link", { name: "Back to Frog 1" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.locator("#stdout")).toHaveText("15", { timeout: 30_000 });
  await page.getByRole("link", { name: "Back to Frog 1" }).click();
  await expect(jumps).toContainText("Cheapest route 1 → 3 → 4");
});
