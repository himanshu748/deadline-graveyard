import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { startEmpty } from './helpers.ts';

const calendar = [
  'BEGIN:VCALENDAR', 'VERSION:2.0',
  'BEGIN:VEVENT', 'UID:grant@demo.local', 'DTSTART:20261120T180000Z', 'SUMMARY:Grant draft', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:poster@demo.local', 'DTSTART:20261124T180000Z', 'SUMMARY:Poster submission', 'END:VEVENT',
  'BEGIN:VEVENT', 'UID:future@demo.local', 'DTSTART:20261220T180000Z', 'SUMMARY:Future ceremony', 'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n');

for (const width of [1280, 390]) {
  test(`missed calendar imports become a selective recovery agenda at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 880 });
    await page.clock.setFixedTime(new Date('2026-12-01T15:00:00Z'));
    await startEmpty(page);
    await page.getByRole('button', { name: 'Export and settings' }).click();
    const tools = page.getByRole('dialog');
    await tools.getByLabel('Preview calendar file (.ics)').setInputFiles({ name: 'missed.ics', mimeType: 'text/calendar', buffer: Buffer.from(calendar) });
    await tools.getByRole('button', { name: 'Add calendar deadlines' }).click();
    await expect(tools.getByText(/Added 3 deadlines/)).toBeVisible();
    await page.reload();
    await page.getByRole('button', { name: 'Weekly recovery agenda' }).click();
    const agenda = page.getByRole('dialog', { name: 'Weekly recovery agenda' });
    await expect(agenda.getByRole('checkbox', { name: 'Grant draft' })).toBeVisible();
    await expect(agenda.getByText('Original deadline: 2026-11-20 18:00:00 · UTC')).toBeVisible();
    await expect(agenda.getByRole('checkbox', { name: 'Poster submission' })).toBeVisible();
    await expect(agenda.getByRole('checkbox', { name: 'Future ceremony' })).toHaveCount(0);
    await agenda.getByRole('checkbox', { name: 'Grant draft' }).check();
    await expect.poll(() => agenda.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.screenshot({ path: process.env.FEATURE_SCREENSHOTS
      ? `${process.env.FEATURE_SCREENSHOTS}/deadline-recovery-${width}.png`
      : info.outputPath(`recovery-${width}.png`) });
    const download = page.waitForEvent('download');
    await agenda.getByRole('button', { name: 'Download selected agenda (1)' }).click();
    const content = await readFile((await (await download).path())!, 'utf8');
    expect(content).toContain('SUMMARY:Recover: Grant draft');
    expect(content).toContain('DTSTART;VALUE=DATE:20261202');
    expect(content).not.toContain('Poster submission');
  });
}
