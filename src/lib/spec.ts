import { z } from 'zod';

export const FIELD_TYPES = ['text', 'email', 'tel', 'url', 'number', 'textarea', 'select', 'radio', 'checkbox', 'date'] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

/**
 * One form field. Every key is present (nullable instead of optional) so the same schema
 * works as a Claude structured-output format.
 */
export const FieldSpecSchema = z.object({
  name: z.string().describe('camelCase key for the submitted value, e.g. "firstName"'),
  label: z.string().describe('Visible label, sentence case, no trailing colon'),
  type: z.enum(FIELD_TYPES),
  required: z.boolean(),
  helpText: z.string().nullable().describe('Short hint shown under the field, or null'),
  placeholder: z.string().nullable(),
  options: z.array(z.string()).nullable().describe('Choices for select and radio fields, otherwise null'),
  min: z.number().nullable().describe('Minimum value for number, minimum length for text and textarea, otherwise null'),
  max: z.number().nullable().describe('Maximum value for number, maximum length for text and textarea, otherwise null'),
});

export const FormSpecSchema = z.object({
  title: z.string(),
  description: z.string().nullable(),
  submitLabel: z.string().describe('Verb-first button label, e.g. "Send RSVP"'),
  fields: z.array(FieldSpecSchema),
});

export type FieldSpec = z.infer<typeof FieldSpecSchema>;
export type FormSpec = z.infer<typeof FormSpecSchema>;
export type FormValues = Record<string, string | number | boolean | undefined>;

const LENGTH_TYPES: FieldType[] = ['text', 'textarea', 'email', 'tel', 'url'];

function fieldSchema(field: FieldSpec): z.ZodType {
  const label = field.label;
  switch (field.type) {
    case 'number': {
      let n = z.number({ error: `${label} must be a number` });
      if (field.min !== null) n = n.min(field.min, `${label} must be at least ${field.min}`);
      if (field.max !== null) n = n.max(field.max, `${label} must be at most ${field.max}`);
      return field.required ? n : n.optional();
    }
    case 'checkbox':
      return field.required ? z.literal(true, { error: `${label} must be checked` }) : z.boolean().optional();
    case 'select':
    case 'radio': {
      const options = field.options ?? [];
      const choice = z.string().refine((v) => options.includes(v), `Choose one of the ${label} options`);
      return field.required ? choice : z.union([z.literal(''), choice]).optional();
    }
    default: {
      let s = z.string().trim();
      if (field.type === 'email') s = s.check(z.email({ error: `${label} must be an email address` }));
      if (field.type === 'url') s = s.check(z.url({ error: `${label} must be a URL` }));
      if (field.type === 'date') s = s.regex(/^\d{4}-\d{2}-\d{2}$/, `${label} must be a date`);
      if (LENGTH_TYPES.includes(field.type)) {
        if (field.min !== null) s = s.min(field.min, `${label} needs at least ${field.min} characters`);
        if (field.max !== null) s = s.max(field.max, `${label} can be at most ${field.max} characters`);
      }
      if (field.required) return s.min(1, `${label} is required`);
      return z.union([z.literal(''), s]).optional();
    }
  }
}

/** Builds the runtime validation schema for a generated form. Used in the browser and again on the server. */
export function specToZod(spec: FormSpec) {
  return z.object(Object.fromEntries(spec.fields.map((f) => [f.name, fieldSchema(f)])));
}

export function defaultValues(spec: FormSpec): FormValues {
  return Object.fromEntries(
    spec.fields.map((f) => [f.name, f.type === 'checkbox' ? false : f.type === 'number' ? undefined : '']),
  );
}

export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_-]+/g, '-')
      .slice(0, 48) || 'form'
  );
}
