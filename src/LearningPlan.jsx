import React, { useState, useEffect } from 'react';
import { ArrowRight, Flag } from 'lucide-react';
import { useLanguage } from './interface-language.js';
import { learningPlan } from './learning-plan.js';

const preparationSteps = [
  ['personal', 'O mnie i mojej rodzinie', 'Про мене та мою родину', 'karta/interview/personal'],
  ['symbols', 'Symbole i geografia Polski', 'Символи та географія Польщі', 'karta/culture/symbols'],
  ['traditions', 'Tradycje i święta', 'Традиції та свята', 'karta/culture/traditions'],
  ['history', 'Historia Polski', 'Історія Польщі', 'karta/history/chronology'],
  ['people', 'Znani Polacy i kultura', 'Відомі поляки та культура', 'karta/history/people'],
  ['interview', 'Przygotowanie do rozmowy', 'Підготовка до співбесіди', 'karta/interview'],
].map(([id, pl, uk, topic]) => ({ id, title: { pl, uk }, topic }));

export default function LearningPlan({ openTopic, preparation = false }) {
  const language = useLanguage();
  const [level, setLevel] = useState(() => {
    try {
      const saved = sessionStorage.getItem('polski-praktyka:plan-level');
      return ['A1', 'A2', 'B1'].includes(saved) ? saved : 'A1';
    } catch {
      return 'A1';
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem('polski-praktyka:plan-level', level);
    } catch {
      /* The map works without storage. */
    }
  }, [level]);
  const pl = language === 'pl';
  const [columns, setColumns] = useState(() =>
    window.matchMedia('(max-width: 600px)').matches ? 2 : 3,
  );
  useEffect(() => {
    const query = window.matchMedia('(max-width: 600px)');
    const update = () => setColumns(query.matches ? 2 : 3);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const previousLevel = preparation ? null : { A2: 'A1', B1: 'A2' }[level];
  const items = [
    {
      id: 'route-start',
      endpoint: true,
      title: { pl: previousLevel || 'Start', uk: previousLevel || 'Старт' },
    },
    ...(preparation ? preparationSteps : learningPlan[level]),
    {
      id: 'route-finish',
      endpoint: true,
      title: {
        pl: preparation ? 'Powtórka' : `${level} · Meta`,
        uk: preparation ? 'Повторення' : `${level} · Фініш`,
      },
    },
  ];
  const rows = Math.ceil(items.length / columns);
  const position = (index) => {
    const row = Math.floor(index / columns);
    const slot = index % columns;
    return { row, column: row % 2 ? columns - 1 - slot : slot };
  };
  let path = '';
  items.forEach((item, index) => {
    const { row, column } = position(index);
    const x = ((column + 0.16) * 1000) / columns;
    const y = row * 240 + 188;
    if (!index) path = `M ${x} ${y}`;
    else if (index % columns) path += ` L ${x} ${y}`;
    else {
      const outside = row % 2 ? 990 : 10;
      path += ` C ${outside} ${y - 240} ${outside} ${y} ${x} ${y}`;
    }
  });
  const stages = {
    A1: pl ? 'Pierwsze zdania' : 'Перші речення',
    A2: pl ? 'Coraz więcej swobody' : 'Більше впевненості',
    B1: pl ? 'Samodzielna wypowiedź' : 'Самостійне мовлення',
  };
  return (
    <section className="learning-roadmap">
      <h1>
        {preparation
          ? pl
            ? 'Twoja droga do Karty Polaka'
            : 'Твій шлях до Карти поляка'
          : pl
            ? 'Twoja droga do polskiego'
            : 'Твій шлях до польської'}
      </h1>
      <p className="text-secondary">
        {pl
          ? 'Krok po kroku — albo od tematu, którego właśnie potrzebujesz.'
          : 'Крок за кроком — або з теми, яка потрібна тобі зараз.'}
      </p>
      {!preparation && (
        <div
          className="roadmap-stages"
          role="group"
          aria-label={pl ? 'Poziom CEFR' : 'Рівень CEFR'}
        >
          {Object.keys(learningPlan).map((value) => (
            <button
              key={value}
              aria-pressed={level === value}
              className={level === value ? 'is-current' : ''}
              onClick={() => setLevel(value)}
            >
              <strong>{value}</strong>
              <span>{stages[value]}</span>
            </button>
          ))}
        </div>
      )}
      <div className="roadmap-start">
        <Flag size={20} aria-hidden="true" />
        <h2>
          {preparation
            ? pl
              ? 'Plan przygotowania'
              : 'План підготовки'
            : `${level} · ${stages[level]}`}
        </h2>
      </div>
      <div className="serpentine-map" style={{ '--map-columns': columns, '--map-rows': rows }}>
        <svg
          className="serpentine-road"
          viewBox={`0 0 1000 ${rows * 240}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d={path}
            fill="none"
            stroke="#d7e8df"
            strokeWidth="12"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={path}
            fill="none"
            stroke="#8eb59f"
            strokeWidth="2"
            strokeDasharray="3 7"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <ol className="serpentine-stops">
          {items.map((item, index) => {
            const { row, column } = position(index);
            return (
              <li
                key={item.id}
                className={`serpentine-stop ${!item.topic && !item.endpoint ? 'is-unavailable' : ''}`}
                style={{ gridRow: row + 1, gridColumn: column + 1 }}
              >
                {item.topic ? (
                  <button
                    className="serpentine-pin"
                    onClick={() => openTopic(item.topic)}
                    aria-label={`${index}. ${item.title[language]}`}
                  >
                    {index}
                  </button>
                ) : (
                  <span className="serpentine-pin">
                    {item.endpoint ? <Flag size={22} aria-hidden="true" /> : index}
                  </span>
                )}
                <div className="serpentine-caption">
                  <h3>
                    {item.topic ? (
                      <button onClick={() => openTopic(item.topic)}>{item.title[language]}</button>
                    ) : (
                      item.title[language]
                    )}
                  </h3>
                  {!item.topic && !item.endpoint && (
                    <small>{pl ? 'Jeszcze niedostępne' : 'Ще недоступно'}</small>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="roadmap-end">
        <p>
          {pl
            ? 'Koniec tego etapu — możesz wrócić do dowolnej lekcji.'
            : 'Кінець цього етапу — можна повернутися до будь-якого уроку.'}
        </p>
        {!preparation && level !== 'B1' && (
          <button
            className="btn btn-outline-success"
            onClick={() => {
              setLevel(level === 'A1' ? 'A2' : 'B1');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            {pl ? 'Następny etap' : 'Наступний етап'} <ArrowRight size={16} />
          </button>
        )}
      </div>
      {preparation && (
        <button className="btn btn-primary" onClick={() => openTopic('karta-practice')}>
          {pl ? 'Przejdź do ćwiczeń' : 'Перейти до вправ'} <ArrowRight size={16} />
        </button>
      )}
      <p className="small text-secondary mt-4">
        {preparation
          ? pl
            ? 'Proponowana kolejność nauki, nie oficjalny program rozmowy. Każdy temat możesz otworzyć w dowolnym momencie.'
            : 'Рекомендований порядок навчання, а не офіційна програма співбесіди. Кожну тему можна відкрити будь-коли.'
          : pl
            ? 'To sugerowana kolejność tematów, nie ocena Twojego poziomu. Wszystkie dostępne lekcje są otwarte; oznaczenia dotyczą materiałów, nie postępu.'
            : 'Це рекомендована послідовність тем, а не оцінка твого рівня. Усі наявні уроки відкриті; позначки стосуються матеріалів, а не прогресу.'}
      </p>
    </section>
  );
}
