import type { StandardSchemaV1 } from '@standard-schema/spec';
import { useForm } from '@tanstack/react-form';
import { Checkbox, Label, RadioGroup } from 'radix-ui';
import { useMemo, useState } from 'react';
import { autocompleteFor } from '../lib/lint';
import { defaultValues, specToZod, type FieldSpec, type FormSpec, type FormValues } from '../lib/spec';

type Props = {
  spec: FormSpec;
  /** Returns field errors from the server, or nothing on success. */
  onSubmit?: (values: FormValues) => Promise<Record<string, string[]> | void>;
  preview?: boolean;
};

const inputClass = 'block w-full rounded-md border border-line bg-transparent px-3 py-2 text-sm';

function messages(errors: unknown[]): string[] {
  return errors.map((e) => (typeof e === 'string' ? e : (e as { message?: string })?.message ?? 'Invalid value')).filter(Boolean);
}

export function FormRenderer({ spec, onSubmit, preview = false }: Props) {
  // The schema is built at runtime from the spec, so its static type is widened to the form values.
  const schema = useMemo(() => specToZod(spec) as unknown as StandardSchemaV1<FormValues>, [spec]);
  const [serverIssues, setServerIssues] = useState<Record<string, string[]>>({});
  const [done, setDone] = useState(false);
  const form = useForm({
    defaultValues: defaultValues(spec),
    validators: { onSubmit: schema, onBlur: schema },
    onSubmit: async ({ value }) => {
      if (preview || !onSubmit) return;
      const issues = await onSubmit(value);
      if (issues) setServerIssues(issues);
      else setDone(true);
    },
  });

  if (done) {
    return (
      <div role="status" className="rounded-lg border border-ok/40 bg-ok/10 p-6">
        <h2 className="font-semibold">Thanks, your answers were sent.</h2>
      </div>
    );
  }

  return (
    <form
      noValidate
      aria-labelledby="form-title"
      onSubmit={(e) => {
        e.preventDefault();
        setServerIssues({});
        void form.handleSubmit();
      }}
      className="space-y-5"
    >
      <div>
        <h2 id="form-title" className="text-lg font-semibold">{spec.title}</h2>
        {spec.description && <p className="mt-1 text-sm text-muted">{spec.description}</p>}
      </div>
      {spec.fields.map((f) => (
        <form.Field key={f.name} name={f.name}>
          {(field) => {
            const errs = [...messages(field.state.meta.errors), ...(serverIssues[f.name] ?? [])];
            const invalid = errs.length > 0;
            const helpId = `${f.name}-help`;
            const errId = `${f.name}-error`;
            const describedBy = [f.helpText ? helpId : null, invalid ? errId : null].filter(Boolean).join(' ') || undefined;
            return (
              <div className="field space-y-1.5">
                <FieldInput
                  field={f}
                  value={field.state.value}
                  onChange={(v) => field.handleChange(v)}
                  onBlur={field.handleBlur}
                  invalid={invalid}
                  describedBy={describedBy}
                />
                {f.helpText && <p id={helpId} className="text-xs text-muted">{f.helpText}</p>}
                {invalid && <p id={errId} className="text-xs text-bad">{errs[0]}</p>}
              </div>
            );
          }}
        </form.Field>
      ))}
      {serverIssues.form && <p role="alert" className="text-sm text-bad">{serverIssues.form.join(' ')}</p>}
      <form.Subscribe selector={(s) => [s.isSubmitting] as const}>
        {([submitting]) => (
          <button type="submit" disabled={submitting} className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
            {submitting ? 'Sending…' : spec.submitLabel}
            {preview && <span className="sr-only"> (preview, nothing is sent)</span>}
          </button>
        )}
      </form.Subscribe>
    </form>
  );
}

type InputProps = {
  field: FieldSpec;
  value: FormValues[string];
  onChange: (v: FormValues[string]) => void;
  onBlur: () => void;
  invalid: boolean;
  describedBy?: string;
};

function RequiredMark({ required }: { required: boolean }) {
  return required ? <span aria-hidden="true" className="text-bad"> *</span> : <span className="text-xs text-muted"> (optional)</span>;
}

function FieldInput({ field: f, value, onChange, onBlur, invalid, describedBy }: InputProps) {
  const common = {
    id: f.name,
    name: f.name,
    onBlur,
    'aria-invalid': invalid,
    'aria-describedby': describedBy,
    'aria-required': f.required,
  } as const;
  const label = (
    <Label.Root htmlFor={f.name} className="text-sm font-medium">
      {f.label}
      <RequiredMark required={f.required} />
    </Label.Root>
  );

  if (f.type === 'checkbox') {
    return (
      <div className="flex items-center gap-2">
        <Checkbox.Root
          {...common}
          checked={value === true}
          onCheckedChange={(c) => onChange(c === true)}
          className="grid size-5 place-items-center rounded border border-line data-[state=checked]:bg-brand data-[state=checked]:text-white"
        >
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Root>
        {label}
      </div>
    );
  }

  if (f.type === 'radio') {
    return (
      <fieldset aria-describedby={describedBy}>
        <legend className="text-sm font-medium">
          {f.label}
          <RequiredMark required={f.required} />
        </legend>
        <RadioGroup.Root
          value={String(value ?? '')}
          onValueChange={onChange}
          onBlur={onBlur}
          aria-invalid={invalid}
          aria-required={f.required}
          className="mt-2 flex flex-wrap gap-3"
        >
          {(f.options ?? []).map((o) => (
            <div key={o} className="flex items-center gap-2">
              <RadioGroup.Item id={`${f.name}-${o}`} value={o} className="size-4 rounded-full border border-line data-[state=checked]:border-[5px] data-[state=checked]:border-brand" />
              <Label.Root htmlFor={`${f.name}-${o}`} className="text-sm">{o}</Label.Root>
            </div>
          ))}
        </RadioGroup.Root>
      </fieldset>
    );
  }

  return (
    <>
      {label}
      {f.type === 'textarea' ? (
        <textarea {...common} rows={4} value={String(value ?? '')} placeholder={f.placeholder ?? undefined} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      ) : f.type === 'select' ? (
        <select {...common} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          <option value="">Choose…</option>
          {(f.options ?? []).map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : (
        <input
          {...common}
          type={f.type}
          inputMode={f.type === 'number' ? 'decimal' : undefined}
          autoComplete={autocompleteFor(f)}
          value={value === undefined ? '' : String(value)}
          placeholder={f.placeholder ?? undefined}
          min={f.type === 'number' ? (f.min ?? undefined) : undefined}
          max={f.type === 'number' ? (f.max ?? undefined) : undefined}
          onChange={(e) => onChange(f.type === 'number' ? (e.target.value === '' ? undefined : Number(e.target.value)) : e.target.value)}
          className={inputClass}
        />
      )}
    </>
  );
}
