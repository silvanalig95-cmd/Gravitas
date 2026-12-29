"""Gravitas: makes a packed game smaller for the web without changing a single pixel.

    node play/game/pack.js <folder>
    python3 play/game/pack-web.py <folder>

The Art Studio keeps the finished pictures as PNG. Here each one is written again as lossless WebP, about three quarters of the size,
and compared with the PNG pixel by pixel before the PNG is dropped from the packed folder. The list of the pictures (art/final/manifest.js)
then names the new files. art/final in the repository is not touched. Needs Pillow.
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image, ImageChops


def convert(png):
    out = png[:-4] + '.webp'
    with Image.open(png) as im:
        im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
        im.save(out, 'WEBP', lossless=True, quality=70, method=4, exact=True)
        with Image.open(out) as back:
            same = back.size == im.size and ImageChops.difference(im, back.convert(im.mode)).getbbox() is None
    if not same:
        os.remove(out)
        return png, None
    return png, (os.path.getsize(png), os.path.getsize(out))


def main():
    if len(sys.argv) != 2 or not os.path.isfile(os.path.join(sys.argv[1], 'art', 'final', 'manifest.js')):
        sys.exit('Give the folder that pack.js wrote, with its finished pictures.')
    base = os.path.join(sys.argv[1], 'art', 'final')
    todo = [os.path.join(r, f) for r, _, fs in os.walk(base) for f in fs if f.lower().endswith('.png')]
    done, before, after = set(), 0, 0
    with ProcessPoolExecutor() as pool:
        for png, sizes in pool.map(convert, todo, chunksize=4):
            if sizes is None:
                print('Kept as PNG, because the copy was not exact: ' + os.path.relpath(png, base))
                continue
            done.add(os.path.relpath(png, base).replace(os.sep, '/'))
            before, after = before + sizes[0], after + sizes[1]

    path = os.path.join(base, 'manifest.js')
    text = open(path, encoding='utf-8').read()
    head, body = text.split('=', 1)
    data = json.loads(body.strip().rstrip(';'))
    for one in data['pictures'].values():
        for p in [one] + one.get('more', []):
            if p.get('file') in done:
                p['file'] = p['file'][:-4] + '.webp'
    with open(path, 'w', encoding='utf-8') as f:
        f.write(head + '= ' + json.dumps(data, separators=(',', ':')) + ';\n')
    for f in done:
        os.remove(os.path.join(base, f))
    print(f'{len(done)} pictures, {before / 2**20:.0f} MB as PNG, {after / 2**20:.0f} MB as lossless WebP')


if __name__ == '__main__':
    main()
