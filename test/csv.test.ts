import { describe, expect, it } from 'vitest';
import { toCsv } from '../src/components/SubmissionsTable';
import { SAMPLES } from '../src/lib/samples';

describe('toCsv', () => {
  it('writes labels as headers and quotes commas and quotes', () => {
    const spec = SAMPLES.find((s) => s.id === 'newsletter')!.spec;
    const csv = toCsv(spec, [{ id: 1, createdAt: '2026-12-05T10:00:00.000Z', data: { email: 'a@b.co', firstName: 'Ada, "A"', topic: 'AI', privacyConsent: true } }]);
    expect(csv.split('\n')).toEqual([
      'Submitted,Email,First name,Topic you care about most,I agree to the privacy policy',
      '2026-12-05T10:00:00.000Z,a@b.co,"Ada, ""A""",AI,Yes',
    ]);
  });
});
