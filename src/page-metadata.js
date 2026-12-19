import { topics } from './content/index.js';
import { grammarTerms } from './GrammarTerms.jsx';
import { translate } from './interface-language.js';

const labels = {
  about: 'Gramatyka, ćwiczenia i Karta Polaka',
  plan: 'Plan nauki języka polskiego',
  grammar: 'Gramatyka polska — tematy i reguły',
  practice: 'Ćwiczenia z języka polskiego',
  'karta-plan': 'Plan przygotowania do Karty Polaka',
  'karta-practice': 'Ćwiczenia do Karty Polaka',
  karta: 'Karta Polaka — materiały',
  vocabulary: 'Słownik polsko-ukraiński',
  settings: 'Ustawienia',
  'grammar/terms': 'Pojęcia gramatyczne',
  'karta/history': 'Historia Polski',
  'karta/history/chronology': 'Główna chronologia historii Polski',
  'karta/history/history': 'Dodatkowe daty historyczne',
  'karta/history/people': 'Znani Polacy i kultura',
  'karta/history/places': 'Polskie miasta i zabytki',
  'karta/history/holidays': 'Święta w historii Polski',
  'karta/culture': 'Polska kultura i tradycje',
  'karta/culture/symbols': 'Symbole i geografia Polski',
  'karta/culture/traditions': 'Polskie tradycje i święta',
  'karta/interview': 'Przygotowanie do rozmowy o Kartę Polaka',
  'karta/interview/personal': 'O mnie i mojej rodzinie — przygotowanie do rozmowy',
};
export const publicRoutes = [
  ...Object.keys(labels),
  ...topics.map((t) => `grammar/${t.id}`),
  ...grammarTerms.map((t) => `grammar/terms/${t[0]}`),
];
export function pageMetadata(route) {
  const topic = topics.find((t) => route === `grammar/${t.id}`);
  const term = grammarTerms.find((t) => route === `grammar/terms/${t[0]}`);
  const name = topic ? translate(topic.title) : term ? term[1] : labels[route];
  return {
    title: `${name || 'Nie znaleziono strony'} | Polski Praktyka`,
    description: name
      ? `${name}. Bezpłatne materiały do nauki, przykłady i ćwiczenia w Polski Praktyka. Wyjaśnienia po polsku i ukraińsku.`
      : 'Ta strona nie istnieje. Wróć do Polski Praktyka.',
    indexable: Boolean(name) && !['settings', 'practice', 'karta-practice'].includes(route),
  };
}
