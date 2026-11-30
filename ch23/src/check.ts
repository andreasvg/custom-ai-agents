import type { Notebook } from './notebook.ts';
import type { Draft } from './write.ts';

export type Finding = {
  section: number;
  statement: number;
  problem: 'uncited' | 'unknown-note' | 'foreign-url' | 'unsupported';
};

// Checks that need no model. The writer saw notes, not pages, so a
// URL it prints must belong to a source it cites.
export function checkStructure(draft: Draft, book: Notebook) {
  const byId = new Map(book.notes.map((n) => [n.id, n]));
  const out: Finding[] = [];
  draft.sections.forEach((sec, section) =>
    sec.statements.forEach((st, statement) => {
      const add = (problem: Finding['problem']) =>
        out.push({ section, statement, problem });
      const cited = st.noteIds.map((id) => byId.get(id));
      if (st.noteIds.length === 0) return add('uncited');
      if (cited.some((n) => !n)) return add('unknown-note');
      const own = new Set(cited.map((n) => n!.url));
      const urls = st.text.match(/https?:\/\/[^\s)]+/g) ?? [];
      if (urls.some((u) => !own.has(u))) add('foreign-url');
    }));
  return out;
}

// Fail closed: a statement with a finding is removed, not repaired.
export function removeFlagged(draft: Draft, findings: Finding[]) {
  const bad = new Set(findings.map((f) => `${f.section}.${f.statement}`));
  const sections = draft.sections
    .map((sec, i) => ({
      ...sec,
      statements: sec.statements.filter((_, j) => !bad.has(`${i}.${j}`)),
    }))
    .filter((sec) => sec.statements.length > 0);
  return { ...draft, sections };
}
