import pg from 'pg';
import { config } from './config.ts';

export const pool = new pg.Pool({ connectionString: config.databaseUrl });

// pgvector accepts a vector as text such as '[0.1,0.2,0.3]'.
// Pass it as a parameter and cast it in the SQL: `$1::halfvec`.
export function toVectorLiteral(embedding: number[]): string {
  return JSON.stringify(embedding);
}
