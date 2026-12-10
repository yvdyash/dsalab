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
