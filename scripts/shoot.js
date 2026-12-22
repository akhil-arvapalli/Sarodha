const { chromium } = require("C:/Users/avsak/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright");
const fs = require("fs");

const EXE = "C:/Users/avsak/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe";
const OUT = "D:/projects/sarodha/docs/shots";

const ROUTES = [
  ["home", "/"],
  ["shop", "/shop"],
  ["product", "/product/a0000000-0000-4000-8000-000000000001"],
  ["cart", "/cart"],
  ["checkout", "/checkout"],
  ["contact", "/contact"],
  ["decorations", "/decorations"],
  ["login", "/login"],
  ["notfound", "/this-page-does-not-exist"],
];

const WIDTHS = [390, 768, 1280];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: EXE });
  const results = [];

  for (const [name, route] of ROUTES) {
    for (const width of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await ctx.newPage();
      const errors = [];
      page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push("console: " + m.text().slice(0, 160));
      });

      try {
        await page.goto("http://localhost:3000" + route, {
          waitUntil: "networkidle",
          timeout: 30000,
        });
        await page.waitForTimeout(2500);
        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          height: document.documentElement.scrollHeight,
          h1: Array.from(document.querySelectorAll("h1")).map(
            (h) => h.textContent.trim().slice(0, 50)
          ),
          canvasCount: document.querySelectorAll("canvas").length,
          zeroBoxes: Array.from(document.querySelectorAll("div,span")).filter(
            (el) => {
              const r = el.getBoundingClientRect();
              const st = getComputedStyle(el);
              return (
                r.width > 40 &&
                r.height < 4 &&
                st.backgroundColor !== "rgba(0, 0, 0, 0)" &&
                st.backgroundImage === "none"
              );
            }
          ).length,
        }));
        const path = `${OUT}/${name}-${width}.png`;
        await page.screenshot({ path, fullPage: true });
        results.push({
          route: name,
          width,
          path,
          overflow: metrics.scrollWidth > metrics.clientWidth + 1
            ? metrics.scrollWidth - metrics.clientWidth
            : 0,
          height: metrics.height,
          h1: metrics.h1,
          canvasCount: metrics.canvasCount,
          errors: errors.slice(0, 4),
        });
      } catch (e) {
        results.push({ route: name, width, error: e.message.split("\n")[0] });
      }
      await ctx.close();
    }
  }

  await browser.close();
  fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(results, null, 2));

  console.log("route        w    overflow  canvas  errors  h1");
  for (const r of results) {
    if (r.error) {
      console.log(`${r.route.padEnd(12)} ${String(r.width).padEnd(4)} ERROR ${r.error}`);
      continue;
    }
    console.log(
      `${r.route.padEnd(12)} ${String(r.width).padEnd(4)} ${String(r.overflow).padEnd(8)} ${String(r.canvasCount).padEnd(7)} ${String(r.errors.length).padEnd(7)} ${JSON.stringify(r.h1)}`
    );
    r.errors.forEach((e) => console.log("             ! " + e));
  }
})();
