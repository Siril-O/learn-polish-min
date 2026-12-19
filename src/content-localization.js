import { belarusianVocabulary } from './locales/be-vocabulary.js';
import { contentLanguage } from './interface-language.js';
export function localizeLesson(topic, language, bundle) {
  const translation = bundle.lessonTranslations?.[contentLanguage(language)]?.[topic.id];
  return { ...topic, ...translation };
}

export function localizeExercise(exercise, language, bundle) {
  if (language === 'be' && exercise.topic === 'vocabulary') {
    const word = bundle.vocabulary.find((w) => w.id === exercise.wordId);
    if (word && belarusianVocabulary[word.base])
      return {
        ...exercise,
        prompt: belarusianVocabulary[word.base],
        hint: 'Напішы пачатковую форму па-польску.',
        explanation: `${word.form} → ${word.base} — ${belarusianVocabulary[word.base]}.`,
      };
  }
  return {
    ...exercise,
    ...bundle.exerciseTranslations?.[contentLanguage(language)]?.[exercise.id],
  };
}

export function localizeInterview(entry, language, bundle) {
  return { ...entry, ...bundle.interviewTranslations?.[contentLanguage(language)]?.[entry.id] };
}

export function localizeHistory(entry, language, bundle) {
  return { ...entry, ...bundle.historyTranslations?.[contentLanguage(language)]?.[entry.id] };
}

export function localizeSource(label, language, bundle) {
  return bundle.sourceTranslations?.[contentLanguage(language)]?.[label] ?? label;
}
