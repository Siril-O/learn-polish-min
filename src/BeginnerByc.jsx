import { translate } from './interface-language.js';
import React from 'react';
import { LinkedGrammarText } from './GrammarTerms.jsx';

export function BeginnerByc({ language }) {
  const pl = language !== 'uk';
  const be = language === 'be';
  const translationLanguage = be ? 'be' : 'uk';
  const t = (polish, ukrainian) => translate(pl ? polish : ukrainian);
  const forms = [
    ['ja', 'я', 'jestem'],
    ['ty', be ? 'ты' : 'ти', 'jesteś'],
    ['on / ona / ono', be ? 'ён / яна / яно' : 'він / вона / воно', 'jest'],
    ['my', be ? 'мы' : 'ми', 'jesteśmy'],
    ['wy', be ? 'вы' : 'ви', 'jesteście'],
    ['oni / one', be ? 'яны' : 'вони', 'są'],
  ];
  return (
    <section
      className="beginner-lesson"
      aria-label={t('Wyjaśnienie od podstaw', 'Пояснення з нуля')}
    >
      <section className="learning-section">
        <h2>
          <span className="lesson-step">1</span>
          {t('Zaimki: o kim mówimy?', 'Займенники: про кого говоримо?')}
        </h2>
        <div className="learning-block definition-block">
          <span className="learning-label">{t('Definicja', 'Визначення')}</span>
          <p>
            <LinkedGrammarText>
              {t(
                'Zaimek może zastąpić imię lub nazwę. Zaimki osobowe wskazują, o kim mówimy: ja, ty, on, ona…',
                'Займенник може замінити ім’я або назву. Особові займенники показують, про кого говоримо: я, ти, він, вона…',
              )}
            </LinkedGrammarText>
          </p>
        </div>
        <div className="learning-block example-block">
          <span className="learning-label">{t('Przykład', 'Приклад')}</span>
          <div className="example-comparison">
            <div>
              <p lang="pl">
                <strong>Anna</strong> jest w domu.
              </p>
              <small lang={translationLanguage}>{be ? 'Ганна дома.' : 'Анна вдома.'}</small>
            </div>
            <span aria-hidden="true">→</span>
            <div>
              <p lang="pl">
                <strong>Ona</strong> jest w domu.
              </p>
              <small lang={translationLanguage}>{be ? 'Яна дома.' : 'Вона вдома.'}</small>
            </div>
          </div>
          <p className="example-caption">
            {t('Ona zastępuje imię Anna.', 'Ona замінює ім’я Anna.')}
          </p>
        </div>
      </section>
      <section className="learning-section">
        <h2>
          <span className="lesson-step">2</span>
          {t('Być: jak powiedzieć „jestem”?', 'Być: як сказати «я є»?')}
        </h2>
        <div className="learning-block definition-block">
          <span className="learning-label">{t('Definicja', 'Визначення')}</span>
          <p>
            <LinkedGrammarText>
              {t(
                'Być to czasownik oznaczający istnienie lub stan. Być jest bezokolicznikiem — podstawową formą. W zdaniu zmieniamy tę formę zależnie od osoby.',
                'Być — «бути». Це дієслово, яке називає існування або стан. Być — інфінітив, тобто початкова форма. У реченні форма змінюється залежно від особи.',
              )}
            </LinkedGrammarText>
          </p>
        </div>
        <p>
          {t(
            'Użyj być, żeby powiedzieć, kim jesteś, jaki jesteś lub gdzie jesteś.',
            'Вживай być, щоб сказати, хто ти, який ти або де перебуваєш.',
          )}
        </p>
        <table className="table lesson-forms">
          <caption>
            {t(
              'Zaimki i formy być w czasie teraźniejszym',
              'Займенники та форми być у теперішньому часі',
            )}
          </caption>
          <thead>
            <tr>
              <th scope="col">{t('Zaimek', 'Займенник')}</th>
              <th scope="col">{be ? 'Па-беларуску' : t('Po ukraińsku', 'Переклад')}</th>
              <th scope="col">{translate('być')}</th>
            </tr>
          </thead>
          <tbody>
            {forms.map(([pronoun, translation, form]) => (
              <tr key={pronoun}>
                <th scope="row" lang="pl">
                  {pronoun}
                </th>
                <td lang={translationLanguage}>{translation}</td>
                <td lang="pl">
                  <strong>{form}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="learning-block remember-block">
          <span className="learning-label">{t('Zapamiętaj', 'Запам’ятай')}</span>
          <p>
            {t(
              'Oni: grupa osób z przynajmniej jednym mężczyzną. One: pozostałe grupy, np. kobiety, dzieci, zwierzęta i rzeczy.',
              'Oni: група людей, де є хоча б один чоловік. One: інші групи — наприклад, жінки, діти, тварини й речі.',
            )}
          </p>
        </div>
        <div className="learning-block remember-block">
          <span className="learning-label">
            {be ? 'Польская і беларуская' : t('Polski a ukraiński', 'Польська й українська')}
          </span>
          <p>
            {be
              ? 'Па-беларуску: «Я дома». Па-польску патрэбна форма być: «Jestem w domu».'
              : t(
                  'Po ukraińsku: „Я вдома”. Po polsku potrzebujemy formy być: „Jestem w domu”.',
                  'Українською: «Я вдома». Польською потрібна форма być: «Jestem w domu».',
                )}
          </p>
          <p className="mistake-pair">
            <span>
              <span className="visually-hidden">{t('Niepoprawnie:', 'Неправильно:')}</span>
              <s lang="pl">Ja być w domu.</s>
            </span>
            <span aria-hidden="true">→</span>
            <strong lang="pl">Jestem w domu.</strong>
          </p>
          <p>
            {t(
              'Wybieramy jestem, ponieważ mówimy o ja.',
              'Обираємо jestem, бо говоримо про ja — «я».',
            )}
          </p>
        </div>
      </section>
      <section className="learning-section">
        <h2>
          <span className="lesson-step">3</span>
          {t('Zbuduj zdanie', 'Побудуй речення')}
        </h2>
        <div className="learning-block example-block">
          <span className="learning-label">
            {t('Zdanie krok po kroku', 'Речення крок за кроком')}
          </span>
          <dl className="sentence-parts">
            <div>
              <dt lang="pl">Ja</dt>
              <dd>{t('kto mówi', 'хто говорить')}</dd>
            </div>
            <div>
              <dt lang="pl">jestem</dt>
              <dd>{t('być dla ja', 'форма być для «я»')}</dd>
            </div>
            <div>
              <dt lang="pl">z Ukrainy.</dt>
              <dd>{t('skąd jestem', 'звідки я')}</dd>
            </div>
          </dl>
          <p lang={translationLanguage} className="example-caption">
            {be ? 'Я з Украіны.' : 'Я з України.'}
          </p>
        </div>
        <p>
          {t(
            'Możesz pominąć ja: „Jestem z Ukrainy”. Forma jestem już pokazuje, kto mówi.',
            'Ja можна пропустити: «Jestem z Ukrainy». Форма jestem вже показує, хто говорить.',
          )}
        </p>
        <div className="sentence-variants">
          <div>
            <h3>{t('Przeczenie', 'Заперечення')}</h3>
            <p>{t('Dodaj nie przed czasownikiem.', 'Додай nie перед дієсловом.')}</p>
            <p lang="pl">
              <strong>Nie</strong> jestem w domu.
            </p>
            <small lang={translationLanguage}>{be ? 'Я не дома.' : 'Я не вдома.'}</small>
          </div>
          <div>
            <h3>{t('Pytanie', 'Питання')}</h3>
            <p>{t('Możesz zacząć od czy.', 'Можна почати з czy.')}</p>
            <p lang="pl">
              <strong>Czy</strong> jesteś w domu?
            </p>
            <small lang={translationLanguage}>{be ? 'Ты дома?' : 'Ти вдома?'}</small>
          </div>
        </div>
      </section>
    </section>
  );
}
