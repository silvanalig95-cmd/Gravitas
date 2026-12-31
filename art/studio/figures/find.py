# python3 -I art/studio/figures/find.py <folder of the model> [picture ...]      (without pictures: a path a line from the standard input)
#
# Looks for persons and beasts in paintings and adds what it sees to found.json. Needs numpy, Pillow, and onnxruntime, and the model RT-DETR v2
# (Apache 2.0): https://huggingface.co/onnx-community/rtdetr_v2_r18vd-ONNX, its files config.json and onnx/model.onnx in one folder. About a second a picture.
import json, os, sys
import numpy as np, onnxruntime as ort
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); FINAL = os.path.join(HERE, '..', '..', 'final'); OUT = os.path.join(HERE, 'found.json')
KEEP = {'person', 'bird', 'cat', 'dog', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra', 'giraffe'}

def overlap(a, b):
    x = max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
    return x / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - x)

def main(model, pictures):
    names = json.load(open(os.path.join(model, 'config.json')))['id2label']; file = next(p for p in (os.path.join(model, n) for n in ('model.onnx', 'onnx/model.onnx', 'm.onnx')) if os.path.exists(p))
    ses = ort.InferenceSession(file); outs = [o.name for o in ses.get_outputs()]; inp = ses.get_inputs()[0].name
    s = open(os.path.join(FINAL, 'manifest.js'), encoding='utf-8').read(); marks = {x['file'].rsplit('.', 1)[0]: x['t'] for v in json.loads(s[s.index('{'):s.rindex('}') + 1])['pictures'].values() for x in [v] + v.get('more', []) if x.get('file')}
    found = json.load(open(OUT, encoding='utf-8'))
    for path in pictures:
        key = '/'.join(path.replace('\\', '/').split('/')[-2:]).rsplit('.', 1)[0]
        if key not in marks: print('not in the list of pictures:', key); continue
        x = (np.asarray(Image.open(path).convert('RGB').resize((640, 640), Image.BILINEAR), np.float32) / 255).transpose(2, 0, 1)[None]
        o = dict(zip(outs, ses.run(None, {inp: x}))); sure = 1 / (1 + np.exp(-o['logits'][0])); best = sure.max(1); seen = []
        for i in np.argsort(-best)[:60]:
            what = names[str(int(sure[i].argmax()))]
            if best[i] < .4 or len(seen) == 6: break
            if what not in KEEP: continue
            cx, cy, w, h = (float(v) for v in o['pred_boxes'][0][i]); b = [max(0, cx - w / 2), max(0, cy - h / 2), min(1, cx + w / 2), min(1, cy + h / 2)]
            if all(overlap(b, r[1]) < .6 for r in seen): seen.append((what, b, float(best[i])))
        found[key] = {'t': marks[key], 'seen': [[w] + [round(1000 * v) for v in b] + [round(100 * c)] for w, b, c in seen]}; print(key, ' '.join(w for w, _, _ in seen) or 'nobody')
    with open(OUT, 'w', encoding='utf-8') as f: f.write('{\n' + ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v, separators=(',', ':')) for k, v in sorted(found.items())) + '\n}\n')

if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit('usage: find.py <folder of the model> [picture ...]')
    main(sys.argv[1], sys.argv[2:] or [l.strip() for l in sys.stdin if l.strip()])
