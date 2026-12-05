# FormPilot

Describe a form in plain English and get an accessible, validated form with a submissions dashboard.

**Before:** you hand-build every form, guess at input types, forget error messages, and validate only in the browser.

**After:** you write "a volunteer signup with name, email, phone, which Saturday they can come and T-shirt size". FormPilot drafts the fields with Claude, checks them against accessibility rules, shows a live preview, and publishes a link. Answers are validated again on the server and land in a sortable table you can export.

## Stack

- **TanStack Start** (server functions, file routes) on Vite 8, with Nitro for Node hosting
- **TanStack Form** driven by a generated **Zod 4** schema, **TanStack Table v9** for submissions
- **Radix UI** primitives (Label, Checkbox, RadioGroup) and **Tailwind CSS 4**
- Modern CSS: container queries, `:has()`, `field-sizing`, view transitions
- **Drizzle ORM** on Postgres, with embedded **PGlite** when no database is configured
- **Claude** structured outputs through the Anthropic TypeScript SDK
- **Vitest** unit tests and a deterministic **eval suite** for generation quality

## How it works

```mermaid
flowchart LR
  D[Description] --> G[generateForm<br/>Claude structured output]
  G --> S[FormSpec<br/>Zod schema]
  S --> L[lintSpec<br/>a11y + usability rules]
  S --> P[Preview<br/>TanStack Form + Radix]
  L -->|no errors| DB[(Postgres<br/>forms)]
  DB --> F[/f/:slug public form/]
  F --> V[Server validation<br/>specToZod] --> SUB[(submissions)]
  SUB --> T[Dashboard<br/>TanStack Table + CSV]
```

One `FormSpec` drives everything: the model's output format, the stored JSON, the validation schema, the renderer and the linter.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Click a sample to see it work without an API key. To draft your own forms, set `ANTHROPIC_API_KEY` (or run `ant auth login`). Data lives in `./.data` until you set `DATABASE_URL`.

```bash
npm run build && npm start     # production server on :3000
```

## Accessibility rules

`src/lib/lint.ts` checks every draft before it can be published:

| Rule | Level |
| --- | --- |
| Every field has a visible label (WCAG 3.3.2) | Error |
| Field names are unique camelCase | Error |
| Select and radio fields have two or more distinct options | Error |
| Min is not greater than max | Error |
| Limits are explained in help text | Tip |
| Email and phone fields use the right input type (WCAG 1.3.5) | Tip |
| The button says what happens, not just "Submit" | Tip |

The renderer adds `aria-describedby` for help and errors, `aria-invalid`, "(optional)" in text, and `autocomplete` tokens.

## Evals

```bash
npm test             # includes grader tests against hand-written reference forms
npm run eval         # live: generates five forms with Claude and grades them (costs a few cents)
```

Each case checks expected fields, types, required flags, options, the field count and lint errors. CI runs the live eval when the `ANTHROPIC_API_KEY` secret is set, and fails below 85%.

## Project layout

```
src/lib/          spec schema, lint rules, generation, samples (pure, tested)
src/server/       server functions, Claude client, Drizzle schema and repo
src/components/   FormRenderer, SubmissionsTable
src/routes/       builder, form list, dashboard, public form
evals/            cases, grader, live runner
test/             Vitest tests (PGlite for the database)
```

## Docs

`SPEC.md`, `PLAN.md` and `TASKS.md` are the spec, plan and task list this was built from. `REVIEW.md` lists the acceptance criteria.

## License

MIT
