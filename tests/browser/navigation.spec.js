import { expect, test } from "@playwright/test";

const pages = [
  ["#home", "See how algorithms solve problems."],
  ["#graphs", "Graphs"],
  ["#graphs/visualizer", "Graph Visualizer"],
  ["#graphs/visualizer/playground", "Playground"],
  ["#playground", "Playground"],
  ["#math", "Math Concepts"],
  ["#math/modular", "Modular Arithmetic"],
  ["#math/games", "Game Theory"],
  ["#about", "About DSA Lab"],
];

for (const width of [360, 768, 1440]) {
  test(`every page displays at ${width}px without page overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const [route, title] of pages) {
      await page.goto("/" + route);
      const heading = page.getByRole("heading", {
        name: title,
        level: 1,
        exact: true,
      });
      await expect(heading, route).toBeVisible();
      await expect(page.locator("main:visible")).toHaveCount(1);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow, route).toBeLessThanOrEqual(1);
    }
    expect(errors).toEqual([]);
  });
}

test("home preview, drawer, and breadcrumbs agree with the active page", async ({
  page,
}) => {
  await page.goto("/#home");
  const preview = page.getByRole("region", { name: /Live preview/ });
  await preview.getByRole("button", { name: "Next step" }).click();
  await expect(preview.getByRole("slider")).toHaveValue("1");
  await preview
    .getByRole("link", { name: "Open the full BFS visualizer" })
    .click();
  await expect(page.locator("#algorithm")).toHaveValue("bfs");
  await expect(page.locator("#practiceContext")).toBeHidden();

  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await breadcrumb.getByRole("link", { name: "Graphs", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Graphs", level: 1 }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Navigation menu" }).click();
  const drawer = page.getByRole("dialog", { name: "DSA Lab" });
  await drawer.getByRole("link", { name: "Modular Arithmetic" }).click();
  await expect(drawer).toBeHidden();
  await expect(breadcrumb.locator('a[aria-current="page"]')).toHaveText(
    "Modular Arithmetic",
  );
  await breadcrumb.getByRole("link", { name: "Math Concepts" }).click();
  await expect(breadcrumb.locator('a[aria-current="page"]')).toHaveText(
    "Math Concepts",
  );
  await page.getByRole("link", { name: "Open Game Theory" }).click();
  await expect(breadcrumb.locator('a[aria-current="page"]')).toHaveText(
    "Game Theory",
  );
});

test("Home and About have consistent actions and the shared footer", async ({
  page,
}) => {
  await page.goto("/#home");
  const hero = page.locator(".learning-hero");
  const graphs = hero.getByRole("link", { name: "Explore Graphs" });
  const math = hero.getByRole("link", { name: "Explore Math Concepts" });
  await expect(graphs).toHaveCSS("background-color", "rgb(8, 99, 84)");
  await expect(math).toHaveCSS("background-color", "rgb(8, 99, 84)");
  await expect(math).toHaveAttribute("href", "#math");

  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText("© 2026 DSA Lab");
  await expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute(
    "href",
    "https://github.com/yvdyash/dsalab",
  );
  await footer.getByRole("link", { name: "About us" }).click();

  const about = page.getByRole("main");
  for (const name of [
    "Read the Graphs guide",
    "Explore Math Concepts",
    "Open the Playground",
  ]) {
    await expect(about.getByRole("link", { name })).toHaveCSS(
      "background-color",
      "rgb(8, 99, 84)",
    );
  }
  await expect(footer).toBeVisible();
});
