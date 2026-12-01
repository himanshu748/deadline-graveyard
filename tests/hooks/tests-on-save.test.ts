import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { expect, test } from 'vitest';

const cwd = path.resolve(import.meta.dirname, '../..');

function replaySave(file: string) {
  return spawnSync(process.execPath, ['scripts/hooks/tests-on-save.mjs', '{{filePath}}'], {
    cwd,
    encoding: 'utf8',
    input: JSON.stringify({ hook_event_name: 'PostFileSave', cwd, file_path: path.join(cwd, file) }),
    timeout: 15_000,
  });
}

test('the save hook distinguishes running related tests from finding none', () => {
  const covered = replaySave('src/domain/status.ts');
  expect(covered.status).toBe(0);
  expect(covered.stdout).toContain('related tests for src/domain/status.ts passed');
  const uncovered = replaySave('src/main.tsx');
  expect(uncovered.status).toBe(0);
  expect(uncovered.stdout).toContain('no related tests found for src/main.tsx; no tests ran');
});
