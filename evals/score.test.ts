import { describe, expect, it } from 'vitest';
import { SAMPLES } from '../src/lib/samples';
import type { FormSpec } from '../src/lib/spec';
import { CASES } from './cases';
import { scoreSpec } from './score';

describe('eval grader', () => {
  it('gives the hand-written reference forms full marks on their cases', () => {
    for (const sample of SAMPLES) {
      const c = CASES.find((x) => x.id === sample.id)!;
      const result = scoreSpec(sample.spec, c);
      expect(result.checks.filter((x) => !x.pass), sample.id).toEqual([]);
      expect(result.score).toBe(1);
    }
  });

  it('marks down missing fields, wrong types and extra fields', () => {
    const bug = SAMPLES.find((s) => s.id === 'bug')!.spec;
    const worse: FormSpec = {
      ...bug,
      fields: [
        ...bug.fields.filter((f) => f.name !== 'severity').map((f) => (f.name === 'pageUrl' ? { ...f, type: 'text' as const } : f)),
        ...Array.from({ length: 4 }, (_, i) => ({ ...bug.fields[0]!, name: `extra${i}`, label: `Extra ${i}` })),
      ],
    };
    const result = scoreSpec(worse, CASES.find((c) => c.id === 'bug')!);
    const failed = result.checks.filter((x) => !x.pass).map((x) => x.name);
    expect(failed).toEqual(expect.arrayContaining(['field /severity/ exists', 'field /url|page|link/ type url', 'at most 8 fields']));
    expect(result.score).toBeLessThan(0.8);
  });
});
