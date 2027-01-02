# Makes the small copies of the paintings for the web page. Reads a list of jobs on the command line (a JSON file), makes only what is new or changed.
import sys, os, json
from PIL import Image, ImageFilter
jobs = json.load(open(sys.argv[1])); made = 0
for j in jobs:
    stamp = '%d %s' % (int(os.path.getmtime(j['src'])), json.dumps(j.get('how'))); mark = j['mark']
    if os.path.exists(j['out']) and os.path.exists(mark) and open(mark).read() == stamp: continue
    im = Image.open(j['src']).convert('RGB'); h = j['how']
    if h.get('crop'): im = im.crop(tuple(h['crop']))
    if h.get('light'): g = h['light']; im = im.point([min(255, round(255 * (i / 255) ** (1 / g))) for i in range(256)] * 3)
    w = h['w']
    if h.get('blur') and im.width > w: im = im.filter(ImageFilter.GaussianBlur(h['blur']))
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(j['out'], 'WEBP', quality=h['q'], method=6); open(mark, 'w').write(stamp); made += 1
print('pictures made: %d of %d' % (made, len(jobs)))
