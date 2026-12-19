import { test, expect } from '@playwright/test';
import { belarusianVocabulary } from '../../src/locales/be-vocabulary.js';

test('Belarusian selection survives reload and switching preserves saved words', async ({
  page,
}) => {
  await page.goto('/vocabulary/');
  const language = page.getByLabel('Language / Język');
  await language.selectOption('be');
  await expect(page.locator('html')).toHaveAttribute('lang', 'be');
  await expect(page.getByRole('heading', { name: 'Слоўнік', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Захаваць: arcybiskupstwo', exact: true }).click();
  await page.getByLabel('Знайсці слова').fill('арцыбіскупства');
  await expect(page.locator('.save-word')).toHaveCount(1);
  await expect(page.locator('.vocabulary-table')).toContainText('арцыбіскупства');
  await language.selectOption('uk');
  await page.getByLabel('Знайти слово').fill('');
  await expect(
    page.getByRole('button', { name: 'Прибрати зі збережених: arcybiskupstwo', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await language.selectOption('pl');
  await expect(page.getByRole('heading', { name: 'Słownik', exact: true })).toBeVisible();
  await language.selectOption('be');
  await page.reload();
  await expect(language).toHaveValue('be');
  await expect(
    page.getByRole('button', { name: 'Выдаліць з захаваных: arcybiskupstwo', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Карткі з выбранага набору', exact: true }).click();
  const word = await page.locator('.flashcard h2').innerText();
  await page.getByRole('button', { name: 'Паказаць пераклад', exact: true }).click();
  await expect(page.locator('.flash-answer')).toHaveText(belarusianVocabulary[word]);
  await expect(page.locator('.flash-answer')).toHaveAttribute('lang', 'be');
});

test('Belarusian routes, glossary cross-links and lazy historical context work', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/grammar/');
  await page.getByLabel('Language / Język').selectOption('be');
  for (const path of [
    '/plan/',
    '/karta/plan/',
    '/practice/',
    '/karta/exercises/',
    '/settings/',
    '/grammar/verb-tables/',
    '/grammar/narzednik/',
  ]) {
    await page.goto(path);
    await expect(page.locator('main h1').first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBeTruthy();
  }
  await page.goto('/grammar/byc/');
  await expect(page.getByRole('columnheader', { name: 'Па-беларуску', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Займеннік', exact: true }).first().click();
  await expect(page.locator('.inline-term-definition').first()).toContainText(
    'Слова, якое замяняе',
  );
  await page.goto('/grammar/terms/noun/');
  await expect(page.locator('h1')).toHaveText('Назоўнік');
  await page.goto('/karta/');
  await page.locator('.history-event-summary').first().click();
  await page
    .locator('.history-item[open]')
    .getByText('Гістарычны кантэкст і сувязі', { exact: true })
    .click();
  await expect(page.locator('.history-background-body p').first()).not.toContainText('Загрузка');
  await expect(page.locator('.history-background-body p').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('Belarusian vocabulary quiz preserves selected Polish answers when changing language', async ({
  page,
}) => {
  await page.goto('/practice/');
  await page.getByLabel('Language / Język').selectOption('be');
  await page.getByRole('tab', { name: 'Лексіка', exact: true }).click();
  await page.getByRole('button', { name: 'Пачаць занятак', exact: true }).click();
  const prompt = await page.locator('.question').innerText();
  const word = Object.keys(belarusianVocabulary).find((w) => belarusianVocabulary[w] === prompt);
  expect(word).toBeTruthy();
  await page
    .locator('.answer-option')
    .filter({ has: page.getByText(word, { exact: true }) })
    .click();
  await page.getByLabel('Language / Język').selectOption('pl');
  await expect(page.locator('input[name="answer"]:checked')).toHaveValue(word);
  await page.getByLabel('Language / Język').selectOption('be');
  await page.getByRole('button', { name: 'Праверыць', exact: true }).click();
  await expect(page.locator('.answer-feedback')).toHaveClass(/is-correct/);
  await expect(page.locator('.answer-feedback')).toContainText(belarusianVocabulary[word]);
});
