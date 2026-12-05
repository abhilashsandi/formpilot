import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { SubmissionsTable, toCsv } from '../components/SubmissionsTable';
import { builderToken } from '../lib/token';
import { getSubmissions } from '../server/forms.functions';

export const Route = createFileRoute('/forms/$id')({
  ssr: false,
  loader: async ({ params }) => {
    const result = await getSubmissions({ data: { id: Number(params.id), token: builderToken() } });
    if (!result) throw notFound();
    return result;
  },
  component: Dashboard,
});

function Dashboard() {
  const { form, submissions } = Route.useLoaderData();
  const shareUrl = typeof window === 'undefined' ? `/f/${form.slug}` : new URL(`/f/${form.slug}`, window.location.origin).toString();
  const csvHref = `data:text/csv;charset=utf-8,${encodeURIComponent(toCsv(form.spec, submissions))}`;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-2xl font-semibold">{form.title}</h1>
        <div className="flex gap-3 text-sm">
          <Link to="/f/$slug" params={{ slug: form.slug }} className="underline">Open the form</Link>
          <a href={csvHref} download={`${form.slug}.csv`} className="underline">Download CSV</a>
        </div>
      </div>
      <p className="text-sm text-muted">Share link: <code className="rounded bg-panel px-1">{shareUrl}</code></p>
      <h2 className="font-medium">{submissions.length} submissions</h2>
      <SubmissionsTable spec={form.spec} rows={submissions} />
    </div>
  );
}
