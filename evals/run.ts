/**
 * Live eval: generates every case with Claude and grades it. Needs ANTHROPIC_API_KEY or `ant auth login`.
 * Each run calls the API once per case, so it costs a little money.
 *   npm run eval            # all cases
 *   npm run eval -- bug     # one case
 */
import { claudeGenerator } from '../src/server/claude.server';
import { generateFormSpec } from '../src/lib/generate';
import { CASES } from './cases';
import { scoreSpec } from './score';

const THRESHOLD = Number(process.env.EVAL_THRESHOLD ?? 0.85);
const only = process.argv[2];
const cases = only ? CASES.filter((c) => c.id === only) : CASES;

let total = 0;
for (const c of cases) {
  const spec = await generateFormSpec(c.description, claudeGenerator);
  const result = scoreSpec(spec, c);
  total += result.score;
  console.log(`${c.id.padEnd(12)} ${(result.score * 100).toFixed(0).padStart(3)}%`);
  for (const check of result.checks.filter((x) => !x.pass)) console.log(`  ✗ ${check.name}`);
}
const avg = total / cases.length;
console.log(`\naverage ${(avg * 100).toFixed(1)}% (threshold ${(THRESHOLD * 100).toFixed(0)}%)`);
process.exit(avg >= THRESHOLD ? 0 : 1);
