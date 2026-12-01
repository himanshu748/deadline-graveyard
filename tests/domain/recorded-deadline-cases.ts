import { deepStrictEqual } from 'node:assert';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { LocalInput } from '../../src/domain/time.ts';

type Observation = { id: string; status: 'pass' | 'fail' | 'not-available'; detail?: string };

const due = Date.parse('2026-03-09T03:00:00Z');
const cases = [
  { id: 'R1.1', now: due - 86_400_001, phase: 'active' },
  { id: 'R1.2', now: due - 86_400_000, phase: 'due-soon' },
  { id: 'R1.3', now: due, phase: 'missed' },
];
const conversions = [
  {
    id: 'R3.2 gap',
    input: { date: '2026-03-08', time: '02:30', zone: 'America/New_York' },
    iso: '2026-03-08T07:30:00Z', dateOnly: false, adjustment: 'gap-shifted',
  },
  {
    id: 'R3.2 repeat',
    input: { date: '2026-11-01', time: '01:30', zone: 'America/New_York' },
    iso: '2026-11-01T05:30:00Z', dateOnly: false, adjustment: 'ambiguous-earlier',
  },
  {
    id: 'R3.4',
    input: { date: '2026-12-04', zone: 'America/Los_Angeles' },
    iso: '2026-12-05T07:59:59Z', dateOnly: true, adjustment: 'none',
  },
];

type Engine = {
  phaseAt?: (dueAt: number, now: number) => unknown;
  toInstant?: (input: LocalInput) => unknown;
};

function check(id: string, invoke: (() => unknown) | undefined, expected: unknown): Observation {
  if (!invoke) return { id, status: 'not-available' };
  try {
    deepStrictEqual(invoke(), expected);
    return { id, status: 'pass' };
  } catch (error) {
    return { id, status: 'fail', detail: String(error) };
  }
}

export function assessDeadlineEngine({ phaseAt, toInstant }: Engine): Observation[] {
  return [
    ...cases.map(({ id, now, phase }) => check(id, phaseAt && (() => phaseAt(due, now)), phase)),
    ...conversions.map(({ id, input, iso, dateOnly, adjustment }) =>
      check(id, toInstant && (() => toInstant(input)),
        { ok: true, epochMs: Date.parse(iso), dateOnly, adjustment })),
  ];
}

async function loadArtifact(tree: string): Promise<Engine> {
  const status = resolve(tree, 'src/domain/status.ts');
  const time = resolve(tree, 'src/domain/time.ts');
  return {
    ...(existsSync(status) ? await import(pathToFileURL(status).href) : {}),
    ...(existsSync(time) ? await import(pathToFileURL(time).href) : {}),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [specTree, preSpecTree, promptTree] = process.argv.slice(2);
  if (!specTree || !preSpecTree) throw new Error('Pass the spec-led and pre-spec artifact roots, then an optional prompt-only artifact root.');
  console.log(JSON.stringify({
    specLed: assessDeadlineEngine(await loadArtifact(specTree)),
    preSpecScaffold: assessDeadlineEngine(await loadArtifact(preSpecTree)),
    promptOnly: promptTree ? assessDeadlineEngine(await loadArtifact(promptTree)) : null,
  }, null, 2));
}
