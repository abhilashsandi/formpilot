# PLAN: FormPilot

## Architecture
- **TanStack Start** (Vite 8, Nitro for Node hosting). File routes in `src/routes`, server logic in `createServerFn` handlers in `src/server/forms.functions.ts`. Server-only modules (`*.server.ts`) are imported lazily inside handlers so they never reach the client bundle.
- **Spec as the single source of truth.** `FormSpecSchema` (Zod 4) is the Claude output format, the stored JSON and the input to `specToZod`, the renderer and the linter.
- **Claude** through the Anthropic TypeScript SDK: `beta.messages.parse` with `betaZodOutputFormat(FormSpecSchema)`, `claude-opus-5-5`, effort `medium`, and server-side refusal fallback. Every key is nullable rather than optional so the schema works as a structured-output format.
- **Data:** Drizzle ORM over Postgres. `forms(spec jsonb)` and `submissions(data jsonb)`. PGlite for local runs and tests, node-postgres when `DATABASE_URL` is set. A bootstrap SQL keeps a fresh database working without migrations; `drizzle.config.ts` is there for drizzle-kit.
- **UI:** TanStack Form with the generated Zod schema as a Standard Schema validator, Radix primitives, Tailwind CSS 4. Modern CSS: container queries for the builder layout, `:has()` to style invalid rows, `field-sizing: content`, and view transitions between routes.

## Key decisions
| Decision | Why |
| --- | --- |
| Lint after generation instead of trusting the model | The model drafts; deterministic rules decide what can be published. |
| Server re-validates with the saved spec | The browser can be bypassed. |
| Deterministic eval grader | Cheap, repeatable, and runs in CI on every push with an API key secret. Reference forms prove the grader itself. |
| PGlite by default | Clone, install, run. No Docker needed to try it. |

## Risks
- Model output that parses but makes a poor form. Mitigation: lint rules, eval suite, and the builder reviews the preview before publishing.
- Server functions are public endpoints. Mitigation: optional `ADMIN_TOKEN` on builder functions; the public form only exposes its own spec.
