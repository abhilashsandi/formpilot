import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { beforeEach, describe, expect, it } from 'vitest';
import { SAMPLES } from '../src/lib/samples';
import { createRepo, ValidationError, type Db, type Repo } from '../src/server/repo';
import { BOOTSTRAP_SQL } from '../src/server/schema';

let repo: Repo;
const rsvp = SAMPLES.find((s) => s.id === 'rsvp')!.spec;

beforeEach(async () => {
  const client = new PGlite();
  await client.exec(BOOTSTRAP_SQL);
  repo = createRepo(drizzle(client) as unknown as Db);
});

describe('repo (embedded Postgres)', () => {
  it('saves a form under a unique slug', async () => {
    const a = await repo.createForm(rsvp);
    const b = await repo.createForm(rsvp);
    expect(a.slug).toBe('team-offsite-dinner-rsvp');
    expect(b.slug).toBe('team-offsite-dinner-rsvp-2');
    expect((await repo.getFormBySlug(a.slug))!.spec).toEqual(rsvp);
  });

  it('refuses to save a form with lint errors', async () => {
    const broken = { ...rsvp, fields: [{ ...rsvp.fields[0]!, label: '' }] };
    await expect(repo.createForm(broken)).rejects.toBeInstanceOf(ValidationError);
  });

  it('validates submissions on the server against the saved spec', async () => {
    const form = await repo.createForm(rsvp);
    const err = await repo.submit(form.slug, { fullName: 'Ada', email: 'bad', attending: 'Yes' }).catch((e) => e);
    expect(err).toBeInstanceOf(ValidationError);
    expect(err.issues).toEqual({ email: ['Email must be an email address'] });

    await repo.submit(form.slug, { fullName: 'Ada', email: 'ada@example.com', attending: 'Yes', guests: 2, injected: 'dropped' });
    const rows = await repo.listSubmissions(form.id);
    expect(rows).toHaveLength(1);
    expect(rows[0]!.data).toEqual({ fullName: 'Ada', email: 'ada@example.com', attending: 'Yes', guests: 2 });
  });

  it('lists forms with submission counts, newest first', async () => {
    const a = await repo.createForm(rsvp);
    await repo.createForm(SAMPLES.find((s) => s.id === 'bug')!.spec);
    await repo.submit(a.slug, { fullName: 'Ada', email: 'ada@example.com', attending: 'No' });
    const list = await repo.listForms();
    expect(list.map((f) => [f.title, f.submissions])).toEqual([
      ['Report a bug', 0],
      ['Team offsite dinner RSVP', 1],
    ]);
  });

  it('returns not found for an unknown form', async () => {
    await expect(repo.submit('missing', {})).rejects.toThrow('Form not found');
  });
});
