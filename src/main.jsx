import { belarusianVocabulary } from './locales/be-vocabulary.js';
import { pageMetadata } from './page-metadata.js';
import { routeUrl, currentRoute, navigateRoute, installNavigation } from './navigation.js';
import StructuredLesson from './StructuredLesson.jsx';
import { GrammarTerms, LinkedGrammarText, grammarTerms } from './GrammarTerms.jsx';
import { BeginnerByc } from './BeginnerByc.jsx';
import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BookOpen,
  Info,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  GraduationCap,
  ListChecks,
  Map,
  RotateCcw,
  Search,
  Settings,
  Star,
  Upload,
  X,
  ArrowRight,
  Shuffle,
  Eye,
  AlertCircle,
} from 'lucide-react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './style.css';
import Verbs from './Verbs.jsx';
import AnalyticsConsent from './AnalyticsConsent.jsx';
import About from './About.jsx';
import LearningPlan from './LearningPlan.jsx';
import NounTrainer from './NounTrainer.jsx';
import { topicLevels } from './learning-plan.js';
import HistoryEventTooltip from './HistoryEventTooltip.jsx';
import HistoryBackground from './HistoryBackground.jsx';
import { selectSessionExercises } from './session-selection.js';
import { isMixedCaseSession, withoutCaseHints } from './mixed-case-presentation.js';
import {
  matchesHistoryPractice,
  validHistoryRange,
  historyPracticeYears,
} from './history-practice.js';
import { translate, useLanguage, setLanguage, contentLanguage } from './interface-language.js';
import {
  localizeLesson,
  localizeExercise,
  localizeInterview,
  localizeHistory,
  localizeSource,
} from './content-localization.js';
import * as content from './content/index.js';
import { validateContent } from './content-contract.js';
import {
  STORAGE_KEY,
  readState,
  validateBackup,
  checkAnswer,
  toggle,
  shuffle,
  advanceSession,
  recordCompleted,
} from './logic';
installNavigation();
const routes = [
  ['plan', 'План навчання', Map],
  ['grammar', 'Граматика', BookOpen],
  ['practice', 'Практика', ListChecks],
  ['karta', 'Матеріали', BookOpen],
  ['karta-plan', 'План підготовки', Map],
  ['karta-practice', 'Практика', ListChecks],
  ['vocabulary', 'Словник', Star],
  ['settings', 'Налаштування', Settings],
  ['about', 'Про застосунок', Info],
];
const levels = {
  choice: 'Вибір відповіді',
  write: 'Вписати форму',
  sentence: 'Написати речення',
  event: 'Рік → подія',
  identify: 'Визначити відмінок',
};
let contentError = null;
try {
  validateContent(content);
} catch (error) {
  contentError = error;
}
const {
  topics = [],
  vocabulary = [],
  history = [],
  interview = [],
  sources = [],
  allExercises = [],
} = contentError ? {} : content;
const allIds = new Set(allExercises.map((q) => q.id));
const groups = [...new Set(topics.map((t) => t.group))];
function IconButton({ icon: Icon, label, ...props }) {
  return (
    <button
      type="button"
      className="btn btn-outline-secondary icon-btn"
      aria-label={label}
      title={label}
      {...props}
    >
      <Icon size={18} />
    </button>
  );
}
function Heading({ title, subtitle, children }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="text-secondary mb-0">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
function DataTable({ columns, rows, columnLanguages }) {
  return (
    <div className="table-responsive">
      <table className="table table-bordered align-middle mb-0">
        <thead className="table-light">
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j} lang={columnLanguages?.[j] ?? (j ? 'pl' : undefined)}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function RuleContent({ topic: sourceTopic }) {
  const language = useLanguage();
  const topic = localizeLesson(sourceTopic, language, content);
  const guideRecord = content.caseGuides?.[sourceTopic.id];
  const guide = guideRecord?.[contentLanguage(language)];
  const reference = useRef(null);
  function expandReference(open) {
    reference.current?.querySelectorAll('details.reference-section').forEach((element) => {
      element.open = open;
    });
  }
  return (
    <>
      <p className="topic-subtitle">
        <LinkedGrammarText>{translate(topic.subtitle)}</LinkedGrammarText>
      </p>
      {language === 'be' && sourceTopic.id !== 'byc' && (
        <p className="small text-secondary" lang="be">
          Поўнае тлумачэнне гэтай тэмы пакуль даступнае па-польску.
        </p>
      )}
      {sourceTopic.id === 'byc' ? (
        <BeginnerByc language={language} />
      ) : (
        <StructuredLesson
          topic={topic}
          language={language}
          topics={topics}
          DataTable={DataTable}
          guide={guide}
        />
      )}
      <div className="reference-controls">
        <button className="btn btn-sm btn-link" onClick={() => expandReference(true)}>
          {translate(language !== 'uk' ? 'Rozwiń wszystko' : 'Розгорнути все')}
        </button>
        <button className="btn btn-sm btn-link" onClick={() => expandReference(false)}>
          {translate(language !== 'uk' ? 'Zwiń wszystko' : 'Згорнути все')}
        </button>
      </div>
      <div ref={reference}>
        {guide && (
          <details className="reference-section">
            <summary>{translate('Питання та вживання')}</summary>
            {guide && (
              <section className="case-guide" aria-label={translate('Питання та вживання')}>
                <h3 className="section-title">{translate('Питання та вживання')}</h3>
                <DataTable
                  columns={[translate('Частина мови'), translate('Питання')]}
                  rows={[
                    [translate('Іменник'), guide.nounQuestions],
                    [translate('Прикметник'), guide.adjectiveQuestions],
                  ]}
                  columnLanguages={[language, language]}
                />
                <h3 className="section-title">{translate('Як поставити питання')}</h3>
                <p lang={contentLanguage(language)}>{guide.howToAsk}</p>
                <h3 className="section-title">{translate('Типові конструкції')}</h3>
                <DataTable
                  columns={[translate('Конструкція'), translate('Питання'), translate('Приклад')]}
                  rows={guide.patterns}
                  columnLanguages={[language, language, 'pl']}
                />
              </section>
            )}
          </details>
        )}
        <details className="reference-section">
          <summary>
            {translate(
              language !== 'uk' ? 'Reguły, końcówki i tabele' : 'Правила, закінчення й таблиці',
            )}
          </summary>
          {topic.ruleImages?.map((image) => (
            <figure className="rule-image" key={image.path}>
              <a
                href={`${import.meta.env.BASE_URL}${image.path}`}
                target="_blank"
                rel="noreferrer"
                title={translate('Відкрити таблицю в повному розмірі')}
              >
                <img src={`${import.meta.env.BASE_URL}${image.path}`} alt={image.alt} />
              </a>
              <figcaption className="small text-secondary mt-2">{image.caption}</figcaption>
            </figure>
          ))}
          <ol className="rule-list">
            {topic.rules.map((r) => (
              <li key={r}>
                <LinkedGrammarText>{r}</LinkedGrammarText>
              </li>
            ))}
          </ol>
          <DataTable columns={topic.columns} rows={topic.table} />
          <div className="mistake-note">
            <AlertCircle size={18} />
            <div>
              <strong>{translate('Зверни увагу')}</strong>
              <p className="mb-0">
                <LinkedGrammarText>{topic.warning}</LinkedGrammarText>
              </p>
            </div>
          </div>
        </details>
        <details className="reference-section">
          <summary>
            {translate(language !== 'uk' ? 'Przykłady i analiza zdań' : 'Приклади й розбір речень')}
          </summary>
          <h3 className="section-title">{translate('Приклади')}</h3>
          <div className="example-list">
            {topic.examples.map(([pl, uk]) => (
              <div key={pl}>
                <p lang="pl">{pl}</p>
                {translate(
                  language !== 'uk' ? (
                    <details>
                      <summary>{translate('Український переклад')}</summary>
                      <p className="text-secondary" lang="uk">
                        {uk}
                      </p>
                    </details>
                  ) : (
                    <p className="text-secondary" lang="uk">
                      {uk}
                    </p>
                  ),
                )}
              </div>
            ))}
          </div>
          {guide && (
            <section className="case-analysis" aria-label={translate('Розбір речень')}>
              <h3 className="section-title">{translate('Розбір речень')}</h3>
              <DataTable
                columns={[
                  translate('Речення-приклад'),
                  translate('Питання в реченні'),
                  translate('Відповідь'),
                  translate('Пояснення'),
                ]}
                columnLanguages={['pl', language, 'pl', language]}
                rows={guide.examples.map((example) => {
                  const offset = example.sentence.indexOf(example.target);
                  return [
                    <div key={example.sentence}>
                      <p lang="pl" className="mb-2">
                        {example.sentence.slice(0, offset)}
                        <mark>{example.target}</mark>
                        {example.sentence.slice(offset + example.target.length)}
                      </p>
                      {translate(
                        language !== 'uk' ? (
                          <details>
                            <summary>{translate('Український переклад')}</summary>
                            <p className="mt-2 mb-0" lang="uk">
                              {example.translation}
                            </p>
                          </details>
                        ) : (
                          <p className="text-secondary mb-0" lang="uk">
                            {example.translation}
                          </p>
                        ),
                      )}
                    </div>,
                    example.question,
                    example.answer,
                    example.explanation,
                  ];
                })}
              />
              <p className="case-guide-note" lang={contentLanguage(language)}>
                {guide.note}
              </p>
            </section>
          )}
        </details>
        {(topic.sources?.length > 0 || (guide && guideRecord.sources?.length > 0)) && (
          <details className="reference-section">
            <summary>{translate(language !== 'uk' ? 'Źródła' : 'Джерела')}</summary>
            {topic.sources?.length > 0 && (
              <ul className="list-inline small mt-2">
                {topic.sources.map((source) => (
                  <li className="list-inline-item" key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.title}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {guide && guideRecord.sources?.length > 0 && (
              <>
                <h3 className="section-title">{translate('Джерела цієї теми')}</h3>
                <ul className="source-list">
                  {guideRecord.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} target="_blank" rel="noreferrer">
                        {source.title} <ExternalLink size={13} />
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </details>
        )}
      </div>
    </>
  );
}

function RuleDialog({ topic, close }) {
  const dialog = useRef();
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className="rule-dialog"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      aria-labelledby="rule-title"
    >
      <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
        <h2 id="rule-title">{translate(topic.title)}</h2>
        <IconButton icon={X} label={translate('Закрити правило')} onClick={close} />
      </div>
      {topic.id === 'verb-tables' ? (
        <Verbs initialVerbId={topic.selectedVerbId} />
      ) : (
        <RuleContent topic={topic} />
      )}
    </dialog>
  );
}
function Grammar({ selected, select, practice }) {
  const language = useLanguage();
  const [search, setSearch] = useState('');
  const [cefr, setCefr] = useState('all');
  const lessonHeading = useRef(null);
  const [catalogueTarget, setCatalogueTarget] = useState(null);
  const grammarPath = currentRoute();
  useEffect(() => {
    if (grammarPath === 'grammar' && catalogueTarget) {
      document
        .getElementById(`grammar-group-${groups.indexOf(catalogueTarget)}`)
        ?.scrollIntoView({ block: 'start' });
      setCatalogueTarget(null);
    }
  }, [grammarPath, catalogueTarget]);
  const topic = topics.find((t) => t.id === selected) || topics[0];
  const visible = topics.filter((t) => {
    if (cefr !== 'all' && !topicLevels[t.id]?.includes(cefr)) return false;
    const localized = localizeLesson(t, language, content);
    return `${t.title} ${translate(t.title)} ${localized.subtitle} ${localized.rules.join(' ')}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });
  if (!currentRoute().split('/')[1])
    return (
      <section className="grammar-catalogue">
        <nav
          className="grammar-breadcrumbs"
          aria-label={translate(language !== 'uk' ? 'Ścieżka nawigacji' : 'Навігаційний шлях')}
        >
          <a href={routeUrl('plan')}>
            {translate(language !== 'uk' ? 'Język polski' : 'Польська мова')}
          </a>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{translate('Граматика')}</span>
        </nav>
        <h1>{translate('Граматика')}</h1>
        <p className="text-secondary">
          {translate(
            language !== 'uk'
              ? 'Wybierz temat. Zacznij od podstaw lub przejdź do konkretnej reguły.'
              : 'Обери тему. Почни з основ або перейди до потрібного правила.',
          )}
        </p>
        <div className="d-flex flex-wrap gap-3 mb-4">
          <input
            className="form-control"
            aria-label={translate('Знайти тему')}
            placeholder={translate('Знайти тему…')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            className="form-select"
            aria-label={translate(language !== 'uk' ? 'Poziom CEFR' : 'Рівень CEFR')}
            value={cefr}
            onChange={(event) => setCefr(event.target.value)}
          >
            <option value="all">
              {translate(language !== 'uk' ? 'Wszystkie poziomy' : 'Усі рівні')}
            </option>
            {['A1', 'A2', 'B1'].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </div>
        {groups.map((group) => {
          const entries = visible.filter((t) => t.group === group);
          return (
            entries.length > 0 && (
              <section
                className="grammar-catalogue-group"
                id={`grammar-group-${groups.indexOf(group)}`}
                key={group}
              >
                <h2>{translate(group)}</h2>
                <ul>
                  {entries.map((entry) => (
                    <li key={entry.id}>
                      <a href={routeUrl(`grammar/${entry.id}`)} onClick={() => select(entry.id)}>
                        {translate(entry.title)}
                        <ChevronRight size={17} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )
          );
        })}
        {!visible.length && <p>{translate('Тем не знайдено.')}</p>}
      </section>
    );
  if (currentRoute().split('/')[1] === 'terms')
    return (
      <>
        <nav
          className="grammar-breadcrumbs"
          aria-label={translate(language !== 'uk' ? 'Ścieżka nawigacji' : 'Навігаційний шлях')}
        >
          <a href={routeUrl('plan')}>
            {translate(language !== 'uk' ? 'Język polski' : 'Польська мова')}
          </a>
          <span aria-hidden="true">›</span>
          <a href={routeUrl('grammar')}>{translate('Граматика')}</a>
          <span aria-hidden="true">›</span>
          {grammarTerms.some((t) => t[0] === currentRoute().split('/')[2]) ? (
            <>
              <a href={routeUrl('grammar/terms')}>
                {translate(language !== 'uk' ? 'Pojęcia' : 'Поняття')}
              </a>
              <span aria-hidden="true">›</span>
              <span aria-current="page">
                {
                  grammarTerms.find((t) => t[0] === currentRoute().split('/')[2])[
                    language !== 'uk' ? 1 : 2
                  ]
                }
              </span>
            </>
          ) : (
            <span aria-current="page">{translate(language !== 'uk' ? 'Pojęcia' : 'Поняття')}</span>
          )}
        </nav>
        <GrammarTerms language={language} termId={currentRoute().split('/')[2]} />
      </>
    );
  return (
    <>
      <nav
        aria-label={translate(language !== 'uk' ? 'Ścieżka nawigacji' : 'Навігаційний шлях')}
        className="grammar-breadcrumbs"
      >
        <a href={routeUrl('plan')}>
          {translate(language !== 'uk' ? 'Język polski' : 'Польська мова')}
        </a>
        <span aria-hidden="true">›</span>
        <button
          onClick={() => {
            navigateRoute('grammar');
          }}
        >
          {translate('Граматика')}
        </button>
        <span aria-hidden="true">›</span>
        <button
          onClick={() => {
            setSearch('');
            setCefr('all');
            setCatalogueTarget(topic.group);
            navigateRoute('grammar');
          }}
        >
          {translate(topic.group)}
        </button>
        <span aria-hidden="true">›</span>
        <span aria-current="page">{translate(topic.title)}</span>
      </nav>
      <div className="grammar-layout grammar-hierarchy show-lesson">
        <article className="lesson" key={topic.id}>
          <>
            <div className="lesson-header">
              <h1 ref={lessonHeading} tabIndex={-1}>
                {translate(topic.title)}
              </h1>
              <div className="lesson-tags">
                <span className="badge text-bg-light">{topicLevels[topic.id]?.join(' · ')}</span>
                <span className="badge text-bg-light">{translate(topic.group)}</span>
              </div>
            </div>
            {topic.group === 'Відмінки' && (
              <button className="btn btn-link px-0 mb-3" onClick={() => practice('noun-trainer')}>
                {translate(
                  language !== 'uk'
                    ? 'Trener odmiany · 300 rzeczowników'
                    : 'Тренажер відмінювання · 300 іменників',
                )}
              </button>
            )}
            {topic.id === 'verb-tables' ? (
              <>
                <StructuredLesson
                  topic={localizeLesson(topic, language, content)}
                  language={language}
                  topics={topics}
                  DataTable={DataTable}
                />
                <Verbs practice={practice} />
              </>
            ) : (
              <RuleContent topic={topic} />
            )}
            <div className="lesson-actions">
              <button
                className={
                  topic.id === 'verb-tables' ? 'btn btn-outline-secondary' : 'btn btn-primary'
                }
                onClick={() => practice(topic.id)}
              >
                {topic.id === 'verb-tables'
                  ? translate(
                      language !== 'uk'
                        ? 'Ćwicz wszystkie czasowniki'
                        : 'Практикувати всі дієслова',
                    )
                  : translate('Практикувати тему ')}
                <ArrowRight size={17} />
              </button>
            </div>
          </>
        </article>
      </div>
    </>
  );
}
const historyGroups = [
  ['all', 'Усі матеріали'],
  ['chronology', 'Основна хронологія'],
  ['history', 'Додаткові історичні дати'],
  ['people', 'Люди та культура'],
  ['places', 'Міста й пам’ятки'],
  ['holidays', 'Свята й традиції'],
];

function Practice({
  track = 'language',
  initialTopic,
  initialVerbId,
  initialHistoryGroup,
  state,
  update,
  onFocusChange,
}) {
  const language = useLanguage();
  const [nounTrainer, setNounTrainer] = useState(initialTopic === 'noun-trainer');
  const [topic, setTopic] = useState(
    initialTopic === 'noun-trainer'
      ? 'cases'
      : initialTopic && initialTopic !== 'all'
        ? initialTopic
        : state.topic || 'byc',
  );
  const [verbId, setVerbId] = useState(initialVerbId || '');
  const [historyGroup, setHistoryGroup] = useState(initialHistoryGroup || 'all');
  const [historyTestType, setHistoryTestType] = useState('dates');
  const [historyFrom, setHistoryFrom] = useState('');
  const [historyTo, setHistoryTo] = useState('');
  const historyYears = useMemo(
    () =>
      historyPracticeYears(
        history.map((record) => localizeHistory(record, language, content)),
        content.historyExercises,
      ),
    [language],
  );
  const [level, setLevel] = useState('choice');
  const [count, setCount] = useState('5');
  const tabPreferences = useRef({});
  const [customize, setCustomize] = useState(false);
  const practiceCategory =
    topic === 'mistakes'
      ? 'review'
      : ['history', 'culture'].includes(topic)
        ? 'karta'
        : ['vocabulary', 'saved'].includes(topic)
          ? 'words'
          : 'grammar';
  const [session, setSession] = useState(null);
  const [rule, setRule] = useState(null);
  const source = allExercises.filter((q) => {
    if ((track === 'karta') !== ['history', 'culture'].includes(q.topic)) return false;
    if (
      topic === 'history' &&
      !matchesHistoryPractice(q, history, historyTestType, historyFrom, historyTo)
    )
      return false;
    if (topic === 'mistakes') return state.mistakes.includes(q.id);
    if (topic === 'all') return topics.some((t) => t.id === q.topic);
    if (topic === 'cases') return topics.some((t) => t.id === q.topic && t.group === 'Відмінки');
    if (topic === 'saved') return q.topic === 'vocabulary' && state.saved.includes(q.wordId);
    if (topic === 'verb-tables' && verbId) return q.topic === topic && q.verbId === verbId;
    if (topic === 'history' && historyGroup !== 'all')
      return q.topic === topic && q.historyCategory === historyGroup;
    return q.topic === topic;
  });
  const available = source.filter(
    (q) =>
      topic === 'mistakes' ||
      q.level ===
        (source.some((item) => item.level === level)
          ? level
          : Object.keys(levels).find((value) => source.some((item) => item.level === value))),
  );
  const countLimit =
    topic === 'mistakes'
      ? available.length
      : new Set(available.map((item) => item.familyId ?? item.id)).size;
  const activeCount = Math.min(Number(count), countLimit);
  const countOptions = [
    ...new Set([
      activeCount,
      ...[5, 10, 20, 50].filter((value) => value <= countLimit),
      Math.min(50, countLimit),
    ]),
  ].sort((a, b) => a - b);
  function start(list = available) {
    setRule(null);
    const items =
      list !== available || topic === 'mistakes'
        ? shuffle(list).slice(0, Number(count))
        : selectSessionExercises(list, activeCount, state.completed, allExercises);
    setSession({
      items: items.map((q) => ({
        ...q,
        options: q.options ? shuffle(q.options) : null,
      })),
      index: 0,
      wrong: [],
      correct: 0,
    });
  }
  const supports = Object.keys(levels).filter((value) => source.some((q) => q.level === value));
  const activeLevel = supports.includes(level) ? level : supports[0];
  function formatLabel(value) {
    if (value === 'write' && topic === 'history')
      return translate(language !== 'uk' ? 'Wpisz datę' : 'Вписати дату');
    if (value === 'write' && ['saved', 'vocabulary'].includes(topic))
      return translate(language !== 'uk' ? 'Wpisz słowo' : 'Вписати слово');
    return translate(levels[value]);
  }
  function switchCategory(id, target) {
    tabPreferences.current[practiceCategory] = {
      topic,
      level,
      count,
      verbId,
      historyGroup,
      historyTestType,
      historyFrom,
      historyTo,
    };
    const saved = tabPreferences.current[id];
    setTopic(saved?.topic || (id === 'grammar' ? state.topic || 'byc' : target));
    setLevel(saved?.level || 'choice');
    setCount(saved?.count || '5');
    setVerbId(saved?.verbId || '');
    setHistoryGroup(saved?.historyGroup || 'all');
    setHistoryTestType(saved?.historyTestType || 'dates');
    setHistoryFrom(saved?.historyFrom || '');
    setHistoryTo(saved?.historyTo || '');
    setCustomize(false);
  }
  function changeTopic(value) {
    setVerbId('');
    setHistoryGroup('all');
    setTopic(value);
    setLevel('choice');
    setSession(null);
  }
  const finished = session && session.index >= session.items.length;
  const focused = Boolean(session && !finished);
  useEffect(() => {
    if (!nounTrainer) onFocusChange?.(focused);
    return () => {
      if (!nounTrainer) onFocusChange?.(false);
    };
  }, [focused, nounTrainer, onFocusChange]);
  if (nounTrainer)
    return <NounTrainer onBack={() => setNounTrainer(false)} onFocusChange={onFocusChange} />;
  return (
    <>
      {!focused && (
        <Heading
          title={translate('Практика')}
          subtitle={translate(
            language !== 'uk'
              ? 'Wybierz temat i zacznij. Ustawienia możesz dopasować do siebie.'
              : 'Обери тему й починай. Налаштування можна змінити під себе.',
          )}
        />
      )}
      {!session && (
        <>
          <div
            className="practice-tabs"
            role="tablist"
            aria-label={translate(language !== 'uk' ? 'Dział ćwiczeń' : 'Розділ вправ')}
          >
            {[
              ['grammar', 'Gramatyka', 'Граматика', 'all'],
              ['karta', 'Karta Polaka', 'Карта поляка', 'history'],
              ['words', 'Słownictwo', 'Словник', 'vocabulary'],
              ['review', 'Moje błędy', 'Мої помилки', 'mistakes'],
            ]
              .filter(([id]) =>
                track === 'karta' ? ['karta', 'review'].includes(id) : id !== 'karta',
              )
              .map(([id, pl, uk, target]) => (
                <button
                  key={id}
                  id={`practice-tab-${id}`}
                  role="tab"
                  aria-selected={practiceCategory === id}
                  aria-controls="practice-panel"
                  tabIndex={practiceCategory === id ? 0 : -1}
                  onClick={() => switchCategory(id, target)}
                  onKeyDown={(event) => {
                    const buttons = [
                      ...event.currentTarget.parentElement.querySelectorAll('[role="tab"]'),
                    ];
                    const index = buttons.indexOf(event.currentTarget);
                    const next =
                      event.key === 'ArrowRight'
                        ? (index + 1) % buttons.length
                        : event.key === 'ArrowLeft'
                          ? (index + buttons.length - 1) % buttons.length
                          : event.key === 'Home'
                            ? 0
                            : event.key === 'End'
                              ? buttons.length - 1
                              : null;
                    if (next !== null) {
                      event.preventDefault();
                      buttons[next].focus();
                      buttons[next].click();
                    }
                  }}
                >
                  {translate(language !== 'uk' ? pl : uk)}
                </button>
              ))}
          </div>
          <section
            id="practice-panel"
            role="tabpanel"
            aria-labelledby={`practice-tab-${practiceCategory}`}
          >
            <div className={`practice-config practice-simple ${customize ? 'is-customized' : ''}`}>
              <div>
                <label className="form-label" htmlFor="practice-topic">
                  {translate('Тема')}
                </label>
                <select
                  id="practice-topic"
                  className="form-select"
                  value={topic}
                  onChange={(e) =>
                    e.target.value === 'noun-trainer'
                      ? setNounTrainer(true)
                      : changeTopic(e.target.value)
                  }
                >
                  {practiceCategory === 'review' && (
                    <option value="mistakes">
                      {translate(
                        language !== 'uk' ? 'Błędy z tej ścieżki' : 'Помилки з цього напряму',
                      )}
                    </option>
                  )}
                  {practiceCategory === 'grammar' && (
                    <>
                      <option value="all">{translate('Уся граматика')}</option>
                      <option value="noun-trainer">
                        {translate(
                          language !== 'uk'
                            ? 'Trener odmiany rzeczowników'
                            : 'Тренажер відмінювання іменників',
                        )}
                      </option>
                      <option value="cases">{translate('Змішані відмінки')}</option>
                      <option value="mistakes">
                        {translate('Мої помилки (')}
                        {state.mistakes.filter((id) => allIds.has(id)).length})
                      </option>
                      <optgroup label={translate('Граматика')}>
                        {topics.map((t) => (
                          <option key={t.id} value={t.id}>
                            {translate(t.title)}
                          </option>
                        ))}
                      </optgroup>
                    </>
                  )}
                  {practiceCategory === 'karta' && (
                    <optgroup label={translate('Карта поляка')}>
                      <option value="history">{translate('Дати й події')}</option>
                      <option value="culture">{translate('Культура та традиції')}</option>
                    </optgroup>
                  )}
                  {practiceCategory === 'words' && (
                    <optgroup label={translate('Словник')}>
                      <option value="vocabulary">{translate('Слова з текстів')}</option>
                      <option value="saved">{translate('Збережені слова')}</option>
                    </optgroup>
                  )}
                </select>
              </div>
              {topic === 'verb-tables' && (
                <div>
                  <label className="form-label" htmlFor="practice-verb">
                    {translate('Дієслово')}
                  </label>
                  <select
                    id="practice-verb"
                    className="form-select"
                    value={verbId}
                    onChange={(event) => setVerbId(event.target.value)}
                  >
                    <option value="">{translate('Усі дієслова')}</option>
                    {content.verbs.map((verb) => (
                      <option key={verb.id} value={verb.id}>
                        {verb.infinitive}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {topic === 'history' && (
                <>
                  <div>
                    <label className="form-label" htmlFor="practice-history-type">
                      {translate('Тип тесту')}
                    </label>
                    <select
                      id="practice-history-type"
                      className="form-select"
                      value={historyTestType}
                      onChange={(event) => {
                        setHistoryTestType(event.target.value);
                        setLevel('choice');
                      }}
                    >
                      <option value="dates">{translate('Дати')}</option>
                      <option value="context">{translate('Питання про події')}</option>
                    </select>
                  </div>
                  <div className="practice-advanced">
                    <label className="form-label" htmlFor="practice-history-from">
                      {translate('Рік від')}
                    </label>
                    <select
                      id="practice-history-from"
                      className="form-select"
                      value={historyFrom}
                      onChange={(event) => setHistoryFrom(event.target.value)}
                    >
                      <option value="">{translate('Без обмежень')}</option>
                      {historyYears.map(({ year, description }) => (
                        <option key={year} value={year}>
                          {year} - {description}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="practice-advanced">
                    <label className="form-label" htmlFor="practice-history-to">
                      {translate('Рік до')}
                    </label>
                    <select
                      id="practice-history-to"
                      className="form-select"
                      value={historyTo}
                      onChange={(event) => setHistoryTo(event.target.value)}
                    >
                      <option value="">{translate('Без обмежень')}</option>
                      {historyYears.map(({ year, description }) => (
                        <option key={year} value={year}>
                          {year} - {description}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="practice-advanced">
                    <label className="form-label" htmlFor="practice-history-group">
                      {translate('Набір дат')}
                    </label>
                    <select
                      id="practice-history-group"
                      className="form-select"
                      value={historyGroup}
                      onChange={(event) => setHistoryGroup(event.target.value)}
                    >
                      {historyGroups.map(([id, label]) => (
                        <option key={id} value={id}>
                          {translate(label)}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              {topic !== 'mistakes' && (
                <fieldset className="practice-advanced practice-formats">
                  <legend>
                    {translate(language !== 'uk' ? 'Sposób odpowiedzi' : 'Спосіб відповіді')}
                  </legend>
                  {supports.map((value) => (
                    <label key={value} className="practice-format-option">
                      <input
                        type="radio"
                        name="answer-format"
                        value={value}
                        checked={value === activeLevel}
                        onChange={() => setLevel(value)}
                      />
                      <span>
                        <strong>{formatLabel(value)}</strong>
                        <small>
                          {value === 'choice'
                            ? translate(
                                language !== 'uk'
                                  ? 'Wybierz jedną z podanych odpowiedzi.'
                                  : 'Обери одну із запропонованих відповідей.',
                              )
                            : value === 'identify'
                              ? translate(
                                  language !== 'uk'
                                    ? 'Rozpoznaj przypadek słowa w zdaniu.'
                                    : 'Визнач відмінок слова в реченні.',
                                )
                              : value === 'sentence'
                                ? translate(
                                    language !== 'uk'
                                      ? 'Napisz zdanie i porównaj je z odpowiedzią wzorcową.'
                                      : 'Напиши речення й порівняй зі зразком.',
                                  )
                                : translate(
                                    language !== 'uk'
                                      ? 'Wpisz odpowiedź samodzielnie.'
                                      : 'Впиши відповідь самостійно.',
                                  )}
                        </small>
                      </span>
                    </label>
                  ))}
                </fieldset>
              )}
              <div className="practice-advanced">
                <label className="form-label" htmlFor="practice-count">
                  {translate('Завдань у сесії')}
                </label>
                <select
                  id="practice-count"
                  className="form-select"
                  value={activeCount}
                  disabled={!countLimit}
                  onChange={(e) => setCount(e.target.value)}
                >
                  {countOptions.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              className="btn btn-link px-0 my-2"
              aria-expanded={customize}
              onClick={() => setCustomize((value) => !value)}
            >
              <Settings size={16} />{' '}
              {translate(language !== 'uk' ? 'Ustawienia sesji' : 'Налаштування сесії')}
            </button>
            {topic === 'history' && !validHistoryRange(historyFrom, historyTo) && (
              <p className="text-danger" role="alert">
                {translate('Вкажи коректні роки: початок не може бути пізніше кінця.')}
              </p>
            )}
            <p className="small text-secondary session-summary">
              {activeCount} {translate(language !== 'uk' ? 'zadań' : 'завдань')} ·{' '}
              {topic === 'mistakes'
                ? translate(language !== 'uk' ? 'Błędy z tej ścieżki' : 'Помилки з цього напряму')
                : formatLabel(activeLevel)}
              {topic === 'history' && (
                <>
                  {' '}
                  · {translate(historyGroups.find(([id]) => id === historyGroup)?.[1])} ·{' '}
                  {historyFrom || '…'}–{historyTo || '…'}
                </>
              )}
              {['vocabulary', 'saved'].includes(topic) && (
                <>
                  {' '}
                  ·{' '}
                  {topic === 'saved'
                    ? translate(
                        language !== 'uk' ? 'Wszystkie zapisane słowa' : 'Усі збережені слова',
                      )
                    : translate(language !== 'uk' ? 'Wszystkie słowa' : 'Усі слова')}
                </>
              )}
            </p>
            <div className="session-start">
              <button
                className="btn btn-primary"
                disabled={
                  !available.length ||
                  (topic === 'history' && !validHistoryRange(historyFrom, historyTo))
                }
                onClick={() => start()}
              >
                {translate('Почати сесію ')}
                <ArrowRight size={17} />
              </button>
            </div>
            {!available.length && (
              <div className="empty-state">
                <CheckCircle2 size={30} />
                <h2>
                  {topic === 'mistakes'
                    ? translate('Немає помилок для повторення')
                    : translate('Поки немає завдань')}
                </h2>
                <p className="text-secondary">
                  {topic === 'saved'
                    ? translate('Познач слова зірочкою у словнику.')
                    : translate('Обери іншу тему або пройди нову вправу.')}
                </p>
              </div>
            )}
          </section>
          <details className="practice-guide">
            <summary>
              {translate(
                language !== 'uk'
                  ? 'Jak działają formy odpowiedzi?'
                  : 'Як працюють формати відповідей?',
              )}
            </summary>
            <h2>{translate('Від впізнавання до власного речення')}</h2>
            <div className="level-list">
              <div>
                <span>01</span>
                <strong>{translate('Вибір відповіді')}</strong>
                <p>
                  {translate(
                    language !== 'uk'
                      ? 'Wybierz poprawną formę spośród dostępnych odpowiedzi.'
                      : 'Вибери правильну форму серед запропонованих відповідей.',
                  )}
                </p>
              </div>
              <div>
                <span>02</span>
                <strong>{translate('Вписати форму')}</strong>
                <p>{translate('Пригадай закінчення без готових відповідей.')}</p>
              </div>
              <div>
                <span>03</span>
                <strong>{translate('Написати речення')}</strong>
                <p>{translate('Переклади українське речення польською.')}</p>
              </div>
            </div>
          </details>
        </>
      )}
      {session && !finished && (
        <Quiz
          key={`${session.index}-${session.items[session.index]?.id}`}
          item={session.items[session.index]}
          index={session.index}
          total={session.items.length}
          mixedCases={isMixedCaseSession(session.items, topics)}
          onRule={setRule}
          exit={() => setSession(null)}
          checked={(item, correct) =>
            update((s) => ({
              ...s,
              completed: recordCompleted(s.completed, item.id),
              mistakes: correct
                ? s.mistakes.filter((id) => id !== item.id)
                : [...new Set([...s.mistakes, item.id])],
            }))
          }
          next={(correct) => setSession((s) => advanceSession(s, session.index, correct))}
        />
      )}{' '}
      {finished && (
        <div className="result-panel">
          <CheckCircle2 size={38} className="text-success" />
          <h2>{translate('Сесію завершено')}</h2>
          <p className="result-score">
            {session.correct} <span>/ {session.items.length}</span>
          </p>
          <p className="text-secondary">
            {session.wrong.length
              ? translate(`${session.wrong.length} завдань можна повторити.`)
              : translate('Усі відповіді правильні.')}
          </p>
          {session.wrong.length > 0 && (
            <details className="review-list">
              <summary>
                {translate(
                  language !== 'uk'
                    ? 'Zobacz odpowiedzi do powtórki'
                    : 'Переглянути відповіді для повторення',
                )}
              </summary>
              {session.wrong.map((q) => (
                <div key={q.id}>
                  <span>{localizeExercise(q, language, content).prompt}</span>
                  <strong lang="pl">{q.answers[0]}</strong>
                </div>
              ))}
            </details>
          )}
          <div className="d-flex flex-wrap justify-content-center gap-2">
            {session.wrong.length === 0 && (
              <button className="btn btn-primary" onClick={() => start()}>
                {translate(language !== 'uk' ? 'Ćwicz dalej' : 'Продовжити практику')}{' '}
                <ArrowRight size={17} />
              </button>
            )}
            {topics.some((t) => t.id === topic) && (
              <a className="btn btn-outline-secondary" href={routeUrl(`grammar/${topic}`)}>
                {translate(language !== 'uk' ? 'Wróć do lekcji' : 'Повернутися до уроку')}
              </a>
            )}
            {session.wrong.length > 0 && (
              <button className="btn btn-primary" onClick={() => start(session.wrong)}>
                <RotateCcw size={17} />
                {translate(' Повторити помилки')}
              </button>
            )}
            <button className="btn btn-outline-secondary" onClick={() => setSession(null)}>
              {translate('До налаштувань сесії')}
            </button>
          </div>
        </div>
      )}
      {rule && <RuleDialog topic={rule} close={() => setRule(null)} />}
    </>
  );
}
function Quiz({ item, index, total, checked, next, exit, onRule, mixedCases }) {
  const language = useLanguage();
  const displayItem = localizeExercise(item, language, content);
  const [value, setValue] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [needsSelfReview, setNeedsSelfReview] = useState(false);
  const reviewRecorded = useRef(false);
  const input = useRef();
  const nextButton = useRef();
  const submitted = useRef(false);
  const topic = topics.find((t) => t.id === item.topic);
  const historyEntry =
    item.topic === 'history'
      ? history.find((entry) => entry.id === (item.sourceEntryId || item.familyId))
      : null;
  const hideCase = mixedCases && feedback === null && topic?.group === 'Відмінки';
  const questionPrompt =
    mixedCases && feedback === null ? withoutCaseHints(displayItem.prompt) : displayItem.prompt;
  useEffect(() => {
    if (!item.options) input.current?.focus();
  }, [item]);
  useEffect(() => {
    if (feedback !== null) nextButton.current?.focus();
  }, [feedback]);
  function submit(e) {
    e.preventDefault();
    if (!value.trim() || submitted.current || e.nativeEvent?.isComposing) return;
    submitted.current = true;
    const correct = checkAnswer(value, item.answers);
    setFeedback(correct);
    if (item.level === 'sentence' && !correct) setNeedsSelfReview(true);
    else checked(item, correct);
  }
  function reviewSentence(correct) {
    if (reviewRecorded.current) return;
    reviewRecorded.current = true;
    checked(item, correct);
    setFeedback(correct);
    setNeedsSelfReview(false);
  }
  function addLetter(letter) {
    const el = input.current;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    setValue(value.slice(0, start) + letter + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 1, start + 1);
    });
  }
  return (
    <div className="quiz-panel">
      <div className="quiz-top">
        <span className="text-secondary">
          {translate('Завдання ')}
          {index + 1}
          {translate(' з ')}
          {total}
        </span>
        <IconButton
          icon={X}
          label={translate(
            language !== 'uk' ? 'Wróć do ustawień sesji' : 'Повернутися до налаштувань сесії',
          )}
          onClick={exit}
        />
      </div>
      <div
        className="progress mb-4"
        role="progressbar"
        aria-label={translate('Поточна сесія')}
        aria-valuenow={index}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <div
          className="progress-bar"
          style={{
            width: `${(index / total) * 100}%`,
          }}
        />
      </div>
      <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
        <span className="badge text-bg-light">
          {(hideCase ? translate('Змішані вправи') : translate(topic?.title)) ||
            (item.topic === 'history'
              ? translate('Дати й події')
              : item.topic === 'culture'
                ? translate('Культура')
                : translate('Словник'))}
        </span>
        <span className="small text-secondary">{translate(levels[item.level])}</span>
        {historyEntry && (
          <HistoryEventTooltip
            label={translate('Докладніше про подію')}
            entryId={historyEntry.id}
            language={language}
          />
        )}
      </div>
      <h2
        className="question"
        lang={
          item.topic === 'vocabulary' && language === 'be'
            ? 'be'
            : ['sentence', 'vocabulary'].includes(item.level) || item.topic === 'vocabulary'
              ? 'uk'
              : 'pl'
        }
      >
        {item.level === 'identify'
          ? (() => {
              const offset = questionPrompt.indexOf(item.targetWord);
              return (
                <>
                  {questionPrompt.slice(0, offset)}
                  <mark>{item.targetWord}</mark>
                  {questionPrompt.slice(offset + item.targetWord.length)}
                </>
              );
            })()
          : questionPrompt}
      </h2>
      {item.level === 'identify' && (
        <p className="text-secondary">{translate('У якому відмінку виділене слово?')}</p>
      )}
      {item.level === 'sentence' && (
        <p className="text-secondary">
          {translate(
            language !== 'uk'
              ? 'Przetłumacz na polski. Sprawdzamy zapisane warianty; inną odpowiedź porównasz ze wzorem i ocenisz samodzielnie.'
              : 'Переклади польською. Перевіряємо збережені варіанти; іншу відповідь можна порівняти зі зразком і оцінити самостійно.',
          )}
        </p>
      )}
      <form onSubmit={submit}>
        {item.options ? (
          <fieldset disabled={feedback !== null} className="answer-options">
            <legend className="visually-hidden">{translate('Вибери відповідь')}</legend>
            {item.options.map((option, i) => (
              <label
                key={option}
                className={`answer-option ${value === option ? 'selected' : ''} ${feedback !== null && checkAnswer(option, item.answers) ? 'correct' : ''}`}
              >
                <input
                  type="radio"
                  name="answer"
                  value={option}
                  checked={value === option}
                  onChange={(e) => setValue(e.target.value)}
                />
                <span className="option-number">{i + 1}</span>
                <span lang="pl">{option}</span>
                {feedback !== null && checkAnswer(option, item.answers) && <Check size={19} />}
              </label>
            ))}
          </fieldset>
        ) : (
          <>
            <label className="form-label small" htmlFor="written-answer">
              {item.topic === 'history' && item.historyTestType !== 'context'
                ? translate('Дата')
                : translate('Твоя відповідь польською')}
            </label>
            <input
              ref={input}
              id="written-answer"
              className="form-control form-control-lg"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={feedback !== null}
              autoComplete="off"
              spellCheck={false}
              lang="pl"
              inputMode={
                item.topic === 'history' && /^\d+$/.test(item.answers[0]) ? 'numeric' : 'text'
              }
            />
            {!(item.topic === 'history' && /^\d+$/.test(item.answers[0])) && (
              <div className="diacritics" aria-label={translate('Польські літери')}>
                {'ąćęłńóśźż'.split('').map((l) => (
                  <button
                    type="button"
                    className="btn btn-light"
                    key={l}
                    disabled={feedback !== null}
                    onClick={() => addLetter(l)}
                    aria-label={translate(`Вставити ${l}`)}
                  >
                    {l}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {feedback === null && (
          <button className="btn btn-primary mt-4" disabled={!value.trim()} type="submit">
            {translate('Перевірити ')}
            <Check size={18} />
          </button>
        )}
      </form>
      {feedback !== null && (
        <div className={`answer-feedback ${feedback ? 'is-correct' : 'is-wrong'}`} role="status">
          <div className="d-flex align-items-center gap-2 mb-2">
            {feedback ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <strong>
              {needsSelfReview
                ? translate(
                    language !== 'uk'
                      ? 'Odpowiedź różni się od wzoru'
                      : 'Відповідь відрізняється від зразка',
                  )
                : feedback
                  ? translate('Правильно')
                  : translate('Спробуй запам’ятати')}
            </strong>
          </div>
          {!feedback && (
            <p className="mb-2">
              {item.level === 'sentence'
                ? translate(language !== 'uk' ? 'Przykładowa odpowiedź: ' : 'Зразок відповіді: ')
                : translate('Правильна відповідь: ')}
              <strong lang="pl">{item.answers[0]}</strong>
            </p>
          )}
          <p
            className="mb-0"
            lang={
              item.topic === 'vocabulary' && language === 'be' ? 'be' : contentLanguage(language)
            }
          >
            {displayItem.explanation}
          </p>
          {item.topic === 'culture' && item.source && (
            <a
              className="small d-inline-block mt-2"
              href={item.source}
              target="_blank"
              rel="noreferrer"
            >
              {translate(language !== 'uk' ? 'Źródło' : 'Джерело')}{' '}
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
          {!feedback && item.level === 'sentence' && (
            <p className="small mt-2 mb-0">
              {translate(
                'Показано навчальний зразок; інший природний переклад теж може бути правильним. Автоперевірка приймає лише передбачені варіанти.',
              )}
            </p>
          )}
        </div>
      )}
      {needsSelfReview && (
        <div className="sentence-self-review">
          <p>
            {translate(
              language !== 'uk'
                ? 'Porównaj znaczenie i formy gramatyczne. Jak oceniasz swoją odpowiedź?'
                : 'Порівняй значення й граматичні форми. Як оцінюєш свою відповідь?',
            )}
          </p>
          <button className="btn btn-outline-success me-2" onClick={() => reviewSentence(true)}>
            {translate(
              language !== 'uk' ? 'Moja odpowiedź jest poprawna' : 'Моя відповідь правильна',
            )}
          </button>
          <button className="btn btn-outline-secondary" onClick={() => reviewSentence(false)}>
            {translate(language !== 'uk' ? 'Chcę powtórzyć' : 'Хочу повторити')}
          </button>
        </div>
      )}
      {item.attribution && (
        <p className="small text-secondary mt-3 exercise-attribution">
          <a href={item.attribution.url} target="_blank" rel="noreferrer">
            {translate('\n            Wikibooks: ')}
            {item.attribution.title}
          </a>
          {' · '}
          <a href={item.attribution.authorsUrl} target="_blank" rel="noreferrer">
            {item.attribution.authors}
          </a>
          {' · '}
          <a href={item.attribution.licenseUrl} target="_blank" rel="noreferrer">
            {item.attribution.license}
          </a>
          {' · '}
          {translate('Адаптовано: пропуски, варіанти відповідей і український переклад.')}
        </p>
      )}
      <div className="quiz-bottom">
        {topic && !hideCase && (
          <button
            className="btn btn-link p-0"
            onClick={() => onRule(item.verbId ? { ...topic, selectedVerbId: item.verbId } : topic)}
          >
            <BookOpen size={17} />
            {translate(' Відкрити правило')}
          </button>
        )}
        {feedback !== null && !needsSelfReview && (
          <button
            ref={nextButton}
            className="btn btn-primary ms-auto"
            onClick={() => next(feedback)}
          >
            {index + 1 === total ? translate('Результат') : translate('Далі')}
            <ArrowRight size={17} />
          </button>
        )}
      </div>
    </div>
  );
}
function HistoryPagination({ page, count, total, onChange }) {
  return (
    <nav
      className="d-flex align-items-center gap-3 my-3"
      aria-label={translate('Сторінки матеріалів')}
    >
      <button
        type="button"
        className="btn btn-outline-secondary btn-sm"
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
        aria-label={translate('Попередня сторінка')}
        title={translate('Попередня сторінка')}
      >
        <ChevronLeft size={18} />
      </button>
      <span className="small text-secondary">
        {page + 1} / {count} · {translate('Події')}: {total}
      </span>
      <button
        type="button"
        className="btn btn-outline-secondary btn-sm"
        disabled={page + 1 === count}
        onClick={() => onChange(page + 1)}
        aria-label={translate('Наступна сторінка')}
        title={translate('Наступна сторінка')}
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}

function Karta({ practice, routePath, navigate }) {
  const language = useLanguage();
  const historyEntries = history.map((entry) => localizeHistory(entry, language, content));
  const interviewEntries = interview.map((entry) => localizeInterview(entry, language, content));
  const parts = routePath.split('/');
  const [tab, setTab] = useState(
    ['history', 'interview', 'culture'].includes(parts[1]) ? parts[1] : 'history',
  );
  const section = parts[2] || '';
  const chapterTitles = {
    personal: ['O mnie i mojej rodzinie', 'Про мене та мою родину'],
    symbols: ['Symbole i geografia Polski', 'Символи та географія Польщі'],
    traditions: ['Tradycje i święta', 'Традиції та свята'],
    chronology: ['Historia Polski', 'Історія Польщі'],
    people: ['Znani Polacy i kultura', 'Відомі поляки та культура'],
  };
  const chapterTitle = translate(chapterTitles[section]?.[language !== 'uk' ? 0 : 1]);
  const [search, setSearch] = useState('');
  const [historyGroup, setHistoryGroup] = useState(
    historyGroups.some(([id]) => id === section) ? section : 'all',
  );
  const [historyPage, setHistoryPage] = useState(0);
  const historyList = useRef(null);
  const scrollAfterPagination = useRef(false);
  useEffect(() => {
    if (!scrollAfterPagination.current) return;
    scrollAfterPagination.current = false;
    historyList.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [historyPage]);
  function changeHistoryPage(page) {
    scrollAfterPagination.current = true;
    setHistoryPage(page);
  }
  const matchingHistory = historyEntries.filter(
    (entry) =>
      (historyGroup === 'all' || entry.category === historyGroup) &&
      `${entry.year} ${entry.originalYear || ''} ${entry.title} ${entry.pl} ${entry.uk} ${entry.original} ${entry.originalUk || ''}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const historyPageCount = Math.max(1, Math.ceil(matchingHistory.length / 20));
  const activeHistoryPage = Math.min(historyPage, historyPageCount - 1);
  const visibleHistory = matchingHistory.slice(
    activeHistoryPage * 20,
    (activeHistoryPage + 1) * 20,
  );
  return (
    <>
      <Heading
        title={
          chapterTitle ||
          (parts[1] === 'interview'
            ? translate(language !== 'uk' ? 'Przygotowanie do rozmowy' : 'Підготовка до співбесіди')
            : translate('Матеріали'))
        }
        subtitle={translate('Історія, традиції та підготовка до розмови польською.')}
      />
      <div className="section-tabs" role="group" aria-label={translate('Матеріали Карти поляка')}>
        {[
          ['history', translate('Історія')],
          ['interview', translate('Співбесіда')],
          ['culture', translate('Культура і традиції')],
        ].map(([id, title]) => (
          <button
            aria-pressed={tab === id}
            className={`btn ${tab === id ? 'btn-primary' : 'btn-outline-secondary'}`}
            key={id}
            onClick={() => {
              navigate(`karta/${id}`);
            }}
          >
            {translate(title)}
          </button>
        ))}
      </div>
      {tab === 'history' && (
        <>
          <div className="history-toolbar">
            <label className="history-search">
              <span className="form-label small">
                {translate(language !== 'uk' ? 'Szukaj wydarzenia' : 'Знайти подію')}
              </span>
              <span className="search-field">
                <Search size={17} />
                <input
                  className="form-control"
                  placeholder={translate('Дата або подія…')}
                  aria-label={translate('Знайти історичну подію')}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setHistoryPage(0);
                  }}
                />
              </span>
            </label>
            <label>
              <span className="form-label small">{translate('Набір дат')}</span>
              <select
                className="form-select"
                value={historyGroup}
                onChange={(event) => {
                  setHistoryGroup(event.target.value);
                  setHistoryPage(0);
                }}
                aria-label={translate('Набір дат')}
              >
                {historyGroups.map(([id, label]) => (
                  <option key={id} value={id}>
                    {translate(label)}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="btn btn-primary"
              onClick={() => practice('history', '', historyGroup)}
            >
              {translate(language !== 'uk' ? 'Ćwicz daty' : 'Практикувати дати')}
              <ArrowRight size={17} />
            </button>
          </div>
          <HistoryPagination
            page={activeHistoryPage}
            count={historyPageCount}
            total={matchingHistory.length}
            onChange={changeHistoryPage}
          />
          <div className="history-list history-timeline" ref={historyList}>
            {visibleHistory.map((h) => (
              <details className="history-item" key={h.id} name="history-event">
                <summary className="history-event-summary">
                  <span className={`history-year ${h.year.length > 4 ? 'is-long' : ''}`}>
                    {h.originalYear || h.year}
                    {h.date && <span lang="pl">{h.date.replace(` ${h.year}`, '')}</span>}
                  </span>
                  <h2 lang="pl">{h.title}</h2>
                </summary>
                <div className="history-event-detail">
                  <h3 className="h6 text-secondary">{translate('Опис події')}</h3>
                  <p className="history-polish" lang="pl">
                    {h.original || h.pl}
                  </p>
                  <details>
                    <summary>
                      {translate(
                        h.originalUk ? 'Переклад оригіналу українською' : 'Український переклад',
                      )}
                    </summary>
                    <p className="mt-2" lang="uk">
                      {h.originalUk || h.uk}
                    </p>
                  </details>
                  {h.original && (
                    <details>
                      <summary>{translate('Спрощений текст · повний зміст')}</summary>
                      <p lang="pl" className="mt-2 simplified-text">
                        {h.pl}
                      </p>
                      <details className="mb-3">
                        <summary>{translate('Український переклад')}</summary>
                        <p className="mt-2" lang="uk">
                          {h.uk}
                        </p>
                      </details>
                    </details>
                  )}
                  <HistoryBackground entryId={h.id} />
                </div>
              </details>
            ))}
          </div>
          <HistoryPagination
            page={activeHistoryPage}
            count={historyPageCount}
            total={matchingHistory.length}
            onChange={changeHistoryPage}
          />
          {!matchingHistory.length && (
            <p className="empty-state text-secondary">{translate('Подій не знайдено.')}</p>
          )}
        </>
      )}
      {tab === 'interview' && (
        <>
          <div className="info-line">
            <BookOpen size={19} />
            <p>
              {translate(
                'Потренуй відповідь уголос, а потім відкрий приклад. Особисті відповіді заповнюй власними відомостями.',
              )}
            </p>
          </div>
          <div className="interview-list">
            {interviewEntries
              .filter((q) => section !== 'personal' || q.category === 'Про себе')
              .map((q, i) => (
                <article key={q.id}>
                  <div className="small text-secondary mb-2">
                    {String(i + 1).padStart(2, '0')} · {translate(q.category)}
                  </div>
                  <h2 lang="pl">{q.q}</h2>
                  {language === 'uk' ? (
                    <p className="text-secondary" lang="uk">
                      {q.uk}
                    </p>
                  ) : (
                    <details>
                      <summary>{translate('Український переклад')}</summary>
                      <p className="text-secondary" lang="uk">
                        {q.uk}
                      </p>
                    </details>
                  )}
                  <details>
                    <summary>{translate('Приклад відповіді')}</summary>
                    <p className="model-answer" lang="pl">
                      {q.answer}
                    </p>
                    <p className="small text-secondary mb-0">{q.tip}</p>
                  </details>
                </article>
              ))}
          </div>
          <a
            className="source-link mt-3"
            href={
              sources.find(([label]) => /gov|співбес|interview/i.test(label))?.[1] || sources[0][1]
            }
            target="_blank"
            rel="noreferrer"
          >
            {translate('Про співбесіду · Gov.pl ')}
            <ExternalLink size={13} />
          </a>
        </>
      )}
      {tab === 'culture' && (
        <>
          <div className="toolbar">
            <p className="mb-0 text-secondary">{translate('Символи, свята та звичаї.')}</p>
            <button className="btn btn-primary" onClick={() => practice('culture')}>
              {translate('Перевірити знання ')}
              <ArrowRight size={17} />
            </button>
          </div>
          <div className="culture-list">
            {interviewEntries
              .filter((q) =>
                (section === 'symbols'
                  ? ['Символи', 'Країна']
                  : section === 'traditions'
                    ? ['Традиції', 'Свята']
                    : ['Традиції', 'Символи', 'Свята', 'Країна']
                ).includes(q.category),
              )
              .map((q) => (
                <article key={q.id}>
                  <span className="badge text-bg-light mb-2">{translate(q.category)}</span>
                  <h2 lang="pl">{q.q}</h2>
                  <p lang="pl">{q.answer}</p>
                  <p className="small text-secondary mb-0">{q.tip}</p>
                </article>
              ))}
          </div>
        </>
      )}
    </>
  );
}
function Vocabulary({ state, update, practice, onFocusChange }) {
  const language = useLanguage();
  const wordTranslation = (word) => (language === 'be' ? belarusianVocabulary[word.base] : word.uk);
  const translationLanguage = language === 'be' ? 'be' : 'uk';
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const [filter, setFilter] = useState('all');
  const [letter, setLetter] = useState('all');
  const [page, setPage] = useState(0);
  const listRef = useRef(null);
  const [mode, setMode] = useState('list');
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [direction, setDirection] = useState('pl');
  const filteredWords = vocabulary.filter(
    (w) =>
      (kind === 'all' || w.kind === kind) &&
      (filter === 'all' ||
        (filter === 'saved' ? state.saved.includes(w.id) : !state.known.includes(w.id))) &&
      `${w.form} ${w.base} ${wordTranslation(w)}`.toLowerCase().includes(query.toLowerCase()),
  );
  const letters = [...new Set(filteredWords.map((w) => w.base[0].toLocaleUpperCase('pl')))].sort(
    (a, b) => a.localeCompare(b, 'pl'),
  );
  const words = filteredWords
    .filter((w) => letter === 'all' || w.base[0].toLocaleUpperCase('pl') === letter)
    .sort((a, b) => a.base.localeCompare(b.base, 'pl'));
  const pageCount = Math.max(1, Math.ceil(words.length / 20));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleWords = words.slice(currentPage * 20, (currentPage + 1) * 20);
  useEffect(() => {
    setPage(0);
  }, [query, kind, filter, letter]);
  function changePage(next) {
    setPage(next);
    listRef.current?.scrollIntoView({ block: 'start' });
  }
  function begin() {
    setCards(shuffle(words));
    setIndex(0);
    setRevealed(false);
    setMode('cards');
  }
  const word = cards[index];
  const focused = mode === 'cards' && Boolean(word);
  useEffect(() => {
    onFocusChange?.(focused);
    return () => onFocusChange?.(false);
  }, [focused, onFocusChange]);
  function answer(known) {
    if (!word || !revealed) return;
    if (!known) setCards((items) => [...items, word]);
    if (known)
      update((s) => ({
        ...s,
        known: [...new Set([...s.known, word.id])],
      }));
    else
      update((s) => ({
        ...s,
        known: s.known.filter((id) => id !== word.id),
      }));
    setIndex((i) => i + 1);
    setRevealed(false);
  }
  return (
    <>
      {mode === 'list' && (
        <Heading
          title={translate('Словник')}
          subtitle={translate(
            language !== 'uk' ? 'Słowa z materiałów do nauki' : 'Слова з навчальних матеріалів',
          )}
        >
          <button
            className="btn btn-primary"
            onClick={() => practice(filter === 'saved' ? 'saved' : 'vocabulary')}
          >
            {translate(
              language !== 'uk'
                ? filter === 'saved'
                  ? 'Test zapisanych słów'
                  : 'Test wszystkich słów'
                : filter === 'saved'
                  ? 'Тест збережених слів'
                  : 'Тест усіх слів',
            )}
            <ArrowRight size={17} />
          </button>
        </Heading>
      )}
      {mode === 'list' ? (
        <>
          <div className="vocab-toolbar">
            <label className="search-field">
              <Search size={17} />
              <input
                className="form-control"
                aria-label={translate('Знайти слово')}
                placeholder={translate('Польське слово або переклад…')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <select
              className="form-select"
              aria-label={translate('Частина мови')}
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="all">{translate('Усі частини мови')}</option>
              {[...new Set(vocabulary.map((w) => w.kind))].map((k) => (
                <option key={k} value={k}>
                  {translate(k)}
                </option>
              ))}
            </select>
            <select
              className="form-select"
              aria-label={translate('Відбір слів')}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">{translate('Усі слова')}</option>
              <option value="saved">{translate('Збережені')}</option>
              <option value="unknown">{translate('Ще вчу')}</option>
            </select>
            <button className="btn btn-outline-secondary" disabled={!words.length} onClick={begin}>
              <Shuffle size={17} />
              {translate(
                language !== 'uk'
                  ? 'Fiszki z wybranego zestawu'
                  : 'Картки поточного набору після фільтрації',
              )}
            </button>
          </div>
          <nav
            className="vocabulary-alphabet"
            aria-label={translate(language !== 'uk' ? 'Pierwsza litera' : 'Перша літера')}
          >
            {['all', ...letters].map((initial) => (
              <button
                key={initial}
                className={`btn ${letter === initial ? 'btn-primary' : 'btn-outline-secondary'}`}
                aria-pressed={letter === initial}
                onClick={() => {
                  setLetter(initial);
                  setPage(0);
                }}
              >
                {initial === 'all' ? translate(language !== 'uk' ? 'Wszystkie' : 'Усі') : initial}
              </button>
            ))}
          </nav>
          <div ref={listRef} className="vocabulary-results">
            <p className="small text-secondary">
              {translate('Знайдено: ')}
              {words.length}
            </p>
            {words.length ? (
              <div className="table-responsive">
                <table className="table vocabulary-table align-middle">
                  <thead>
                    <tr>
                      <th scope="col" aria-label={translate('Збереження')}></th>
                      <th scope="col">{translate('Початкова форма')}</th>
                      <th scope="col">{translate('У тексті')}</th>
                      <th scope="col">
                        {language === 'be' ? 'Па-беларуску' : translate('Українською')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleWords.map((w, wordIndex) => (
                      <Fragment key={w.id}>
                        {(wordIndex === 0 ||
                          visibleWords[wordIndex - 1].base[0].toLocaleUpperCase('pl') !==
                            w.base[0].toLocaleUpperCase('pl')) && (
                          <tr className="vocabulary-letter">
                            <th colSpan="4" scope="colgroup">
                              {w.base[0].toLocaleUpperCase('pl')}
                            </th>
                          </tr>
                        )}
                        <tr key={w.id}>
                          <td>
                            <button
                              className={`btn icon-btn save-word ${state.saved.includes(w.id) ? 'is-saved' : ''}`}
                              aria-label={`${state.saved.includes(w.id) ? translate('Прибрати зі збережених') : translate('Зберегти')}: ${w.base}`}
                              title={translate('Зберегти слово')}
                              aria-pressed={state.saved.includes(w.id)}
                              onClick={() =>
                                update((s) => ({
                                  ...s,
                                  saved: toggle(s.saved, w.id),
                                }))
                              }
                            >
                              <Star size={18} />
                            </button>
                          </td>
                          <td>
                            <strong lang="pl">{w.base}</strong>
                            <span className="word-kind">
                              {translate(w.kind)}
                              {state.known.includes(w.id) ? translate(' · вивчено') : ''}
                            </span>
                          </td>
                          <td lang="pl">{w.form}</td>
                          <td lang={translationLanguage}>{wordTranslation(w)}</td>
                        </tr>
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <Search size={28} />
                <h2>{translate('Слів не знайдено')}</h2>
                <p className="text-secondary">{translate('Зміни пошук або фільтри.')}</p>
              </div>
            )}
            {pageCount > 1 && (
              <nav
                className="vocabulary-pagination"
                aria-label={translate(language !== 'uk' ? 'Strony słownika' : 'Сторінки словника')}
              >
                <button
                  className="btn btn-outline-secondary"
                  disabled={currentPage === 0}
                  onClick={() => changePage(currentPage - 1)}
                >
                  {translate(language !== 'uk' ? 'Poprzednia' : 'Попередня')}
                </button>
                <span aria-live="polite">
                  {currentPage + 1} / {pageCount}
                </span>
                <button
                  className="btn btn-outline-secondary"
                  disabled={currentPage === pageCount - 1}
                  onClick={() => changePage(currentPage + 1)}
                >
                  {translate(language !== 'uk' ? 'Następna' : 'Наступна')}
                </button>
              </nav>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="toolbar">
            <button className="btn btn-outline-secondary" onClick={() => setMode('list')}>
              <ChevronLeft size={17} />
              {translate(' До словника')}
            </button>
            <select
              className="form-select direction-select"
              aria-label={translate('Напрямок карток')}
              value={direction}
              onChange={(e) => {
                setDirection(e.target.value);
                setRevealed(false);
              }}
            >
              <option value="pl">
                {language === 'be' ? 'Польская → беларуская' : translate('Польська → українська')}
              </option>
              <option value="uk">
                {language === 'be' ? 'Беларуская → польская' : translate('Українська → польська')}
              </option>
            </select>
          </div>
          {word ? (
            <div className="flashcard">
              <div className="small text-secondary">
                {translate('Картка ')}
                {index + 1}
                {translate(' з ')}
                {cards.length}
              </div>
              <span className="badge text-bg-light mt-3">{translate(word.kind)}</span>
              <h2 lang={direction === 'pl' ? 'pl' : translationLanguage}>
                {direction === 'pl' ? word.base : wordTranslation(word)}
              </h2>
              {revealed ? (
                <>
                  <p
                    className="flash-answer"
                    lang={direction === 'pl' ? translationLanguage : 'pl'}
                  >
                    {direction === 'pl' ? wordTranslation(word) : word.base}
                  </p>
                  <p className="small text-secondary">
                    {translate('У тексті: ')}
                    <span lang="pl">{word.form}</span>
                  </p>
                  <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
                    <button className="btn btn-outline-secondary" onClick={() => answer(false)}>
                      <RotateCcw size={17} />
                      {translate(' Ще вчу')}
                    </button>
                    <button className="btn btn-primary" onClick={() => answer(true)}>
                      <Check size={17} />
                      {translate(' Знаю')}
                    </button>
                  </div>
                </>
              ) : (
                <button className="btn btn-primary mt-4" onClick={() => setRevealed(true)}>
                  <Eye size={17} />
                  {translate(' Показати переклад')}
                </button>
              )}
            </div>
          ) : (
            <div className="result-panel">
              <CheckCircle2 size={36} className="text-success" />
              <h2>{translate('Картки завершено')}</h2>
              <p className="text-secondary">
                {translate('Переглянуто: ')}
                {cards.length}
              </p>
              <button className="btn btn-primary" onClick={() => setMode('list')}>
                {translate('До словника')}
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
function SettingsPage({ state, update, warning }) {
  const language = useLanguage();
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [confirm, setConfirm] = useState(false);
  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `polski-praktyka-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const importSequence = useRef(0);
  useEffect(
    () => () => {
      importSequence.current += 1;
    },
    [],
  );
  async function importBackup(e) {
    const input = e.target;
    const file = input.files[0];
    const sequence = ++importSequence.current;
    if (!file) return;
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('Backup exceeds size limit');
      const data = validateBackup(JSON.parse(await file.text()), content);
      if (sequence !== importSequence.current) return;
      update((current) => ({
        ...data,
        lastView: current.lastView,
      }));
      setMessage('Резервну копію відновлено.');
      setError(false);
    } catch {
      if (sequence !== importSequence.current) return;
      setMessage(
        'Не вдалося імпортувати копію. Перевір формат JSON, версію та розмір файлу (до 2 МБ).',
      );
      setError(true);
    } finally {
      if (sequence === importSequence.current) input.value = '';
    }
  }
  return (
    <>
      <Heading
        title={translate('Налаштування')}
        subtitle={translate('Твої навчальні дані та резервні копії.')}
      />
      <div className="settings-section">
        {language === 'be' && (
          <p className="text-secondary">
            Інтэрфейс даступны па-беларуску. Матэрыялы без беларускага перакладу паказваюцца
            па-польску; украінскія пераклады пазначаныя асобна.
          </p>
        )}
        <h2>{translate('Збереження у браузері')}</h2>
        <p className="text-secondary">
          {translate(
            'Зберігаються остання тема, збережені й вивчені слова, помилки та історія виконаних вправ. Дані залишаються в цьому браузері й не надсилаються на сервер. Видалення даних сайту також видалить збереження.',
          )}
        </p>
        <dl className="storage-stats">
          <div>
            <dt>{translate('Збережені слова')}</dt>
            <dd>{state.saved.length}</dd>
          </div>
          <div>
            <dt>{translate('Вивчені слова')}</dt>
            <dd>{state.known.length}</dd>
          </div>
          <div>
            <dt>{translate('Помилки')}</dt>
            <dd>{state.mistakes.length}</dd>
          </div>
          <div>
            <dt>{translate('Виконані вправи')}</dt>
            <dd>{state.completed.length}</dd>
          </div>
        </dl>
        {warning && <div className="alert alert-warning">{translate(warning)}</div>}
        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={exportBackup}>
            <Download size={17} />
            {translate(' Експорт копії')}
          </button>
          <label className="btn btn-outline-secondary import-label">
            <Upload size={17} />
            {translate(' Імпорт копії')}
            <input type="file" accept="application/json,.json" onChange={importBackup} />
          </label>
        </div>
        <p className="small text-secondary mt-2">
          {translate('Імпорт замінить поточні навчальні дані даними з файлу.')}
        </p>
        {message && (
          <div className={`alert ${error ? 'alert-danger' : 'alert-success'}`} role="status">
            {translate(message)}
          </div>
        )}
      </div>
      <p className="small text-secondary">
        {translate(
          language !== 'uk'
            ? 'Kopia i lista „Moje błędy” obejmują zwykłe ćwiczenia. Trener odmiany rzeczowników zapisuje wyniki osobno w tym urządzeniu; te wyniki nie są częścią tej kopii ani tej listy.'
            : 'Резервна копія та список «Мої помилки» охоплюють звичайні вправи. Тренажер відмінювання іменників зберігає результати окремо на цьому пристрої; ці результати не входять до цієї копії або списку.',
        )}
      </p>
      <div className="settings-section">
        <h2>{translate('Повторення помилок')}</h2>
        <p className="text-secondary">
          {translate('Правильна відповідь у повторній вправі прибирає її зі списку помилок.')}
        </p>
        {confirm ? (
          <div className="d-flex gap-2 flex-wrap align-items-center">
            <span>{translate('Очистити список помилок?')}</span>
            <button
              className="btn btn-danger"
              onClick={() => {
                update((s) => ({
                  ...s,
                  mistakes: [],
                }));
                setConfirm(false);
              }}
            >
              {translate('Очистити')}
            </button>
            <button className="btn btn-outline-secondary" onClick={() => setConfirm(false)}>
              {translate('Скасувати')}
            </button>
          </div>
        ) : (
          <button
            className="btn btn-outline-danger"
            disabled={!state.mistakes.length}
            onClick={() => setConfirm(true)}
          >
            <RotateCcw size={17} />
            {translate(' Очистити помилки')}
          </button>
        )}
      </div>
      <div className="settings-section">
        <h2>{translate('Джерела навчальних матеріалів')}</h2>
        <ul className="source-list">
          {sources.map(([label, url]) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer">
                {localizeSource(label, language, content)} <ExternalLink size={13} />
              </a>
            </li>
          ))}
        </ul>
        <p className="small text-secondary">
          {translate(
            'Історичні події мають окремі посилання на джерела. Адаптовані вправи з Wikibooks містять посилання на авторів і ліцензію CC BY-SA 4.0. Приклади співбесіди є тренувальними, а не офіційним переліком питань.',
          )}
        </p>
      </div>
    </>
  );
}
function App() {
  const language = useLanguage();
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const initial = useMemo(() => {
    try {
      return readState(window.localStorage, content);
    } catch {
      return readState(
        {
          getItem: () => {
            throw new Error();
          },
        },
        content,
      );
    }
  }, []);
  const [state, update] = useState(initial.state);
  const [warning, setWarning] = useState(initial.warning);
  const routeFromLocation = () => currentRoute().split('/')[0];
  const [view, setView] = useState(routeFromLocation);
  useEffect(() => {
    try {
      localStorage.setItem('polski-praktyka:visited', '1');
    } catch {
      // Navigation still works when browser storage is unavailable.
    }
  }, []);
  const [routePath, setRoutePath] = useState(() => currentRoute());
  useEffect(() => {
    const meta = pageMetadata(routePath);
    document.title = meta.title;
    const canonical = `https://siril-o.github.io/learn-polish-min/${routePath === 'about' ? '' : routeUrl(routePath).replace(import.meta.env.BASE_URL, '')}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
    let robots = document.querySelector('meta[name="robots"]');
    if (!meta.indexable && !robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    if (meta.indexable) robots?.remove();
    else robots?.setAttribute('content', 'noindex,follow');
  }, [routePath, language]);

  const [selectedTrack, setSelectedTrack] = useState(() => {
    try {
      return localStorage.getItem('polski-praktyka:track') === 'karta' ? 'karta' : 'language';
    } catch {
      return 'language';
    }
  });
  const activeTrack = view.startsWith('karta')
    ? 'karta'
    : ['plan', 'grammar', 'practice', 'vocabulary'].includes(view)
      ? 'language'
      : selectedTrack;
  useEffect(() => {
    setSelectedTrack(activeTrack);
    try {
      localStorage.setItem('polski-praktyka:track', activeTrack);
    } catch {
      /* Navigation works without storage. */
    }
  }, [activeTrack]);
  const [practiceTopic, setPracticeTopic] = useState('all');
  const [practiceVerbId, setPracticeVerbId] = useState('');
  const [practiceHistoryGroup, setPracticeHistoryGroup] = useState('all');
  const [practiceKey, setPracticeKey] = useState(0);
  const [sessionFocus, setSessionFocus] = useState(false);
  const [navigationOpen, setNavigationOpen] = useState(false);
  useEffect(() => {
    setNavigationOpen(false);
  }, [view]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      setWarning(
        'Браузер не дозволив зберегти дані. Сесія працює; експортуй копію в налаштуваннях.',
      );
    }
  }, [state]);
  useEffect(() => {
    const handle = () => {
      const next = routeFromLocation();
      if (next) {
        setRoutePath(currentRoute());
        setView(next);
        update((current) => ({
          ...current,
          lastView: next === 'not-found' ? current.lastView : next,
          topic:
            next === 'grammar' && topics.some((t) => t.id === currentRoute().split('/')[1])
              ? currentRoute().split('/')[1]
              : current.topic,
        }));
      }
    };
    window.addEventListener('popstate', handle);
    window.addEventListener('app:navigate', handle);
    return () => {
      window.removeEventListener('popstate', handle);
      window.removeEventListener('app:navigate', handle);
    };
  }, []);
  function navigate(next) {
    setRoutePath(next);
    setNavigationOpen(false);
    setView(next.split('/')[0]);
    navigateRoute(next);
    update((s) => ({
      ...s,
      lastView: next.split('/')[0],
    }));
    window.scrollTo({
      top: 0,
    });
  }
  function practice(topic, verbId = '', historyGroup = 'all') {
    setPracticeHistoryGroup(historyGroup);
    setPracticeVerbId(verbId);
    setPracticeTopic(topic);
    setPracticeKey((n) => n + 1);
    navigate(['history', 'culture'].includes(topic) ? 'karta-practice' : 'practice');
  }
  const materialTitles = {
    history: ['Historia', 'Історія'],
    culture: ['Kultura i tradycje', 'Культура і традиції'],
    interview: ['Przygotowanie do rozmowy', 'Підготовка до співбесіди'],
    personal: ['O mnie i mojej rodzinie', 'Про мене та мою родину'],
    symbols: ['Symbole i geografia Polski', 'Символи та географія Польщі'],
    traditions: ['Tradycje i święta', 'Традиції та свята'],
    chronology: ['Główna chronologia', 'Основна хронологія'],
    people: ['Znani Polacy i kultura', 'Відомі поляки та культура'],
  };
  const materialParts = routePath.split('/').slice(1);
  const materialLabel = (part) => translate(materialTitles[part]?.[language !== 'uk' ? 0 : 1]);
  const navigationGroups = [
    {
      id: 'language',
      title: translate(language !== 'uk' ? 'Język polski' : 'Польська мова'),
      icon: BookOpen,
      links: routes
        .filter(([id]) => ['plan', 'grammar', 'practice', 'vocabulary'].includes(id))
        .map(([id, label, icon]) => [id, translate(label), icon]),
    },
    {
      id: 'karta',
      title: 'Karta Polaka',
      icon: GraduationCap,
      links: [
        [
          'karta-plan',
          translate(language !== 'uk' ? 'Plan przygotowania' : 'План підготовки'),
          Map,
        ],
        ['karta', translate(language !== 'uk' ? 'Materiały' : 'Матеріали'), BookOpen],
        ['karta-practice', translate('Практика'), ListChecks],
      ],
    },
  ];
  return (
    <>
      <a className="skip-link" href="#main-content">
        {translate('До основного вмісту')}
      </a>
      <header className="app-header">
        <a
          className="brand"
          href={routeUrl('about')}
          onClick={(event) => {
            event.preventDefault();
            navigate('about');
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            P<span>ą</span>
          </span>
          <div>Polski Praktyka</div>
        </a>
        <select
          className="form-select language-select"
          aria-label="Language / Język"
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
        >
          <option value="pl">Polski</option>
          <option value="uk">Українська</option>
          <option value="be">Беларуская</option>
        </select>
      </header>
      {view === 'about' && (
        <nav
          className="landing-quick-nav"
          aria-label={translate(language !== 'uk' ? 'Ścieżki nauki' : 'Напрями навчання')}
        >
          <a
            href={routeUrl('plan')}
            onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                event.preventDefault();
                navigate('plan');
              }
            }}
          >
            {translate(language !== 'uk' ? 'Język polski' : 'Польська мова')}{' '}
            <ArrowRight size={15} />
          </a>
          <a
            href={routeUrl('karta-plan')}
            onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                event.preventDefault();
                navigate('karta-plan');
              }
            }}
          >
            {translate('\n            Karta Polaka ')}
            <ArrowRight size={15} />
          </a>
        </nav>
      )}
      <div
        className={
          view === 'about'
            ? 'app-layout landing-layout'
            : sessionFocus
              ? 'app-layout session-layout'
              : 'app-layout'
        }
      >
        {view !== 'about' && !sessionFocus && (
          <button
            className="mobile-nav-toggle btn btn-outline-secondary"
            aria-expanded={navigationOpen}
            aria-controls="app-navigation"
            onClick={() => setNavigationOpen((value) => !value)}
          >
            {translate(routes.find(([id]) => id === view)?.[1])} ·{' '}
            {translate(language !== 'uk' ? 'Menu' : 'Меню')}
          </button>
        )}
        {view !== 'about' && !sessionFocus && (
          <nav
            id="app-navigation"
            className={`main-nav ${navigationOpen ? 'is-open' : ''}`}
            aria-label={translate('Основна навігація')}
          >
            {navigationGroups.map(({ id, title, icon: Icon, links }) => (
              <details className="nav-track" key={id} open>
                <summary>
                  <Icon size={19} />
                  <span>{title}</span>
                  <ChevronRight size={15} className="nav-track-chevron" />
                </summary>
                <div className="nav-track-links">
                  {links.map(([route, label]) => (
                    <a
                      key={route}
                      href={routeUrl(`${route}`)}
                      className={view === route ? 'active' : ''}
                      aria-current={view === route ? 'page' : undefined}
                      onClick={(event) => {
                        event.preventDefault();
                        navigate(route);
                      }}
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </details>
            ))}
            <span className="nav-group-label utility-label">
              {translate(language !== 'uk' ? 'Pozostałe' : 'Інше')}
            </span>
            {routes
              .filter(([id]) => ['settings', 'about'].includes(id))
              .map(([id, label, Icon]) => (
                <a
                  key={id}
                  href={routeUrl(`${id}`)}
                  className={view === id ? 'active' : ''}
                  aria-current={view === id ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(id);
                  }}
                >
                  <Icon size={19} />
                  <span>{translate(label)}</span>
                </a>
              ))}
          </nav>
        )}
        <main id="main-content" tabIndex={-1}>
          <AnalyticsConsent view={view} />
          {view === 'about' && <About navigate={navigate} />}
          {view === 'not-found' && (
            <section>
              <h1>
                {translate(language !== 'uk' ? 'Nie znaleziono strony' : 'Сторінку не знайдено')}
              </h1>
              <a href={routeUrl('about')}>
                {translate(language !== 'uk' ? 'Strona główna' : 'Головна сторінка')}
              </a>
            </section>
          )}
          {warning && view !== 'settings' && (
            <div className="alert alert-warning small" role="status">
              {translate(warning)}
            </div>
          )}
          {view !== 'grammar' && view !== 'about' && (
            <nav
              className="grammar-breadcrumbs"
              aria-label={translate(language === 'uk' ? 'Навігаційний шлях' : 'Ścieżka nawigacji')}
            >
              {view === 'settings' ? (
                <a href={routeUrl('about')}>Polski Praktyka</a>
              ) : (
                <a href={routeUrl(activeTrack === 'karta' ? 'karta-plan' : 'plan')}>
                  {activeTrack === 'karta'
                    ? 'Karta Polaka'
                    : translate(language !== 'uk' ? 'Język polski' : 'Польська мова')}
                </a>
              )}
              <span aria-hidden="true">›</span>
              {view === 'karta' && materialLabel(materialParts[0]) ? (
                <>
                  <a href={routeUrl('karta')}>{translate('Матеріали')}</a>
                  {materialParts
                    .filter((part) => materialLabel(part))
                    .map((part, index, parts) => (
                      <React.Fragment key={part}>
                        <span aria-hidden="true">›</span>
                        {index === parts.length - 1 ? (
                          <span aria-current="page">{materialLabel(part)}</span>
                        ) : (
                          <a href={routeUrl(`karta/${part}`)}>{materialLabel(part)}</a>
                        )}
                      </React.Fragment>
                    ))}
                </>
              ) : (
                <span aria-current="page">
                  {translate(routes.find(([id]) => id === view)?.[1] || '')}
                </span>
              )}
            </nav>
          )}
          {view === 'grammar' && (
            <Grammar
              selected={
                topics.some((t) => t.id === currentRoute().split('/')[1])
                  ? currentRoute().split('/')[1]
                  : state.topic
              }
              select={(topic) =>
                update((s) => ({
                  ...s,
                  topic,
                }))
              }
              practice={practice}
            />
          )}{' '}
          {view === 'plan' && (
            <LearningPlan
              openTopic={(topic) => {
                update((s) => ({ ...s, topic }));
                navigate(`grammar/${topic}`);
              }}
            />
          )}
          {view === 'karta-plan' && <LearningPlan preparation openTopic={navigate} />}
          {['practice', 'karta-practice'].includes(view) && (
            <Practice
              key={`${view}-${practiceKey}`}
              track={activeTrack}
              initialTopic={
                view === 'karta-practice'
                  ? ['history', 'culture'].includes(practiceTopic)
                    ? practiceTopic
                    : 'history'
                  : ['history', 'culture'].includes(practiceTopic)
                    ? 'all'
                    : practiceTopic
              }
              initialVerbId={practiceVerbId}
              initialHistoryGroup={practiceHistoryGroup}
              onFocusChange={setSessionFocus}
              state={state}
              update={update}
            />
          )}{' '}
          {view === 'karta' && (
            <Karta key={routePath} routePath={routePath} navigate={navigate} practice={practice} />
          )}{' '}
          {view === 'vocabulary' && (
            <Vocabulary
              state={state}
              update={update}
              practice={practice}
              onFocusChange={setSessionFocus}
            />
          )}{' '}
          {view === 'settings' && <SettingsPage state={state} update={update} warning={warning} />}
          {!sessionFocus && view !== 'about' && (
            <footer className="content-footer">
              <a
                href={routeUrl('about')}
                onClick={(event) => {
                  event.preventDefault();
                  navigate('about');
                }}
              >
                {translate(language !== 'uk' ? 'O aplikacji' : 'Про застосунок')}
              </a>
              Polski Praktyka <span>·</span>
              {translate(' Граматика та Карта поляка')}
              <span aria-hidden="true">·</span>
              <a href="https://github.com/Siril-O" target="_blank" rel="noopener noreferrer">
                {translate('\n                GitHub · Siril-O\n              ')}
              </a>
            </footer>
          )}
        </main>
      </div>
    </>
  );
}
createRoot(document.getElementById('root')).render(
  contentError ? (
    <main className="container py-5">
      <div role="alert" className="alert alert-warning">
        <h1>{translate('Не вдалося завантажити уроки')}</h1>
        <p>
          {translate(
            'Навчальні матеріали потребують перевірки. Твої збережені дані залишилися в браузері.',
          )}
        </p>
        <button className="btn btn-primary" onClick={() => location.reload()}>
          {translate('Спробувати знову')}
        </button>
      </div>
    </main>
  ) : (
    <App />
  ),
);
