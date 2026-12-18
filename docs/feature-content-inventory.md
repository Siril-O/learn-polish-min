# Feature and content inventory

Audit date: 2026-12-18. Baseline: local working tree before the noun trainer.
This is a public-catalogue and source-code audit, not a usability study or an exhaustive interactive crawl. Unverified totals are explicitly unknown.

## Counting rules

- Record: one selectable question in our data, including alternate formats.
- Family: shared `familyId`, falling back to `id`; a grouping proxy, not a linguistic deduplication guarantee.
- Lexeme: one selected dictionary entry/sense, independent of how many inflected forms it has.
- Paradigm cell: one number/case combination; accepted alternatives do not create extra questions.
- Competitor exercise: their advertised unit. The genitive catalogue has eight linked sentence-completion exercises, so do not equate its total with our records.
- Counts below are catalogue observations, not proof of content accuracy or independent enumeration.

## Current application baseline

| Topic | Question records | Family/ID groups |
|---|---:|---:|
| Pronouns and być | 90 | 30 |
| Gender and number | 90 | 30 |
| Present tense | 90 | 30 |
| Adjectives | 90 | 30 |
| Case overview / identification | 49 | 49 |
| Nominative | 150 | 50 |
| Genitive | 150 | 50 |
| Dative | 150 | 50 |
| Accusative | 150 | 50 |
| Instrumental | 171 | 57 |
| Locative | 300 | 100 |
| Vocative | 150 | 50 |
| Past tense | 90 | 30 |
| Future tense | 90 | 30 |
| Aspect | 90 | 30 |
| Questions and negation | 90 | 30 |
| Prepositions and word order | 90 | 30 |
| Verb tables (20 verbs) | 720 | 360 |
| Impersonal constructions | 196 | 98 |
| Spelling / similar sounds | 76 | 38 |
| **Total** | **3,072** | **1,222** |

Other content: 120 historical entries; 938 history-question records; 60 culture questions; 158 vocabulary entries; 316 vocabulary-question records. History has original, simplified and translated text, chronological filtering, and extended context. These remain independent of noun-training counts.

## Competitor capability and gap matrix

| Capability | Public evidence / volume | Baseline coverage | Next action |
|---|---|---|---|
| Grammar reference | Eight groups plus terminology glossary [1] | 20 topics, bilingual explanations/tables | Map articles individually before claiming topic parity |
| Noun gender / plural | Dedicated reference and exercises [1,2] | Gender topic and cases | Add structured word paradigms |
| Seven noun cases | Endings, case-specific articles and drills [1,2] | All seven cases and overview | Retain sentence practice; supplement word drills |
| Adjective declension / comparison | Dedicated reference [1] | General adjectives; not equivalent depth | Separate full paradigms and comparison |
| Demonstrative / possessive pronouns | Reference; possessive case drills [1,2] | Personal pronouns/być, scattered examples | Dedicated lessons and practice |
| Cases governed by verbs | Reference grouping [1] | Examples in case lessons and verbs | Searchable verb + case reference |
| Prepositions | General and individual-preposition usage [1] | Combined topic and case examples | Per-preposition tables and contrasting usage |
| Present / past / future | Reference and drills [1,2] | Covered; 20-verb explorer | Expand verified verb collection |
| Imperative | Dedicated reference [1] | No dedicated topic | New lesson and drills |
| Word order / emphasis | Separate reference pages [1] | Combined preposition/word-order topic | Dedicated explanation and sentence tasks |
| Configurable noun trainer | 3,230 nouns; gender, level A1–C2, case, number, length [3] | No general lexeme trainer | First release: 300 sourced nouns; no unsupported CEFR labels |
| Grammar exercises | 774 advertised entries [2] | 3,072 records | Compare distinct contexts and coverage, not raw totals |
| Listening | 132 entries; music/artist hierarchy [4] | None | Audio question engine and licensed recordings |
| Spelling | 966 entries; listen/write and gap filling at three difficulties [5] | 76 records, not audio dictation | Add audio and distinct difficulty behavior |
| Speaking | 25 entries; basic phrases and tongue twisters [6] | No speaking engine | Playback/recording/self-assessment; do not imply verified automated scoring |
| Vocabulary catalogue | **12,393 entries** displayed; pagination; Polish/English; levels; POS/gender, pronunciation and form details [7] | 158 entries, search/filter, saved/known, flashcards | Expand thematic dictionary after noun pilot |
| Vocabulary taxonomy | Human, Work, Hobbies, Food, Nature, School, General, House, Time, Science and Technology, Tourism, Life, Settlements, Commerce, Society [7] | Primarily source-text vocabulary | Map all 15 domains; measure gaps |
| Global search | Grammar, exercises, words, videos; inflected-form search advertised [8] | Local section searches | Shared index, then form-to-lemma lookup |
| Word form details | Declension and complete verb tables advertised [7,8] | Verb explorer only | Noun table first, reusable word detail later |
| Games / print | Games destination; printable crossword update [8] | No equivalent | Audit mechanics before implementation |
| Videos | Noun workouts, word of day, grammar, alphabet/sounds | No video library | Curated licensed/embedded collection; total unknown |
| Progress | Catalogue progress and pronunciation status visible | Local completed/mistakes/saved/known and backup | Preserve existing behavior; unify new trainer storage later |
| Accounts / cloud sync | Listed as work in progress [8] | None | Separate from shipped-feature parity |
| Custom lists / flashcards | Listed as work in progress [8] | Saved words and flashcards | Do not count unshipped competitor plans as current gaps |
| Karta Polaka | No equivalent found in audited navigation | Extensive dedicated content | Preserve as a distinct learning path |
| Support / publishing | Blog, contact, book, community, video channel | About, sources, profile link, SEO landing | Not a prerequisite for learning-tool parity |

## Audit limits and follow-up

- Their full article, distinct-question and video counts remain unknown. A menu entry is not necessarily a unique article.
- Individual exercise 114 and the games/gap-fill destinations could not be retrieved through the research tool. Do not claim their scoring, microphone implementation, distractor quality or mobile usability was tested.
- Vocabulary count is a displayed snapshot, not an export or independent deduplication. Some entries are phrases.
- Their dictionary provenance is unverified. Their author's book does not establish where the noun database came from.
- Next audit pass: interactively sample one exercise per type, inspect search/form-detail behavior, count unique articles and vocabulary subcategories, and record mobile/keyboard behavior.

## Delivery order and acceptance

1. **Noun pilot:** 300 lexemes, versioned source and licence, case/number/gender/topic filters, written and choice answers, accepted alternatives, progress-aware sampling, mistakes, reference tables, PL/UK interface, lazy data loading. No new top-level navigation.
2. **Data scale:** 1,000 then 3,230+ reviewed nouns; dictionary browsing, form search, translations. Exact word count alone is insufficient: compare inflection-pattern and vocabulary coverage.
3. **Reference gaps:** dedicated pronouns, adjective comparison/declension, imperative, government and sentence structure. At least 30 distinct contexts per focused new subtopic, independently reviewed.
4. **Media:** listening, dictation and speaking with licensed assets and clear checking rules. Establish comparable units before treating 132/966/25 as volume targets.
5. **Remaining capabilities:** games, print, video-supported reference; accounts only as separately scoped work.

No feature is removed to simplify the UI. See `ui-ux-audit.md` for the preservation map and proposed focus-mode work.

## Sources

1. https://courseofpolish.com/grammar
2. https://courseofpolish.com/exercises/grammar
3. https://courseofpolish.com/exercises/grammar/nouns/declension/nouns-declinator
4. https://courseofpolish.com/exercises/listening-practice
5. https://courseofpolish.com/exercises/spelling-practice
6. https://courseofpolish.com/exercises/speaking-practice
7. https://courseofpolish.com/polish-vocabulary/all
8. https://courseofpolish.com/
9. https://courseofpolish.com/exercises/grammar/nouns/declension/genitive-case
