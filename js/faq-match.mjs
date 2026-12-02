export function normalize(text) {
  return text.toLowerCase().replace(/ß/g, "ss").normalize("NFKD").replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function oneTypo(a, b) {
  if (Math.min(a.length, b.length) < 5 || Math.max(a.length, b.length) < 6 || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) [a, b] = [b, a];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
  if (a.slice(i + 1) === b.slice(i + 1)) return true;
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
}

function strength(term, words) {
  for (let i = 0; i <= words.length - term.length; i++) {
    if (term.every((word, j) => word === words[i + j])) return 2;
  }
  for (let i = 0; i <= words.length - term.length; i++) {
    let typos = 0;
    const close = term.every((word, j) => word === words[i + j] || (++typos === 1 && oneTypo(word, words[i + j])));
    if (close) return 1;
  }
  return 0;
}

export const priceCue = /\b(?:kostet|kosten|preis|wie teuer|costs?|price|how much)\b/;
export const containsMarkup = input => /<\/?[a-z][^>]*>/i.test(input);

export function createFaqSearch(entries) {
  const compile = values => (values ?? []).map(term => normalize(term).split(" "));
  const data = entries.map(entry => ({
      entry,
      terms: compile([...entry.de.terms, ...entry.en.terms]),
      weak: compile(entry.weak),
      context: compile(entry.context),
      excluded: compile(entry.exclude),
      groups: (entry.requires ?? []).map(compile),
      questions: [entry.de.question, entry.en.question, ...(entry.shortQueries ?? [])].map(normalize),
  }));

  function rank(query, contextWords, sharedPrice = false) {
    const words = (sharedPrice ? query + " price" : query).split(" ");
    const results = data.flatMap(({ entry, terms, weak, context, excluded, groups, questions }) => {
      if (excluded.some(term => strength(term, words) === 2)) return [];
      if (questions.includes(query)) return [{ entry, score: 24 }];
      if (!groups.every(group => group.some(term => strength(term, words)))) return [];
      const candidates = context.some(term => strength(term, contextWords)) ? terms.concat(weak) : terms;
      const best = Math.max(0, ...candidates.map(term => {
        const match = strength(term, words);
        return match ? 4 + match + Math.min(term.length - 1, 3) + groups.length * 2 + (entry.specificity ?? 0) : 0;
      }));
      return best ? [{ entry, score: best }] : [];
    });
    const specific = results.filter(({ entry }) => !entry.general);
    const relevant = specific.length ? specific : results;
    const superseded = new Set(relevant.flatMap(({ entry }) => entry.overrides ?? []));
    const ranked = relevant.filter(({ entry }) => !superseded.has(entry.id)).sort((a, b) => b.score - a.score);
    return ranked.filter(({ score }) => ranked[0].score - score <= 1).map(({ entry }) => entry);
  }

  return function search(input) {
    const query = normalize(input);
    if (!query || containsMarkup(input)) return { matches: [] };
    const contextWords = query.split(" ");
    const segments = input.split(/\b(?:und|oder|aber|and|or|but)\b|,\s*(?:der|die|das)\s+|[?;]\s*|\.\s+/iu)
      .map(normalize).filter(Boolean);
    if (segments.length < 2) return { matches: rank(query, contextWords).slice(0, 3) };

    // Treat independently recognised requests as choices even when their scores differ.
    const sharedPrice = priceCue.test(query);
    const matches = segments.map(segment =>
      rank(segment, contextWords, sharedPrice && !priceCue.test(segment)).filter(entry => !entry.general));
    const distinct = [...new Set(matches.flat())];
    const partial = /\b(?:und|and)\b/.test(query) && matches.some(group => group.length === 1) &&
      segments.some((segment, i) => !matches[i].length && segment.split(" ").length >= 4);
    if (matches.filter(group => group.length).length > 1 && distinct.length > 1) {
      const combined = matches.every(group => group.length === 1) && distinct.length <= 3 &&
        !/\b(?:oder|aber|or|but)\b/.test(query);
      return { matches: distinct.slice(0, 3), combined, partial, tooMany: distinct.length > 3 };
    }
    return { matches: rank(query, contextWords).slice(0, 3), partial };
  };
}

export function createMatcher(entries) {
  const search = createFaqSearch(entries);
  return input => search(input).matches;
}
