import type { FieldSpec, FormSpec } from './spec';

export type Severity = 'error' | 'warning';
export interface LintIssue {
  field?: string;
  severity: Severity;
  rule: string;
  message: string;
}

const NAME = /^[a-z][a-zA-Z0-9]*$/;

/**
 * Accessibility and usability checks on a form spec. Errors block saving; warnings are shown.
 * Rules follow WCAG 2.2 (3.3.2 labels or instructions, 1.3.5 input purpose, 2.5.3 label in name).
 */
export function lintSpec(spec: FormSpec): LintIssue[] {
  const issues: LintIssue[] = [];
  const push = (rule: string, severity: Severity, message: string, field?: FieldSpec) =>
    issues.push({ rule, severity, message, field: field?.name });

  if (!spec.title.trim()) push('title', 'error', 'The form needs a title.');
  if (spec.fields.length === 0) push('fields', 'error', 'The form has no fields.');
  if (spec.fields.length > 30) push('fields', 'warning', 'Forms over 30 fields are hard to finish. Consider splitting it.');
  if (/^(submit|send)$/i.test(spec.submitLabel.trim())) {
    push('submit-label', 'warning', `"${spec.submitLabel}" is vague. Say what happens, like "Send RSVP".`);
  }

  const seen = new Set<string>();
  for (const f of spec.fields) {
    if (!NAME.test(f.name)) push('name-format', 'error', `"${f.name}" must be camelCase letters and digits.`, f);
    if (seen.has(f.name)) push('name-unique', 'error', `Two fields are named "${f.name}".`, f);
    seen.add(f.name);

    if (!f.label.trim()) push('label', 'error', 'Every field needs a visible label (WCAG 3.3.2).', f);
    if (f.label.trim().endsWith(':')) push('label-colon', 'warning', `Drop the colon from "${f.label}".`, f);
    if (f.placeholder && !f.label.trim()) push('placeholder-label', 'error', 'A placeholder is not a label.', f);

    if (f.type === 'select' || f.type === 'radio') {
      const options = f.options ?? [];
      if (options.length < 2) push('options', 'error', `${f.label} needs at least two options.`, f);
      if (new Set(options).size !== options.length) push('options-unique', 'error', `${f.label} has duplicate options.`, f);
      if (f.type === 'radio' && options.length > 6) push('radio-count', 'warning', `${f.label} has ${options.length} options. A select is easier to scan.`, f);
    } else if (f.options?.length) {
      push('options-unused', 'warning', `${f.label} is a ${f.type} field, so its options are ignored.`, f);
    }

    if (f.min !== null && f.max !== null && f.min > f.max) push('range', 'error', `${f.label}: min is greater than max.`, f);
    if ((f.min !== null || f.max !== null) && !f.helpText) {
      push('constraint-hint', 'warning', `${f.label} has limits. Say them in the help text so people know before they submit.`, f);
    }

    if (f.type === 'text' && /e-?mail/i.test(f.label)) push('input-purpose', 'warning', `${f.label} looks like an email. Use the email type (WCAG 1.3.5).`, f);
    if (f.type === 'text' && /phone|mobile/i.test(f.label)) push('input-purpose', 'warning', `${f.label} looks like a phone number. Use the tel type (WCAG 1.3.5).`, f);
  }
  return issues;
}

export function hasErrors(issues: LintIssue[]) {
  return issues.some((i) => i.severity === 'error');
}

/** Maps field names to the autocomplete tokens browsers and password managers understand (WCAG 1.3.5). */
export function autocompleteFor(field: FieldSpec): string | undefined {
  const n = field.name.toLowerCase();
  if (field.type === 'email') return 'email';
  if (field.type === 'tel') return 'tel';
  if (field.type === 'url') return 'url';
  if (/^(fullname|name)$/.test(n)) return 'name';
  if (n === 'firstname' || n === 'givenname') return 'given-name';
  if (n === 'lastname' || n === 'familyname' || n === 'surname') return 'family-name';
  if (n.includes('company') || n.includes('organization')) return 'organization';
  if (n.includes('postal') || n.includes('zip')) return 'postal-code';
  return undefined;
}
