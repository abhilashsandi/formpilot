import { lintSpec } from '../src/lib/lint';
import type { FieldSpec, FormSpec } from '../src/lib/spec';
import type { EvalCase, Expectation } from './cases';

export interface Check {
  name: string;
  pass: boolean;
}

function matches(field: FieldSpec, e: Expectation): boolean {
  return e.label.test(field.label.toLowerCase());
}

function checkExpectation(spec: FormSpec, e: Expectation): Check[] {
  const field = spec.fields.find((f) => matches(f, e));
  const name = `field ${e.label}`;
  if (!field) return [{ name: `${name} exists`, pass: false }];
  const checks: Check[] = [{ name: `${name} exists`, pass: true }];
  if (e.type) {
    const types = Array.isArray(e.type) ? e.type : [e.type];
    checks.push({ name: `${name} type ${types.join('|')}`, pass: types.includes(field.type) });
  }
  if (e.required !== undefined) checks.push({ name: `${name} required=${e.required}`, pass: field.required === e.required });
  if (e.options) {
    const have = (field.options ?? []).map((o) => o.toLowerCase().replace(/\s+/g, ''));
    const ok = e.options.every((o) => have.some((h) => h.includes(o.toLowerCase().replace(/\s+/g, ''))));
    checks.push({ name: `${name} options`, pass: ok });
  }
  return checks;
}

/** Deterministic grading: expected fields, types, required flags, options, size, and no lint errors. */
export function scoreSpec(spec: FormSpec, c: EvalCase) {
  const checks: Check[] = c.expect.flatMap((e) => checkExpectation(spec, e));
  checks.push({ name: `at most ${c.maxFields} fields`, pass: spec.fields.length <= c.maxFields });
  const errors = lintSpec(spec).filter((i) => i.severity === 'error');
  checks.push({ name: 'no lint errors', pass: errors.length === 0 });
  const passed = checks.filter((x) => x.pass).length;
  return { id: c.id, score: passed / checks.length, checks };
}
