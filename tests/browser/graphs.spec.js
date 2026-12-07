import { expect, test } from "@playwright/test";
import { catalog, hasSource } from "../../algorithms/index.js";

const outcomes = {
  dfs: /Visit order: 1.*2.*4/,
  bfs: /Hops.*4/,
  components: /3 components/,
  kahn: /1.*2.*3.*4.*5.*6.*7/,
  dijkstra: /Cost.*8/,
  zeroone: /Cost.*1/,
  bipartite: /Teams: 1 2 2 1 1 2 1/,
  floyd: /All pairs are ready/,
  kruskal: /cost 15/,
};

for (const [id, [name]] of Object.entries(catalog)) {
  test(`${name} example renders, steps, and reaches its result`, async ({
    page,
  }) => {
    await page.goto(`/#graphs/visualizer/${id}`);
    await expect(
      page.getByRole("heading", { name: "Graph Visualizer" }),
    ).toBeVisible();
    await expect(page.locator("#algorithm")).toHaveValue(id);
    await expect(page.locator("#stage svg circle[r='18']")).toHaveCount(7);
    await expect(page.locator("#edgeInput")).toHaveValue(/^7 /);
    const params = expect(page.locator("#algorithmInputs"));
    if (hasSource(id)) await params.toBeVisible();
    else await params.toBeHidden();
    await expect(page.locator("#practiceContext")).toBeVisible();

    const playback = page.locator("#playback");
    const step = playback.getByRole("slider");
    await playback.getByRole("button", { name: "Next step" }).click();
    await expect(step).toHaveValue("1");
    await expect(page.locator("#caption")).not.toContainText("Press Play");
    await playback.getByRole("button", { name: "Previous step" }).click();
    await expect(step).toHaveValue("0");
    await step.focus();
    await step.press("End");
    await expect(page.locator("#caption")).toHaveText(outcomes[id]);

    await page.getByRole("button", { name: "Read editorial" }).click();
    const editorial = page.getByRole("dialog", { name });
    await expect(
      editorial.getByRole("heading", { name: "Algorithm and invariant" }),
    ).toBeVisible();
    await expect(editorial.getByRole("link", { name: /.+/ })).toBeVisible();
    const exercise = editorial.getByRole("button", { name: "Break the claim" });
    if (id === "dijkstra") {
      await exercise.click();
      await editorial.getByLabel("New weight").fill("8");
      await editorial.getByRole("button", { name: "Check prediction" }).click();
      await expect(editorial.getByRole("status")).toContainText(
        "Counterexample found",
      );
    } else {
      await expect(exercise).toBeHidden();
    }
    await editorial.getByRole("button", { name: "Close editorial" }).click();
    await playback.getByRole("button", { name: "Restart" }).click();
    await expect(step).toHaveValue("0");
  });
}

test("invalid edits preserve the applied graph and new input reaches Playground", async ({
  page,
}) => {
  await page.goto("/#graphs/visualizer/dfs");
  await page.locator("#edgeInput").fill("4 2\n1 2");
  await expect(
    page.getByRole("button", { name: "Open Playground" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Apply input" }).click();
  await expect(page.locator("#inputStatus")).toContainText("Found 1 edge rows");
  await expect(page.locator("#stage .stage-meta")).toContainText("7 vertices");
  await page.getByRole("button", { name: "Discard" }).click();
  await page.getByRole("button", { name: "Open Playground" }).click();
  await expect(page.locator("#stdin")).toHaveValue(/^7 /);
  await page.getByRole("link", { name: "Back to Graph Visualizer" }).click();

  await page.locator("#edgeInput").fill("4 2\n1 2\n2 3");
  await page.getByRole("button", { name: "Apply input" }).click();
  await page.getByLabel("Start vertex").selectOption("2");
  await page.getByLabel("Target vertex").selectOption("3");
  await page.getByRole("button", { name: "Open Playground" }).click();
  await expect(page.locator("#stdin")).toHaveValue("4 2\n1 2\n2 3\n2 3\n");
  await page.getByRole("link", { name: "Back to Graph Visualizer" }).click();
  await expect(page).toHaveURL(/visualizer\/dfs$/);
  await expect(page.locator("#stage .stage-meta")).toContainText("4 vertices");
  await expect(page.getByLabel("Start vertex")).toHaveValue("2");
  await expect(page.locator("#practiceContext")).toBeVisible();
  await page.getByRole("combobox", { name: "Algorithm" }).selectOption("bfs");
  await expect(page.locator("#practiceContext")).toBeHidden();
});

test("an incompatible algorithm offers its own working preset", async ({
  page,
}) => {
  await page.goto("/#graphs/visualizer");
  await page.getByRole("combobox", { name: "Algorithm" }).selectOption("kahn");
  await expect(page.locator("#incompatible")).toContainText(
    "needs directed edges",
  );
  await expect(
    page.locator("#playback").getByRole("button", { name: "Next step" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Load example and play" }).click();
  await expect(page.getByLabel("Direction")).toHaveValue("true");
  await expect(
    page.locator("#playback").getByRole("button", { name: "Next step" }),
  ).toBeEnabled();
});
