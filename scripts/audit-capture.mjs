import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const browser = await chromium.launch();
const output = new URL('../../.impeccable/review/oct24-reflections/', import.meta.url);
const selected = new Set(process.argv.slice(2));
await fs.mkdir(output, { recursive: true });
const targets = [
  ['home-wide', 1920, 1080, '/'], ['home-ultrawide', 2560, 1440, '/'],
  ['home-tablet', 793, 1024, '/'], ['home-mobile', 390, 844, '/'],
  ['map-desktop', 1440, 1024, '/explore/'], ['map-wide', 1920, 1080, '/explore/'], ['map-ultrawide', 2560, 1440, '/explore/'], ['map-tablet', 793, 1024, '/explore/'], ['map-mobile', 390, 844, '/explore/'],
  ['prompt-desktop', 1440, 1024, '/learn/work-with-ai/build-a-prompt/'],
  ['prompt-mobile', 390, 844, '/learn/work-with-ai/build-a-prompt/'],
  ['notebook', 1440, 1024, '/notebook/'], ['search-focus', 1440, 1024, '/resources/'], ['reflection-desktop', 1440, 1024, '/learn/understand-ai/learning-from-data/'], ['reflection-mobile', 390, 844, '/learn/understand-ai/learning-from-data/'], ['reference-mobile', 390, 844, '/references/'],
];
for (const theme of ['light', 'dark']) {
  const context = await browser.newContext({ reducedMotion: 'reduce', colorScheme: theme });
  for (const [name, width, height, path] of targets) {
    if (selected.size && !selected.has(name)) continue;
    const page = await context.newPage();
    await page.setViewportSize({ width, height });
    await page.goto(`http://127.0.0.1:4322${path}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    if (name.startsWith('prompt')) {
      await page.getByRole('button', { name: 'Build my prompt' }).click();
      await page.getByText('Compare two example responses', { exact: true }).click();
    }
    if (name === 'search-focus') await page.getByRole('searchbox', { name: 'Search the glossary' }).focus();
    if (name.startsWith('reflection')) {
      await page.route('**/api/ai', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ grade: { score: 5, criteria: [{ score: 2, feedback: 'You answer the question directly.' }, { score: 2, feedback: 'You explain why more evidence is needed.' }, { score: 1, feedback: 'Add one concrete test example.' }], feedback: 'You have a sensible plan to evaluate the classifier.', nextStep: 'Describe a point you would test next.' } }) }));
      await page.getByText('A moment to reflect', { exact: true }).click();
      await page.getByRole('textbox', { name: 'Your answer' }).fill('One correct point is not enough. I would test new examples with different features and examine the errors.');
      await page.getByRole('button', { name: 'Check my reflection' }).click();
      await page.getByRole('heading', { name: 'Reflection score: 5 of 6' }).waitFor();
      await page.locator('.reflection').screenshot({ path: new URL(`${name}-${theme}.png`, output).pathname });
    } else await page.screenshot({ path: new URL(`${name}-${theme}.png`, output).pathname, fullPage: !name.startsWith('home-') });
    console.log(JSON.stringify({ name, theme, width, path, overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) }));
    await page.close();
  }
  await context.close();
}
await browser.close();
