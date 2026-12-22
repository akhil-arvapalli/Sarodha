import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests: `npm run test:e2e`.
 *
 * They drive a real browser (the Edge already installed on this machine, so
 * nothing is downloaded) through the site the way a visitor would: opening
 * pages, scrolling the story, filtering the shop, adding to the cart.
 *
 * By default they run against the dev server on port 3000 and start it if it
 * is not already running. `E2E_TARGET=prod` runs them against a production
 * build on port 3100 instead (run `npm run build` first); that is the one to
 * trust for speed, because the dev server is several times slower than what
 * visitors get.
 */
const prod = process.env.E2E_TARGET === "prod";
const port = prod ? 3100 : 3000;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  // one server and timing measurements: run the files one after another
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL,
    channel: "msedge",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: prod ? `npx next start -p ${port}` : "npm run dev",
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    {
      name: "laptop",
      testIgnore: /phone\.spec\.ts/,
      use: { viewport: { width: 1280, height: 800 } },
    },
    {
      name: "phone",
      testMatch: /(phone|smoke)\.spec\.ts/,
      use: { ...devices["Pixel 7"], channel: "msedge" },
    },
  ],
});
