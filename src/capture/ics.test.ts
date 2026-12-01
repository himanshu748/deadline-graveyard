// Validates: capture-and-export R2.1, R2.2, R2.4
import { describe, expect, it } from 'vitest';
import { toInstant } from '../domain/time.ts';
import { DUE, makeItem } from '../domain/test-items.ts';
import { calendarImport, escapeText, foldLine, parseIcs, toIcs, unescapeText } from './ics.ts';

const NOW = Date.UTC(2026, 10, 15, 12, 0, 0);
const octets = (s: string) => new TextEncoder().encode(s).length;

describe('calendar import', () => {
  const event = (uid: string, start: string, ...fields: string[]) =>
    ['BEGIN:VEVENT', `UID:${uid}`, start, 'SUMMARY:Poster\\, final', ...fields, 'END:VEVENT'];
  const calendar = (...lines: string[][]) => ['BEGIN:VCALENDAR', ...lines.flat(), 'END:VCALENDAR'].join('\r\n');

  it('preserves application IDs and date-only zones from its own export', async () => {
    const item = makeItem({ dateOnly: true, zone: 'America/Los_Angeles' });
    const text = toIcs([item], NOW);
    expect(await calendarImport(text, 'Asia/Kolkata')).toEqual({ events: parseIcs(text), skipped: 0 });
  });

  it('skips cancellation files even without a cancelled event status', async () => {
    const deadline = event('cancelled@example.org', 'DTSTART:20261204T220000Z');
    for (const method of ['CANCEL', 'REPLY']) {
      const text = calendar(deadline, [`METHOD:${method}`]);
      const result = await calendarImport(text, 'UTC');
      expect(result.events).toEqual([]);
      expect(result).toMatchObject({ skipped: 1, methodSkipped: { [method === 'CANCEL' ? 'cancelled' : 'unsupported']: 1 } });
    }
    for (const method of ['REQUEST', 'PUBLISH']) {
      expect((await calendarImport(calendar([`METHOD:${method}`], deadline), 'UTC')).events).toHaveLength(1);
    }
  });

  it('skips only the cancelled calendar, even if METHOD follows its events', async () => {
    const uid = 'shared@example.org';
    const cancelled = calendar(event(uid, 'DTSTART:20261204T220000Z'), ['METHOD:CANCEL']);
    const published = calendar(['METHOD:PUBLISH'], event(uid, 'DTSTART:20261205T220000Z'));
    for (const text of [`${cancelled}\r\n${published}`, `${published}\r\n${cancelled}`]) {
      const result = await calendarImport(text, 'UTC');
      expect(result.events).toMatchObject([{ dueAt: Date.UTC(2026, 11, 5, 22) }]);
      expect(result).toMatchObject({ skipped: 1, methodSkipped: { cancelled: 1, unsupported: 0 } });
    }
  });

  it('imports distinct one-off events and rejects schedules it cannot represent', async () => {
    const text = calendar(
      event('1@example.org', 'DTSTART:20261204T220000Z'),
      event('2@example.org', 'DTSTART;VALUE=DATE:20261205', 'BEGIN:VALARM', 'SUMMARY:Ignore alarm', 'END:VALARM'),
      event('1@example.org', 'DTSTART:20261204T230000Z'),
      event('3@example.org', 'DTSTART:20261204T220000Z', 'RRULE:FREQ=WEEKLY'),
      event('4@example.org', 'DTSTART;TZID=America/New_York:20261204T220000'),
      event('5@example.org', 'DTSTART:20261204T220000Z', 'STATUS:CANCELLED'),
      event('6@example.org', 'DTSTART:20261204T220000'),
    );
    const result = await calendarImport(text, 'Asia/Kolkata');
    expect(result.skipped).toBe(5);
    expect(result.events).toMatchObject([
      { title: 'Poster, final', dueAt: Date.UTC(2026, 11, 4, 22), dateOnly: false, zone: 'UTC' },
      { title: 'Poster, final', dueAt: Date.UTC(2026, 11, 5, 18, 29, 59), dateOnly: true, zone: 'Asia/Kolkata' },
    ]);
    expect(result.events[0]!.id).toMatch(/^ics-[a-f0-9]{64}$/);
    expect(await calendarImport(text, 'Asia/Kolkata')).toEqual(result);
    expect((await calendarImport(text.replace('END:VCALENDAR', ''), 'UTC')).events).toEqual([]);
  });

  it('keeps the summary after a quoted alternate representation URI', async () => {
    const imported = await calendarImport(calendar([
      'BEGIN:VEVENT',
      'UID:altrep@example.org',
      'DTSTART;VALUE=DATE:20261205',
      'SUMMARY;ALTREP="https://example.org/notes;a=b":Poster\\, final',
      'END:VEVENT',
    ]), 'UTC');
    expect(imported.events).toMatchObject([{ title: 'Poster, final', dateOnly: true }]);
    const quotedDate = await calendarImport(calendar(event('date@example.org', 'DTSTART;VALUE="DATE":20261205')), 'UTC');
    expect(quotedDate.events).toMatchObject([{ dateOnly: true }]);
  });
});

describe('toIcs (R2.1)', () => {
  it('writes a calendar with one VEVENT per item, UID, DTSTAMP, SUMMARY and a UTC DTSTART', () => {
    const ics = toIcs([makeItem({ title: 'Kiroween submission' })], NOW);
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('UID:00000000-0000-4000-8000-000000000001@deadline-graveyard\r\n');
    expect(ics).toContain('DTSTAMP:20261115T120000Z\r\n');
    expect(ics).toContain('DTSTART:20261204T220000Z\r\n');
    expect(ics).toContain('SUMMARY:Kiroween submission\r\n');
    expect(ics).toContain('X-DG-TZID:America/Los_Angeles\r\n');
    expect(ics).not.toContain('TZID=');
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
  });

  it('exports deadlines as a standalone calendar with no scheduling method', () => {
    const ics = toIcs([makeItem()], NOW);
    expect(ics).not.toMatch(/^METHOD[:;]/m);
  });

  it('writes date-only deadlines as all-day DATE values in their own zone', () => {
    const due = toInstant({ date: '2026-09-30', zone: 'Asia/Kolkata' });
    if (!due.ok) throw new Error('fixture');
    const ics = toIcs([makeItem({ dueAt: due.epochMs, zone: 'Asia/Kolkata', dateOnly: true })], NOW);
    expect(ics).toContain('DTSTART;VALUE=DATE:20260930\r\n');
    expect(ics).toContain('X-DG-DATE-ONLY:TRUE\r\n');
  });

  it('prefixes demo items with [Demo] (R2.2)', () => {
    const ics = toIcs([makeItem({ title: 'Haunted hackathon', demo: true })], NOW);
    expect(ics).toContain('SUMMARY:[Demo] Haunted hackathon\r\n');
    expect(ics).toContain('X-DG-DEMO:TRUE\r\n');
  });

  it('writes the link as a URL property and never lets it inject lines', () => {
    const ics = toIcs([makeItem({ url: 'https://example.com/a\nBEGIN:VEVENT' })], NOW);
    expect(ics.split('\r\n').filter((l) => l === 'BEGIN:VEVENT')).toHaveLength(1);
    expect(ics).toContain('URL:https://example.com/aBEGIN:VEVENT');
  });

  it('writes an empty calendar for no items', () => {
    expect(parseIcs(toIcs([], NOW))).toEqual([]);
  });
});

describe('escaping and folding (R2.4)', () => {
  it('escapes backslash, semicolon, comma and newlines and reverses it', () => {
    const raw = 'a\\b;c,d\ne\r\nf';
    expect(escapeText(raw)).toBe('a\\\\b\\;c\\,d\\ne\\nf');
    expect(unescapeText(escapeText(raw))).toBe('a\\b;c,d\ne\nf');
  });

  it('folds long lines at 75 octets without splitting a UTF-8 character', () => {
    const line = `SUMMARY:${'\u{1F383}'.repeat(40)}`;
    const folded = foldLine(line);
    const parts = folded.split('\r\n');
    expect(parts.length).toBeGreaterThan(1);
    for (const p of parts) expect(octets(p)).toBeLessThanOrEqual(75);
    expect(parts.slice(1).every((p) => p.startsWith(' '))).toBe(true);
    expect(folded.replace(/\r\n /g, '')).toBe(line);
  });

  it('leaves short lines alone', () => {
    expect(foldLine('SUMMARY:short')).toBe('SUMMARY:short');
  });

  it('every line of a real export is at most 75 octets', () => {
    const ics = toIcs([makeItem({ title: `Very ${'long, '.repeat(40)}title; with\nnewlines` })], NOW);
    for (const line of ics.split('\r\n')) expect(octets(line)).toBeLessThanOrEqual(75);
  });
});

describe('parseIcs', () => {
  it('reads back what toIcs wrote', () => {
    const item = makeItem({ title: 'Grant, final; draft', demo: true });
    expect(parseIcs(toIcs([item], NOW))).toEqual([
      { id: item.id, title: 'Grant, final; draft', dueAt: DUE, zone: 'America/Los_Angeles', dateOnly: false, demo: true },
    ]);
  });

  it('skips events with a missing or broken DTSTART or zone', () => {
    const broken = 'BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:x\r\nSUMMARY:y\r\nDTSTART:nope\r\nEND:VEVENT\r\nBEGIN:VEVENT\r\nUID:z\r\nSUMMARY:w\r\nDTSTART:20261204T220000Z\r\nX-DG-TZID:Mars/Olympus\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';
    expect(parseIcs(broken)).toEqual([]);
  });
});
