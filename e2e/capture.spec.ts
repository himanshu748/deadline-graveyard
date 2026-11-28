// Validates: capture-and-export R1.7, R1.8, R1.9, R2.1 in a real browser with every non-local
// request blocked. `vite preview` serves no /api, so "Fill in from the link" must fail politely
// and the paste-text and manual paths must still work. Starts from an empty graveyard (helpers.ts).
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { addDeadline, startEmpty } from './helpers.ts';

test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL ?? 'http://127.0.0.1').origin;
  await page.route('**/*', (route) => (route.request().url().startsWith(origin) ? route.continue() : route.abort()));
  await startEmpty(page);
});

test('add from URL falls back to pasted text, then saves after the user confirms', async ({ page }) => {
  await page.getByRole('button', { name: 'Add deadline' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Link (optional)').fill('https://jam.example/');
  await dialog.getByRole('button', { name: 'Fill in from the link' }).click();
  await expect(dialog.getByRole('status').first()).toContainText('The link is kept');
  await dialog.getByLabel('Page text').fill('Submissions close December 4, 2030 at 2:00 PM PT.');
  await dialog.getByRole('button', { name: 'Find dates in the text' }).click();
  await expect(dialog.getByLabel('Date', { exact: true })).toHaveValue('2030-12-04');
  await expect(dialog.getByLabel('Time', { exact: true })).toHaveValue('14:00');
  await expect(dialog.getByLabel('Time zone of the deadline')).toHaveValue('America/Los_Angeles');
  expect((await new AxeBuilder({ page }).include('dialog').analyze()).violations).toEqual([]);
  await dialog.getByLabel('Name').fill('Demo-free e2e jam');
  await dialog.getByRole('button', { name: 'Light the candle' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('heading', { level: 4, name: 'Demo-free e2e jam' })).toBeVisible();
});

test('export and settings dialog has no axe violations and offers the .ics download', async ({ page }) => {
  await page.getByRole('button', { name: 'Add deadline' }).click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Name').fill('Export me');
  await form.getByLabel('Date', { exact: true }).fill('2030-01-15');
  await form.getByLabel('No specific time').check();
  await form.getByRole('button', { name: 'Light the candle' }).click();
  await expect(form).toBeHidden();

  await page.getByRole('button', { name: 'Export and settings' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Export and settings' })).toBeVisible();
  expect((await new AxeBuilder({ page }).include('dialog').analyze()).violations).toEqual([]);
  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Export to calendar (.ics)' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^deadline-graveyard-\d{4}-\d{2}-\d{2}\.ics$/);
  const stream = await file.createReadStream();
  let text = '';
  for await (const chunk of stream) text += String(chunk);
  expect(text).toContain('SUMMARY:Export me');
  expect(text).toContain('DTSTART;VALUE=DATE:20300115');
});

test('checks deadline links before saving and restores the resulting backup', async ({ page }) => {
  await page.getByRole('button', { name: 'Add deadline' }).click();
  const form = page.getByRole('dialog', { name: 'Light a new candle' });
  await form.getByLabel('Name', { exact: true }).fill('Fictional workshop deadline');
  await form.getByLabel('Date', { exact: true }).fill('2030-01-15');
  await form.getByLabel('No specific time').check();
  const link = form.getByLabel('Link (optional)', { exact: true });
  const save = form.getByRole('button', { name: 'Light the candle' });

  await link.fill('https://');
  await save.click();
  await expect(form.getByRole('alert')).toHaveText('Link must be an absolute URL.');

  const url = 'https://workshop.example/registration';
  await link.fill(url + '?ref=' + 'a'.repeat(2048));
  await save.click();
  await expect(form.getByRole('alert')).toHaveText('Link must be at most 2048 characters.');

  await link.fill(url);
  await save.click();
  await expect(form).toBeHidden();
  await page.getByRole('button', { name: 'Export and settings' }).click();
  const tools = page.getByRole('dialog', { name: 'Export and settings' });
  const downloading = page.waitForEvent('download');
  await tools.getByRole('button', { name: 'Download backup' }).click();
  const file = await downloading;
  const bytes = await readFile(await file.path());
  expect(JSON.parse(bytes.toString())).toMatchObject({
    items: [{ title: 'Fictional workshop deadline', url }],
  });

  await page.keyboard.press('Escape');
  await expect(tools).toBeHidden();
  await addDeadline(page, 'Added after backup', 2);
  await page.getByRole('button', { name: 'Export and settings' }).click();
  await tools.getByLabel('Restore backup').setInputFiles({
    name: file.suggestedFilename(),
    mimeType: 'application/json',
    buffer: bytes,
  });
  await tools.getByRole('button', { name: 'Replace my graveyard' }).click();
  await expect(tools.getByText('Restored 1 deadline from the backup.')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Fictional workshop deadline' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Added after backup' })).toHaveCount(0);
});
