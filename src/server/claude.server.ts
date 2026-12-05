import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { SpecGenerator } from '../lib/generate';
import { FormSpecSchema } from '../lib/spec';

export const MODEL = process.env.ANTHROPIC_MODEL ?? 'claude-opus-5-5';

/** Generates a FormSpec with Claude structured outputs. Reads ANTHROPIC_API_KEY or an `ant auth login` profile. */
export const claudeGenerator: SpecGenerator = async ({ system, user }) => {
  const client = new Anthropic();
  const message = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    system,
    messages: [{ role: 'user', content: user }],
    output_config: { effort: 'medium', format: betaZodOutputFormat(FormSpecSchema) },
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  });
  if (message.stop_reason === 'refusal') return null;
  return message.parsed_output ?? null;
};
