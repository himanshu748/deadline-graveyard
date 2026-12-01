import { Temporal } from 'temporal-polyfill';
import { MAX_CALENDAR_TITLE } from '../capture/ics.ts';
import { toInstant, toLocal } from './time.ts';
import type { EpochMs, Item } from './types.ts';

export function weeklyRecovery(items: readonly Item[], now: EpochMs, zone: string) {
  const today = Temporal.PlainDate.from(toLocal(now, zone).date);
  const days = Array.from({ length: 7 }, (_, index) => ({
    date: today.add({ days: index + 1 }).toString(),
    reviews: [] as { original: Item; suggestion: Item }[],
  }));
  const missed = items.filter((item) =>
    item.calendarImported === true && !item.demo && item.resolution === null && item.dueAt < now)
    .sort((a, b) => a.dueAt - b.dueAt || a.id.localeCompare(b.id));
  for (const [index, original] of missed.entries()) {
    const day = days[index % days.length]!;
    const slot = toInstant({ date: day.date, zone });
    if (!slot.ok) continue;
    day.reviews.push({ original, suggestion: {
      id: 'recovery-' + original.id,
      title: ('Recover: ' + original.title).slice(0, MAX_CALENDAR_TITLE).replace(/[\uD800-\uDBFF]$/u, ''),
      ...(original.url ? { url: original.url } : {}),
      dueAt: slot.epochMs,
      dateOnly: true,
      zone,
      demo: false,
      resolution: null,
      createdAt: now,
      lastActivityAt: now,
    } });
  }
  return days;
}
