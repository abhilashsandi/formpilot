import { describe, expect, it } from 'vitest';
import { autocompleteFor, hasErrors, lintSpec } from '../src/lib/lint';
import { SAMPLES } from '../src/lib/samples';
import type { FieldSpec, FormSpec } from '../src/lib/spec';

const field = (over: Partial<FieldSpec>): FieldSpec => ({
  name: 'x', label: 'X', type: 'text', required: false, helpText: null, placeholder: null, options: null, min: null, max: null, ...over,
});
const form = (fields: FieldSpec[], over: Partial<FormSpec> = {}): FormSpec => ({ title: 'T', description: null, submitLabel: 'Send report', fields, ...over });
const rules = (spec: FormSpec) => lintSpec(spec).map((i) => `${i.severity}:${i.rule}`);

describe('lintSpec', () => {
  it('passes the sample forms with no errors', () => {
    for (const s of SAMPLES) expect(hasErrors(lintSpec(s.spec)), s.id).toBe(false);
  });

  it('blocks missing labels, bad names and duplicate names', () => {
    expect(rules(form([field({ name: 'First Name', label: '' }), field({ name: 'a' }), field({ name: 'a' })]))).toEqual([
      'error:name-format',
      'error:label',
      'error:name-unique',
    ]);
  });

  it('needs two distinct options for select and radio', () => {
    expect(rules(form([field({ type: 'select', options: ['Only'] })]))).toContain('error:options');
    expect(rules(form([field({ type: 'radio', options: ['A', 'A'] })]))).toContain('error:options-unique');
  });

  it('flags impossible ranges and unexplained limits', () => {
    expect(rules(form([field({ type: 'number', min: 5, max: 1 })]))).toEqual(['error:range', 'warning:constraint-hint']);
  });

  it('suggests specific input types (WCAG 1.3.5) and a clearer button', () => {
    const r = rules(form([field({ label: 'Email address' }), field({ name: 'p', label: 'Mobile' })], { submitLabel: 'Submit' }));
    expect(r).toEqual(['warning:submit-label', 'warning:input-purpose', 'warning:input-purpose']);
  });

  it('needs a title and at least one field', () => {
    expect(rules(form([], { title: ' ' }))).toEqual(['error:title', 'error:fields']);
  });
});

describe('autocompleteFor', () => {
  it('maps common fields to autocomplete tokens', () => {
    expect(autocompleteFor(field({ type: 'email' }))).toBe('email');
    expect(autocompleteFor(field({ name: 'firstName' }))).toBe('given-name');
    expect(autocompleteFor(field({ name: 'companyName' }))).toBe('organization');
    expect(autocompleteFor(field({ name: 'notes' }))).toBeUndefined();
  });
});
