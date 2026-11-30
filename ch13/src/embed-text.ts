import { embed } from 'ai';
import { config } from './config.ts';
import { toVectorLiteral } from './db.ts';
import { embeddingModel } from './model.ts';

// A vector literal for pgvector, from one piece of text.
export async function embedText(value: string): Promise<string> {
  const { embedding } = await embed({
    model: embeddingModel,
    value,
    dimensions: config.embeddingDimensions,
  });
  return toVectorLiteral(embedding);
}
