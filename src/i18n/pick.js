/** Fills a sentence and picks its form by number. Shared by the pages and by site.js.
 * English has two forms, "{n} home|{n} homes". Arabic has four: one, two, three to ten, eleven and more. */
export function pick(sentence, values = {}) {
  let s = sentence;
  if (s.includes('|')) {
    const forms = s.split('|'), n = Number(values.n), r = n % 100;
    s = forms.length === 2 ? forms[n === 1 ? 0 : 1] : forms[n === 1 ? 0 : n === 2 ? 1 : r >= 3 && r <= 10 ? 2 : 3];
  }
  return s.replace(/\{(\w+)\}/g, (all, k) => (k in values ? String(values[k]) : all));
}
