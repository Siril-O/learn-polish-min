# Noun data provenance and contract

## Source decision

Use the SGJP inflectional data distributed by Morfeusz, maintained by Polish lexicographers and the Institute of Computer Science, Polish Academy of Sciences. This is a dictionary-based source, not a suffix-guessing algorithm. The source subset is distributed under BSD-2-Clause; this does not mean the entire SGJP website or every editorial dictionary resource has that licence.

- Project: https://morfeusz.sgjp.pl/en
- Licence explanation: https://morfeusz.sgjp.pl/doc/license/en
- Versioned archive: https://download.sgjp.pl/morfeusz/20261213/sgjp-20261213.tab.gz
- The archive identifies itself as `pl.sgjp.sgjp-2026.12.14`; its directory is dated 20261213. Preserve both, rather than inventing a version.
- The exact copyright and licence notice is extracted from the archive into `public/sgjp-license.txt`, shipped in production and linked from the trainer.

Alternative sources: Wiktionary has usable paradigms but requires handling entry structure, senses and its attribution/share-alike terms; textbook references can guide explanations but do not by themselves provide a reusable bulk database. The competitor's own dataset has no verified provenance or reuse permission in this audit. SGJP provides a reproducible downloadable source and explicit reuse terms, making it the selected source for this release.

## Reproduction

Download the archive above, then run:

```sh
python3 scripts/import-nouns.py /tmp/sgjp-20261213.tab.gz
npm test
npm run build
```

The importer uses only Python's standard library. The browser does not download the full dictionary or call a dictionary service. `src/content/nouns.json` is loaded on demand.

`scripts/noun-seeds.json` selects 30 everyday nouns in each of 10 topical groups. Selection is editorial, not an official frequency list or CEFR classification. `scripts/noun-senses.json` selects dictionary homonyms explicitly. Dictionary fields supply forms; no forms are invented.

## Extraction and validation

- Only common nouns tagged `subst` are included; proper names and depreciative `depr` forms are excluded.
- Accept unmarked forms and the neutral morphology/domain labels `hom.`, `char.`, `anat.`, `zool.`, `bot.`, `kulin.`, `komp.`, `muz.`. Other marked variants are excluded, including archaic/rare forms.
- Keep dictionary homonyms separate. For a selected lexeme permitting masculine animate and inanimate alternatives, accept both paradigms for that same source lemma.
- Split combined number/case tags. Preserve every accepted alternative in each cell.
- Plural-only nouns retain only plural cells; never fabricate singular forms.
- Reject unresolved senses, duplicate seeds, missing cells within an available number, and any collection not exactly 300 words.
- Store source URL, dictionary identifier and archive SHA-256 in the exported JSON.
- Tests check all paradigms structurally and key irregular nouns semantically. This is not a claim of independent professional review of every dictionary form.

## Browser contract

Each noun has stable `id`, `lemma`, `sourceLemma`, `gender`, `category` and `forms`. Forms map `sg` / `pl` to `nom`, `gen`, `dat`, `acc`, `inst`, `loc`, `voc`, each containing a nonempty array of accepted strings. Singular nominative is shown in reference tables but excluded from practice because it repeats the prompt.

Question IDs are `noun-{lemma}:{number}:{case}` and are independent of presentation format. Sessions contain at most one question per noun. Unseen forms are prioritized by their saved attempt count. Multiple choice uses five distinct dictionary forms of the same word and excludes all valid alternatives from distractors. If five meaningful choices are unavailable, the task uses written input instead of fabricated distractors.

Progress is local under `polski-praktyka:nouns:v1`. Malformed or unavailable storage does not prevent practice. It currently has separate storage from the original exercise backup; this limitation is disclosed in the UI. No external service receives answers. A subsequent storage unification should retain stable IDs and support export/import of both collections.
