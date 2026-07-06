const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));

  await page.goto("http://localhost:5173/login", { waitUntil: "networkidle" });
  await page.screenshot({ path: "shots/01-login.png" });

  const inputs = await page.locator("input").all();
  await inputs[0].fill("admin");
  await inputs[1].fill("admin1234");
  await page.click('button:has-text("로그인")');

  await page.waitForURL("**/dashboard", { timeout: 10000 });
  await page.waitForSelector("text=운영 현황판");
  await page.waitForTimeout(800); // let charts render
  await page.screenshot({ path: "shots/02-dashboard.png", fullPage: true });

  await page.goto("http://localhost:5173/devices", { waitUntil: "networkidle" });
  await page.waitForSelector("text=장비 자산");
  await page.screenshot({ path: "shots/03-devices.png", fullPage: true });

  await page.goto("http://localhost:5173/racks", { waitUntil: "networkidle" });
  await page.waitForSelector("text=Rack View");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "shots/04-racks.png", fullPage: true });

  await page.goto("http://localhost:5173/topology", { waitUntil: "networkidle" });
  await page.waitForSelector("text=네트워크 토폴로지");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "shots/05-topology.png", fullPage: true });

  await page.goto("http://localhost:5173/ipam", { waitUntil: "networkidle" });
  await page.waitForSelector("text=서브넷 관리");
  await page.screenshot({ path: "shots/06-ipam.png", fullPage: true });

  await page.goto("http://localhost:5173/cables", { waitUntil: "networkidle" });
  await page.waitForSelector("text=Cable");
  await page.screenshot({ path: "shots/07-cables.png", fullPage: true });

  await page.goto("http://localhost:5173/firmware", { waitUntil: "networkidle" });
  await page.waitForSelector("text=Firmware");
  await page.screenshot({ path: "shots/08-firmware.png", fullPage: true });

  await page.goto("http://localhost:5173/interfaces", { waitUntil: "networkidle" });
  await page.waitForSelector("text=Interface 관리");
  await page.screenshot({ path: "shots/09-interfaces.png", fullPage: true });

  console.log("CONSOLE_ERRORS:", JSON.stringify(errors));
  await browser.close();
})().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
