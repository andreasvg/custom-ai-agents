import { loadBytes } from './documents.ts';
import { extractFromImage } from './extract.ts';
import { reviewDamageReport } from './review.ts';
import { damageReportSchema } from './schemas.ts';

const image = await loadBytes('damage-report-PPH-20931.png');
const { data, ms, inputTokens, outputTokens } = await extractFromImage(
  damageReportSchema,
  image,
);

for (const [name, f] of Object.entries(data)) {
  console.log(`${name}: ${JSON.stringify(f.value)} (${f.confidence})`);
  console.log(`  evidence: ${f.evidence}`);
}
console.log(`${inputTokens} in, ${outputTokens} out, ${ms} ms`);
console.log('flags:', reviewDamageReport(data));
