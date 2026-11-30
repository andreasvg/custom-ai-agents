import { produce } from './report.ts';

const r = await produce();
console.log('sub-questions:');
r.subs.forEach((s, i) => console.log(` ${i}. ${s}`));
const { searches, reads, tokens } = r.budget;
console.log(`\nstopped by ${r.stoppedBy}; notes ${r.book.notes.length}`);
console.log(`searches ${searches}, reads ${reads}, tokens ${tokens}`);
console.log('findings:', r.found);
console.log(`\n${r.markdown}`);
