import { describe, expect, it } from 'vitest';
import { SAMPLES } from '../src/lib/samples';
import { defaultValues, slugify, specToZod } from '../src/lib/spec';

const rsvp = SAMPLES.find((s) => s.id === 'rsvp')!.spec;
const newsletter = SAMPLES.find((s) => s.id === 'newsletter')!.spec;

describe('specToZod', () => {
  const schema = specToZod(rsvp);

  it('accepts a complete answer', () => {
    const r = schema.safeParse({ fullName: 'Ada', email: 'ada@example.com', attending: 'Yes', guests: 1, dietaryNeeds: '' });
    expect(r.success).toBe(true);
  });

  it('lets optional fields be empty or missing', () => {
    expect(schema.safeParse({ fullName: 'Ada', email: 'ada@example.com', attending: 'No' }).success).toBe(true);
  });

  it('explains each problem with the field label', () => {
    const r = schema.safeParse({ fullName: '  ', email: 'nope', attending: 'Perhaps', guests: 5, dietaryNeeds: 'x'.repeat(301) });
    expect(r.success).toBe(false);
    const byField = Object.fromEntries(r.error!.issues.map((i) => [i.path[0], i.message]));
    expect(byField).toEqual({
      fullName: 'Full name is required',
      email: 'Email must be an email address',
      attending: 'Choose one of the Are you coming? options',
      guests: 'Guests must be at most 2',
      dietaryNeeds: 'Dietary needs can be at most 300 characters',
    });
  });

  it('requires a consent checkbox to be ticked', () => {
    const s = specToZod(newsletter);
    const r = s.safeParse({ email: 'a@b.co', topic: 'AI', privacyConsent: false });
    expect(r.success).toBe(false);
    expect(r.error!.issues[0]!.message).toBe('I agree to the privacy policy must be checked');
    expect(s.safeParse({ email: 'a@b.co', topic: 'AI', privacyConsent: true }).success).toBe(true);
  });

  it('checks dates, URLs and text length', () => {
    const bug = specToZod(SAMPLES.find((s) => s.id === 'bug')!.spec);
    const base = { summary: 'Crash on save', steps: '1. Save', severity: 'High' };
    expect(bug.safeParse({ ...base, pageUrl: 'not a url' }).success).toBe(false);
    expect(bug.safeParse({ ...base, pageUrl: 'https://app.example.com/x' }).success).toBe(true);
    expect(bug.safeParse({ ...base, summary: 'Hi' }).success).toBe(false);
  });
});

describe('defaultValues', () => {
  it('starts checkboxes false, numbers empty and text blank', () => {
    expect(defaultValues(newsletter)).toEqual({ email: '', firstName: '', topic: '', privacyConsent: false });
    expect(defaultValues(rsvp).guests).toBeUndefined();
  });
});

describe('slugify', () => {
  it('makes URL-safe slugs', () => {
    expect(slugify('Team offsite dinner RSVP!')).toBe('team-offsite-dinner-rsvp');
    expect(slugify('Café & crème — 2026')).toBe('cafe-creme-2026');
    expect(slugify('!!!')).toBe('form');
  });
});
