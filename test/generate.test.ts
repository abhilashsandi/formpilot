import { describe, expect, it } from 'vitest';
import { generateFormSpec, GenerationError, type SpecGenerator } from '../src/lib/generate';
import { SAMPLES } from '../src/lib/samples';

describe('generateFormSpec', () => {
  it('sends the rules and the description, then normalizes the result', async () => {
    let prompt: { system: string; user: string } | undefined;
    const raw = structuredClone(SAMPLES[0]!.spec);
    raw.title = '  Team dinner  ';
    raw.fields[0]!.label = 'Full name:';
    raw.fields[0]!.helpText = '  ';
    raw.fields[0]!.options = ['stray'];
    const fake: SpecGenerator = async (p) => {
      prompt = p;
      return raw;
    };
    const spec = await generateFormSpec('An RSVP form for a dinner with name and email', fake);
    expect(prompt!.system).toMatch(/camelCase/);
    expect(prompt!.user).toContain('<description>\nAn RSVP form for a dinner with name and email\n</description>');
    expect(spec.title).toBe('Team dinner');
    expect(spec.fields[0]).toMatchObject({ label: 'Full name', helpText: null, options: null });
  });

  it('rejects descriptions that are too short or too long', async () => {
    const fake: SpecGenerator = async () => SAMPLES[0]!.spec;
    await expect(generateFormSpec('form', fake)).rejects.toBeInstanceOf(GenerationError);
    await expect(generateFormSpec('x'.repeat(2001), fake)).rejects.toThrow(/2,000/);
  });

  it('reports a refusal or empty result clearly', async () => {
    await expect(generateFormSpec('A contact form with name and email', async () => null)).rejects.toThrow(/did not return a form/);
  });

  it('rejects output that does not match the schema', async () => {
    const bad = { title: 'x', description: null, submitLabel: 'Go', fields: [{ name: 'a', type: 'color' }] };
    await expect(generateFormSpec('A contact form with name and email', async () => bad as never)).rejects.toThrow();
  });
});
