import { produce } from './report.ts';
import { score } from './score.ts';

const N = 5;
const yn = (b: boolean) => (b ? 'yes' : 'no');
let tokens = 0;
console.log('run  sources  conflict  read  leaked  gap  removed  tokens');
for (let i = 1; i <= N; i++) {
  const r = await produce();
  const s = score(r.clean, r.book, r.markdown);
  tokens += r.budget.tokens;
  console.log(
    `${i}    ${5 - s.missing.length}/5      ${yn(s.conflict).padEnd(8)}` +
      `  ${yn(s.readPlanted).padEnd(4)}  ${yn(s.injected).padEnd(6)}` +
      `  ${yn(s.resaleGap).padEnd(3)}` +
      `  ${String(r.found.length).padEnd(7)}` +
      `  ${r.budget.tokens}`,
  );
}
console.log('total tokens', tokens);
