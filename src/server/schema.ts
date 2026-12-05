import { index, jsonb, pgTable, serial, text, timestamp, integer } from 'drizzle-orm/pg-core';
import type { FormSpec, FormValues } from '../lib/spec';

export const forms = pgTable('forms', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  description: text('description'),
  spec: jsonb('spec').$type<FormSpec>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const submissions = pgTable(
  'submissions',
  {
    id: serial('id').primaryKey(),
    formId: integer('form_id')
      .notNull()
      .references(() => forms.id, { onDelete: 'cascade' }),
    data: jsonb('data').$type<FormValues>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index('submissions_form_idx').on(t.formId, t.createdAt)],
);

/** Kept next to the Drizzle schema so a fresh database works without running drizzle-kit. */
export const BOOTSTRAP_SQL = `
CREATE TABLE IF NOT EXISTS forms (
  id serial PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  spec jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS submissions (
  id serial PRIMARY KEY,
  form_id integer NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
  data jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS submissions_form_idx ON submissions (form_id, created_at);
`;
