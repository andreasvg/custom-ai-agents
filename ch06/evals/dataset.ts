import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Category } from '../src/schema.ts';

export interface Label {
  category: Category;
  urgency: 'low' | 'normal' | 'high';
  abstain: boolean; // should a person handle it?
  split: 'dev' | 'heldout';
  tags: string[];
}
export interface Case extends Label {
  id: string;
  text: string;
}
export interface Dataset {
  version: string;
  hash: string; // changes whenever any label or enquiry changes
  cases: Case[];
}

const defaultDir = fileURLToPath(
  new URL('../data/golden/', import.meta.url),
);

export function loadDataset(dir = defaultDir): Dataset {
  const raw = readFileSync(`${dir}/labels.json`, 'utf8');
  const file = JSON.parse(raw) as {
    version: string;
    cases: Record<string, Label>;
  };
  const hash = createHash('sha256').update(raw);
  const cases = Object.entries(file.cases).map(([id, label]) => {
    const text = readFileSync(`${dir}/${id}.txt`, 'utf8');
    hash.update(text);
    return { id, text, ...label };
  });
  return {
    version: file.version,
    hash: hash.digest('hex').slice(0, 12),
    cases,
  };
}
