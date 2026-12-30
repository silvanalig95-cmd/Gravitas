#!/usr/bin/env python3
"""Finds lines and passages in the library: old works, as plain text (fetch.py puts them into raw/).

  python3 -I find.py "wol(f|ves)"                      sentences with that word, a mixture over all works
  python3 -I find.py "hang(ed|man)?" --work 46579,597   only in these works (numbers or names from sources.json)
  python3 -I find.py "snow" --talk --max 12             only what somebody says, at most 12 words
  python3 -I find.py "barrow" --passage 90              whole passages of about 90 words around the word
  python3 -I find.py --at 347:120345 --passage 200      the text around a place that was printed before
Options: --min 4  --max 22 (words of a sentence)  --n 30 (how many)  --seed 1 (another mixture)  --and "night" (a second word near by)
Every hit is printed as [work:place], so that the original can be looked up again.
"""
import argparse, glob, json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = [d for d in (os.environ.get('GRAVITAS_LIBRARY'), os.path.join(HERE, 'raw'), '/tmp/claude-0/s/798157045424/scratchpad/texts/lib', '/tmp/claude-0/s/798157045424/scratchpad/texts/more') if d and os.path.isdir(d)]
a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('word', nargs='?'); a.add_argument('--work'); a.add_argument('--talk', action='store_true'); a.add_argument('--min', type=int, default=4); a.add_argument('--max', type=int, default=22)
a.add_argument('--n', type=int, default=30); a.add_argument('--seed', type=int, default=1); a.add_argument('--passage', type=int); a.add_argument('--at'); a.add_argument('--and', dest='also')
o = a.parse_args()
def works():
    seen = {}
    for d in RAW:
        for f in glob.glob(os.path.join(d, '*.txt')): seen.setdefault(os.path.basename(f)[:-4], f)
    pick = set(o.work.split(',')) if o.work else None
    return {k: f for k, f in seen.items() if not pick or k in pick}
def text(f):
    # the text on one line, without marks of the edition; kept in norm/ beside the raw file, so that a search takes seconds
    c = os.path.join(os.path.dirname(f), 'norm', os.path.basename(f))
    if os.path.exists(c) and os.path.getmtime(c) >= os.path.getmtime(f): return open(c, encoding='utf-8').read()
    t = clean(open(f, encoding='utf-8-sig', errors='replace').read())
    try:
        os.makedirs(os.path.dirname(c), exist_ok=True)
        with open(c + '.tmp', 'w', encoding='utf-8') as h: h.write(t)
        os.replace(c + '.tmp', c)
    except OSError: pass
    return t
def clean(t):
    i, j = re.search(r'\*\*\* ?START OF.*?\*\*\*', t), re.search(r'\*\*\* ?END OF', t)
    t = t[i.end() if i else 0:j.start() if j else len(t)]
    t = re.sub(r'\[(Illustration|Footnote|Sidenote)[^\]]*\]|\[\d+\]|\{\d+\}', '', t).replace('_', '')
    return re.sub(r'\s+', ' ', t)
def passage(t, p, words):
    l = max(0, p - words * 3); r = min(len(t), p + words * 3)
    b = [m.end() for m in re.finditer(r'[.!?]["”’]? (?=[A-Z"“‘])', t[l:p])]; e = [m.end() for m in re.finditer(r'[.!?]["”’]?(?= )', t[p:r])]
    return t[l + (b[0] if b else 0):p + (e[-1] if e else r - p)].strip()
if o.at:
    k, p = o.at.split(':'); f = works() if not o.work else works(); print(passage(text(f[k]), int(p), o.passage or 150)); sys.exit()
if not o.word: a.print_help(); sys.exit()
rx, also = re.compile(r'\b(?:' + o.word + r')\b', re.I), re.compile(r'\b(?:' + o.also + r')\b', re.I) if o.also else None
random.seed(o.seed); hits = {}
STOP = re.compile(r'(?<!\bMr)(?<!\bSt)(?<!\bDr)[.!?]["”’\']?(?= )'); SENT = re.compile(r'[A-Z“"‘\'][^.!?]{8,400}[.!?]["”’\']?')
for k, f in works().items():
    t = text(f); l = []
    if o.passage:
        last = -10**9
        for m in rx.finditer(t):
            if m.start() - last < o.passage * 6: continue
            q = passage(t, m.start(), o.passage)
            if also and not also.search(q): continue
            l.append((m.start(), q)); last = m.start()
    elif o.talk:
        for m in re.finditer(r'[“"]([A-Z][^”"]{8,260}?[.!?,])[”"]|(?<=[ ,.:])[‘\']([A-Z][^’\']{8,200}?[.!?])[’\'](?= )', t):
            q = (m.group(1) or m.group(2)).strip()
            for s in ([q] if len(q.split()) <= o.max else SENT.findall(q)):
                if o.min <= len(s.split()) <= o.max and rx.search(s) and (not also or also.search(s)): l.append((m.start(), s.strip()))
    else:
        end = -1
        for m in rx.finditer(t):
            if m.start() < end: continue
            a0 = max((x.end() for x in STOP.finditer(t, max(0, m.start() - 400), m.start())), default=max(0, m.start() - 400)); b = STOP.search(t, m.end(), min(len(t), m.end() + 400))
            if not b: continue
            end = b.end()
            s = t[a0:end].strip(); n = len(s.split())
            if o.min <= n <= o.max and (s[0].isupper() or s[0] in '“"‘') and (not also or also.search(s)): l.append((a0, s))
    if l: random.shuffle(l); hits[k] = l
names = {}
for d in [HERE] + RAW:
    p = os.path.join(d, 'sources.json')
    if os.path.exists(p):
        for s in json.load(open(p, encoding='utf-8')): names[str(s['id'])] = s.get('short') or s['title'][:40]
order = list(hits); random.shuffle(order); shown = 0; total = sum(map(len, hits.values()))
while shown < o.n and any(hits.values()):
    for k in order:
        if not hits[k] or shown >= o.n: continue
        p, s = hits[k].pop(); print(f'[{k}:{p}] {names.get(k, "")}: {s}\n' if o.passage else f'[{k}:{p}] {names.get(k, "")}: {s}'); shown += 1
print(f'-- {shown} of {total}, in {len(order)} works')
