import { clean } from './clean.ts';
import { sha256 } from './text.ts';
import { type Access, parseAccess } from './access.ts';

export type Section = { heading: string; body: string };

export type ParsedDoc = {
  docId: string;
  title: string;
  docType: string;
  depot: string | null;
  access: Access;
  effectiveFrom: string;
  supersededOn: string | null;
  fileHash: string;
  sections: Section[];
};

function need(meta: Record<string, string>, key: string): string {
  const value = meta[key];
  if (!value) throw new Error(`front matter is missing "${key}"`);
  return value;
}

export function parseDocument(raw: string): ParsedDoc {
  const cleaned = clean(raw);
  const [, front, rest] = cleaned.split(/^---\n/m);
  if (rest === undefined) throw new Error('no front matter block');
  const meta: Record<string, string> = {};
  for (const line of front.trim().split('\n')) {
    const at = line.indexOf(':');
    meta[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  const sections = rest
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [heading, ...lines] = part.trim().split('\n');
      return { heading, body: lines.join('\n').trim() };
    });
  if (sections.length === 0) throw new Error('no sections found');
  return {
    docId: need(meta, 'doc_id'),
    title: need(meta, 'title'),
    docType: need(meta, 'doc_type'),
    depot: meta.depot ?? null,
    access: parseAccess(meta.access),
    effectiveFrom: need(meta, 'effective_from'),
    supersededOn: meta.superseded_on ?? null,
    fileHash: sha256(cleaned),
    sections,
  };
}
