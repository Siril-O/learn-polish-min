import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/content/nouns.json' with { type: 'json' };
import {
  cases,
  nounQuestions,
  selectNounSession,
  nounOptions,
  readNounProgress,
  recordNounAnswer,
} from '../src/noun-trainer.js';
import { checkAnswer } from '../src/logic.js';
const find = (lemma) => data.nouns.find((n) => n.lemma === lemma);

test('300 unique dictionary nouns have complete paradigms, provenance and balanced categories', () => {
  assert.equal(data.nouns.length, 300);
  assert.equal(new Set(data.nouns.map((n) => n.id)).size, 300);
  assert.equal(data.source.dictionaryId, 'pl.sgjp.sgjp-2026.12.14');
  assert.match(data.source.sha256, /^[a-f0-9]{64}$/);
  const categories = {};
  for (const noun of data.nouns) {
    categories[noun.category] = (categories[noun.category] || 0) + 1;
    assert.ok(noun.sourceLemma);
    for (const [number, forms] of Object.entries(noun.forms)) {
      assert.ok(['sg', 'pl'].includes(number));
      assert.deepEqual(Object.keys(forms).sort(), [...cases].sort());
      for (const values of Object.values(forms)) {
        assert.ok(values.length > 0);
        assert.equal(new Set(values).size, values.length);
        assert.ok(values.every((value) => typeof value === 'string' && value.trim()));
      }
    }
  }
  assert.equal(Object.keys(categories).length, 10);
  assert.ok(Object.values(categories).every((n) => n === 30));
});

test('irregular forms and selected meanings are preserved; plural-only words have no singular', () => {
  for (const [lemma, number, caseId, expected] of [
    ['człowiek', 'pl', 'nom', 'ludzie'],
    ['dziecko', 'pl', 'inst', 'dziećmi'],
    ['oko', 'pl', 'nom', 'oczy'],
    ['ucho', 'pl', 'nom', 'uszy'],
    ['pies', 'sg', 'gen', 'psa'],
    ['rok', 'pl', 'nom', 'lata'],
    ['ręka', 'pl', 'inst', 'rękami'],
    ['zamek', 'sg', 'gen', 'zamka'],
    ['lew', 'sg', 'gen', 'lwa'],
    ['członek', 'pl', 'nom', 'członkowie'],
    ['banan', 'sg', 'acc', 'banana'],
    ['banan', 'sg', 'acc', 'banan'],
  ])
    assert.ok(find(lemma).forms[number][caseId].includes(expected), `${lemma}: ${expected}`);
  assert.ok(!find('oko').forms.pl.nom.includes('oka'));
  for (const lemma of ['drzwi', 'usta', 'plecy', 'wakacje', 'urodziny'])
    assert.equal(find(lemma).forms.sg, undefined);
});

test('filters and session count are honored without repeating nouns', () => {
  const pool = nounQuestions(data.nouns, {
    caseId: 'loc',
    number: 'pl',
    gender: 'f',
    category: 'home',
  });
  assert.ok(pool.length);
  assert.ok(
    pool.every(
      (q) =>
        q.number === 'pl' &&
        q.caseId === 'loc' &&
        q.noun.gender === 'f' &&
        q.noun.category === 'home',
    ),
  );
  const all = nounQuestions(data.nouns);
  assert.ok(!all.some((q) => q.number === 'sg' && q.caseId === 'nom'));
  for (const count of [5, 10, 20, 50]) {
    const session = selectNounSession(all, count);
    assert.equal(session.length, count);
    assert.equal(new Set(session.map((q) => q.noun.id)).size, count);
  }
  assert.deepEqual(selectNounSession([], 10), []);
});

test('completed forms follow unseen ones and choices cannot contain a second accepted answer', () => {
  const pool = nounQuestions(data.nouns, { caseId: 'loc', number: 'sg' });
  const progress = Object.fromEntries(
    pool.slice(0, 100).map((q) => [q.id, { seen: 1, correct: true }]),
  );
  const session = selectNounSession(pool, 50, progress);
  assert.ok(session.every((q) => !progress[q.id]));
  for (const q of nounQuestions(data.nouns)) {
    const options = nounOptions(q);
    assert.ok(options.length <= 5);
    assert.equal(new Set(options).size, options.length);
    assert.equal(options.filter((o) => q.answers.includes(o)).length, 1);
    assert.ok(q.answers.every((a) => checkAnswer(` ${a.toUpperCase()} `, q.answers)));
  }
  assert.equal(checkAnswer('reka', ['ręka']), false);
});

test('storage corruption is ignored and correct retries clear mistakes', () => {
  assert.deepEqual(
    readNounProgress({
      getItem() {
        throw Error();
      },
    }),
    {},
  );
  assert.deepEqual(readNounProgress({ getItem: () => '[]' }), {});
  assert.deepEqual(readNounProgress({ getItem: () => '{bad' }), {});
  const wrong = recordNounAnswer({}, 'noun-pies:sg:gen', false);
  const right = recordNounAnswer(wrong, 'noun-pies:sg:gen', true);
  assert.equal(right['noun-pies:sg:gen'].seen, 2);
  assert.equal(right['noun-pies:sg:gen'].correct, true);
});
