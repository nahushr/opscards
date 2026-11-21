import { createRequire } from "node:module";
import { runBrowserScenarios } from "./shipment-allocation-browser-scenarios.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.OPSCARDS_PLAYWRIGHT ?? "playwright");
const browser = await chromium.launch({
  ...(process.env.OPSCARDS_BROWSER_PATH ? { executablePath: process.env.OPSCARDS_BROWSER_PATH } : {}),
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const url = process.env.OPSCARDS_TEST_URL ?? "http://localhost:7003/allocation-test.html";
async function openFixture(name) {
  await page.goto(`${url}?case=${name}`, { waitUntil: "domcontentloaded" });
}
const only = process.argv.slice(2).map(Number);
try {
  const results = [];
  if (!only.length || only.some(id => id <= 24)) {
    await openFixture("basic");
    await page.getByRole("button", { name: "Run allocation engine checks" }).click();
    await page.getByTestId("fixture-engine-summary").waitFor();
    for (let id = 1; id <= 24; id++) {
      if (only.length && !only.includes(id)) continue;
      const row = page.getByTestId(`fixture-engine-${id}`);
      const pass = await row.getAttribute("data-passed") === "true";
      const message = await row.innerText();
      results.push({ id, pass, message });
      console.log(`${id}. ${message}`);
    }
  }
  if (!only.length || only.some(id => id >= 25)) {
    results.push(...await runBrowserScenarios(page, openFixture, { only, onResult(result) {
      console.log(`${result.id}. ${result.pass ? "PASS" : "FAIL"} ${result.title} (${result.ms} ms)`);
      if (result.message) console.log(result.message);
    } }));
  }
  const passed = results.filter(result => result.pass).length;
  console.log(`\n${passed} / ${results.length} shipment allocation scenarios passed`);
  if (passed !== results.length) process.exitCode = 1;
} finally {
  await browser.close();
}
