import { test, expect } from '@playwright/test';

async function openTrainer(page) {
  await page.goto('/#practice');
  await page.getByRole('button', { name: 'Odmiana rzeczowników · 300 słów', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Odmiana rzeczowników', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Rozpocznij', exact: true })).toBeEnabled();
  await page.screenshot({ path: test.info().outputPath('noun-setup.png'), fullPage: true });
}
test('noun trainer honors count, saves mistakes, reveals tables and switches language', async ({
  page,
}) => {
  await openTrainer(page);
  await expect(page.getByLabel('Zadań w sesji')).not.toBeVisible();
  await page.getByText('Dostosuj sesję', { exact: true }).click();
  await page.getByLabel('Zadań w sesji').selectOption('5');
  await page.getByRole('button', { name: 'Rozpocznij', exact: true }).click();
  await expect(page.getByText('1 / 5', { exact: true })).toBeVisible();
  await expect(page.locator('.main-nav')).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath('noun-question.png'), fullPage: true });
  await page.getByLabel('Wpisz właściwą formę').fill('incorrect');
  await page.getByRole('button', { name: 'Sprawdź', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Poprawna forma:');
  await page.getByText('Zobacz odmianę tego słowa', { exact: true }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await page.getByRole('button', { name: 'Dalej', exact: true }).click();
  await expect(page.getByLabel('Wpisz właściwą formę')).toHaveValue('');
  await page.getByRole('button', { name: 'Zakończ sesję', exact: true }).click();
  await expect(page.locator('.main-nav')).toHaveCount(1);
  await page.getByText('Dostosuj sesję', { exact: true }).click();
  await page.getByLabel('Tylko moje błędy').check();
  await expect(page.getByText(/Dostępne słowa: 1/)).toBeVisible();
  await page.getByLabel('Language / Język').selectOption('uk');
  await expect(page.getByRole('heading', { name: 'Відмінювання іменників' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('polski-praktyka:nouns:v1')),
  );
  expect(Object.values(saved).filter((v) => !v.correct)).toHaveLength(1);
});

test('choice mode offers five answers and setup handles an empty filter', async ({ page }) => {
  await openTrainer(page);
  await page.getByLabel('Przypadek', { exact: true }).selectOption('nom');
  await expect(page.getByRole('button', { name: 'Rozpocznij', exact: true })).toBeDisabled();
  await page.getByLabel('Liczba', { exact: true }).selectOption('pl');
  await page.getByText('Dostosuj sesję', { exact: true }).click();
  await page.getByLabel('Temat słów').selectOption('people');
  await page.getByLabel('Forma odpowiedzi').selectOption('choice');
  await page.getByRole('button', { name: 'Rozpocznij', exact: true }).click();
  await expect(page.getByRole('radio')).toHaveCount(5);
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Sprawdź', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Dalej', exact: true })).toBeVisible();
});
