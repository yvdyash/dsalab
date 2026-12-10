import { expect, test } from "@playwright/test";
import { catalog } from "../../algorithms/index.js";

const filenames = {
  cpp: "inverse.cpp",
  java: "Main.java",
  python: "inverse.py",
};

const expectedOutput = {
  dfs: "Order: 1 2 4 3 5 7 6",
  bfs: "Path: 1 2 4 5 7",
  components: "Components: 3",
  kahn: "Order: 1 2 3 4 5 6 7",
  dijkstra: "Distances: 0 3 2 5 8 6 8",
  zeroone: "Distances: 0 0 0 1 1 1 1",
  bipartite: "Teams: 1 2 2 1 1 2 1",
  floyd: "From 1: 0 5 8 9 15 17 INF",
  kruskal: "Total: 15",
};

for (const [language, filename] of Object.entries(filenames)) {
  test(`${language} runs all graph starters and all three modular inverse examples`, async ({
    page,
  }) => {
    // Each Java example starts its own compiler worker.
    test.setTimeout(language === "java" ? 360_000 : 180_000);
    await page.goto("/#playground");
    await page
      .getByRole("combobox", { name: "Language" })
      .selectOption(language);
    const replay = page.getByRole("dialog", { name: "Execution replay" });
    const status = page.locator("#runStatus");
    const errors = page.locator("#stderr");

    for (const [id, [name]] of Object.entries(catalog)) {
      await test.step(name, async () => {
        await page.goto(`/#graphs/visualizer/example/${id}`);
        await page.getByRole("button", { name: "Open Playground" }).click();
        await expect(page.locator("#pgAlgorithm")).toHaveText(name);
        await page.getByRole("button", { name: "Run & Visualize" }).click();
        await expect(replay).toBeVisible();
        await expect(status).toHaveText(/^(Finished|Stopped)$/, {
          timeout: 60_000,
        });
        expect(await status.textContent(), await errors.textContent()).toBe(
          "Finished",
        );
        await replay
          .getByRole("button", { name: "Compare with reference" })
          .click();
        await expect(page.locator("#stdout")).toContainText(expectedOutput[id]);
        await expect(replay.locator(".comparison")).toContainText(
          "The recorded decisions match.",
        );
        if (id === "bfs")
          await expect(replay.locator(".comparison")).toContainText("Hops: 4");
        await replay.getByRole("button", { name: "Back to code" }).click();
      });
    }
    await page.getByRole("button", { name: "View last replay" }).click();
    await expect(replay).toBeVisible();
    await replay.getByRole("button", { name: "Back to code" }).click();

    for (const [id, answer] of [
      ["prime", "Modular quotient: 500000004"],
      ["composite", "Modular quotient: 11"],
      ["none", "Euclid: no inverse"],
    ]) {
      await page.goto(`/#playground/inverse-${id}`);
      await expect(page.locator("#filename")).toHaveText(filename);
      await expect(
        page.getByRole("button", { name: "Run & Visualize" }),
      ).toBeHidden();
      await page.getByRole("button", { name: "Run", exact: true }).click();
      await expect(status).toHaveText(/^(Finished|Stopped)$/, {
        timeout: 40_000,
      });
      expect(await status.textContent(), await errors.textContent()).toBe(
        "Finished",
      );
      await expect(page.locator("#stdout")).toContainText(answer);
    }
  });
}

test("starter picker and local files preserve the selected source context", async ({
  page,
}) => {
  await page.goto("/#playground");
  await page.getByRole("combobox", { name: "Language" }).selectOption("java");
  const library = page.getByRole("dialog", { name: "Java 17 starter files" });
  await page.getByRole("button", { name: "Browse starters" }).click();
  await expect(
    library.getByRole("heading", { name: "Graphs · Traversal" }),
  ).toBeVisible();
  await expect(
    library.getByRole("heading", {
      name: "Math Concepts · Modular Arithmetic",
    }),
  ).toBeVisible();
  await expect(
    library.getByRole("button", { name: "Breadth-first search Main.java" }),
  ).toBeVisible();
  await library
    .getByRole("button", { name: "Composite modulus Main.java" })
    .click();
  const input = page.getByRole("textbox", { name: "Program standard input" });
  await expect(input).toHaveValue("5 12 7\n");
  await input.fill("7 12 3");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset starter and input" }).click();
  await expect(input).toHaveValue("5 12 7\n");

  await page.locator("#localSource").setInputFiles({
    name: "demo.py",
    mimeType: "text/plain",
    buffer: Buffer.from("print(42)\n"),
  });
  await expect(page.getByRole("combobox", { name: "Language" })).toHaveValue(
    "python",
  );
  await expect(
    page.getByRole("textbox", { name: "Program source code" }),
  ).toHaveValue("print(42)\n");
  await expect(
    page.getByRole("button", { name: "Run & Visualize" }),
  ).toBeHidden();
  await expect(page.getByRole("link", { name: /Back to/ })).toBeHidden();
  await page.getByRole("button", { name: "Browse starters" }).click();
  await page.getByRole("button", { name: "Depth-first search dfs.py" }).click();
  await page.getByRole("button", { name: "Resume local draft" }).click();
  await expect(
    page.getByRole("textbox", { name: "Program source code" }),
  ).toHaveValue("print(42)\n");
});
