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

  const pieInfo = await page.evaluate(() => {
    const paths = Array.from(document.querySelectorAll(".recharts-pie path"));
    return paths.map((p) => ({
      fill: p.getAttribute("fill"),
      d: p.getAttribute("d")?.slice(0, 40),
      computedFill: getComputedStyle(p).fill,
      opacity: getComputedStyle(p).opacity,
    }));
  });
  console.log(JSON.stringify(pieInfo, null, 2));

  const barInfo = await page.evaluate(() => {
    const rects = Array.from(document.querySelectorAll(".recharts-bar-rectangle path"));
    return rects.slice(0, 3).map((p) => ({
      fill: p.getAttribute("fill"),
      computedFill: getComputedStyle(p).fill,
    }));
  });
  console.log(JSON.stringify(barInfo, null, 2));

  await browser.close();
})().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
