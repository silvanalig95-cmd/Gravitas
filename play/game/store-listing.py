"""Gravitas: reads what the picture store answered out of the records of a Claude Code session, for pack-store.py --list.

    python3 play/game/store-listing.py <record file or folder>... > listing.json

An upload to the picture store (upload_asset) and its listing (list_assets) answer with each file's id and the sha256 of its
content. The ids cannot be worked out from the files, and copying hundreds of them by hand invites mistakes. A session keeps every
answer word for word in its record files (*.jsonl, under ~/.claude/projects/<project>/, the helpers' under <session>/subagents/),
so this reads the pairs from there. Prints { "assets": [ { "opaque_id", "sha256" } ] }, each id once.
"""
import json
import os
import re
import sys

PAIR = re.compile(r'opaque_id[\\"]+:[\\"]+([0-9a-f]{32})[\\"]+(.{0,400}?)(?<![a-z_])sha256[\\"]+:[\\"]+([0-9a-f]{64})', re.S)


def files(paths):
    for p in paths:
        if os.path.isdir(p):
            for d, _, names in os.walk(p):
                for n in names:
                    if n.endswith('.jsonl'):
                        yield os.path.join(d, n)
        else:
            yield p


def main(paths):
    if not paths:
        sys.exit(__doc__)
    found, clash = {}, set()
    for path in files(paths):
        with open(path, encoding='utf-8', errors='replace') as f:
            for line in f:
                if 'opaque_id' not in line:
                    continue
                for m in PAIR.finditer(line):
                    if 'opaque_id' in m.group(2):
                        continue   # the sha256 belongs to a later file
                    i, s = m.group(1), m.group(3)
                    if found.setdefault(i, s) != s:
                        clash.add(i)
    for i in clash:
        del found[i]
    if clash:
        print(f'{len(clash)} ids were named with two different contents and are left out', file=sys.stderr)
    print(f'{len(found)} files of the store found', file=sys.stderr)
    json.dump({'assets': [{'opaque_id': i, 'sha256': s} for i, s in sorted(found.items())]}, sys.stdout)


if __name__ == '__main__':
    main(sys.argv[1:])
