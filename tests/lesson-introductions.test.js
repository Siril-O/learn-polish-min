import test from 'node:test';
import assert from 'node:assert/strict';
import { topics } from '../src/content/index.js';
import { lessonIntroductions } from '../src/content/lesson-introductions.js';

test('every lesson beyond the custom beginner lesson has bilingual teaching and valid related routes', () => {
  const ids = new Set(topics.map((topic) => topic.id));
  for (const topic of topics.filter((topic) => topic.id !== 'byc')) {
    const intro = lessonIntroductions[topic.id];
    assert.ok(intro, topic.id);
    for (const key of ['pl', 'uk', 'sentence', 'translation', 'explainPl', 'explainUk']) {
      assert.ok(
        typeof intro[key] === 'string' && intro[key].trim().length > 0,
        `${topic.id}: ${key}`,
      );
    }
    assert.ok(intro.related.length > 0);
    for (const id of intro.related)
      assert.ok(ids.has(id) && id !== topic.id, `${topic.id} → ${id}`);
  }
});
