import { expect, test } from "@playwright/test";

test("a missing Java worker reports the asset and a new run retries the download", async ({
  page,
}) => {
  const workerUrl = /\/ristretto\/assets\/runner\.worker-[^/]+\.js$/;
  let requests = 0;
  await page.route(/https:\/\/theseus-rs\.github\.io\/ristretto\//, (route) => {
    if (workerUrl.test(route.request().url())) {
      requests++;
      return route.fulfill({ status: requests === 1 ? 404 : 503 });
    }
    // Hold the other downloads so this test isolates the worker failure.
  });
  await page.addInitScript(() => {
    localStorage.setItem("graphworkLanguage", "java");
  });
  await page.goto("/#playground/inverse-prime");

  const run = page.getByRole("button", { name: "Run", exact: true });
  await run.click();
  await expect(page.locator("#stderr")).toContainText(
    'asset "worker" could not be downloaded (HTTP 404)',
  );
  await run.click();
  await expect(page.locator("#stderr")).toContainText(
    'asset "worker" could not be downloaded (HTTP 503)',
  );
  expect(requests).toBe(2);
});

test("Java replay shows elapsed compile time and can be cancelled from the dialog", async ({
  page,
}) => {
  test.setTimeout(65_000);
  await page.addInitScript(() =>
    localStorage.setItem("graphworkLanguage", "java"),
  );
  await page.goto("/#graphs/visualizer/playground");
  await page.getByRole("button", { name: "Run & Visualize" }).click();
  const dialog = page.getByRole("dialog", { name: "Execution replay" });
  await expect(dialog).toContainText("This can take 10 seconds or more.", {
    timeout: 35_000,
  });
  const replayBar = dialog.getByRole("progressbar", {
    name: "Java compilation",
  });
  await expect(replayBar).toBeVisible();
  await expect(dialog.locator("#replayElapsed")).toHaveText(
    /[1-9]\d*s elapsed/,
  );
  await dialog.getByRole("button", { name: "Cancel run" }).click();
  await expect(dialog).toContainText("Run cancelled.");
  await expect(dialog.locator("#replayElapsed")).toBeHidden();
  await expect(replayBar).toBeHidden();
  await dialog.getByRole("button", { name: "Back to code" }).click();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.locator("#runStatus")).toContainText(
    "This can take 10 seconds or more.",
    { timeout: 35_000 },
  );
  const runBar = page.getByRole("progressbar", { name: "Java compilation" });
  await expect(runBar).toBeVisible();
  await expect(page.locator("#runElapsed")).toHaveText(/[1-9]\d*s elapsed/);
  await expect(page.locator("#runStatus")).toHaveText("Finished", {
    timeout: 35_000,
  });
  await expect(runBar).toBeHidden();
  await expect(page.locator("#stdout")).toContainText("Order: 1");
});
