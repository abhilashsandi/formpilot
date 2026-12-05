import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { useMemo } from 'react';
import type { FormSpec, FormValues } from '../lib/spec';

type Row = { id: number; createdAt: string; data: FormValues };

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
});
const helper = createColumnHelper<typeof features, Row>();

function show(v: FormValues[string]) {
  if (v === true) return 'Yes';
  if (v === false) return 'No';
  return v === undefined || v === '' ? '—' : String(v);
}

export function toCsv(spec: FormSpec, rows: Row[]): string {
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const header = ['Submitted', ...spec.fields.map((f) => f.label)].map(esc).join(',');
  const lines = rows.map((r) => [r.createdAt, ...spec.fields.map((f) => show(r.data[f.name]))].map(esc).join(','));
  return [header, ...lines].join('\n');
}

export function SubmissionsTable({ spec, rows }: { spec: FormSpec; rows: Row[] }) {
  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor('createdAt', { header: 'Submitted', cell: (c) => new Date(c.getValue()).toLocaleString() }),
        ...spec.fields.map((f) => helper.accessor((r) => show(r.data[f.name]), { id: f.name, header: f.label })),
      ]),
    [spec],
  );
  const table = useTable({ features, columns, data: rows });

  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted">
          {table.getHeaderGroups().map((g) => (
            <tr key={g.id}>
              {g.headers.map((h) => (
                <th key={h.id} className="px-3 py-2 font-medium" aria-sort={h.column.getIsSorted() === 'asc' ? 'ascending' : h.column.getIsSorted() === 'desc' ? 'descending' : 'none'}>
                  <button type="button" onClick={h.column.getToggleSortingHandler()} className="hover:text-ink">
                    <table.FlexRender header={h} />
                  </button>
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((r) => (
            <tr key={r.id} className="border-t border-line">
              {r.getAllCells().map((c) => (
                <td key={c.id} className="px-3 py-2"><table.FlexRender cell={c} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="p-4 text-sm text-muted">No submissions yet. Share the form link to start collecting answers.</p>}
    </div>
  );
}
