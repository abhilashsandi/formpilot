import { createFileRoute, Link } from '@tanstack/react-router';
import { listForms } from '../server/forms.functions';

export const Route = createFileRoute('/forms/')({
  loader: () => listForms(),
  component: Forms,
});

function Forms() {
  const forms = Route.useLoaderData();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Your forms</h1>
      {forms.length === 0 ? (
        <p className="text-sm text-muted">No forms yet. <Link to="/" className="underline">Describe one</Link>.</p>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line">
          {forms.map((f) => (
            <li key={f.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <Link to="/forms/$id" params={{ id: String(f.id) }} className="font-medium hover:underline">{f.title}</Link>
              <span className="text-muted">{f.submissions} submissions</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
