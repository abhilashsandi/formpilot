import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useState, useTransition } from 'react';
import { FormRenderer } from '../components/FormRenderer';
import { hasErrors, lintSpec, type LintIssue } from '../lib/lint';
import { SAMPLES } from '../lib/samples';
import type { FormSpec } from '../lib/spec';
import { builderToken } from '../lib/token';
import { generateForm, saveForm } from '../server/forms.functions';

export const Route = createFileRoute('/')({ component: Builder });

function Builder() {
  const router = useRouter();
  const generate = useServerFn(generateForm);
  const save = useServerFn(saveForm);
  const [description, setDescription] = useState('');
  const [spec, setSpec] = useState<FormSpec | null>(null);
  const [issues, setIssues] = useState<LintIssue[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [generating, startGenerating] = useTransition();
  const [saving, startSaving] = useTransition();

  function show(next: FormSpec) {
    setSpec(next);
    setIssues(lintSpec(next));
    setError(null);
  }

  return (
    <div className="builder space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Describe a form</h1>
        <p className="mt-1 text-sm text-muted">FormPilot drafts the fields, validation and labels. You check the preview, then publish a link.</p>
      </div>
      <div className="builder-grid grid gap-6">
        <section aria-label="Description" className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              startGenerating(async () => {
                const res = await generate({ data: { description, token: builderToken() } });
                if (res.ok) show(res.spec);
                else setError(res.error);
              });
            }}
            className="space-y-3"
          >
            <label htmlFor="description" className="text-sm font-medium">What should the form collect?</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              placeholder="A volunteer signup for a beach cleanup: name, email, phone, which Saturday they can come, and T-shirt size."
              className="block w-full rounded-md border border-line bg-transparent p-3 text-sm"
            />
            <button disabled={generating || description.trim().length < 10} className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
              {generating ? 'Drafting…' : 'Draft the form'}
            </button>
          </form>
          <div className="text-sm">
            <span className="text-muted">Or try a sample: </span>
            {SAMPLES.map((s) => (
              <button key={s.id} type="button" onClick={() => { setDescription(s.description); show(s.spec); }} className="mr-2 underline underline-offset-2">
                {s.spec.title}
              </button>
            ))}
          </div>
          {error && <p role="alert" className="text-sm text-bad">{error}</p>}
          {issues.length > 0 && (
            <div>
              <h2 className="text-sm font-medium">Checks</h2>
              <ul className="mt-1 space-y-1 text-sm">
                {issues.map((i, n) => (
                  <li key={n} className={i.severity === 'error' ? 'text-bad' : 'text-warn'}>
                    {i.severity === 'error' ? 'Error: ' : 'Tip: '}
                    {i.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {spec && (
            <button
              type="button"
              disabled={saving || hasErrors(issues)}
              onClick={() =>
                startSaving(async () => {
                  const { id } = await save({ data: { spec, token: builderToken() } });
                  await router.navigate({ to: '/forms/$id', params: { id: String(id) } });
                })
              }
              className="rounded-md border border-brand px-4 py-2 text-sm font-medium text-brand disabled:opacity-60"
            >
              {saving ? 'Publishing…' : 'Publish this form'}
            </button>
          )}
        </section>
        <section aria-label="Preview" className="rounded-lg border border-line bg-panel p-5">
          {spec ? (
            <FormRenderer key={JSON.stringify(spec)} spec={spec} preview />
          ) : (
            <p className="text-sm text-muted">The preview shows up here. <Link to="/forms" className="underline">See your forms</Link>.</p>
          )}
        </section>
      </div>
    </div>
  );
}
