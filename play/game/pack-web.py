"""Gravitas: makes a packed game fit the web without changing a single pixel.

    node play/game/pack.js <folder>
    python3 play/game/pack-web.py <folder>

The Art Studio keeps the finished pictures as PNG, one file each. A page on the web may hold only so many files (512), and the game
has more pictures than that. So here the pictures are laid on sheets: a few pictures one below the other in one lossless WebP file.
Every picture is compared with its PNG point by point on the finished sheet before the PNG is dropped from the packed folder. The list
of the pictures (art/final/manifest.js) then names, for each picture, its sheet (`file`), how far down it begins (`y`) and a mark of
the sheet's content (`st`); ui/kit.js draws the part (see load() there). art/final in the repository is not touched. Needs Pillow.

The playable on the web no longer uses this: its pictures passed 256 MiB, the most one version of a page may hold, and live in
the page's picture store now (pack-store.py). This way is kept for a place that has no such store.

Which sheet a picture lies on depends on its name alone (a hash), not on its neighbours: a new or changed picture changes one sheet,
and only that sheet has to be sent again. SHEETS says how many sheets a kind of picture is spread over; at the numbers of pictures
planned (about 650 cards, 300 sites) that is two to four pictures a sheet, and about 460 picture files at most. Do not change a number
there without need: it moves every picture of that kind to another sheet.
"""
import hashlib
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image, ImageChops

SHEETS = {'card': 300, 'enemy': 24, 'gear': 6, 'follower': 2, 'hero': 3, 'place': 4, 'ground': 4, 'event': 28, 'site': 75,
          'figure': 8, 'screen': 2}
OTHER = 4             # a kind that is not named above
TALLEST = 15000       # a WebP is at most 16383 points high
LARGEST = 24 * 2**20  # and a file of the page at most 32 MiB


def fnv(text):
    h = 0x811c9dc5
    for b in text.encode('utf-8'):
        h = ((h ^ b) * 0x01000193) & 0xffffffff
    return h


def rgb(path):
    with Image.open(path) as im:
        return im.convert('RGBA' if 'A' in im.getbands() else 'RGB')


def lay(job):
    """One sheet: (base, sheet name, [(key, png, w, h)]) -> (sheet name, mark, bytes before, bytes after, [(key, y)]); mark None: it failed."""
    base, name, parts = job
    ims = [rgb(os.path.join(base, png)) for _, png, _, _ in parts]
    mode = 'RGBA' if any(i.mode == 'RGBA' for i in ims) else 'RGB'
    sheet = Image.new(mode, (max(i.width for i in ims), sum(i.height for i in ims)))
    at, y = [], 0
    for (key, _, _, _), im in zip(parts, ims):
        sheet.paste(im.convert(mode), (0, y))
        at.append((key, y))
        y += im.height
    out = os.path.join(base, name)
    sheet.save(out, 'WEBP', lossless=True, quality=70, method=4, exact=True)
    with Image.open(out) as back:
        back = back.convert(mode)
        for (key, y), im in zip(at, ims):
            part = back.crop((0, y, im.width, y + im.height))
            if part.size != im.size or ImageChops.difference(part, im.convert(mode)).getbbox() is not None:
                os.remove(out)
                return name, None, 0, 0, [(key, y)]
    with open(out, 'rb') as f:
        mark = hashlib.sha1(f.read()).hexdigest()[:10]
    return name, mark, sum(os.path.getsize(os.path.join(base, p[1])) for p in parts), os.path.getsize(out), at


def strip(one):
    """The list as the page reads it: without the note of where the PNG lay."""
    out = {k: v for k, v in one.items() if k != 'png'}
    if 'more' in out:
        out['more'] = [{k: v for k, v in m.items() if k != 'png'} for m in out['more']]
    return out


def main():
    if len(sys.argv) != 2 or not os.path.isfile(os.path.join(sys.argv[1], 'art', 'final', 'manifest.js')):
        sys.exit('Give the folder that pack.js wrote, with its finished pictures.')
    base = os.path.join(sys.argv[1], 'art', 'final')
    path = os.path.join(base, 'manifest.js')
    text = open(path, encoding='utf-8').read()
    head, body = text.split('=', 1)
    data = json.loads(body.strip().rstrip(';'))

    # every picture (a thing's first and its further ones), by the sheet its name sends it to
    rows, buckets = {}, {}
    for name in sorted(data['pictures']):
        one = data['pictures'][name]
        kind = name.split('/')[0]
        for n, p in enumerate([one] + one.get('more', [])):
            if not str(p.get('file', '')).lower().endswith('.png'):
                continue
            key = (name, n)
            rows[key] = p
            buckets.setdefault((kind, fnv(name) % SHEETS.get(kind, OTHER)), []).append((key, p['file'], p['w'], p['h']))
    jobs = []
    for (kind, b), parts in sorted(buckets.items()):
        # a sheet that would be too high or too heavy is cut into two or more, in the order of the names
        cuts, cur, high, heavy = [], [], 0, 0
        for part in parts:
            size = os.path.getsize(os.path.join(base, part[1]))
            if cur and (high + part[3] > TALLEST or heavy + size > LARGEST):
                cuts.append(cur)
                cur, high, heavy = [], 0, 0
            cur.append(part)
            high, heavy = high + part[3], heavy + size
        cuts.append(cur)
        for i, cut in enumerate(cuts):
            jobs.append((base, f'{kind}/s{b:03d}{"" if i == 0 else chr(ord("a") + i)}.webp', cut))
    for kind in {j[1].split('/')[0] for j in jobs}:
        os.makedirs(os.path.join(base, kind), exist_ok=True)

    before = after = 0
    with ProcessPoolExecutor() as pool:
        for name, mark, was, now, at in pool.map(lay, jobs, chunksize=2):
            if mark is None:
                sys.exit(f'The sheet {name} did not give back the picture {at[0][0]} exactly. The list was not changed.')
            before, after = before + was, after + now
            for key, y in at:
                p = rows[key]
                p['png'], p['file'], p['y'], p['st'] = p['file'], name, y, mark

    for p in rows.values():
        os.remove(os.path.join(base, p['png']))
    with open(path, 'w', encoding='utf-8') as f:
        f.write(head + '= ' + json.dumps({**data, 'pictures': {k: strip(v) for k, v in data['pictures'].items()}}, separators=(',', ':')) + ';\n')
    most = max(len(j[2]) for j in jobs)
    print(f'{len(rows)} pictures on {len(jobs)} sheets (at most {most} on one), {before / 2**20:.0f} MB as PNG, {after / 2**20:.0f} MB as lossless WebP')


if __name__ == '__main__':
    main()
