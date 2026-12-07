import { expect, test } from "@playwright/test";

test("modular division covers unique, multiple, and impossible outcomes", async ({
  page,
}) => {
  await page.goto("/#math/modular");
  const result = page.locator(".modular-map .math-result");
  const fermat = page.getByRole("button", { name: "Next power step" });
  await expect(result).toContainText("Inverse: 4. Solutions: 5.");
  await page.getByRole("button", { name: "Result residue 1" }).click();
  await expect(page.locator(".map-interpretation")).toContainText(
    "4 is the inverse",
  );
  for (let i = 0; i < 3; i++) await fermat.click();
  await expect(page.locator(".fermat-caption")).toHaveText("Inverse: 4.");

  await page.getByRole("button", { name: "Pair count mod 6" }).click();
  await expect(result).toContainText("Solutions: 2, 5.");
  await expect(fermat).toBeDisabled();
  await page.getByRole("button", { name: "Show all" }).click();
  await expect(page.locator(".bezout")).toContainText("= 2.");
  await page.getByRole("button", { name: "No solution", exact: true }).click();
  await expect(result).toContainText("No solution");
  await page.getByLabel("Multiplier a").fill("5");
  await page.getByLabel("Stored remainder b").fill("7");
  await page.getByLabel("Modulus m").fill("12");
  await page.getByRole("button", { name: "Apply", exact: true }).click();
  await expect(result).toContainText("Inverse: 5. Solutions: 11.");
});

test("both inverse methods have a snippet for each language", async ({
  page,
}) => {
  await page.goto("/#math/modular");
  const snippets = {
    cpp: [/inverseEuclid/, /powMod/],
    java: [/inverseEuclid/, /powMod/],
    python: [/inverse_euclid/, /pow\(/],
  };
  for (const [language, [euclid, fermat]] of Object.entries(snippets)) {
    await page
      .getByRole("combobox", { name: "Language" })
      .selectOption(language);
    await page
      .getByRole("button", { name: "Extended Euclid", exact: true })
      .click();
    await expect(page.locator(".inverse-method-note")).toContainText(
      "any modulus",
    );
    await expect(page.locator(".inverse-snippet")).toHaveText(euclid);
    await page.getByRole("button", { name: "Fermat", exact: true }).click();
    await expect(page.locator(".inverse-method-note")).toContainText(
      "known prime",
    );
    await expect(page.locator(".inverse-snippet")).toHaveText(fermat);
  }
});

test("subtraction game plays a round and recomputes winning states for custom moves", async ({
  page,
}) => {
  await page.goto("/#math/games");
  await page.getByRole("button", { name: "Reveal strategy" }).click();
  await page.getByRole("button", { name: "2 stones, losing" }).click();
  await expect(page.locator(".state-caption")).toContainText(
    "2 stones is losing",
  );
  await page.getByLabel("Allowed moves").fill("1, 2, 3");
  await page.getByLabel("Starting stones").fill("2");
  await page.getByRole("button", { name: "New round" }).click();
  await page
    .getByRole("button", { name: "2 stones, winning, changed" })
    .click();
  await expect(page.locator(".state-caption")).toContainText(
    "Take 2 → 0 stones (losing",
  );
  await page.getByRole("button", { name: "Take 2" }).click();
  await expect(page.locator(".game-turn")).toContainText("You win");
  await page.getByRole("button", { name: "Reset example" }).click();
  await page.getByRole("button", { name: "Take 3" }).click();
  await expect(page.locator(".move-history li")).toHaveCount(2);
});
