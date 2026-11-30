// Noisy copies of real embeddings, for index experiments.
const NOISE = 0.01;

function gaussian(): number {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) *
    Math.cos(2 * Math.PI * Math.random());
}

export function perturb(base: number[]): number[] {
  const v = base.map((x) => x + NOISE * gaussian());
  const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  return v.map((x) => Math.round((x / norm) * 1e4) / 1e4);
}
