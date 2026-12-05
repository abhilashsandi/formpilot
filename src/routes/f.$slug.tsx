import { createFileRoute, notFound } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { FormRenderer } from '../components/FormRenderer';
import { getPublicForm, submitForm } from '../server/forms.functions';

export const Route = createFileRoute('/f/$slug')({
  loader: async ({ params }) => {
    const form = await getPublicForm({ data: { slug: params.slug } });
    if (!form) throw notFound();
    return form;
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData?.spec.title ?? 'Form' }] }),
  component: PublicForm,
});

function PublicForm() {
  const { slug, spec } = Route.useLoaderData();
  const submit = useServerFn(submitForm);
  return (
    <div className="mx-auto max-w-xl rounded-lg border border-line bg-panel p-6">
      <FormRenderer
        spec={spec}
        onSubmit={async (values) => {
          const res = await submit({ data: { slug, values } });
          return res.ok ? undefined : res.issues;
        }}
      />
    </div>
  );
}
