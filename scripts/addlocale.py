"""Merge locale additions: python3 scripts/addlocale.py file.json  (file: {"en": {...}, "cs": {...}})"""
import json, sys
add = json.load(open(sys.argv[1]))
for lang in ('en', 'cs'):
    p = f'src/i18n/locales/{lang}.json'
    d = json.load(open(p))
    d.update(add[lang])
    json.dump(d, open(p, 'w'), ensure_ascii=False, indent=2)
    open(p, 'a').write('\n')
missing = set(add['en']) ^ set(add['cs'])
if missing: sys.exit(f'key mismatch: {missing}')
