// Collect public-page CPU profiles for investigating startup work in Chrome.
import fs from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer';

const output = process.env.PROFILE_DIR || 'cpu-profiles';
const urls = ['https://djzeneyer.com/', 'https://djzeneyer.com/pt/eventos-zouk/', 'https://djzeneyer.com/faq/'];
await fs.mkdir(output, { recursive: true });

function summarize(profile) {
  const nodes = new Map(profile.nodes.map((node) => [node.id, node]));
  const times = new Map();
  for (let i = 0; i < (profile.samples?.length ?? 0); i++) {
    const frame = nodes.get(profile.samples[i])?.callFrame;
    if (!frame?.url || !/^https?:/.test(frame.url)) continue;
    const key = JSON.stringify([frame.url, frame.functionName, frame.lineNumber, frame.columnNumber]);
    times.set(key, (times.get(key) ?? 0) + (profile.timeDeltas?.[i] ?? 0));
  }
  return [...times.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([key, micros]) => {
    const [url, fn, line, column] = JSON.parse(key);
    const cleanUrl = new URL(url);
    return { url: cleanUrl.origin + cleanUrl.pathname, function: fn || '(anonymous)', line: line + 1, column: column + 1, selfMs: Math.round(micros / 1000) };
  });
}

const sourceDir = path.join(output, 'public-sources');
await fs.mkdir(sourceDir, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});
let failures = 0;
try {
  for (const [index, url] of urls.entries()) {
    for (let run = 1; run <= 3; run++) {
      const context = await browser.createBrowserContext();
      try {
        const page = await context.newPage();
        const responses = new Map();
        page.on('response', (response) => {
          const url = new URL(response.url());
          if (url.origin === 'https://djzeneyer.com' && url.pathname.startsWith('/wp-content/themes/zentheme/dist/assets/') && url.pathname.endsWith('.js') && response.ok()) responses.set(url.href, response);
        });
        await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
        const client = await page.createCDPSession();
        await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        await client.send('Profiler.enable');
        await client.send('Profiler.setSamplingInterval', { interval: 1000 });
        await client.send('Profiler.start');
        const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        if (!response?.ok()) throw new Error('HTTP ' + (response?.status() ?? 'unknown') + ' for ' + url);
        await new Promise((resolve) => setTimeout(resolve, 5000));
        const { profile } = await client.send('Profiler.stop');
        const timing = await page.evaluate(() => {
          const nav = performance.getEntriesByType('navigation')[0];
          return { domContentLoadedMs: nav?.domContentLoadedEventEnd, resources: performance.getEntriesByType('resource').length };
        });
        const topSelfTime = summarize(profile);
        for (const item of topSelfTime) {
          const asset = new URL(item.url);
          const response = responses.get(asset.href);
          if (!response) continue;
          try {
            await fs.writeFile(path.join(sourceDir, path.basename(asset.pathname)), await response.text());
          } catch (error) {
            console.warn('Could not retain browser response', asset.pathname, String(error));
          }
        }
        const name = 'page-' + index + '-run-' + run;
        await fs.writeFile(path.join(output, name + '.cpuprofile'), JSON.stringify(profile));
        await fs.writeFile(path.join(output, name + '.json'), JSON.stringify({
          url, run, cpuThrottle: 4, timing, topSelfTime,
        }, null, 2));
        console.log(name, url, 'profile saved');
      } catch (error) {
        failures++;
        console.error('Profile failed', url, 'run', run, String(error));
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
if (failures > 0) process.exitCode = 1;

