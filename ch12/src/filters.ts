import type { Access } from './access.ts';

// `audience` is required: a caller that forgets it does not compile.
export type Filters = {
  audience: Access;
  asOf?: string;
  depot?: string;
  docType?: string;
};
