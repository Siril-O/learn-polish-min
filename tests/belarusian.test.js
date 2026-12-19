import test from 'node:test';
import assert from 'node:assert/strict';
import {
  setLanguage,
  translate,
  contentLanguage,
  LANGUAGE_KEY,
} from '../src/interface-language.js';
import { belarusianVocabulary } from '../src/locales/be-vocabulary.js';
import * as content from '../src/content/index.js';
import { localizeExercise, localizeLesson, localizeHistory } from '../src/content-localization.js';

test('Belarusian selection persists and unsupported locales do not replace it', () => {
  const previous = globalThis.localStorage;
  const store = new Map();
  globalThis.localStorage = { setItem: (key, value) => store.set(key, value) };
  try {
    setLanguage('be');
    assert.equal(store.get(LANGUAGE_KEY), 'be');
    assert.equal(translate('Граматика'), 'Граматыка');
    assert.equal(translate('Sprawdź'), 'Праверыць');
    assert.equal(translate(' Далі '), ' Далей ');
    setLanguage('unknown');
    assert.equal(translate('Граматика'), 'Граматыка');
    setLanguage('uk');
    assert.equal(translate('Граматика'), 'Граматика');
    setLanguage('pl');
    assert.equal(translate('Граматика'), 'Gramatyka');
  } finally {
    globalThis.localStorage = previous;
    setLanguage('pl');
  }
});

test('every vocabulary item has a Belarusian meaning without changing Polish quiz answers or identities', () => {
  for (const word of content.vocabulary) {
    assert.ok(belarusianVocabulary[word.base]?.trim(), word.base);
    for (const exercise of content.wordExercises.filter((e) => e.wordId === word.id)) {
      const result = localizeExercise(exercise, 'be', content);
      assert.equal(result.prompt, belarusianVocabulary[word.base]);
      assert.equal(result.id, exercise.id);
      assert.equal(result.familyId, exercise.familyId);
      assert.deepEqual(result.answers, exercise.answers);
      assert.deepEqual(result.options, exercise.options);
      assert.notEqual(result, exercise);
    }
  }
});

test('untranslated teaching content falls back to Polish, retaining all content', () => {
  assert.equal(contentLanguage('be'), 'pl');
  assert.equal(contentLanguage('uk'), 'uk');
  for (const topic of content.topics) {
    assert.deepEqual(localizeLesson(topic, 'be', content), localizeLesson(topic, 'pl', content));
  }
  for (const event of content.history) {
    assert.deepEqual(localizeHistory(event, 'be', content), localizeHistory(event, 'pl', content));
  }
});
