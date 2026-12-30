#!/usr/bin/env python3
"""Proves the lines in design/writing/lines/*.json (or the files named) against the library:
the original stands in its work word for word, the line in the game stays close to it, and it is short enough for its place.
  python3 -I check.py [file.json ...] [--quiet]      exits 1 if something is wrong"""
import difflib, glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); quiet = '--quiet' in sys.argv; files = [f for f in sys.argv[1:] if not f.startswith('--')] or sorted(glob.glob(os.path.join(HERE, '..', 'lines', '*.json')))
RAW = [d for d in (os.environ.get('GRAVITAS_LIBRARY'), os.path.join(HERE, 'raw'), '/tmp/claude-0/s/798157045424/scratchpad/texts/lib', '/tmp/claude-0/s/798157045424/scratchpad/texts/more') if d and os.path.isdir(d)]
NOW = {'thou': 'you', 'thee': 'you', 'ye': 'you', 'thy': 'your', 'thine': 'yours', 'hath': 'has', 'doth': 'does', 'hast': 'have', 'dost': 'do', 'art': 'are', 'wert': 'were', 'wast': 'were', 'shalt': 'shall', 'wilt': 'will', 'canst': 'can', 'mayest': 'may', 'nay': 'no', 'yea': 'yes', 'aye': 'yes', 'unto': 'to', 'ere': 'before', 'oft': 'often', 'naught': 'nothing', 'nought': 'nothing', 'aught': 'anything', 'whence': 'where', 'whither': 'where', 'hither': 'here', 'thither': 'there', 'yonder': 'there', 'upon': 'on', 'spake': 'spoke', 'bade': 'told', 'slew': 'killed', 'slay': 'kill', 'slain': 'killed', 'maketh': 'makes', 'saith': 'says', 'quoth': 'said', 'betwixt': 'between', 'mine': 'my', 'tis': 'is', 'twas': 'was'}
flat = lambda t: re.sub(r'\s+', ' ', re.sub(r'[_“”"„«»]', '', t.replace('’', "'").replace('‘', "'").replace('—', '-').replace('--', '-'))).strip().lower()
bag = lambda t: [NOW.get(w, w) for w in re.findall(r"[a-zà-ÿæøðþ]+", flat(t).replace("'s", '').replace("'", ''))]
SMALL = set('a an the and or but of to in on at by for from with as is are was were be been it its he she they his her their them him i you your my me we us our that this not no do does did have has had will would shall so if when then there'.split())
texts = {}
def work(k):
    if k not in texts:
        f = next((os.path.join(d, k + '.txt') for d in RAW if os.path.exists(os.path.join(d, k + '.txt'))), None); t = open(f, encoding='utf-8-sig', errors='replace').read() if f else None
        texts[k] = None if t is None else flat(re.sub(r'\[(Illustration|Footnote|Sidenote)[^\]]*\]|\[\d+\]|\{\d+\}', '', t))
    return texts[k]
bad = n = far = 0; used = {}
def say(f, x, why):
    global bad; bad += 1; print(f'{os.path.basename(f)}  {x.get("at", "?")}: {why}\n    {x.get("text", "")[:160]}\n    {x.get("original", "")[:200]}')
for f in files:
    for x in json.load(open(f, encoding='utf-8')):
        n += 1; t = work(str(x.get('source', '')))
        if t is None: say(f, x, f'no such work: {x.get("source")}'); continue
        parts = [p for p in re.split(r'\s*\[?(?:…|\.\.\.)\]?\s*', x['original']) if p.strip()]; at = 0
        for p in parts:
            i = t.find(flat(p), at)
            if i < 0: say(f, x, 'the original does not stand in that work like this' + ('' if len(parts) < 2 else f': “{p[:60]}”')); break
            at = i + 1
        o = set(bag(x['original'])); mine = [w for w in bag(x['text']) if w not in SMALL]
        near = [w for w in mine if w in o or difflib.get_close_matches(w, o, 1, .74)]; share = len(near) / max(1, len(mine)); low = .5 if len(mine) > 14 else .6
        if share < low: far += 1; say(f, x, f'too far from the original: only {round(share * 100)} in 100 of its words stand there (not there: {", ".join(w for w in mine if w not in near)[:120]})')
        k = (x['source'], flat(x['original']))
        if k in used: say(f, x, f'the same line stands at {used[k]} already')
        used[k] = x.get('at')
        w = len(x['text'].split()); most = x.get('most') or (26 if re.search(r'/(flavour|line|holds|past)$', x.get('at', '')) else 70)
        if w > most: say(f, x, f'{w} words, and at most {most} fit there')
        if re.search(r"['\"]", x['text']): say(f, x, 'straight quote marks')
if not quiet: print(f'{n} lines in {len(files)} files, {bad} faults')
sys.exit(1 if bad else 0)
