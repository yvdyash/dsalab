import { defineConfig } from "@playwright/test";

const port = Number(process.env.DSA_TEST_PORT ?? 5174);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  workers: 2,
  testDir: "./tests/browser",
  use: { baseURL, browserName: "chromium", reducedMotion: "reduce" },
  webServer: {
    command: `python3 tests/browser/server.py ${port}`,
    url: baseURL,
    stdout: "ignore",
    stderr: "ignore",
  },
});
