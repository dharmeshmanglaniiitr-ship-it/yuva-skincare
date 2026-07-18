import { chromium } from "@playwright/test";

const target = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  reducedMotion: "reduce",
});

await context.addInitScript(() => {
  window.__YUVA_PERF__ = { cls: 0, lcp: 0 };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) window.__YUVA_PERF__.lcp = entry.startTime;
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) window.__YUVA_PERF__.cls += entry.value;
    }
  }).observe({ type: "layout-shift", buffered: true });
});

const page = await context.newPage();
await page.goto(target, { waitUntil: "networkidle", timeout: 60_000 });
await page.waitForTimeout(1_000);

const metrics = await page.evaluate(() => {
  const navigation = performance.getEntriesByType("navigation")[0];
  const paint = performance.getEntriesByType("paint");
  const resources = performance.getEntriesByType("resource");
  const totalTransferBytes = resources.reduce((sum, entry) => sum + (entry.transferSize || 0), 0);
  const largestResources = resources
    .map((entry) => ({ name: new URL(entry.name).pathname, bytes: entry.transferSize || 0 }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 5);
  return {
    ttfbMs: Math.round(navigation.responseStart - navigation.startTime),
    fcpMs: Math.round(paint.find((entry) => entry.name === "first-contentful-paint")?.startTime ?? 0),
    lcpMs: Math.round(window.__YUVA_PERF__.lcp),
    cls: Number(window.__YUVA_PERF__.cls.toFixed(4)),
    domContentLoadedMs: Math.round(navigation.domContentLoadedEventEnd - navigation.startTime),
    loadMs: Math.round(navigation.loadEventEnd - navigation.startTime),
    requestCount: resources.length + 1,
    totalTransferKb: Math.round(totalTransferBytes / 1024),
    largestResources,
    horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
  };
});

await browser.close();

const gates = {
  ttfb: metrics.ttfbMs < 800,
  fcp: metrics.fcpMs > 0 && metrics.fcpMs < 1_800,
  lcp: metrics.lcpMs > 0 && metrics.lcpMs < 2_500,
  cls: metrics.cls < 0.1,
  overflow: metrics.horizontalOverflowPx === 0,
};

console.log(JSON.stringify({ target, metrics, gates }, null, 2));
if (Object.values(gates).some((passed) => !passed)) process.exitCode = 1;
