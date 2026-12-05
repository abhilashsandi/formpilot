import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { generateFormSpec, GenerationError } from '../lib/generate';
import { lintSpec } from '../lib/lint';
import { FormSpecSchema } from '../lib/spec';
import { ValidationError } from './repo';

/** Server functions are public endpoints. Builder actions are guarded by an optional ADMIN_TOKEN. */
function assertBuilder(token: string | undefined) {
  const required = process.env.ADMIN_TOKEN;
  if (required && token !== required) throw new Error('Builder access needs the admin token');
}

export const generateForm = createServerFn({ method: 'POST' })
  .validator(z.object({ description: z.string(), token: z.string().optional() }))
  .handler(async ({ data }) => {
    assertBuilder(data.token);
    const { claudeGenerator } = await import('./claude.server');
    try {
      const spec = await generateFormSpec(data.description, claudeGenerator);
      return { ok: true as const, spec, issues: lintSpec(spec) };
    } catch (err) {
      if (err instanceof GenerationError) return { ok: false as const, error: err.message };
      const message = (err as Error).message;
      if (/authentication|api key|apiKey/i.test(message)) {
        return { ok: false as const, error: 'Set ANTHROPIC_API_KEY (or run `ant auth login`) to generate forms. You can still try a sample.' };
      }
      throw err;
    }
  });

export const saveForm = createServerFn({ method: 'POST' })
  .validator(z.object({ spec: FormSpecSchema, token: z.string().optional() }))
  .handler(async ({ data }) => {
    assertBuilder(data.token);
    const { getRepo } = await import('./db.server');
    const row = await (await getRepo()).createForm(data.spec);
    return { id: row.id, slug: row.slug };
  });

export const listForms = createServerFn({ method: 'GET' }).handler(async () => {
  const { getRepo } = await import('./db.server');
  const rows = await (await getRepo()).listForms();
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
});

export const getPublicForm = createServerFn({ method: 'GET' })
  .validator(z.object({ slug: z.string() }))
  .handler(async ({ data }) => {
    const { getRepo } = await import('./db.server');
    const form = await (await getRepo()).getFormBySlug(data.slug);
    return form ? { slug: form.slug, spec: form.spec } : null;
  });

export const submitForm = createServerFn({ method: 'POST' })
  .validator(z.object({ slug: z.string(), values: z.record(z.string(), z.unknown()) }))
  .handler(async ({ data }) => {
    const { getRepo } = await import('./db.server');
    try {
      await (await getRepo()).submit(data.slug, data.values);
      return { ok: true as const };
    } catch (err) {
      if (err instanceof ValidationError) return { ok: false as const, issues: err.issues };
      throw err;
    }
  });

export const getSubmissions = createServerFn({ method: 'GET' })
  .validator(z.object({ id: z.number().int(), token: z.string().optional() }))
  .handler(async ({ data }) => {
    assertBuilder(data.token);
    const { getRepo } = await import('./db.server');
    const repo = await getRepo();
    const form = await repo.getFormById(data.id);
    if (!form) return null;
    const rows = await repo.listSubmissions(form.id);
    return {
      form: { id: form.id, slug: form.slug, title: form.title, spec: form.spec },
      submissions: rows.map((r) => ({ id: r.id, data: r.data, createdAt: r.createdAt.toISOString() })),
    };
  });
