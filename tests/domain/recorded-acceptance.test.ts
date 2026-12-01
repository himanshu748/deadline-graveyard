import { expect, test } from 'vitest';
import { phaseAt } from '../../src/domain/status.ts';
import { toInstant } from '../../src/domain/time.ts';
import { assessDeadlineEngine } from './recorded-deadline-cases.ts';

test('the same recorded deadline acceptance cases distinguish pass, failure, and missing implementation', () => {
  const cases = assessDeadlineEngine({ phaseAt, toInstant });
  expect(cases).toHaveLength(6);
  expect(cases.map(result => result.status)).toEqual(Array(6).fill('pass'));
  expect(assessDeadlineEngine({}).map(result => result.status)).toEqual(Array(6).fill('not-available'));
  const broken = assessDeadlineEngine({ phaseAt: () => 'active', toInstant });
  expect(broken.find(result => result.id === 'R1.2')?.status).toBe('fail');
});
