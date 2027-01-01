# Where the music of each piece really begins and ends. Some files have silence before or after it, and the next piece must come up while this one still
# sounds (ui/music.js, ENDS). Prints the table; put it into ui/music.js after a piece has been added. Needs ffmpeg and numpy.
#   python3 -I play/game/data/music-ends.py
import json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'sound', 'music')
s = open(os.path.join(HERE, 'manifest.js'), encoding='utf-8').read()
pieces = json.loads(re.sub(r',\s*\]', ']', s[s.index('{'):s.rindex('}') + 1]))['pieces']
short = lambda v: ('%.1f' % v).rstrip('0').rstrip('.')
def ends(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, p['file']), '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.float32); n = len(a) // 400; e = np.sqrt((a[:n * 400].reshape(n, 400) ** 2).mean(1) + 1e-12)
    heard = np.where(20 * np.log10(e / np.sqrt((e ** 2).mean())) > -32)[0]      # louder than 32 decibels below the piece's own mean
    first, last, long = heard[0] * .05, (heard[-1] + 1) * .05, len(a) / 8000
    return p['id'], first, last, long
with ThreadPoolExecutor(4) as x: rows = list(x.map(ends, pieces))
print('const ENDS = { ' + ', '.join("'%s': [%s, %s]" % (i, short(max(0, f - .1) if f > .35 else 0), short(l + .1)) for i, f, l, g in rows if f > .35 or g - l > .5) + ' };')
