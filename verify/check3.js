const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (msg) => console.log("[console]", msg.type(), msg.text()));
  page.on("pageerror", (err) => console.log("[pageerror]", String(err)));
  page.on("requestfailed", (req) => console.log("[reqfail]", req.url(), req.failure()?.errorText));

  await page.goto("http://localhost:5173/login", { waitUntil: "networkidle" });
  const inputs = await page.locator("input").all();
  await inputs[0].fill("admin");
  await inputs[1].fill("admin1234");
  await page.click('button:has-text("로그인")');
  await page.waitForURL("**/dashboard", { timeout: 10000 });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: "shots/02-dashboard-check3.png", fullPage: true });

  const svgCount = await page.locator("svg").count();
  console.log("SVG_COUNT:", svgCount);
  const vendorRespContainer = await page.locator("text=Vendor 비율").locator("..").innerHTML();
  console.log("VENDOR_HTML_LEN:", vendorRespContainer.length);

  await browser.close();
})().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
