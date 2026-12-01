import { expect, test } from 'vitest';
import { calendarImport, toIcs } from '../capture/ics.ts';
import { weeklyRecovery } from './recovery-agenda.ts';
import type { Item } from './types.ts';

const now = Date.parse('2026-03-08T07:30:00Z');
const base: Item = {
  id: 'past', title: 'Missed report', dueAt: now - 1000, zone: 'UTC',
  createdAt: now, lastActivityAt: now, dateOnly: false, resolution: null, demo: false, calendarImported: true,
};

test('proposes local calendar days for unresolved past imports without mutating deadlines', () => {
  const earlier = { ...base, id: 'old', dueAt: now - 2000 };
  const days = weeklyRecovery([
    base, earlier, { ...base, id: 'manual', calendarImported: false },
    { ...base, id: 'future', dueAt: now }, { ...base, id: 'demo', demo: true },
    { ...base, id: 'submitted', resolution: { kind: 'submitted', at: now } },
  ], now, 'America/Los_Angeles');
  expect(days.map((day) => day.date)).toEqual(['2026-03-08', '2026-03-09', '2026-03-10', '2026-03-11', '2026-03-12', '2026-03-13', '2026-03-14']);
  expect(days.flatMap((day) => day.reviews.map((review) => review.original.id))).toEqual(['old', 'past']);
  expect(days[0]?.reviews[0]?.suggestion).toMatchObject({ dateOnly: true, zone: 'America/Los_Angeles', id: 'recovery-old' });
  expect(earlier.dueAt).toBe(now - 2000);
});

test('agenda exports a maximum-length original as a valid importable calendar title', async () => {
  const original = { ...base, title: 'a'.repeat(110) + '🎃' + 'b'.repeat(8) };
  const suggestion = weeklyRecovery([original], now, 'UTC')[0]!.reviews[0]!.suggestion;
  expect(suggestion.title).toBe('Recover: ' + 'a'.repeat(110));
  expect((await calendarImport(toIcs([suggestion], now), 'UTC')).events[0]?.title).toBe(suggestion.title);
});
