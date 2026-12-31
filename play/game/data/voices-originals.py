# Every original of a voice line really stands in its book.   node play/game/data/voices-count.js --json | python3 -I play/game/data/voices-originals.py <folder>
# The folder holds the texts as they were downloaded (raw/ and lib/, named as in FILES; the numbers are those of Project Gutenberg); they are not part of the game, and are only read here (hence python3 -I).
# Compared are the letters only: no spaces, no marks, no case. A "…" in an original means that something was left out: its parts must stand in this order, not far from one another.
# For the Bible the verse has to be the right one.
import html, json, os, re, sys, unicodedata
FILES = {'grettir': 'raw/a347.txt', 'njal': 'raw/a597.txt', 'gisli': 'raw/gisli.html', 'egil': 'raw/egil.html', 'volsungs': 'raw/a1152.txt', 'edda': 'raw/a73533.txt', 'malfi': 'raw/a2232.txt', 'plague': 'raw/g376.txt', 'ballads': 'raw/g44969.txt', 'malory': 'raw/a1251.txt', 'grimm': 'raw/g2591.txt', 'bible': 'raw/kjv.txt',
         'proverbs': 'lib/7018.txt', 'russian': 'lib/22373.txt', 'norse': 'lib/8933.txt', 'whitedevil': 'lib/12915.txt', 'timon': 'lib/1536.txt', 'everyman': 'lib/19481.txt', 'spanish': 'lib/35330.txt', 'faustus': 'lib/779.txt', 'worm': 'lib/67090.txt', 'riders': 'lib/40786.txt', 'warkind': 'lib/9870.txt',
         'graal': 'lib/750.txt', 'kings': 'lib/598.txt', 'simplic': 'lib/33858.txt', 'berry': 'lib/46579.txt', 'hunting': 'lib/43452.txt', 'monk': 'lib/38602.txt', 'amber': 'lib/8743.txt', 'trials': 'lib/46585.txt', 'jocelin': 'lib/37780.txt',
         'richard': 'lib/1503.txt', 'macbeth': 'lib/1533.txt', 'tambur': 'lib/1589.txt', 'mariner': 'lib/151.txt', 'mabin': 'lib/5160.txt', 'orkney': 'lib/57723.txt', 'gudrun': 'lib/17803.txt', 'gawain': 'lib/66084.txt', 'canterbury': 'lib/2383.txt', 'rip': 'lib/2048.txt'}
BOOKS = {'1 Corinthians': 'The First Epistle of Paul the Apostle to the Corinthians', 'Galatians': 'The Epistle of Paul the Apostle to the Galatians', '1 Samuel': 'The First Book of Samuel', '2 Samuel': 'The Second Book of Samuel', '1 Kings': 'The First Book of the Kings', '2 Kings': 'The Second Book of the Kings', 'Genesis': 'The First Book of Moses', 'Exodus': 'The Second Book of Moses', 'Numbers': 'The Fourth Book of Moses',
         'Deuteronomy': 'The Fifth Book of Moses', 'Joshua': 'The Book of Joshua', 'Judges': 'The Book of Judges', 'Ruth': 'The Book of Ruth', 'Job': 'The Book of Job', 'Psalm': 'The Book of Psalms', 'Proverbs': 'The Proverbs', 'Isaiah': 'The Book of the Prophet Isaiah', 'Jeremiah': 'The Book of the Prophet Jeremiah',
         'Lamentations': 'The Lamentations of Jeremiah', 'Ezekiel': 'The Book of the Prophet Ezekiel', 'Daniel': 'The Book of Daniel', 'Matthew': 'The Gospel According to Saint Matthew', 'Mark': 'The Gospel According to Saint Mark', 'Luke': 'The Gospel According to Saint Luke', 'John': 'The Gospel According to Saint John',
         'Acts': 'The Acts of the Apostles', '2 Corinthians': 'The Second Epistle of Paul the Apostle to the Corinthians', 'James': 'The General Epistle of James', 'Jude': 'The General Epistle of Jude', 'Revelation': 'The Revelation'}

def letters(t):
    return re.sub('[^a-z]', '', ''.join(c for c in unicodedata.normalize('NFD', t) if not unicodedata.combining(c)).lower())

def bible(raw):
    allv = [(m.start(), m.end(), m.group(1)) for m in re.finditer(r'(\d+:\d+)\s', raw)]
    def verse(at):
        m = re.match(r'^(.+) (\d+:\d+)(?:-(\d+))?$', at or '')
        if not m: return None
        heads = [h.start() for h in re.finditer(r'(?m)^' + re.escape(BOOKS.get(m.group(1), m.group(1))) + r'\b[^\n]*$', raw)]
        # the heading: the first verse that comes after it is 1:1 of its book
        out = []
        for h in heads:
            k = next((i for i, v in enumerate(allv) if v[0] > h), None)
            if k is None or allv[k][2] != '1:1' or allv[k][0] - h > 400: continue
            j = next((i for i in range(k, len(allv)) if allv[i][2] == m.group(2)), None)
            more = int(m.group(3)) - int(m.group(2).split(':')[1]) if m.group(3) else 0
            if j is not None: out.append(letters(raw[allv[j][1]: allv[j + 1 + more][0] if j + 1 + more < len(allv) else None]))
        return out[-1] if out else None
    return verse

def stands(hay, parts):
    at = hay.find(parts[0])
    while at >= 0:
        end, good = at + len(parts[0]), True
        for p in parts[1:]:
            i = hay.find(p, end)
            if i < 0 or i > end + 260: good = False; break
            end = i + len(p)
        if good: return True
        at = hay.find(parts[0], at + 1)
    return False

def main(folder):
    text, verse = {}, None
    for k, f in FILES.items():
        with open(os.path.join(folder, f), encoding='utf-8', errors='replace') as h: raw = h.read().replace('\r', '')
        if k == 'bible': verse = bible(raw); continue
        if f.endswith('.html'): raw = html.unescape(re.sub(r'<[^>]*>', ' ', raw))
        text[k] = letters(re.sub(r'\[\d+\]', ' ', raw))
    lines, bad = json.load(sys.stdin), []
    for l in lines:
        hay = verse(l['at']) if l['source'] == 'bible' else text[l['source']]
        if hay is None: bad.append('no such verse: %s for “%s”' % (l['at'], l['text'])); continue
        if not stands(hay, [letters(p) for p in l['original'].split('…')]): bad.append('not found in %s: “%s”' % (l['at'] or l['source'], l['original']))
    print('\n'.join(bad))
    print('FAILED: %d of %d originals.' % (len(bad), len(lines)) if bad else 'OK: all %d originals stand in their books.' % len(lines))
    return 1 if bad else 0

sys.exit(main(sys.argv[1]))
