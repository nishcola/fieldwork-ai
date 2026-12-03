import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const browser = await chromium.launch();
const output = new URL('../../.impeccable/review/', import.meta.url);
await fs.mkdir(output, { recursive: true });
const targets = [
  ['desktop', 1440, 1024, '/'], ['mobile', 390, 844, '/'], ['user-793', 793, 942, '/'], ['hero-repro', 1536, 1024, '/'],
  ['map-desktop', 1440, 1024, '/explore/'], ['map-mobile', 390, 844, '/explore/'],
  ['lesson-desktop', 1440, 1024, '/learn/understand-ai/learning-from-data/'], ['lesson-mobile', 390, 844, '/learn/understand-ai/learning-from-data/'],
  ['notebook-desktop', 1440, 1024, '/notebook/'], ['notebook-mobile', 390, 844, '/notebook/'],
];
for (const [name, width, height, path] of targets) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.goto(`http://127.0.0.1:4322${path}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: new URL(`${name}.png`, output).pathname, fullPage: name !== 'hero-repro' });
  console.log(JSON.stringify({ name, width, height, path, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) }));
  await page.close();
}
await browser.close();
