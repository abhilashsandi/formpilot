# REVIEW.md

Acceptance criteria for reviewers and for `/code-review`.

## Accessibility
- [ ] Every input has a visible `<label>` (or `<legend>` for radio groups) tied to it.
- [ ] Help and error text are linked with `aria-describedby`; invalid fields set `aria-invalid`.
- [ ] Optional fields say "(optional)" in text; required fields are not marked by color alone.
- [ ] Email, phone and URL fields use their input types and `autocomplete` where it applies.
- [ ] Everything works with the keyboard alone.

## Correctness
- [ ] `npm run typecheck`, `npm test` and `npm run build` pass.
- [ ] A form with lint errors cannot be published (UI and `createForm` both refuse).
- [ ] Submissions are validated on the server against the stored spec, and unknown keys are dropped.
- [ ] Generated output is parsed with `FormSpecSchema` before use.

## AI
- [ ] Changes to the prompt or schema come with an `npm run eval` result (average and any failed checks).
- [ ] The description is wrapped as data in the prompt.
- [ ] No API keys or `.env` files are committed.

## Code
- [ ] Server-only code stays in `*.server.ts` and is imported inside handlers.
- [ ] New rules or behavior have tests.
