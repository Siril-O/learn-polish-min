"""Extract a reproducible everyday-noun subset from an official SGJP TSV archive.

Usage: python3 scripts/import-nouns.py /tmp/sgjp-20261213.tab.gz
No runtime dependency or external service is needed by the browser.
"""
import gzip
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
archive = Path(sys.argv[1])
seeds = json.loads((ROOT / 'scripts/noun-seeds.json').read_text())
selected = {}
for category, words in seeds.items():
    for word in words.split():
        if word in selected:
            raise ValueError(f'Duplicate seed: {word}')
        selected[word] = category
records = {}
notice = []
in_notice = False
dictionary_id = None
with gzip.open(archive, 'rt', encoding='utf-8') as stream:
    for line in stream:
        line = line.rstrip('\n\r')
        if line.startswith('#!DICT-ID '):
            dictionary_id = line.split(' ', 1)[1]
        if line == '#<COPYRIGHT>':
            in_notice = True
            continue
        if line == '#</COPYRIGHT>':
            in_notice = False
            continue
        if in_notice:
            notice.append(line)
            continue
        columns = line.split('\t')
        if len(columns) < 3:
            continue
        form, lemma, tag = columns[:3]
        base = lemma.split(':')[0]
        if base not in selected or not tag.startswith('subst:'):
            continue
        # Exclude named entities and marked/register-specific variants.
        qualifiers = set(','.join(columns[4:]).split(',')) - {''}
        if columns[3] != 'nazwa_pospolita' or qualifiers - {'hom.', 'char.', 'anat.', 'zool.', 'bot.', 'kulin.', 'komp.', 'muz.'}:
            continue
        parts = tag.split(':')
        gender = parts[3]
        key = (base, lemma, gender)
        record = records.setdefault(key, {'lemma': base, 'sourceLemma': lemma,
            'gender': gender, 'category': selected[base], 'forms': {}})
        for number in parts[1].split('.'):
            for case in parts[2].split('.'):
                cell = record['forms'].setdefault(number, {}).setdefault(case, [])
                if form not in cell:
                    cell.append(form)

# Resolve dictionary homonyms explicitly, never merge senses or genders.
overrides_path = ROOT / 'scripts/noun-senses.json'
overrides = json.loads(overrides_path.read_text()) if overrides_path.exists() else {}
result = []
for base in selected:
    candidates = [r for (b, _, _), r in records.items() if b == base]
    if base in overrides:
        candidates = [r for r in candidates if [r['sourceLemma'], r['gender']] == overrides[base]]
    if len(candidates) != 1:
        print(base, [(r['sourceLemma'], r['gender']) for r in candidates])
        continue
    record = candidates[0]
    # SGJP permits both masculine animate/inanimate patterns for some food nouns.
    # Preserve both when they belong to the same dictionary lexeme.
    if record['gender'] in {'m2', 'm3'}:
        for other in records.values():
            if other['sourceLemma'] != record['sourceLemma'] or other['gender'] not in {'m2', 'm3'}:
                continue
            for number, forms in other['forms'].items():
                for case, values in forms.items():
                    cell = record['forms'].setdefault(number, {}).setdefault(case, [])
                    cell.extend(value for value in values if value not in cell)
    for forms in record['forms'].values():
        if set(forms) != set('nom gen dat acc inst loc voc'.split()):
            raise ValueError(f'Incomplete paradigm: {base}')
        for values in forms.values():
            values.sort()
    record['id'] = 'noun-' + base
    senses = {
        'zamek': ['zamek w drzwiach', 'замок у дверях'],
        'lew': ['zwierzę', 'тварина'],
        'członek': ['osoba należąca do grupy', 'учасник групи'],
        'oko': ['narząd wzroku', 'орган зору'],
        'ucho': ['narząd słuchu', 'орган слуху'],
        'banan': ['owoc', 'фрукт'],
        'dziadek': ['ojciec matki lub ojca', 'батько матері або батька'],
        'królik': ['zwierzę', 'тварина'],
        'lis': ['zwierzę', 'тварина'],
        'jeleń': ['zwierzę', 'тварина'],
        'wąż': ['zwierzę', 'тварина'],
        'ręka': ['część ciała', 'частина тіла'],
    }
    if base in senses:
        record['sense'] = dict(zip(['pl', 'uk'], senses[base]))
    result.append(record)
if len(result) != len(selected) or len(result) != 300:
    raise ValueError(f'Resolve seeds before export: {len(result)}/{len(selected)} (expected 300)')
payload = {'source': {'name': 'SGJP', 'dictionaryId': dictionary_id,
    'url': 'https://download.sgjp.pl/morfeusz/20261213/sgjp-20261213.tab.gz',
    'sha256': hashlib.sha256(archive.read_bytes()).hexdigest(),
    'license': 'BSD-2-Clause', 'policy': 'Common-noun subst forms; unmarked or hom./char./anat./zool./bot./kulin./komp./muz.; explicit homonyms; same-lexeme m2/m3 alternatives retained; no inferred forms or CEFR labels'},
    'nouns': result}
(ROOT / 'src/content/nouns.json').write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n')
(ROOT / 'public/sgjp-license.txt').write_text('\n'.join(notice) + '\n')
print(f'Exported {len(result)} nouns from {dictionary_id}')
