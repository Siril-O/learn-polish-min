import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage, translate, contentLanguage } from './interface-language.js';
import { checkAnswer } from './logic.js';
import {
  cases,
  nounQuestions,
  selectNounSession,
  nounOptions,
  readNounProgress,
  recordNounAnswer,
  progressKey,
} from './noun-trainer.js';

const caseNames = [
  'Mianownik',
  'Dopełniacz',
  'Celownik',
  'Biernik',
  'Narzędnik',
  'Miejscownik',
  'Wołacz',
];
const questions = [
  'kto? co?',
  'kogo? czego?',
  'komu? czemu?',
  'kogo? co?',
  'kim? czym?',
  'o kim? o czym?',
  'zawołanie',
];
const categoryNames = {
  people: ['Ludzie', 'Люди'],
  home: ['Dom', 'Дім'],
  food: ['Jedzenie', 'Їжа'],
  animals: ['Zwierzęta', 'Тварини'],
  city: ['Miasto', 'Місто'],
  travel: ['Podróże', 'Подорожі'],
  study: ['Nauka', 'Навчання'],
  body: ['Ciało i ubrania', 'Тіло й одяг'],
  time: ['Czas', 'Час'],
  life: ['Życie codzienne', 'Повсякденне життя'],
};
export default function NounTrainer({ onBack, onFocusChange }) {
  const language = useLanguage();
  const t = (pl, uk) => translate(language !== 'uk' ? pl : uk);
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [filters, setFilters] = useState({ caseId: 'loc', number: 'sg', gender: '', category: '' });
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState('write');
  const [review, setReview] = useState(false);
  const [progress, setProgress] = useState(() => {
    try {
      return readNounProgress(localStorage);
    } catch {
      return {};
    }
  });
  const [storageError, setStorageError] = useState(false);
  const [session, setSession] = useState(null);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);
  useEffect(() => {
    let active = true;
    setLoadError(false);
    import('./content/nouns.json')
      .then((module) => {
        if (active) setData(module.default);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const pool = useMemo(
    () =>
      nounQuestions(data?.nouns || [], filters).filter(
        (q) => !review || progress[q.id]?.correct === false,
      ),
    [data, filters, review, progress],
  );
  const available = new Set(pool.map((q) => q.noun.id)).size;
  const q = session?.items[session.index];
  const active = Boolean(q);
  useEffect(() => {
    onFocusChange?.(active);
    return () => onFocusChange?.(false);
  }, [active, onFocusChange]);
  const options = useMemo(() => (q ? nounOptions(q) : []), [q]);
  useEffect(() => {
    if (q) inputRef.current?.focus();
  }, [q]);
  function start() {
    const items = selectNounSession(pool, count, progress);
    if (!items.length) return;
    setSession({ items, index: 0, correct: 0 });
    setAnswer('');
    setResult(null);
  }
  function submit(event) {
    event.preventDefault();
    if (!answer.trim() || result !== null) return;
    const correct = checkAnswer(answer, q.answers);
    setResult(correct);
    setSession((s) => ({ ...s, correct: s.correct + Number(correct) }));
    const next = recordNounAnswer(progress, q.id, correct);
    setProgress(next);
    try {
      localStorage.setItem(progressKey, JSON.stringify(next));
    } catch {
      setStorageError(true);
    }
  }
  function select(key, value) {
    setFilters((f) => ({ ...f, [key]: value }));
  }
  const label = (key, name, children) => (
    <div key={key}>
      <label htmlFor={`noun-${key}`}>{name}</label>
      <select
        id={`noun-${key}`}
        className="form-select mt-1"
        value={filters[key]}
        onChange={(e) => select(key, e.target.value)}
      >
        {children}
      </select>
    </div>
  );
  return (
    <section aria-labelledby="noun-heading">
      {!active && (
        <button className="btn btn-link px-0 mb-2" onClick={onBack}>
          ← {t('Ćwiczenia', 'Вправи')}
        </button>
      )}
      <h1 id="noun-heading">{t('Odmiana rzeczowników', 'Відмінювання іменників')}</h1>
      {storageError && (
        <p role="status" className="alert alert-warning">
          {t(
            'Nie udało się zapisać wyników w przeglądarce.',
            'Не вдалося зберегти результати в браузері.',
          )}
        </p>
      )}
      {loadError ? (
        <div role="alert">
          <p>{t('Nie udało się wczytać słów.', 'Не вдалося завантажити слова.')}</p>
          <button className="btn btn-primary" onClick={() => setAttempt((n) => n + 1)}>
            {t('Spróbuj ponownie', 'Спробувати ще')}
          </button>
        </div>
      ) : !data ? (
        <p role="status">{t('Wczytywanie słów…', 'Завантаження слів…')}</p>
      ) : !session ? (
        <>
          <p className="text-secondary">
            {t(
              '300 codziennych słów. Ćwicz jedną formę naraz.',
              '300 повсякденних слів. Тренуй одну форму за раз.',
            )}
          </p>
          <div className="card p-3 p-md-4 mt-3">
            <div className="row g-3">
              <div className="col-sm-6">
                {label(
                  'caseId',
                  t('Przypadek', 'Відмінок'),
                  <>
                    <option value="">{t('Wszystkie', 'Усі')}</option>
                    {cases.map((c, i) => (
                      <option value={c} key={c}>
                        {caseNames[i]} — {questions[i]}
                      </option>
                    ))}
                  </>,
                )}
              </div>
              <div className="col-sm-6">
                {label(
                  'number',
                  t('Liczba', 'Число'),
                  <>
                    <option value="sg">{t('Pojedyncza', 'Однина')}</option>
                    <option value="pl">{t('Mnoga', 'Множина')}</option>
                    <option value="">{t('Obie', 'Обидва')}</option>
                  </>,
                )}
              </div>
            </div>
            <details className="mt-3">
              <summary>{t('Dostosuj sesję', 'Налаштувати сесію')}</summary>
              <div className="row g-3 mt-1">
                <div className="col-sm-6">
                  {label(
                    'gender',
                    t('Rodzaj', 'Рід'),
                    <>
                      <option value="">{t('Wszystkie', 'Усі')}</option>
                      <option value="m">{t('Męski', 'Чоловічий')}</option>
                      <option value="f">{t('Żeński', 'Жіночий')}</option>
                      <option value="n">{t('Nijaki', 'Середній')}</option>
                    </>,
                  )}
                </div>
                <div className="col-sm-6">
                  {label(
                    'category',
                    t('Temat słów', 'Тема слів'),
                    <>
                      <option value="">{t('Wszystkie', 'Усі')}</option>
                      {Object.entries(categoryNames).map(([id, names]) => (
                        <option key={id} value={id}>
                          {t(...names)}
                        </option>
                      ))}
                    </>,
                  )}
                </div>
                <div className="col-sm-6">
                  <label className="d-block">
                    {t('Zadań w sesji', 'Завдань у сесії')}
                    <select
                      className="form-select mt-1"
                      value={count}
                      onChange={(e) => setCount(Number(e.target.value))}
                    >
                      {[5, 10, 20, 50].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="col-sm-6">
                  <label className="d-block">
                    {t('Forma odpowiedzi', 'Форма відповіді')}
                    <select
                      className="form-select mt-1"
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                    >
                      <option value="write">{t('Wpisz formę', 'Вписати форму')}</option>
                      <option value="choice">{t('Wybierz odpowiedź', 'Вибрати відповідь')}</option>
                    </select>
                  </label>
                </div>
                <div>
                  <label>
                    <input
                      type="checkbox"
                      className="form-check-input me-2"
                      checked={review}
                      onChange={(e) => setReview(e.target.checked)}
                    />
                    {t('Tylko moje błędy', 'Лише мої помилки')}
                  </label>
                </div>
              </div>
            </details>
            <p className="small text-secondary mt-3 mb-2">
              {t('Dostępne słowa', 'Доступні слова')}: {available} · {t('W sesji', 'У сесії')}:{' '}
              {Math.min(count, available)}
            </p>
            <button
              className="btn btn-primary align-self-start"
              disabled={!available}
              onClick={start}
            >
              {t('Rozpocznij', 'Почати')}
            </button>
            {!available && (
              <p role="status" className="mt-2 mb-0">
                {t(
                  'Brak słów dla tych ustawień. Zmień filtr lub wyłącz powtórkę błędów.',
                  'Немає слів для цих налаштувань. Зміни фільтр або вимкни повторення помилок.',
                )}
              </p>
            )}
          </div>
          <details className="small text-secondary mt-3">
            <summary>
              {t('Źródło danych i zapis wyników', 'Джерело даних і збереження результатів')}
            </summary>
            <p className="mt-2">
              {t(
                'Formy: Słownik gramatyczny języka polskiego (SGJP). Wyniki są zapisywane tylko w tej przeglądarce, osobno od pozostałych ćwiczeń; eksport w Ustawieniach ich nie obejmuje.',
                'Форми: Słownik gramatyczny języka polskiego (SGJP). Результати зберігаються лише в цьому браузері, окремо від інших вправ; експорт у Налаштуваннях їх не містить.',
              )}{' '}
              <a href={`${import.meta.env.BASE_URL}sgjp-license.txt`}>
                {t('Źródło i licencja', 'Джерело й ліцензія')}
              </a>
            </p>
          </details>
        </>
      ) : !q ? (
        <div className="card p-4 mt-3" role="status">
          <h2>{t('Sesja zakończona', 'Сесію завершено')}</h2>
          <p>
            {session.correct} / {session.items.length}
          </p>
          <button className="btn btn-primary align-self-start" onClick={() => setSession(null)}>
            {t('Nowa sesja', 'Нова сесія')}
          </button>
        </div>
      ) : (
        <div className="card p-3 p-md-4 mt-3">
          <div className="d-flex justify-content-between align-items-center">
            <span>
              {session.index + 1} / {session.items.length}
            </span>
            <button className="btn btn-sm btn-link" onClick={() => setSession(null)}>
              {t('Zakończ sesję', 'Завершити сесію')}
            </button>
          </div>
          <h2 className="mt-3" lang="pl">
            {q.noun.lemma}
          </h2>
          {q.noun.sense && (
            <p className="text-secondary small">{q.noun.sense[contentLanguage(language)]}</p>
          )}
          <p>
            <strong>{caseNames[cases.indexOf(q.caseId)]}</strong> ·{' '}
            {q.number === 'sg' ? t('liczba pojedyncza', 'однина') : t('liczba mnoga', 'множина')} ·{' '}
            <span lang="pl">{questions[cases.indexOf(q.caseId)]}</span>
          </p>
          <form onSubmit={submit}>
            {mode === 'choice' && options.length < 5 && (
              <p className="small text-secondary">
                {t(
                  'To słowo ma zbyt mało różnych form do pięciu odpowiedzi. Wpisz formę.',
                  'Це слово має замало різних форм для п’яти варіантів. Впиши форму.',
                )}
              </p>
            )}
            {mode === 'choice' && options.length === 5 ? (
              <fieldset disabled={result !== null}>
                <legend className="fs-6">
                  {t('Wybierz właściwą formę', 'Вибери правильну форму')}
                </legend>
                {options.map((option) => (
                  <label className="d-block border rounded p-2 mb-2" key={option}>
                    <input
                      className="form-check-input me-2"
                      type="radio"
                      name="noun-answer"
                      value={option}
                      checked={answer === option}
                      onChange={(e) => setAnswer(e.target.value)}
                    />
                    <span lang="pl">{option}</span>
                  </label>
                ))}
              </fieldset>
            ) : (
              <label className="d-block">
                {t('Wpisz właściwą formę', 'Впиши правильну форму')}
                <input
                  ref={inputRef}
                  className="form-control mt-1"
                  lang="pl"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={answer}
                  disabled={result !== null}
                  onChange={(e) => setAnswer(e.target.value)}
                />
              </label>
            )}
            {result === null && (
              <button className="btn btn-primary mt-3" disabled={!answer.trim()}>
                {t('Sprawdź', 'Перевірити')}
              </button>
            )}
          </form>
          {result !== null && (
            <>
              <div
                role="status"
                className={`alert mt-3 ${result ? 'alert-success' : 'alert-warning'}`}
              >
                {result ? t('Dobrze!', 'Правильно!') : t('Poprawna forma:', 'Правильна форма:')}{' '}
                <span lang="pl">{q.answers.join(' / ')}</span>
              </div>
              <details key={q.id}>
                <summary>
                  {t('Zobacz odmianę tego słowa', 'Переглянути відмінювання слова')}
                </summary>
                <div className="table-responsive">
                  <table className="table mt-2">
                    <thead>
                      <tr>
                        <th>{t('Przypadek', 'Відмінок')}</th>
                        <th>{t('Pojedyncza', 'Однина')}</th>
                        <th>{t('Mnoga', 'Множина')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cases.map((c, i) => (
                        <tr key={c}>
                          <th>{caseNames[i]}</th>
                          {['sg', 'pl'].map((n) => (
                            <td key={n} lang="pl">
                              {q.noun.forms[n]?.[c]?.join(' / ') || '—'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
              <button
                className="btn btn-primary mt-3 align-self-start"
                onClick={() => {
                  setSession((s) => ({ ...s, index: s.index + 1 }));
                  setAnswer('');
                  setResult(null);
                }}
              >
                {session.index + 1 === session.items.length
                  ? t('Wynik', 'Результат')
                  : t('Dalej', 'Далі')}
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
