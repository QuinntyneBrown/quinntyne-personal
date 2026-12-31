import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { discoverSites } from "./build-public-sites.js";
import { serveSites } from "./dev.js";

const [slug] = discoverSites();
const server = await serveSites({ port: 0 });
try {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(server.url);
    await page.locator("main").waitFor();
    await page.evaluate(() => document.fonts.ready);
    await mkdir("test-results", { recursive: true });
    await page.screenshot({ path: `test-results/${slug}.png` });
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
