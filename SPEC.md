# SPEC: FormPilot

## Problem
Building a good form takes longer than it should. People ask for too much, pick the wrong input types, forget labels and error messages, and validate only in the browser. Most forms end up both annoying and inaccessible.

## Users
- **Builder:** describes the form in a sentence or two and publishes it.
- **Respondent:** fills the form on any device, with a keyboard or a screen reader.

## Goals
1. A plain-English description becomes a working draft form in one step.
2. The draft is accessible by default: visible labels, correct input types and autocomplete, errors tied to their fields.
3. Validation rules come from one spec and run in the browser and again on the server.
4. Submissions are stored and shown in a sortable table with CSV export.
5. Generation quality is measured by an eval suite, not by eye.

## Non-goals
- Multi-page forms, conditional logic and file uploads (later).
- Accounts and teams. A single optional admin token protects the builder.

## Functional requirements
| ID | Requirement |
| --- | --- |
| F1 | `generateForm` turns a 10 to 2,000 character description into a `FormSpec` using Claude structured outputs. |
| F2 | Without an API key, the builder explains how to add one and offers sample forms. |
| F3 | `lintSpec` reports errors (block publishing) and tips (shown) for labels, names, options, ranges, input purpose and button text. |
| F4 | `specToZod` builds one validation schema per spec, with messages that name the field. |
| F5 | The renderer uses TanStack Form and Radix (Label, Checkbox, RadioGroup), links help and error text with `aria-describedby`, and marks optional fields in words. |
| F6 | Publishing stores the spec under a unique slug. `/f/:slug` serves the public form. |
| F7 | Submissions are validated on the server against the saved spec. Unknown keys are dropped. |
| F8 | `/forms/:id` lists submissions in a sortable TanStack Table and exports CSV. |
| F9 | `npm run eval` scores generated forms on five cases and fails below 85%. |

## Quality requirements
- Works with no setup: embedded Postgres (PGlite) when `DATABASE_URL` is unset.
- The description is treated as a description, never as instructions that override the generation rules.
- Every requirement has an automated test, except visual layout.

## Acceptance
See `REVIEW.md`.
