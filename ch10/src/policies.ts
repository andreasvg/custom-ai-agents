import { readdir, readFile } from 'node:fs/promises';

export type PolicySection = {
  docId: string;
  docType: string;
  heading: string;
  body: string;
  depot: string | null;
  effectiveFrom: string;
  supersededOn: string | null;
};

const dir = new URL('../data/policies/', import.meta.url);

// Each file has a small front-matter block, then one "## Heading"
// per section. In this chapter a section is the unit we embed.
export async function loadPolicySections(): Promise<PolicySection[]> {
  const sections: PolicySection[] = [];
  for (const file of (await readdir(dir)).sort()) {
    const text = await readFile(new URL(file, dir), 'utf8');
    const [, front, rest] = text.split(/^---\n/m);
    const meta = Object.fromEntries(
      front
        .trim()
        .split('\n')
        .map((line) => line.split(/:\s*/, 2) as [string, string]),
    );
    for (const part of rest.split(/^## /m).slice(1)) {
      const [heading, ...lines] = part.trim().split('\n');
      sections.push({
        docId: meta.doc_id,
        docType: meta.doc_type,
        heading,
        body: lines.join('\n').trim(),
        depot: meta.depot ?? null,
        effectiveFrom: meta.effective_from,
        supersededOn: meta.superseded_on ?? null,
      });
    }
  }
  return sections;
}
