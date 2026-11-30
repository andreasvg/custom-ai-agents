// Replace personal data with placeholders before text goes to a
// model, a log or a trace. Patterns catch the common shapes only.
const luhn = (digits: string) => {
  let sum = 0;
  [...digits].reverse().forEach((d, i) => {
    let n = Number(d);
    if (i % 2 === 1 && (n *= 2) > 9) n -= 9;
    sum += n;
  });
  return sum % 10 === 0;
};

export function redact(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email]')
    .replace(/(?:\+44\s?|\b0)\d[\d\s]{8,11}\d/g, '[phone]')
    .replace(/\b(?:\d[ -]?){13,19}\b/g, (m) =>
      luhn(m.replace(/\D/g, '')) ? '[card]' : m,
    );
}
