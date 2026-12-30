#!/usr/bin/env python3
"""Loads the works of sources.json as plain text into raw/ (about 65 MB; not in the repository). Works from Project Gutenberg come from its mirror for programs.
A work without a text address is a scan that was cut to its English half by hand (`url` leads to it): it is not loaded here. What a line takes from it stands beside the line as `original`.
  python3 -I fetch.py"""
import json, os, subprocess, time
H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(os.path.join(H, 'raw'), exist_ok=True); got = miss = 0
for s in json.load(open(os.path.join(H, 'sources.json'), encoding='utf-8')):
    f = os.path.join(H, 'raw', f"{s['id']}.txt")
    if os.path.exists(f) or not s.get('text'): continue
    r = subprocess.run(['curl', '-s', '-f', '-m', '90', '--retry', '2', '-o', f, s['text']]); got += r.returncode == 0; miss += r.returncode != 0; time.sleep(.4)
    if r.returncode: print('not loaded:', s['id'], s['title'])
print(got, 'loaded,', miss, 'missing')
