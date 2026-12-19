import { routeUrl, currentRoute, navigateRoute } from './navigation.js';
import React, { useState } from 'react';
import { useLanguage, translate } from './interface-language.js';

// Each concept has a stable address so lessons can reference the same explanation.
export const grammarTerms = [
  [
    'pronoun',
    'Zaimek',
    'Займенник',
    'Słowo zastępujące nazwę lub wskazujące osobę albo rzecz: Anna → ona, książka → ta.',
    'Слово, що замінює назву або вказує на особу чи предмет: Anna → ona, książka → ta.',
    'byc',
    'zaim(?:ek|ki|ków|kiem|kami)|займенник[а-яіїєґ]*',
  ],
  [
    'noun',
    'Rzeczownik',
    'Іменник',
    'Nazywa osobę, zwierzę, rzecz, miejsce lub pojęcie: mama, kot, dom, miłość. Odpowiada na kto? co?',
    'Називає особу, тварину, предмет, місце або поняття: mama, kot, dom, miłość. Відповідає на хто? що?',
    'gender',
    'rzeczownik[a-ząćęłńóśźż]*|іменник[а-яіїєґ]*',
  ],
  [
    'verb',
    'Czasownik',
    'Дієслово',
    'Mówi o czynności lub stanie: czytać, spać, być. Forma może wskazywać osobę i czas: czytam — ja, teraz.',
    'Називає дію або стан: czytać, spać, być. Форма може показувати особу й час: czytam — я читаю зараз.',
    'present',
    'czasownik[a-ząćęłńóśźż]*|дієслов[а-яіїєґ]*',
  ],
  [
    'adjective',
    'Przymiotnik',
    'Прикметник',
    'Opisuje cechę: nowy dom, dobra kawa. Odpowiada na jaki? jaka? jakie? Jego forma dopasowuje się do rzeczownika.',
    'Називає ознаку: nowy dom, dobra kawa. Відповідає на який? яка? яке? Його форма узгоджується з іменником.',
    'adjectives',
    'przymiotnik[a-ząćęłńóśźż]*|прикметник[а-яіїєґ]*',
  ],
  [
    'case',
    'Przypadek',
    'Відмінок',
    'Forma wyrazu pokazująca jego rolę w zdaniu. To jest kot, ale widzę kota. W polskim jest siedem przypadków.',
    'Форма слова, яка показує його роль у реченні. To jest kot, але widzę kota. У польській сім відмінків.',
    'case-overview',
    'przypad(?:ek|ki|ku|ków|kach|kiem)|відмін[оік][а-яіїєґ]*',
  ],
  [
    'gender',
    'Rodzaj',
    'Рід',
    'Kategoria gramatyczna rzeczownika. W liczbie pojedynczej: ten dom — męski, ta kawa — żeński, to okno — nijaki. Nie zawsze oznacza płeć.',
    'Граматична категорія іменника. В однині: ten dom — чоловічий, ta kawa — жіночий, to okno — середній рід. Не завжди означає стать.',
    'gender',
    'rodzaj[a-ząćęłńóśźż]*|рід|роду|родом',
  ],
  [
    'number',
    'Liczba',
    'Число',
    'Liczba pojedyncza oznacza jeden obiekt: kot. Liczba mnoga oznacza więcej: koty. Niektóre słowa mają tylko jedną z tych postaci.',
    'Однина позначає один об’єкт: kot. Множина — більше одного: koty. Деякі слова мають лише одну з цих форм.',
    'gender',
    'liczb[a-ząćęłńóśźż]*|однин[а-яіїєґ]*|множин[а-яіїєґ]*',
  ],
  [
    'person',
    'Osoba gramatyczna',
    'Граматична особа',
    'Wskazuje uczestnika wypowiedzi: pierwsza — ja/my, druga — ty/wy, trzecia — on/ona/ono/oni/one. Pomaga wybrać formę czasownika.',
    'Показує учасника мовлення: перша — ja/my, друга — ty/wy, третя — on/ona/ono/oni/one. Допомагає вибрати форму дієслова.',
    'byc',
    'osob[a-ząćęłńóśźż]*|особ[а-яіїєґ]*',
  ],
  [
    'infinitive',
    'Bezokolicznik',
    'Інфінітив',
    'Podstawowa forma czasownika, np. być, czytać, iść. Sama nie wskazuje osoby ani czasu. Tak zwykle zapisuje się czasownik w słowniku.',
    'Початкова форма дієслова: być, czytać, iść. Сама не показує особу або час. Саме так дієслово зазвичай подають у словнику.',
    'present',
    'bezokolicznik[a-ząćęłńóśźż]*|інфінітив[а-яіїєґ]*',
  ],
  [
    'tense',
    'Czas',
    'Час дієслова',
    'Wskazuje, kiedy coś się dzieje: czytałem — wcześniej, czytam — teraz, będę czytać — później.',
    'Показує, коли відбувається дія: czytałem — раніше, czytam — зараз, będę czytać — пізніше.',
    'verb-tables',
    'czas(?:u|ie|em|y|ów)?|час(?:і|у|ом)?',
  ],
  [
    'aspect',
    'Aspekt',
    'Вид дієслова',
    'Niedokonany pokazuje przebieg lub powtarzanie: czytać. Dokonany przedstawia czynność jako całość, z jej granicą lub wynikiem: przeczytać.',
    'Недоконаний вид показує процес або повторення: czytać. Доконаний представляє дію як ціле, з її межею або результатом: przeczytać.',
    'aspect',
    'aspekt[a-ząćęłńóśźż]*',
  ],
  [
    'preposition',
    'Przyimek',
    'Прийменник',
    'Krótkie słowo łączące się z rzeczownikiem lub zaimkiem: w domu, do mnie. Wpływa na wybór przypadku.',
    'Коротке слово, яке поєднується з іменником або займенником: w domu, do mnie. Впливає на вибір відмінка.',
    'prepositions',
    'przyim(?:ek|ki|ków|ku|kami)|прийменник[а-яіїєґ]*',
  ],
  [
    'ending',
    'Końcówka',
    'Закінчення',
    'Zmienna część na końcu wyrazu: kot-a, kot-em. Pomaga wyrazić np. przypadek i liczbę.',
    'Змінна частина в кінці слова: kot-a, kot-em. Допомагає виразити, наприклад, відмінок і число.',
    'case-overview',
    'końców[a-ząćęłńóśźż]*|закінчен[а-яіїєґ]*',
  ],
  [
    'subject',
    'Podmiot',
    'Підмет',
    'Część zdania mówiąca, kto lub co wykonuje czynność albo znajduje się w danym stanie: Anna czyta — Anna jest podmiotem.',
    'Частина речення, що називає, хто або що виконує дію чи перебуває у стані: Anna czyta — Anna є підметом.',
    'mianownik',
    'podmiot[a-ząćęłńóśźż]*|підмет[а-яіїєґ]*',
  ],
  [
    'adverb',
    'Przysłówek',
    'Прислівник',
    'Określa np. sposób, czas lub miejsce: szybko, dziś, tutaj. W „Mówię powoli” słowo powoli odpowiada na jak?',
    'Уточнює, наприклад, спосіб, час або місце: szybko, dziś, tutaj. У «Mówię powoli» слово powoli відповідає на як?',
    'questions',
    'przysłów[a-ząćęłńóśźż]*|прислівник[а-яіїєґ]*',
  ],
];
const belarusianPatterns = {
  pronoun: 'займеннік[а-яіўё]*',
  noun: 'назоўнік[а-яіўё]*',
  verb: 'дзеяслоў[а-яіўё]*|дзеяслов[а-яіўё]*',
  adjective: 'прыметнік[а-яіўё]*',
  case: 'склон[а-яіўё]*',
  gender: 'род|роду|родзе',
  number: 'лік|ліку|лікам',
  person: 'асоб[а-яіўё]*',
  infinitive: 'інфінітыў[а-яіўё]*',
  tense: 'час[а-яіўё]*',
  aspect: 'трыванн[а-яіўё]*',
  preposition: 'прыназоўнік[а-яіўё]*',
  ending: 'канчат[а-яіўё]*',
  subject: 'дзейнік[а-яіўё]*',
  adverb: 'прыслоў[а-яіўё]*',
};
for (const term of grammarTerms) term[6] += `|${belarusianPatterns[term[0]]}`;
const pattern = new RegExp(
  `(?<![\\p{L}])(${grammarTerms.map((t) => t[6]).join('|')})(?![\\p{L}])`,
  'giu',
);
function InlineGrammarTerm({ term, children }) {
  const [open, setOpen] = useState(false);
  const language = useLanguage();
  const pl = language !== 'uk';
  return (
    <span className="inline-grammar-term">
      <button
        className="grammar-term-link"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false);
        }}
      >
        {children}
      </button>
      {open && (
        <span className="inline-term-definition">
          <strong>{translate(term[pl ? 1 : 2])}</strong> {translate(term[pl ? 3 : 4])}{' '}
          <a href={routeUrl(`grammar/${term[5]}`)}>
            {translate(pl ? 'Pełna lekcja' : 'Повний урок')}
          </a>{' '}
          <button onClick={() => setOpen(false)}>{translate(pl ? 'Zamknij' : 'Закрити')}</button>
        </span>
      )}
    </span>
  );
}
export function LinkedGrammarText({ children }) {
  if (typeof children !== 'string') return children;
  const seen = new Set();
  return children.split(pattern).map((text, i) => {
    if (i % 2 === 0) return text;
    const term = grammarTerms.find((t) => new RegExp(`^(?:${t[6]})$`, 'iu').test(text));
    if (!term || seen.has(term[0])) return text;
    seen.add(term[0]);
    return (
      <InlineGrammarTerm key={i} term={term}>
        {text}
      </InlineGrammarTerm>
    );
  });
}
export function GrammarTerms({ language, termId }) {
  const pl = language !== 'uk';
  const selected = grammarTerms.find((t) => t[0] === termId);
  return (
    <section className="grammar-definitions">
      <h1>
        {selected
          ? translate(selected[pl ? 1 : 2])
          : translate(pl ? 'Pojęcia gramatyczne' : 'Граматичні поняття')}
      </h1>
      {(selected ? [selected] : grammarTerms).map((term) => (
        <article key={term[0]}>
          {!selected && (
            <h2>
              <a href={routeUrl(`grammar/terms/${term[0]}`)}>{translate(term[pl ? 1 : 2])}</a>
            </h2>
          )}
          <p>{translate(term[pl ? 3 : 4])}</p>
          <a href={routeUrl(`grammar/${term[5]}`)}>
            {translate(pl ? 'Przejdź do lekcji' : 'Перейти до уроку')} →
          </a>
        </article>
      ))}
    </section>
  );
}
