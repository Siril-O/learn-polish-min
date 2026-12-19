import { routeUrl, currentRoute, navigateRoute } from './navigation.js';
import React from 'react';
import { LinkedGrammarText } from './GrammarTerms.jsx';
import { lessonIntroductions } from './content/lesson-introductions.js';
import { translate } from './interface-language.js';

export default function StructuredLesson({ topic, language, topics, DataTable, guide }) {
  const intro = lessonIntroductions[topic.id];
  if (!intro) return null;
  const pl = language === 'pl';
  return (
    <section className="structured-lesson">
      <section className="learning-section">
        <h2>{pl ? 'Co to znaczy?' : 'Що це означає?'}</h2>
        <div className="learning-block definition-block">
          <span className="learning-label">{pl ? 'Definicja' : 'Визначення'}</span>
          <p>
            <LinkedGrammarText>{intro[language]}</LinkedGrammarText>
          </p>
        </div>
        <div className="learning-block example-block">
          <span className="learning-label">
            {pl ? 'Przykład krok po kroku' : 'Приклад крок за кроком'}
          </span>
          <p lang="pl">
            <strong>{intro.sentence}</strong>
          </p>
          <p lang="uk" className="example-caption">
            {intro.translation}
          </p>
          <p>
            <LinkedGrammarText>{pl ? intro.explainPl : intro.explainUk}</LinkedGrammarText>
          </p>
        </div>
      </section>
      <section className="learning-section">
        <h2>{pl ? 'Jak używać?' : 'Як уживати?'}</h2>
        {guide && (
          <div className="learning-block definition-block">
            <span className="learning-label">
              {pl ? 'Pytania i wybór przypadku' : 'Питання й вибір відмінка'}
            </span>
            <p>
              <strong>{guide.nounQuestions}</strong>
            </p>
            <p>
              <LinkedGrammarText>{guide.howToAsk}</LinkedGrammarText>
            </p>
          </div>
        )}
        <ol className="lesson-rule-steps">
          {topic.rules.map((rule, index) => (
            <li key={index}>
              <LinkedGrammarText>{rule}</LinkedGrammarText>
            </li>
          ))}
        </ol>
        <DataTable columns={topic.columns} rows={topic.table} />
        {topic.warning && (
          <div className="learning-block remember-block">
            <span className="learning-label">{pl ? 'Zapamiętaj' : 'Запам’ятай'}</span>
            <p>
              <LinkedGrammarText>{topic.warning}</LinkedGrammarText>
            </p>
          </div>
        )}
      </section>
      <section className="learning-section">
        <h2>{pl ? 'Zobacz w zdaniach' : 'Подивись у реченнях'}</h2>
        <div className="lesson-example-grid">
          {topic.examples.map(([sentence, translation], index) => (
            <div className="learning-block example-block" key={index}>
              <p lang="pl">
                <strong>{sentence}</strong>
              </p>
              <p lang="uk" className="example-caption">
                {translation}
              </p>
            </div>
          ))}
        </div>
      </section>
      <nav className="lesson-related" aria-label={pl ? 'Powiązane lekcje' : 'Пов’язані уроки'}>
        <h2>{pl ? 'Powiązane tematy' : 'Пов’язані теми'}</h2>
        {intro.related.map((id) => {
          const target = topics.find((t) => t.id === id);
          return (
            target && (
              <a key={id} href={routeUrl(`grammar/${id}`)}>
                {translate(target.title)}
              </a>
            )
          );
        })}
      </nav>
    </section>
  );
}
