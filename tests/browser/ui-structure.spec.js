import { test, expect } from '@playwright/test';
import {
  topics,
  caseGuides,
  vocabulary,
  grammarExercises,
  exerciseTranslations,
} from '../../src/content/index.js';

async function openTopics(page) {
  const chooser = page.locator('.topic-chooser');
  if ((await chooser.isVisible()) && (await chooser.getAttribute('aria-expanded')) === 'false')
    await chooser.click();
}
async function chooseTopic(page, title) {
  await openTopics(page);
  await page.getByLabel('Znajdź temat', { exact: true }).fill(title);
  await page.locator('.topic-link').filter({ hasText: title }).first().click();
}
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error;
  });
});

test('lessons keep all rules, case guides, images, translations and sources behind disclosures', async ({
  page,
}) => {
  await page.goto('/#grammar');
  await chooseTopic(page, 'Dopełniacz');
  await expect(page.getByRole('button', { name: 'Ćwicz ten temat', exact: true })).toBeVisible();
  await expect(page.locator('.lesson .rule-list')).not.toBeVisible();
  await expect(page.locator('.lesson-header h2')).toBeFocused();
  await page.getByRole('button', { name: 'Rozwiń wszystko', exact: true }).click();
  const source = topics.find((t) => t.id === 'dopelniacz');
  await expect(page.locator('.lesson .rule-list li')).toHaveCount(source.rules.length);
  await expect(page.locator('.lesson .rule-image')).toHaveCount(source.ruleImages.length);
  await expect(page.locator('.case-analysis mark')).toHaveCount(
    caseGuides.dopelniacz.pl.examples.length,
  );
  await expect(page.locator('.case-guide')).toContainText(caseGuides.dopelniacz.pl.nounQuestions);
  await expect(page.locator('.lesson .source-list a')).toHaveCount(
    caseGuides.dopelniacz.sources.length,
  );
  await page.getByLabel('Language / Język').selectOption('uk');
  await expect(page.locator('.case-guide')).toContainText(caseGuides.dopelniacz.uk.howToAsk);
  await page.getByRole('button', { name: 'Згорнути все', exact: true }).click();
  await expect(page.locator('.lesson .rule-list')).not.toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('grammar-compact.png'), fullPage: true });
});

test('catalogue preserves all topics, CEFR filtering and noun entry without another route', async ({
  page,
}) => {
  await page.goto('/#grammar');
  await openTopics(page);
  await page.getByRole('button', { name: 'Wszystkie grupy', exact: true }).click();
  await expect(page.locator('.topic-link')).toHaveCount(topics.length);
  await page.getByLabel('Poziom CEFR', { exact: true }).selectOption('B1');
  await expect(page.locator('.topic-link')).toHaveCount(4);
  await page.getByLabel('Poziom CEFR', { exact: true }).selectOption('all');
  await page.getByLabel('Znajdź temat', { exact: true }).fill('miejscownik');
  await page.locator('.topic-link').filter({ hasText: 'Miejscownik' }).click();
  await page
    .getByRole('button', { name: 'Trener odmiany · 300 rzeczowników', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Odmiana rzeczowników', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: '← Ćwiczenia', exact: true }).click();
  await expect(page.getByLabel('Temat', { exact: true })).toHaveValue('cases');
});

test('written session keeps input across language/help and records an answer once', async ({
  page,
}) => {
  await page.goto('/#practice');
  await page.getByLabel('Temat', { exact: true }).selectOption('miejscownik');
  await page.getByRole('button', { name: 'Uzupełnij formę', exact: true }).click();
  await page.getByRole('button', { name: 'Rozpocznij sesję', exact: true }).click();
  await expect(page.locator('.main-nav')).toHaveCount(0);
  await expect(page.locator('.content-footer')).toHaveCount(0);
  const prompt = await page.locator('.question').innerText();
  const item = grammarExercises.find(
    (q) =>
      q.topic === 'miejscownik' &&
      q.level === 'write' &&
      (exerciseTranslations.pl[q.id]?.prompt || q.prompt) === prompt,
  );
  expect(item).toBeTruthy();
  const input = page.getByLabel('Twoja odpowiedź po polsku');
  await input.fill(item.answers[0]);
  await page.getByRole('button', { name: 'Otwórz regułę', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Rozwiń wszystko' }).click();
  await expect(page.getByRole('dialog').locator('.rule-list')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(input).toHaveValue(item.answers[0]);
  await page.getByLabel('Language / Język').selectOption('uk');
  await page.getByLabel('Language / Język').selectOption('pl');
  await expect(input).toHaveValue(item.answers[0]);
  await page.getByRole('button', { name: 'Sprawdź', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Poprawnie');
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('polski-praktyka:v1')));
  expect(state.completed.filter((id) => id === item.id)).toHaveLength(1);
  await page.getByRole('button', { name: 'Wróć do ustawień sesji', exact: true }).click();
  await expect(page.getByLabel('Temat', { exact: true })).toHaveValue('miejscownik');
  await expect(page.locator('.content-footer')).toBeVisible();
});

test('review does not claim grammar scope; setup remains one column on narrow screens', async ({
  page,
  isMobile,
}) => {
  await page.goto('/#practice');
  await expect(page.locator('.practice-guide .level-list')).not.toBeVisible();
  await page.getByRole('button', { name: /Moje błędy/ }).click();
  await expect(page.getByRole('button', { name: 'Gramatyka', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(page.getByLabel('Temat', { exact: true })).toHaveValue('mistakes');
  await expect(page.locator('.session-summary')).toContainText('Błędy ze wszystkich działów');
  if (isMobile)
    expect(
      await page
        .locator('.practice-config')
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length),
    ).toBe(1);
});

test('history summaries preserve original, simplified, translated text and filtered pagination', async ({
  page,
}) => {
  await page.goto('/#karta');
  await page.getByLabel('Zestaw dat', { exact: true }).selectOption('chronology');
  await expect(page.locator('.history-item')).toHaveCount(20);
  await expect(page.locator('.history-polish').first()).not.toBeVisible();
  const first = page.locator('.history-item').first();
  await first.locator('.history-event-summary').click();
  await expect(first.locator('.history-polish')).toBeVisible();
  await first.locator('summary').filter({ hasText: 'Prostszy tekst' }).click();
  await expect(first.locator('.simplified-text')).toBeVisible();
  await first.locator('summary').filter({ hasText: 'Tłumaczenie oryginału' }).click();
  await expect(first.locator('p[lang="uk"]').first()).toBeVisible();
  await first.locator('.history-background > summary').click();
  await expect(first.locator('.history-background-body > p').first()).toBeVisible();
  await page.locator('.history-item').nth(1).locator('.history-event-summary').click();
  await expect(first).not.toHaveAttribute('open', '');
  const title = await first.locator('h2').innerText();
  await page.getByRole('button', { name: 'Następna strona', exact: true }).last().click();
  await expect(page.locator('.history-item h2').first()).not.toHaveText(title);
  await page.getByRole('button', { name: 'Poprzednia strona', exact: true }).first().click();
  await expect(page.locator('.history-item h2').first()).toHaveText(title);
  await expect(page.getByLabel('Zestaw dat', { exact: true })).toHaveValue('chronology');
  await page.screenshot({ path: test.info().outputPath('history-list.png'), fullPage: true });
});

test('verb tense views preserve all persons, genders, search and government', async ({ page }) => {
  await page.goto('/#grammar');
  await chooseTopic(page, 'Tabele czasowników');
  await page.getByLabel('Znajdź czasownik', { exact: true }).fill('iść');
  await page.getByLabel('Pokaż czas', { exact: true }).selectOption('past');
  await page.getByText('Żeński / niemęskoosobowy', { exact: true }).click();
  await expect(page.locator('.verb-forms')).toContainText('szłam');
  await expect(page.locator('.verb-forms thead th')).toHaveCount(2);
  await page.getByLabel('Pokaż czas', { exact: true }).selectOption('all');
  await expect(page.locator('.verb-forms thead th')).toHaveCount(4);
  await expect(page.locator('.verb-forms tbody tr')).toHaveCount(6);
  await page.getByLabel('Znajdź czasownik', { exact: true }).fill('pomagać');
  await page.getByText('Łączliwość i przypadki', { exact: true }).first().click();
  await expect(page.getByRole('region', { name: 'Łączliwość i przypadki' })).toContainText('komu');
  await page.getByRole('button', { name: 'Ćwicz ten czasownik', exact: true }).click();
  await expect(page.getByLabel('Czasownik', { exact: true })).not.toHaveValue('');
});

test('filtered flashcards keep their deck and give explicit test scope', async ({ page }) => {
  await page.goto('/#vocabulary');
  await page.getByLabel('Znajdź słowo', { exact: true }).fill(vocabulary[0].base);
  await expect(
    page.getByRole('button', { name: 'Test wszystkich słów', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Fiszki z wybranych słów', exact: true }).click();
  await expect(page.locator('.main-nav')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Test wszystkich słów', exact: true })).toHaveCount(
    0,
  );
  await page.getByRole('button', { name: 'Pokaż tłumaczenie', exact: true }).click();
  await expect(page.locator('.flash-answer')).toBeVisible();
  await page.getByRole('button', { name: 'Wróć do słownika', exact: true }).first().click();
  await expect(page.getByLabel('Znajdź słowo', { exact: true })).toHaveValue(vocabulary[0].base);
});

test('all seven destinations remain available in compact navigation', async ({
  page,
  isMobile,
}) => {
  await page.goto('/#grammar');
  if (isMobile) {
    await expect(page.locator('.main-nav')).not.toBeVisible();
    await page.locator('.mobile-nav-toggle').click();
  }
  await expect(page.locator('.main-nav > a')).toHaveCount(7);
  await page.locator('.main-nav a[href="#settings"]').click();
  await expect(page).toHaveURL(/#settings$/);
  await page.goBack();
  await expect(page).toHaveURL(/#grammar$/);
  if (isMobile) await expect(page.locator('.main-nav')).not.toBeVisible();
});

test('320px screens retain readable controls in both interface languages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const language of ['pl', 'uk']) {
    for (const route of ['grammar', 'practice', 'karta', 'vocabulary']) {
      await page.goto(`/#${route}`);
      await page.getByLabel('Language / Język').selectOption(language);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `${route}: ${language}`,
      ).toBe(true);
    }
  }
});
