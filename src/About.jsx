import { routeUrl, currentRoute, navigateRoute } from './navigation.js';
import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Check,
  Map,
  MessageCircle,
  PenLine,
} from 'lucide-react';
import { useLanguage, translate } from './interface-language.js';

export default function About({ navigate }) {
  const pl = useLanguage() !== 'uk';
  const [answer, setAnswer] = useState(null);
  const go = (event, route) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(route);
  };
  const paths = [
    {
      route: 'plan',
      icon: BookOpen,
      style: 'language',
      title: translate(pl ? 'Język polski' : 'Польська мова'),
      intro: translate(
        pl ? 'Zrozum reguły. Zacznij ich używać.' : 'Зрозумій правила. Навчись їх застосовувати.',
      ),
      description: translate(
        pl
          ? 'Przejdź od prostych zdań do trudniejszych form. Ucz się po kolei albo wróć do tematu, który sprawia Ci trudność.'
          : 'Рухайся від простих речень до складніших форм. Вчися послідовно або повернися до теми, яка викликає труднощі.',
      ),
      features: translate(
        pl
          ? [
              'Plan tematów A1–B1',
              'Przypadki, czasowniki i czytelne tabele',
              'Ćwiczenia z wyjaśnieniem odpowiedzi',
            ]
          : [
              'План тем A1–B1',
              'Відмінки, дієслова та зрозумілі таблиці',
              'Вправи з поясненням відповідей',
            ],
      ),
      action: translate(pl ? 'Otwórz plan nauki' : 'Відкрити план навчання'),
    },
    {
      route: 'karta-plan',
      icon: GraduationCap,
      style: 'karta',
      title: 'Karta Polaka',
      intro: translate(
        pl
          ? 'Poznaj Polskę. Przygotuj własne odpowiedzi.'
          : 'Пізнавай Польщу. Готуй власні відповіді.',
      ),
      description: translate(
        pl
          ? 'Połącz historię i tradycje z przygotowaniem do rozmowy. Poznaj kontekst wydarzeń i ćwicz opowiadanie o sobie.'
          : 'Поєднуй історію та традиції з підготовкою до співбесіди. Дізнавайся контекст подій і тренуй розповідь про себе.',
      ),
      features: translate(
        pl
          ? [
              'Plan przygotowania temat po temacie',
              'Historia, symbole i tradycje',
              'Testy oraz pytania do rozmowy',
            ]
          : [
              'План підготовки за темами',
              'Історія, символи та традиції',
              'Тести та питання для співбесіди',
            ],
      ),
      action: translate(pl ? 'Otwórz plan przygotowania' : 'Відкрити план підготовки'),
    },
  ];
  const steps = translate(
    pl
      ? [
          [Map, 'Wybierz temat', 'Podążaj za planem albo zacznij od tego, czego potrzebujesz.'],
          [
            BookOpen,
            'Zrozum na przykładzie',
            'Czytaj po polsku. Przełącz na ukraiński, gdy potrzebujesz wyjaśnienia.',
          ],
          [PenLine, 'Sprawdź się', 'Odpowiadaj, poznawaj wyjaśnienia i wracaj do swoich błędów.'],
        ]
      : [
          [Map, 'Обери тему', 'Рухайся за планом або почни з того, що потрібно саме зараз.'],
          [
            BookOpen,
            'Зрозумій на прикладі',
            'Читай польською. Перемикай на українську, коли потрібне пояснення.',
          ],
          [PenLine, 'Перевір себе', 'Відповідай, читай пояснення та повертайся до своїх помилок.'],
        ],
  );
  const faq = translate(
    pl
      ? [
          [
            'Czy potrzebuję konta?',
            'Nie. Materiały i ćwiczenia są bezpłatne i dostępne bez rejestracji.',
          ],
          [
            'Czy mogę korzystać z obu ścieżek?',
            'Tak. W menu znajdziesz osobno Język polski i Kartę Polaka. Możesz przechodzić między nimi w dowolnym momencie.',
          ],
          [
            'Czy muszę znać polski, żeby zacząć?',
            'Możesz zacząć od podstaw. Wyjaśnienia są dostępne po polsku i ukraińsku; polskie przykłady pomagają stopniowo oswoić język.',
          ],
          [
            'Gdzie zapisują się moje wyniki?',
            'W tej przeglądarce, bez synchronizacji między urządzeniami. Ustawienia pozwalają eksportować i przywracać dane głównej aplikacji; wyniki trenera rzeczowników są zapisywane osobno. Usunięcie danych przeglądarki może usunąć wyniki.',
          ],
          [
            'Czy to jest oficjalny kurs do Karty Polaka?',
            'Nie. To narzędzie do samodzielnej nauki, nie oficjalny program ani gwarancja otrzymania Karty Polaka. Pytania pomagają ćwiczyć, ale warto też rozmawiać po polsku na głos.',
          ],
        ]
      : [
          [
            'Чи потрібен обліковий запис?',
            'Ні. Матеріали та вправи безкоштовні й доступні без реєстрації.',
          ],
          [
            'Чи можна користуватися обома напрямами?',
            'Так. У меню є окремі розділи Польська мова та Карта поляка. Перемикайся між ними будь-коли.',
          ],
          [
            'Чи потрібно вже знати польську?',
            'Можна почати з основ. Пояснення доступні польською та українською, а польські приклади допомагають поступово звикнути до мови.',
          ],
          [
            'Де зберігаються результати?',
            'У цьому браузері, без синхронізації між пристроями. У налаштуваннях можна експортувати й відновити дані основного застосунку; результати тренажера іменників зберігаються окремо. Очищення даних браузера може видалити результати.',
          ],
          [
            'Це офіційний курс для Карти поляка?',
            'Ні. Це інструмент для самостійного навчання, а не офіційна програма чи гарантія отримання Карти поляка. Питання допомагають тренуватися, але також варто розмовляти польською вголос.',
          ],
        ],
  );
  return (
    <article className="about-page landing-page landing-redesign">
      <header className="landing-hero">
        <p className="landing-eyebrow">
          {translate(pl ? 'Dwie ścieżki. Twoje tempo.' : 'Два напрями. Твій темп.')}
        </p>
        <h1>
          {translate(pl ? 'Polski na co dzień.' : 'Польська на щодень.')}
          <br />
          <span>{translate(pl ? 'Polska bliżej Ciebie.' : 'Польща ближче до тебе.')}</span>
        </h1>
        <p className="landing-lead">
          {translate(
            pl
              ? 'Ucz się języka polskiego lub przygotuj się do rozmowy o Kartę Polaka. Jasne wyjaśnienia, przykłady i ćwiczenia — w jednym miejscu.'
              : 'Вивчай польську мову або готуйся до співбесіди на Карту поляка. Зрозумілі пояснення, приклади та вправи — в одному місці.',
          )}
        </p>
        <ul
          className="landing-reassurance"
          aria-label={translate(pl ? 'Dostęp do nauki' : 'Доступ до навчання')}
        >
          {translate(
            pl
              ? ['Bezpłatnie', 'Bez konta', 'Po polsku i ukraińsku']
              : ['Безкоштовно', 'Без облікового запису', 'Польською та українською'],
          ).map((text) => (
            <li key={text}>
              <Check size={16} aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      </header>
      <section className="landing-entry" aria-labelledby="choose-path">
        <h2 id="choose-path">
          {translate(pl ? 'Od czego chcesz zacząć?' : 'З чого хочеш почати?')}
        </h2>
        <div className="landing-track-grid">
          {paths.map(
            ({ route, icon: Icon, style, title, intro, description, features, action }) => (
              <a
                key={route}
                href={routeUrl(`${route}`)}
                onClick={(event) => go(event, route)}
                className={`landing-track-card landing-track-${style}`}
                aria-labelledby={`track-${route}`}
              >
                <div className="landing-track-heading">
                  <span className="landing-track-icon">
                    <Icon size={25} aria-hidden="true" />
                  </span>
                  <h3 id={`track-${route}`}>{title}</h3>
                </div>
                <p className="landing-track-intro">{intro}</p>
                <p className="landing-track-description">{description}</p>
                <ul>
                  {features.map((text) => (
                    <li key={text}>
                      <Check size={16} aria-hidden="true" />
                      {text}
                    </li>
                  ))}
                </ul>
                <span className="landing-track-action">
                  {action}
                  <ArrowRight size={19} aria-hidden="true" />
                </span>
              </a>
            ),
          )}
        </div>
        <p className="landing-choice-note">
          {translate(
            pl
              ? 'Nie musisz wybierać na stałe. Obie ścieżki są zawsze dostępne w menu.'
              : 'Не потрібно обирати назавжди. Обидва напрями завжди доступні в меню.',
          )}
        </p>
      </section>
      <section className="landing-method" aria-labelledby="method-title">
        <h2 id="method-title">
          {translate(pl ? 'Małe kroki. Coraz więcej pewności.' : 'Малі кроки. Більше впевненості.')}
        </h2>
        <ol>
          {steps.map(([Icon, title, description], index) => (
            <li key={title}>
              <span className="landing-step-number">0{index + 1}</span>
              <Icon size={21} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="landing-examples" aria-labelledby="examples-title">
        <div className="landing-example-intro">
          <p className="landing-eyebrow">
            {translate(pl ? 'Zobacz, jak to działa' : 'Подивись, як це працює')}
          </p>
          <h2 id="examples-title">
            {translate(
              pl ? 'Nie tylko odpowiedź. Także wyjaśnienie.' : 'Не лише відповідь. Ще й пояснення.',
            )}
          </h2>
          <p>
            {translate(
              pl
                ? 'Spróbuj krótkiego ćwiczenia. Błąd to wskazówka, do czego warto wrócić.'
                : 'Спробуй коротку вправу. Помилка підказує, що варто повторити.',
            )}
          </p>
          <a href={routeUrl('grammar')} onClick={(event) => go(event, 'grammar')}>
            {translate(pl ? 'Zobacz tematy gramatyczne' : 'Переглянути теми граматики')}{' '}
            <ArrowRight size={16} />
          </a>
        </div>
        <div className="about-demo" aria-labelledby="demo-title">
          <div className="about-demo-label">
            {translate(pl ? 'Uzupełnij zdanie' : 'Доповни речення')}
          </div>
          <h3 id="demo-title" lang="pl">
            Nie mam <span>{answer === 'czasu' ? 'czasu' : '___'}</span>.
          </h3>
          <div
            className="d-flex flex-wrap gap-2"
            role="group"
            aria-label={translate(pl ? 'Wybierz formę słowa czas' : 'Обери форму слова czas')}
          >
            {['czas', 'czasu', 'czasem', 'czasowi', 'czasie'].map((option) => (
              <button
                key={option}
                className={`btn ${answer === option ? (option === 'czasu' ? 'btn-success' : 'btn-dark') : 'btn-outline-dark'}`}
                aria-pressed={answer === option}
                onClick={() => setAnswer(option)}
                lang="pl"
              >
                {option}
              </button>
            ))}
          </div>
          <div className="about-demo-feedback" aria-live="polite">
            {answer ? (
              <>
                <strong>
                  {answer === 'czasu'
                    ? translate(pl ? 'Tak, czasu!' : 'Так, czasu!')
                    : translate(pl ? 'Poprawna forma: czasu.' : 'Правильна форма: czasu.')}
                </strong>{' '}
                {translate(
                  pl
                    ? 'Po „nie mam” używamy dopełniacza: kogo? czego? — czasu.'
                    : 'Після «nie mam» вживаємо родовий відмінок: кого? чого? — часу.',
                )}
              </>
            ) : (
              translate(pl ? 'Mam czas. Ale: nie mam…' : 'Маю час. Але: не маю…')
            )}
          </div>
        </div>
      </section>
      <section className="landing-interview-preview">
        <MessageCircle size={25} aria-hidden="true" />
        <div>
          <h2>
            {translate(
              pl ? 'A jeśli przygotowujesz się do rozmowy?' : 'А якщо готуєшся до співбесіди?',
            )}
          </h2>
          <p>
            {translate(
              pl
                ? 'Poznaj pytania i przykłady odpowiedzi. Następnie opowiedz własnymi słowami o sobie, rodzinie i tradycjach — najlepiej na głos.'
                : 'Переглянь питання та приклади відповідей. Потім розкажи своїми словами про себе, родину та традиції — найкраще вголос.',
            )}
          </p>
          <a href={routeUrl('karta/interview')} onClick={(event) => go(event, 'karta/interview')}>
            {translate(pl ? 'Zobacz pytania do rozmowy' : 'Переглянути питання для співбесіди')}{' '}
            <ArrowRight size={16} />
          </a>
        </div>
      </section>
      <section className="about-faq" aria-labelledby="faq-title">
        <h2 id="faq-title">{translate(pl ? 'Zanim zaczniesz' : 'Перш ніж почати')}</h2>
        {faq.map(([question, text]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{text}</p>
          </details>
        ))}
      </section>
      <section className="landing-final">
        <h2>
          {translate(
            pl ? 'Twój następny krok? Pierwszy temat.' : 'Твій наступний крок? Перша тема.',
          )}
        </h2>
        <div>
          {paths.map((path) => (
            <a
              className="btn btn-outline-success"
              key={path.route}
              href={routeUrl(`${path.route}`)}
              onClick={(event) => go(event, path.route)}
            >
              {path.title}
              <ArrowRight size={17} />
            </a>
          ))}
        </div>
      </section>
      <nav
        className="landing-resource-links"
        aria-label={translate(pl ? 'Informacje o projekcie' : 'Інформація про проєкт')}
      >
        <a href="https://github.com/Siril-O" target="_blank" rel="noreferrer">
          {translate('\n          Siril-O\n        ')}
        </a>
        <a href="https://github.com/Siril-O/learn-polish-min" target="_blank" rel="noreferrer">
          {translate('\n          GitHub\n        ')}
        </a>
        <a href={routeUrl('settings')} onClick={(event) => go(event, 'settings')}>
          {translate(pl ? 'Ustawienia i prywatność' : 'Налаштування та приватність')}
        </a>
      </nav>
    </article>
  );
}
