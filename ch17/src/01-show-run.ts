import { readFileSync } from 'node:fs';

// Usage: node src/01-show-run.ts <approach> <case> <rep>
// Prints one recorded run from the comparison, hop by hop.
const [approach, id, rep] = process.argv.slice(2);
const row = readFileSync('results/runs.jsonl', 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line))
  .find((r) => r.approach === approach && r.id === id && r.rep === +rep!);

// One line of at most 60 characters, cut with an ellipsis.
const clip = (s: string, n = 60) => {
  const flat = s.replaceAll('\n', ' ');
  return flat.length > n ? flat.slice(0, n - 1) + '…' : flat;
};
for (const d of row.delegations) {
  console.log(`-> ${d.agent} [${d.toolCalls.join(', ')}]`);
  console.log('   sent:', clip(d.prompt));
  console.log('   back:', clip(d.reply));
}
// The reply, reflowed to fit the page.
const words = row.text.replace(/\s+/g, ' ');
console.log('reply:', words.replace(/(.{1,60})( |$)/g, '\n  $1').trim());
