const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto("http://localhost:5173/login", { waitUntil: "networkidle" });
  const inputs = await page.locator("input").all();
  await inputs[0].fill("admin");
  await inputs[1].fill("admin1234");
  await page.click('button:has-text("로그인")');
  await page.waitForURL("**/dashboard", { timeout: 10000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: "shots/02-dashboard-fixed.png", fullPage: true });

  await page.goto("http://localhost:5173/interfaces", { waitUntil: "networkidle" });
  await page.waitForSelector("text=Interface 관리");
  await page.selectOption("select", { label: "core-sw01.sel" });
  await page.waitForTimeout(500);
  await page.screenshot({ path: "shots/09-interfaces-withdata.png", fullPage: true });

  await browser.close();
})().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
