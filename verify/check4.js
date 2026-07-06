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
  await page.waitForTimeout(1000);

  // check actual pie path data before resize
  const before = await page.locator(".recharts-pie path").count();
  console.log("pie paths before:", before);

  await page.evaluate(() => window.dispatchEvent(new Event("resize")));
  await page.waitForTimeout(500);

  const after = await page.locator(".recharts-pie path").count();
  console.log("pie paths after resize:", after);

  const barCount = await page.locator(".recharts-bar-rectangle").count();
  console.log("bar rects:", barCount);

  await page.screenshot({ path: "shots/02-dashboard-check4.png", fullPage: true });
  await browser.close();
})().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
