// Who may read a document. A person's audience is one of the labels.
export type Access = 'public' | 'staff';

// There is no default. An unlabelled document must stop ingestion,
// not quietly become public (or quietly vanish).
export function parseAccess(label: string | undefined): Access {
  if (label === 'public' || label === 'staff') return label;
  throw new Error(`missing or unknown access label: ${label}`);
}

// The audience comes from the signed-in user, never from the request
// text. Staff see everything public as well.
export const visibleTo: Record<Access, Access[]> = {
  public: ['public'],
  staff: ['public', 'staff'],
};
