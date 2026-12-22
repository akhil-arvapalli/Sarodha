const { chromium } = require("C:/Users/avsak/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright");
const fs = require("fs");

const EXE = "C:/Users/avsak/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe";
const OUT = "D:/projects/sarodha/docs/shots/live";

const ROUTES = [
  ["home", "/"],
  ["shop", "/shop"],
  ["product", "/product/a0000000-0000-4000-8000-000000000001"],
  ["contact", "/contact"],
  ["decorations", "/decorations"],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: EXE });

  for (const [name, route] of ROUTES) {
    for (const width of [390, 1280]) {
      const ctx = await browser.newContext({
        viewport: { width, height: 900 },
        deviceScaleFactor: width === 390 ? 2 : 1,
      });
      const page = await ctx.newPage();
      await page.goto("http://localhost:3000" + route, {
        waitUntil: "networkidle",
        timeout: 30000,
      });
      await page.waitForTimeout(3000);
      // scroll through so lazy content and intersection animations fire
      await page.evaluate(async () => {
        const h = document.body.scrollHeight;
        for (let y = 0; y < h; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(1200);
      await page.screenshot({
        path: `${OUT}/${name}-${width}.png`,
        fullPage: true,
      });
      await ctx.close();
    }
    console.log("shot:", name);
  }

  await browser.close();
  console.log("\nSaved to docs/shots/live/");
})();
