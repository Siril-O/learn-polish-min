# Polski Praktyka — UI/UX restructuring audit

## Local implementation status — 2026-12-18

Implemented for local review; no commit, push or deployment:

- Grammar: mobile topic chooser through 1000px, searchable/filterable grouped catalogue, topic-heading focus after selection, primary practice action before reference, compact rule/example, named disclosures and expand/collapse-all. All rules, tables, images, translations, warnings and sources remain in the DOM and accessible.
- Practice: focused session shell shared with noun training and flashcards; normal navigation/footer return on exit or results. Checking, saved IDs, retries, question selection, mixed-case hint suppression and help eligibility are unchanged. Exit now accurately says it returns to setup.
- Setup: corrected responsive grid cascade, optional format tutorial, collapsed-setting summary, explicit cross-category mistake scope and original supported formats/count limits. Invalid date ranges cannot start a session.
- Navigation: learning and utility groups retain all seven route IDs; mobile menu exposes the full list without clipped horizontal navigation. Browser Back and language selection remain available.
- History: date/title accordion rows preserve original-first text, simplified text, translations, context, sources, search, categories and both pagination controls. Event context in quizzes now opens explicitly as a native dialog, with close, Escape, backdrop dismissal and focus return.
- Verbs: one-tense selection or full comparison, all persons/gender variants retained; secondary aspect/government/notes/sources are expandable. Selected-verb practice and all-verb practice remain separate actions.
- Vocabulary: explicit full/saved-word test labels and filtered-flashcard label reflect existing scopes. Flashcards preserve direction, reveal, known/unknown marking and requeue behavior.
- Touch controls: larger icon and Polish-letter targets. No fixed bar obscures answers or feedback.

Verification: unit tests, targeted desktop/mobile interaction tests, screenshot inspection, and production build. Test assertions cover content counts, localization, input preservation, progress writes, topic/CEFR filters, history reading/pagination, verb forms, flashcards, direct routes and browser Back. This is not a claim of a user study or physical-device keyboard testing.

Deferred as originally scoped: route merging, learning-plan redesign, progress algorithms, storage unification, accounts, gamification and content changes.

## 1. Decision

Keep the learning engine and all content. Change which controls and reference sections are visible at each step. The first implementation should make **select topic → answer one exercise → understand feedback → continue** the dominant flow.

The noun trainer belongs under **Practice → Grammar → Nouns**, with a contextual entry from **Grammar → Cases**. It does not need another global navigation item. Keep noun declension distinct from vocabulary memorization.

## 2. Scope and evidence

Read-only audit of `/Users/kyryloko/Documents/workspace/learn_pollish_minimalistic`: `src/main.jsx`, `src/style.css`, `LearningPlan.jsx`, `Verbs.jsx`, `HistoryBackground.jsx`, `HistoryEventTooltip.jsx`, and `AnalyticsConsent.jsx`; inspected the landing component and package configuration. References below are repository-relative and refer to the inspected snapshot; implementation is ongoing, so line numbers can move.

This is a source-based interaction/layout audit, not a usability study or a verified browser rendering review. Listening ports were inspected; no app-specific Vite server was established. No Playwright session was run. Mobile findings describe explicit CSS behavior, not measured screenshot results. No application files were edited and no commits/pushes were made.

## 3. Prioritized findings

### P1 — Mobile Grammar makes learners pass the entire topic catalog before their lesson

**Current surface:** `Grammar`, `main.jsx:322`; `.grammar-layout`, `.topic-nav`, `.topic-group`, `.topic-link` in the `max-width: 600px` block of `style.css`.

Desktop combines global navigation, a second topic navigation column, and the lesson. At 600px and below, the entire topic navigation becomes wrapping chips above the lesson. Every topic group remains present. Selecting a topic updates content below this catalog; it does not switch to a dedicated reading view or explicitly move focus to the lesson.

**Restructure:** On small screens show selected topic + a “Change topic” button above the lesson. Open the existing searchable, CEFR-filtered catalog in a separate panel; selecting a topic closes the panel and focuses the lesson heading. On desktop keep the topic rail but collapse inactive groups, with an explicit expand-all option. A search must reveal matches even inside collapsed groups.

**Acceptance:** At 390px, after a topic selection the learner sees that topic's title and first learning block without scrolling through the full catalog. All topics, search, CEFR filters, and the case overview remain reachable.

### P1 — Exercise mode is only isolated inside Practice, not in the app shell

**Current surface:** `App`, `main.jsx:1817–1925`; `Practice`, `main.jsx:435`; `Quiz`, `main.jsx:824`.

Practice correctly removes setup controls after starting, and Quiz already uses one question and explicit Check/Next stages. However, the global seven-item navigation, brand navigation, language selector, generic Practice heading/subtitle, and footer remain. The subtitle still tells the user to choose a topic while they are answering. Navigating away unmounts Practice; the in-progress session is local state. The X control labeled “End session” simply returns to setup, without a result summary. Completed answers are recorded on Check, so do not imply that all completed work disappears.

**Restructure:** Give the existing session a focused shell. Keep a compact topic/context label, question count, explicit exit, prompt, answer, and one primary action. Hide unrelated navigation and the generic setup instruction until the session ends. Make exit wording accurately describe returning to setup. Restore ordinary navigation on exit/results. Expose language through a compact secondary control, without remounting Quiz or losing the current answer. Preserve storage-failure warnings.

**Acceptance:** During a session only Check is primary before submission and Next/Result after submission. Rule/help remains available. Exit returns to the same configured topic. Checked answers still update the existing completed/mistakes records exactly once.

### P1 — Rule pages front-load reference depth and put the learning action last

**Current surface:** `RuleContent`, `main.jsx:146–288`; `Grammar` lesson footer at approximately 408; `RuleDialog`, approximately 289.

A case lesson can show question tables, construction tables, rule images, numbered rules, another table, sources, warning, examples, sentence-analysis table, and more sources before the Practice action. The rule dialog reuses this reference-heavy content while the learner is answering.

**Restructure:** Put title, short existing description, a compact core explanation/example, and “Practice this topic” first. Organize the remaining existing content into clearly named disclosures: “Questions and usage,” “Endings and tables,” “Examples and sentence analysis,” and “Sources.” Keep the important warning with the relevant rule rather than burying it in Sources. Offer “Expand all” for reference use. Preserve images and full-size links. The dialog opens a compact relevant section first and lets the learner expand the complete reference without leaving the question.

**Acceptance:** Practice is accessible before the long reference. Every rule, image, question pattern, example, translation, warning, and source remains present and keyboard-accessible. Mixed-case practice must retain its existing protection against showing case hints before an answer.

### P2 — Practice setup has useful disclosure already, but still presents too many decisions at once

**Current surface:** `Practice`, `main.jsx:451–760`; `.practice-simple` and `.practice-config` in `style.css`.

The existing “Customize session” correctly hides count and history range/group controls. Keep it. The default screen still combines category buttons, a global mistakes action, a topic select, answer-format buttons, session statistics, and a three-column explanation of formats. “My mistakes” is treated as grammar by `practiceCategory` even though its source collects mistakes across all topics; the UI can mark Grammar and My mistakes simultaneously. The hidden `#practice-level` select contains per-format counts that the visible buttons omit.

There is also a concrete CSS ordering problem: `.practice-simple` declares two columns, and its 700px rule declares one; later `.practice-config` of equal specificity overrides it with three columns, then two below 1150px. The intended simple-layout column count does not win.

**Restructure:** Preserve category → topic → answer-format selection, but visually separate them as a short sequence. Keep one Start action and one concise summary (“10 exercises · Choose an answer”). Put the format tutorial behind “How answer formats work.” Keep advanced controls in the existing disclosure, with active range/group values summarized when collapsed. Represent My mistakes as a review scope, independently of grammar/history/vocabulary. Resolve the CSS cascade explicitly for the shared classes.

**Acceptance:** Changing settings still uses the same supported formats, family-aware count limits, empty states, history range validation, and session selection. My mistakes never visually claims to contain only grammar. At 390px the setup controls form one readable column.

### P2 — Seven global destinations mix learning, reference, and utilities

**Current surface:** `routes`, `main.jsx:62`; `App`; `.main-nav` under 800px.

Plan, Grammar, Practice, Karta, Vocabulary, Settings, and About have equivalent sidebar treatment. About is also in the footer. On mobile this becomes a horizontally scrolling strip, making some destinations less immediately visible. There is no need to add Nouns to that strip.

**Restructure:** Keep five learning destinations in the first pass: Plan, Grammar, Practice, Karta Polaka, Vocabulary. Move Settings and About into a labeled utility area/menu. Retain their current hash URLs and footer access. Do not combine Plan and Grammar until the simpler hierarchy is evaluated; their purposes differ. On narrow screens use a compact current-destination control opening the complete navigation list rather than squeezing seven links into a strip.

**Acceptance:** All existing hashes still resolve, browser Back still works, and every destination is accessible without hunting for clipped labels. Navigation changes must not turn material availability in Plan into a claim of learning progress.

### P2 — Some practice entry points imply a scope they do not carry

**Current surface:** `Vocabulary`, `main.jsx:1349–1447`; `Karta` history toolbar, approximately 1197.

Vocabulary flashcards use the currently filtered `words` list, including search, part of speech, saved/unknown status. The Word Test button passes only `saved` or `vocabulary`; search, part of speech, and unknown status do not constrain that test. History practice carries the selected category but not the search query. This is a scope-labeling problem; changing exercise selection would exceed a restructuring-only first pass.

**Restructure:** Label actions by their existing scope: “Flashcards: filtered words,” “Test all words” / “Test saved words,” and “Practice this history category.” Show the scope again in session setup. Do not promise that a test uses a searched subset unless the engine is intentionally extended later.

**Acceptance:** A user filtering to one noun can tell that flashcards use that subset while the general word test does not. No selection semantics change in this audit's implementation scope.

### P2 — History and verb references need a reading hierarchy, not more cards

**Current surface:** `Karta` history items, `main.jsx:1212`; `HistoryBackground.jsx`; `Verbs.jsx`.

History already has pagination, translation disclosures, simplified-text disclosures, and lazy context loading. These are strengths. But 20 full original texts per page make the timeline expensive to scan. Verbs shows three tense columns together, gender controls, aspect, government, notes, and sources.

**Restructure:** Keep history pagination and filters; use date/title rows opening one event detail, with explicit Original / Simplified text choices and the existing translation/context controls. Preserve original date and original text distinctions. For Verbs keep selected verb and its Practice action prominent; use a tense selector on narrow screens with “Compare all tenses” retaining the full table. Put government, aspect, notes, and sources in clearly labeled secondary sections. Do not reduce the actual forms or hide gender controls when they affect displayed forms.

**Acceptance:** All event texts and all verb forms remain accessible; search still matches the same fields. Context loading, retry, and sources remain intact. Returning from event details restores the selected history page/filter rather than the top of an unfiltered list.

## 4. Proposed information hierarchy and noun-trainer placement

| Level | Destination | What belongs here |
|---|---|---|
| Global learning | Plan | Existing A1/A2/B1 sequence, availability labels, topic links, Practice actions |
| Global learning | Grammar | Searchable topic library, case overview, verb reference, noun reference entry under Cases |
| Global learning | Practice | Existing Grammar / Karta / Vocabulary scopes plus My mistakes review |
| Local Practice / Grammar | Topic or trainer selection | All grammar, mixed cases, individual topics, verb tables, noun trainer |
| Global learning | Karta Polaka | History, Interview, Culture and traditions |
| Global learning | Vocabulary | Word list, saved/unknown filters, filtered flashcards, word tests |
| Utility | Settings / About | Storage, backup, mistake clearing, analytics controls, attribution, landing/demo |

**Noun integration contract:** Add “Nouns — declension practice” to the existing Grammar practice selection. Add a contextual link in case lessons or case overview to open that same trainer with a meaningful initial scope if the trainer supports it. Keep noun configuration inside its setup screen, not global navigation. During noun exercises use the same focused shell and answer/feedback rhythm. Keep the underlying noun implementation independent; this audit does not assume its exercise types, data model, or persistence are already available. If it has a reference table, expose it under Grammar → Cases, with a link back to practice. Do not make Vocabulary a second home for the same declension UI.

## 5. Progressive disclosure and focused exercise states

| State | Visible first | Available on demand |
|---|---|---|
| Choose | Category, topic, answer format, concise session summary, Start | Count, history dates/category, format explanation |
| Answer | Context, question number, prompt, answer input/options, Check | Rule/help, language, explicit exit; retain compact required attribution |
| Feedback | Correctness, correct answer when wrong, current explanation, Next/Result | Full reference/context; sentence-translation limitation stays with relevant feedback |
| Result | Existing score, repeat mistakes when present, return to setup | Existing wrong-answer review, organized as a disclosure if long |
| Reference | Current title, core explanation, relevant Practice action | Full tables, extra examples, translations, images, analysis, sources |

Avoid automatic advancement. Preserve current focus behavior for written input and Next, the single-submit guard, Polish letter insertion at the cursor, numeric history input, and native radio behavior. Do not remove HistoryEventTooltip assistance before an answer; it is currently a feature. Its long, link-containing panel is better presented as an explicitly opened help popover/dialog with a clear close action, rather than automatically opening a reading pane on focus. Preserve Escape, outside dismissal, touch access, and return focus. This is presentation work, not a change to scoring or help eligibility.

## 6. Mobile-specific implementation checks

1. **320–390px:** selected lesson appears before the full catalog; no page-level horizontal overflow. Practice setup uses one column. Long Polish and Ukrainian labels wrap.
2. **601–800px:** the current fixed 190px topic rail can squeeze the lesson; use the compact topic chooser at this range too if the lesson lacks readable width.
3. **Tables:** keep semantic tables and contained scrolling for full comparisons; add clear overflow affordance. Mobile verb tense selection is an alternative view of the same data. Vocabulary can use stacked rows with save, form, base, translation, and known status retained.
4. **Touch targets:** current `.icon-btn` is 36px, letter keys 33px, and mobile topic chips have a 32px minimum. Enlarge these toward 44px without enlarging all text. Keep already spacious answer choices.
5. **Keyboard open:** test written answers with the virtual keyboard; Check/Next must remain reachable without covering the answer or feedback. Avoid introducing a fixed bottom bar until this is verified.
6. **Dialogs/help:** test rule dialog and event context with small heights, long content, keyboard navigation, and return focus. Keep lazy-loading failure/retry states visible.
7. **Language:** repeat layout checks in Polish and Ukrainian; disclosure must retain existing translation access and language metadata. Do not hide critical storage warnings to achieve a cleaner screen.

## 7. Feature preservation map

| Existing feature / owner | New presentation | Must not change |
|---|---|---|
| First-visit About and interactive example (`About`, `App`) | Landing retained; About in utilities/footer | First-visit/returning behavior, both learning paths, demo |
| PL/UK interface (`App`, localized components) | Header normally, compact secondary session control | Content localization and translation disclosures |
| Hash navigation / saved last view (`App`) | Same route IDs with clearer grouping | Direct links, Back, saved last view, brand action unless deliberately specified |
| Learning plan (`LearningPlan`) | Existing level lists | CEFR levels, available/partial/missing, topic counts, rule and practice access; availability is not mastery |
| Grammar catalog (`Grammar`) | Desktop grouped rail; mobile chooser | All topics, CEFR filter, text search, selected topic, case overview |
| Rule reference (`RuleContent`, `RuleDialog`) | Core first, named expandable sections | Every rule, table, image/full-size link, warning, example, analysis, translation, source |
| Verb explorer (`Verbs`) | Selected verb first, mobile tense view | Bilingual search, selection, all persons/tenses/genders, aspect, government, notes, sources, verb-specific practice/help |
| Practice engine (`Practice`, selection helpers) | Ordered setup, same controls | All grammar/mixed cases, history, culture, vocabulary, saved words, mistakes; supported formats and counts; history category/year/type; verb selection; family-aware sampling |
| Answering (`Quiz`) | Focus shell | Choice/write/sentence/event/identify, checking rules, single submission, diacritics, feedback, Next/Result, case-hint suppression, attribution and translation caveat |
| Help (`RuleDialog`, `HistoryEventTooltip`, `HistoryBackground`) | Explicit secondary help | Same help availability, original question state, context text/sources, lazy load/retry |
| Results and mistakes (`Practice`, shared state) | Score/action first, review expandable | Correct count, wrong answers, retry, completed IDs, mistake additions/removals |
| History (`Karta`, `HistoryPagination`) | Scannable list → event detail | All records, original/simplified texts and dates, translations, source distinctions, search/category, 20-item pagination, practice category handoff |
| Interview / culture (`Karta`) | Existing subnavigation; answers revealed locally | All questions, translations, model answers, personal-answer guidance, tips, categories, sources, culture practice |
| Vocabulary (`Vocabulary`) | Browse/filter screen; focused cards | Search by form/base/translation, part of speech, all/saved/unknown, stars, metadata, word-test scope |
| Flashcards (`Vocabulary`) | Focus shell | Current filtered deck, PL→UK and UK→PL, reveal, known/unknown marking, unknown requeue, completion |
| Persistence / recovery (`SettingsPage`, `App`) | Utility destination | Browser storage, warnings, stats, JSON export/import validation, success/error messages, confirmed mistake clearing |
| Analytics (`AnalyticsConsent`) | Existing consent/settings access | Consent gating, reject, withdraw, detail/privacy links, existing production behavior |
| Credits / failures | Utility/reference sections, compact exercise credit | Source links, license/authorship attribution, GitHub link, content-load failure and reload recovery |
| Noun trainer | Practice → Grammar, linked from Cases | Preserve its final agreed functionality; no new sidebar destination |

## 8. Small first implementation scope

**Single focus: make the existing practice session calm and predictable.** Do this before a navigation redesign or content reorganization.

1. Add an explicit active-session presentation signal between Practice and App. Hide the normal navigation, generic setup heading, and footer while answering; keep meaningful context, language access, exit, and warnings. Restore the normal shell on setup/results. Avoid remounting Practice when toggling presentation.
2. Keep the existing Quiz and selection/scoring helpers. Reposition only its current controls; use accurate exit wording and preserve the configured topic on return.
3. Move `.practice-guide` into an optional explanation and correct the `.practice-simple` cascade so the existing setup becomes one column on mobile. Show a concise summary of collapsed settings.
4. Reserve the existing Grammar topic selection and focused shell as the noun trainer's integration point. No sidebar item.

**Explicitly defer:** merging routes, redesigning Plan, converting every lesson/history reference, new progress calculations, new persistence schema, changes to exercise selection or accepted answers, adaptive learning, dashboards, and gamification. These are not required to fix the first interaction.

**Verification for the implementer:** use the repository's existing browser coverage for practice/simple setup, session selection/count, mixed-case presentation, verbs, history practice, answer options, language, and brand navigation. Adjust presentation selectors only when necessary; keep semantic assertions. Manually check one choice question, one written answer with a diacritic, incorrect-answer retry, rule open/close, mixed-case hint suppression, history help, session exit, and 390px layout. Confirm all feature-map destinations remain reachable. This audit did not execute those tests.
