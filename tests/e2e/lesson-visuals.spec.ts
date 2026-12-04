import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { missions, missionUrl } from '../../src/data/game';

test('every lesson visual hydrates, fits mobile, and is accessible in both themes', async ({ page }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const theme of ['light', 'dark']) {
    await page.setViewportSize({ width: theme === 'light' ? 320 : 1280, height: 900 });
    for (const mission of missions) {
      await page.goto(missionUrl(mission));
      await page.evaluate(value => { document.documentElement.dataset.theme = value; }, theme);
      const visual = page.locator('.lesson-visual');
      await expect(visual).toBeVisible();
      const button = visual.getByRole('button').first();
      if (await button.count()) await button.click();
      const checkbox = visual.getByRole('checkbox').first();
      if (await checkbox.count()) await checkbox.click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), mission.slug).toBe(true);
      const results = await new AxeBuilder({ page }).include('.lesson-visual').withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
      expect(results.violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => n.target) })), `${mission.slug}: ${theme}`).toEqual([]);
    }
  }
  expect(errors).toEqual([]);
});

test('landscape changes its real prediction while preserving rover position', async ({ page }) => {
  await page.goto('/learn/understand-ai/learning-from-data/');
  const visual = page.locator('.lesson-visual');
  await expect(visual.getByRole('status')).toContainText('predicted B');
  await visual.getByRole('button', { name: 'Skewed terrain' }).click();
  await expect(visual.getByRole('status')).toContainText('Rover (60, 55) → predicted A');
  await expect(visual.getByLabel('Feature X: 60')).toHaveValue('60');
  await visual.getByLabel('Feature X: 60').focus();
  await page.keyboard.press('ArrowRight');
  await expect(visual.getByRole('status')).toContainText('Rover (61, 55)');
});

test('X-ray requires inspection and resets when selecting another claim', async ({ page }) => {
  await page.goto('/learn/understand-ai/generation-and-uncertainty/');
  const visual = page.locator('.lesson-visual');
  await visual.getByRole('button', { name: '90% of students support a garden.', exact: true }).click();
  await expect(visual.getByRole('status')).not.toContainText('contradicts');
  await visual.getByRole('button', { name: 'X-ray this claim' }).click();
  await expect(visual.locator('.lv-source')).toContainText('62.5%');
  await expect(visual.getByRole('status')).toContainText('contradicts');
  await visual.getByRole('button', { name: 'The garden will save $400 each month.', exact: true }).click();
  await expect(visual.getByRole('button', { name: 'X-ray this claim' })).toHaveAttribute('aria-pressed', 'false');
  await visual.getByRole('button', { name: 'X-ray this claim' }).click();
  await expect(visual.getByRole('status')).toContainText('Unsupported');
});

test('sculpture, garden, machine, and constellation respond to keyboard and reset controls', async ({ page }) => {
  await page.goto('/learn/work-with-ai/build-a-prompt/');
  let visual = page.locator('.lesson-visual');
  await visual.getByRole('checkbox', { name: 'Context', exact: true }).focus();
  await page.keyboard.press('Space');
  await expect(visual.locator('.lv-prompt')).toContainText('Plant A grew 8 cm');
  await visual.getByRole('checkbox', { name: 'Task', exact: true }).uncheck();
  await expect(visual.locator('.lv-prompt')).not.toContainText('Ask me questions');
  await page.goto('/missions/token-trail/');
  visual = page.locator('.lesson-visual');
  await visual.getByRole('button', { name: 'Grow “fly” · 2 in sample' }).click();
  await expect(visual.getByRole('status')).toContainText('Penguins');
  await visual.getByRole('button', { name: 'Rewind' }).click();
  await expect(visual.getByRole('status')).toContainText('Choose a branch');
  await page.goto('/learn/understand-ai/rules-and-patterns/');
  visual = page.locator('.lesson-visual');
  await visual.getByRole('button', { name: 'Pull the layers apart' }).click();
  await expect(visual.locator('.lv-machine')).toHaveClass(/lv-open/);
  await visual.getByRole('button', { name: 'Generation', exact: true }).click();
  await expect(visual.getByRole('status')).toContainText('Generate a new draft');
  await page.goto('/learn/use-ai-responsibly/privacy-and-verification/');
  visual = page.locator('.lesson-visual');
  for (const name of ['School', 'Club', 'Meeting time']) await visual.getByRole('checkbox', { name, exact: true }).check();
  await expect(visual.getByRole('checkbox', { name: 'Name', exact: true })).not.toBeChecked();
  await expect(visual.getByRole('status')).toContainText('Even without a name');
});
