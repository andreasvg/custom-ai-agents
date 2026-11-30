import { extractText, inspectPages } from 'unpdf';
import { loadBytes } from './documents.ts';

for (const name of [
  'invoice-INV-77810.pdf',
  'invoice-INV-77810-scan.pdf',
]) {
  const bytes = await loadBytes(name);
  const { totalPages, pages } = await inspectPages(bytes.slice());
  const { text } = await extractText(bytes.slice(), { mergePages: true });
  console.log(`== ${name}: ${totalPages} page(s)`);
  console.log('text chars:', pages[0]?.textLength);
  console.log('images:', pages[0]?.imageCount);
  console.log('image coverage:', pages[0]?.imageCoverage.toFixed(2));
  console.log(text.length > 0 ? text : '(no text)');
}
