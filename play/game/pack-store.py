"""Gravitas: puts the finished pictures of a packed game into the playable's picture store, without changing a single pixel.

    node play/game/pack.js <folder>
    python3 play/game/pack-store.py <folder>                    # 1. says what has to be uploaded
    python3 play/game/pack-store.py <folder> --list <listing>   # 2. after the uploads: learns the ids, then finishes the folder

Why: one version of the playable (an artifact) may hold 512 files and 256 MiB in all, and the pictures alone are more than that. The
artifact also has a picture store ("assets") of its own, 5000 files and 1 GiB, whose files the page loads from /_blob/<id>. So the
pictures live there, one lossless WebP file a picture, and a version of the playable holds the game's code and the list of pictures only.

What a run does:
  1. Every PNG that <folder>/art/final/manifest.js names is written again as lossless WebP and compared with the PNG point by point.
     The WebP files are kept in <folder>.store/ under the sha256 of their PNG, so a second run is quick.
  2. play/game/web-store.json knows which pictures are in the store already: sha256 of the PNG -> id in the store. Pictures that
     are not get a short name under <folder>.store/up/ and are listed in <folder>.store/upload.json, in parts of at most 25 files and
     60 MiB, which is what one upload takes. Upload each part (upload_asset). The store answers with each file's id; the ids
     cannot be worked out from the files. store-listing.py reads them out of the session's records into a listing file.
  3. --list <file> reads that listing (JSON with an "assets" list of { opaque_id, sha256 }), finds each new picture in it by the
     sha256 of its WebP file, and enters the ids in web-store.json. Commit that file: it is the only record of what is in the store.
  4. Once every picture has an id, the list of pictures names /_blob/<id> as each picture's file and the PNG files are dropped
     from <folder>. ui/kit.js loads a file whose name begins with a slash from that address as it is. Until then the folder is left
     alone, and the run ends with code 2.

A picture that was painted again is a new file with a new id; the old one stays in the store until somebody deletes it there
(delete_asset). --unused prints the ids that web-store.json knows and this folder no longer names. art/final in the repository is
not touched. pack-web.py is the other way to pack for the web (sheets among the page's own files); use one or the other. Needs Pillow.
"""
import hashlib
import json
import os
import shutil
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
KNOWN = os.path.join(HERE, 'web-store.json')
MOST_FILES, MOST_BYTES = 25, 60 * 2**20


def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()


def rgb(path):
    with Image.open(path) as im:
        return im.convert('RGBA' if 'A' in im.getbands() else 'RGB')


def encode(job):
    """(png, store folder) -> (sha256 of the png, webp path or None when the comparison failed, bytes of the png)."""
    png, store = job
    key = sha(png)
    out = os.path.join(store, key + '.webp')
    if not os.path.exists(out):
        im = rgb(png)
        tmp = out + '.part'
        im.save(tmp, 'WEBP', lossless=True, quality=70, method=4, exact=True)
        with Image.open(tmp) as back:
            if back.size != im.size or ImageChops.difference(back.convert(im.mode), im).getbbox() is not None:
                os.remove(tmp)
                return key, None, os.path.getsize(png)
        os.replace(tmp, out)
    return key, out, os.path.getsize(png)


def rows_of(pictures):
    for name, one in pictures.items():
        yield name, one
        for more in one.get('more') or []:
            if more and more.get('file'):
                yield name, more


def main(argv):
    args = [a for a in argv if not a.startswith('--')]
    listing = argv[argv.index('--list') + 1] if '--list' in argv else None
    if listing in args:
        args.remove(listing)
    if len(args) != 1:
        sys.exit(__doc__)
    folder = os.path.abspath(args[0])
    base = os.path.join(folder, 'art', 'final')
    store = folder + '.store'
    os.makedirs(os.path.join(store, 'up'), exist_ok=True)
    text = open(os.path.join(base, 'manifest.js'), encoding='utf-8').read()
    head, body = text.split('=', 1)
    man = json.loads(body.strip().rstrip(';'))
    rows = list(rows_of(man['pictures']))
    if any(r['file'].startswith('/') or 'y' in r for _, r in rows):
        sys.exit('this folder is packed for the web already: start from a fresh pack.js folder')
    known = json.load(open(KNOWN, encoding='utf-8')) if os.path.exists(KNOWN) else {}

    pngs = sorted({r['file'] for _, r in rows})
    with ProcessPoolExecutor() as pool:
        done = list(pool.map(encode, [(os.path.join(base, f), store) for f in pngs], chunksize=4))
    bad = [f for f, (_, out, _) in zip(pngs, done) if out is None]
    if bad:
        sys.exit('these pictures did not come back the same from WebP, nothing was changed: ' + ', '.join(bad[:8]))
    key_of = {f: key for f, (key, _, _) in zip(pngs, done)}
    webp_of = {key: out for key, out, _ in done}
    before = sum(n for _, _, n in done)
    after = sum(os.path.getsize(out) for _, out, _ in done)
    print(f'{len(rows)} pictures in {len(pngs)} files, {before / 1e6:.0f} MB as PNG, {after / 1e6:.0f} MB as lossless WebP')

    missing = sorted({k for k in key_of.values() if k not in known})
    if listing and missing:
        got = json.load(open(listing, encoding='utf-8'))
        by_sha = {a['sha256']: a for a in got.get('assets', got if isinstance(got, list) else [])}
        for key in missing:
            a = by_sha.get(sha(webp_of[key]))
            if a:
                known[key] = {'id': a.get('opaque_id') or a['id'], 'bytes': os.path.getsize(webp_of[key])}
        with open(KNOWN, 'w', encoding='utf-8') as f:
            json.dump(dict(sorted(known.items())), f, indent=0, separators=(',', ':'))
            f.write('\n')
        missing = [k for k in missing if k not in known]
        print(f'{len(known)} pictures are known to be in the store ({sum(v["bytes"] for v in known.values()) / 2**20:.0f} MiB)')

    if '--unused' in argv:
        used = set(key_of.values())
        print('in the store and no longer named:', ' '.join(v['id'] for k, v in known.items() if k not in used) or 'none')

    if missing:
        for old in os.listdir(os.path.join(store, 'up')):
            os.remove(os.path.join(store, 'up', old))
        parts, cur, size = [], [], 0
        for n, key in enumerate(missing, 1):
            short = os.path.join(store, 'up', f'{n:03d}.webp')
            shutil.copyfile(webp_of[key], short)   # a copy, not a link: an upload refuses a file with two names
            z = os.path.getsize(short)
            if cur and (len(cur) >= MOST_FILES or size + z > MOST_BYTES):
                parts.append(cur)
                cur, size = [], 0
            cur.append({'name': os.path.basename(short), 'path': short})
            size += z
        parts.append(cur)
        with open(os.path.join(store, 'upload.json'), 'w', encoding='utf-8') as f:
            json.dump(parts, f)
        print(f'{len(missing)} pictures are not in the store yet: {len(parts)} uploads, listed in {store}/upload.json. '
              'Upload them, save the store\'s listing, and run again with --list <listing>.')
        return 2

    for _, r in rows:
        png = r['file']
        r['file'] = '/_blob/' + known[key_of[png]]['id']
        r.pop('t', None)
    with open(os.path.join(base, 'manifest.js'), 'w', encoding='utf-8') as f:
        f.write(head + '= ' + json.dumps(man, separators=(',', ':')) + ';\n')
    for png in pngs:
        os.remove(os.path.join(base, png))
    for d, _, _ in sorted(os.walk(base), reverse=True):
        if d != base and not os.listdir(d):
            os.rmdir(d)
    print(f'{folder}: every picture is named by its place in the store; the folder holds the game and the list of pictures only')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
