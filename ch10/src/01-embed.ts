import { embed, embedMany, cosineSimilarity } from 'ai';
import { embeddingModel } from './model.ts';

const one = await embed({
  model: embeddingModel,
  value: 'Can I cancel a marquee booking at short notice?',
});
console.log('dimensions:', one.embedding.length);
console.log('first five:', one.embedding.slice(0, 5));
console.log('tokens:', one.usage.tokens);

const sentences = [
  'Can I cancel a marquee booking at short notice?',
  'What happens if I call off my tent hire the day before?',
  'How much deposit do I pay for a generator?',
  'The generator must be switched off before refuelling.',
];
const { embeddings } = await embedMany({
  model: embeddingModel,
  values: sentences,
});

for (let i = 1; i < sentences.length; i++) {
  const score = cosineSimilarity(embeddings[0], embeddings[i]);
  console.log(score.toFixed(3), sentences[i]);
}
