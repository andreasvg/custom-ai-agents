import { readFile } from 'node:fs/promises';
import {
  extractText,
  getDocumentProxy,
  inspectPages,
  renderPageAsImage,
} from 'unpdf';

export const dataDir = new URL('../data/', import.meta.url);

export async function loadBytes(name: string): Promise<Uint8Array> {
  return new Uint8Array(await readFile(new URL(name, dataDir)));
}

// unpdf (PDF.js underneath) detaches the buffer it is given, so every
// call gets its own copy.
export async function pdfText(bytes: Uint8Array): Promise<string> {
  const { text } = await extractText(bytes.slice(), { mergePages: true });
  return text;
}

export async function pageImages(
  bytes: Uint8Array,
): Promise<Uint8Array[]> {
  const pdf = await getDocumentProxy(bytes.slice());
  const pages: Uint8Array[] = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    pages.push(
      await renderPageAsImage(pdf, n, {
        scale: 1.5,
        canvasImport: () => import('@napi-rs/canvas'),
      }),
    );
  }
  return pages;
}

export async function textChars(bytes: Uint8Array): Promise<number> {
  const { pages } = await inspectPages(bytes.slice());
  return pages.reduce((sum, p) => sum + p.textLength, 0);
}
