export const cases = ['nom', 'gen', 'dat', 'acc', 'inst', 'loc', 'voc'];
export const progressKey = 'polski-praktyka:nouns:v1';
export function shuffled(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function nounQuestions(nouns, filters = {}) {
  return nouns.flatMap((noun) => {
    if (filters.gender && !noun.gender.startsWith(filters.gender)) return [];
    if (filters.category && noun.category !== filters.category) return [];
    return Object.entries(noun.forms).flatMap(([number, forms]) => {
      if (filters.number && filters.number !== number) return [];
      return Object.entries(forms)
        .filter(
          ([caseId]) =>
            (!filters.caseId || filters.caseId === caseId) &&
            !(number === 'sg' && caseId === 'nom'),
        )
        .map(([caseId, answers]) => ({
          id: `${noun.id}:${number}:${caseId}`,
          noun,
          number,
          caseId,
          answers,
        }));
    });
  });
}
export function selectNounSession(pool, count, progress = {}, random = Math.random) {
  const ordered = shuffled(pool, random).sort(
    (a, b) => (progress[a.id]?.seen || 0) - (progress[b.id]?.seen || 0),
  );
  const used = new Set();
  return ordered
    .filter((q) => {
      if (used.has(q.noun.id)) return false;
      used.add(q.noun.id);
      return true;
    })
    .slice(0, count);
}
export function nounOptions(question, random = Math.random) {
  const alternatives = [
    ...new Set(Object.values(question.noun.forms).flatMap((forms) => Object.values(forms).flat())),
  ].filter((form) => !question.answers.includes(form));
  return shuffled([question.answers[0], ...shuffled(alternatives, random).slice(0, 4)], random);
}
export function readNounProgress(storage) {
  try {
    const data = JSON.parse(storage.getItem(progressKey) || '{}');
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    return Object.fromEntries(
      Object.entries(data).filter(
        ([id, value]) =>
          id.startsWith('noun-') &&
          value &&
          Number.isSafeInteger(value.seen) &&
          value.seen > 0 &&
          typeof value.correct === 'boolean',
      ),
    );
  } catch {
    return {};
  }
}
export function recordNounAnswer(progress, id, correct) {
  return { ...progress, [id]: { seen: Math.min((progress[id]?.seen || 0) + 1, 1000000), correct } };
}
