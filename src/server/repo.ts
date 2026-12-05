import { count, desc, eq, sql } from 'drizzle-orm';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { slugify, specToZod, type FormSpec, type FormValues } from '../lib/spec';
import { hasErrors, lintSpec } from '../lib/lint';
import { forms, submissions } from './schema';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = PgDatabase<PgQueryResultHKT, any>;

export class ValidationError extends Error {
  constructor(message: string, readonly issues: Record<string, string[]>) {
    super(message);
  }
}

export function createRepo(db: Db) {
  return {
    async createForm(spec: FormSpec) {
      const issues = lintSpec(spec).filter((i) => i.severity === 'error');
      if (hasErrors(issues)) throw new ValidationError('The form has errors', { form: issues.map((i) => i.message) });
      const base = slugify(spec.title);
      for (let attempt = 0; attempt < 20; attempt++) {
        const slug = attempt === 0 ? base : `${base}-${attempt + 1}`;
        const rows = await db
          .insert(forms)
          .values({ slug, title: spec.title, description: spec.description, spec })
          .onConflictDoNothing({ target: forms.slug })
          .returning();
        if (rows[0]) return rows[0];
      }
      throw new Error('Could not find a free slug for this form');
    },

    async getFormBySlug(slug: string) {
      const [row] = await db.select().from(forms).where(eq(forms.slug, slug));
      return row ?? null;
    },

    async getFormById(id: number) {
      const [row] = await db.select().from(forms).where(eq(forms.id, id));
      return row ?? null;
    },

    async listForms() {
      return db
        .select({ id: forms.id, slug: forms.slug, title: forms.title, createdAt: forms.createdAt, submissions: count(submissions.id) })
        .from(forms)
        .leftJoin(submissions, eq(submissions.formId, forms.id))
        .groupBy(forms.id)
        .orderBy(desc(forms.createdAt), desc(forms.id));
    },

    /** Validates against the saved spec on the server, whatever the browser sent. */
    async submit(slug: string, values: unknown) {
      const form = await this.getFormBySlug(slug);
      if (!form) throw new Error('Form not found');
      const parsed = specToZod(form.spec).safeParse(values);
      if (!parsed.success) {
        const issues: Record<string, string[]> = {};
        for (const i of parsed.error.issues) (issues[String(i.path[0] ?? 'form')] ??= []).push(i.message);
        throw new ValidationError('Some answers need another look', issues);
      }
      const [row] = await db.insert(submissions).values({ formId: form.id, data: parsed.data as FormValues }).returning();
      return row!;
    },

    async listSubmissions(formId: number, limit = 500) {
      return db.select().from(submissions).where(eq(submissions.formId, formId)).orderBy(desc(submissions.createdAt), desc(submissions.id)).limit(limit);
    },

    async ping() {
      await db.execute(sql`select 1`);
    },
  };
}

export type Repo = ReturnType<typeof createRepo>;
