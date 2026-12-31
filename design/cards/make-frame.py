# The border of the edition "Full painting": a briar cast in old gold on black iron. Computed as a relief (a height for every point), lit from the upper left.
# The stones of the rarity are part of it: each is cut in facets and sits in a collar of its own, held by thorns, so there is one frame for each rarity.
#   python3 -I design/cards/make-frame.py [folder]      writes frame-full-0.png to frame-full-4.png (common to mythic) into play/game/ui, or into the folder
import os, sys, numpy as np
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'play', 'game', 'ui')
W, H, S = 216, 304, 6; EDGE = 9.0; C, R0 = 4.7, 5.2                     # size of the card, points for each unit; where the painting begins; the middle line of the briar and the radius of its corners
w, h = W * S, H * S
y, x = np.mgrid[0:h, 0:w].astype(np.float32); x = (x + .5) / S; y = (y + .5) / S; d = np.minimum(np.minimum(x, W - x), np.minimum(y, H - y))
# along the middle line: s (how far round the card) and v (how far to the inside of it)
a, b = W / 2 - C, H / 2 - C; px, py = x - W / 2, y - H / 2; qx, qy = np.abs(px) - (a - R0), np.abs(py) - (b - R0)
v = R0 - np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) - np.minimum(np.maximum(qx, qy), 0); q = np.pi / 2 * R0; LX, LY = 2 * (a - R0), 2 * (b - R0); N = 2 * (LX + LY) + 4 * q
corner = (qx > 0) & (qy > 0); an = np.arctan2(np.maximum(qy, 1e-6), np.maximum(qx, 1e-6)) * R0                   # 0 at the side, q at the top or foot
s = np.where(corner, np.where(px > 0, np.where(py > 0, LX + q + LY + an, LX + q - an), np.where(py > 0, 2 * LX + LY + 3 * q - an, 2 * LX + 2 * LY + 3 * q + an)),
    np.where(qx > qy, np.where(px > 0, LX + q + py + LY / 2, 2 * LX + LY + 3 * q + LY / 2 - py), np.where(py > 0, LX + LY + 2 * q + LX / 2 - px, px + LX / 2)))
def spot(t, off=0):                                                     # the point at t round the card, `off` to the inside, and the directions along and inwards
    t %= N
    for L, (x0, y0), (dx, dy), c in [(LX, (C + R0, C), (1, 0), (W - C - R0, C + R0, -90)), (LY, (W - C, C + R0), (0, 1), (W - C - R0, H - C - R0, 0)), (LX, (W - C - R0, H - C), (-1, 0), (C + R0, H - C - R0, 90)), (LY, (C, H - C - R0), (0, -1), (C + R0, C + R0, 180))]:
        if t < L: nx, ny = -dy, dx; return x0 + dx * t + nx * off, y0 + dy * t + ny * off, (dx, dy), (nx, ny)
        t -= L
        if t < q: g = np.radians(c[2]) + t / R0; nx, ny = -np.cos(g), -np.sin(g); return c[0] - nx * (R0 - off), c[1] - ny * (R0 - off), (-np.sin(g), np.cos(g)), (nx, ny)
        t -= q
    return spot(0, off)
roll = lambda d, a, b, top: top * np.sqrt(np.clip(1 - np.clip((d - (a + b) / 2) / ((b - a) / 2), -1, 1) ** 2, 0, 1))
g = np.maximum(np.where(d < EDGE, .02, 0), roll(d, .15, 1.15, .55)).astype(np.float32); solid = d < EDGE
WAVES = 37; k = 2 * np.pi * WAVES / N; A1, A2 = .75, 2.05
c1, c2 = A1 * np.sin(k * s), A2 * np.sin(k * s + np.pi); n1, n2 = np.sqrt(1 + (A1 * k * np.cos(k * s)) ** 2), np.sqrt(1 + (A2 * k * np.cos(k * s + np.pi)) ** 2)
def tube(c, n, r, top, lift=0): t = np.abs(v - c) / n / r; return np.where(t < 1, lift + top * np.sqrt(np.clip(1 - t * t, 0, 1)), 0)
bark = 1 + .05 * np.sin(k * s * 6.0 + v * 2.2)
g = np.maximum(g, tube(c1, n1, 1.22, 1.55, .35) * bark); g = np.maximum(g, tube(c2, n2, .74, 1.0, .55 + .62 * np.cos(k * s)))          # the shoot goes over the stem and under it by turns
def lay(shape, x0, y0, ang, L, B, top, bend=0, vein=0):
    ca, sa = np.cos(ang), np.sin(ang); m = B + abs(bend) + 1; X0, X1 = sorted((x0, x0 + L * ca)); Y0, Y1 = sorted((y0, y0 + L * sa)); A, Z, E, F = max(0, int((Y0 - m) * S)), min(h, int((Y1 + m) * S)), max(0, int((X0 - m) * S)), min(w, int((X1 + m) * S))
    X, Y = x[A:Z, E:F] - x0, y[A:Z, E:F] - y0; p = X * ca + Y * sa; t = p / L; on = (t > 0) & (t < 1); t = np.clip(t, 0, 1); o = -X * sa + Y * ca - bend * t * t
    if shape == 'thorn': bb = B * (1 - t) ** .85 + 1e-3; z = top * (1 - .45 * t) * np.sqrt(np.clip(1 - (o / bb) ** 2, 0, 1))
    else: bb = B * np.sin(np.pi * t ** .8) ** .9 + 1e-3; z = top * np.sqrt(np.clip(1 - (np.abs(o) / bb) ** 2.4, 0, 1)) * (.55 + .45 * np.sin(np.pi * np.clip(t * .9 + .08, 0, 1))) - vein * np.exp(-(o / .16) ** 2) * (t < .9)
    z = np.where(on & (np.abs(o) < bb), z, 0); g[A:Z, E:F] = np.maximum(g[A:Z, E:F], z); solid[A:Z, E:F] |= z > .05
rng = np.random.default_rng(11); STEP = N / (WAVES * 2)
for i in range(WAVES * 2):                                              # a thorn at every bend of the stem, outwards and inwards by turns; here and there a leaf
    t = (i + .5) * STEP + rng.uniform(-1.2, 1.2); side = 1 if i % 2 else -1; X, Y, (tx, ty), (nx, ny) = spot(t, A1 * np.sin(k * t) + side * .7); lean = rng.uniform(.35, .75) * (1 if rng.random() < .75 else -1)
    vx, vy = nx * side + tx * lean, ny * side + ty * lean; lay('thorn', X, Y, np.arctan2(vy, vx), rng.uniform(8.6, 11.2) if side > 0 else 4.4, 1.55 if side > 0 else 1.2, 2.5 if side > 0 else 1.7, bend=1.5 * np.sign(lean) * -side)
    if i % 5 == 2: X, Y, (tx, ty), (nx, ny) = spot(t + 2, 1.2 * -side); e = 1 if rng.random() < .5 else -1; lay('leaf', X, Y, np.arctan2(ty * e - ny * side * .34, tx * e - nx * side * .34), 6.6, 1.55, 1.75, vein=.35)
# the stones
def ring(P): P = np.array(P, float); m = P.mean(0); out = []; 
def edges(P):                                                           # for a convex outline round 0, 0: the direction of each edge and how far it is
    e = []
    for (x0, y0), (x1, y1) in zip(P, P[1:] + P[:1]): nx, ny = y1 - y0, x0 - x1; l = np.hypot(nx, ny); nx, ny = nx / l, ny / l; D = nx * x0 + ny * y0; e.append((nx, ny, D) if D > 0 else (-nx, -ny, -D))
    return e
loz = lambda a, b: [(-a, 0), (0, -b), (a, 0), (0, b)]
hexa = lambda a, b, c: [(-a, 0), (-a + c, -b), (a - c, -b), (a, 0), (a - c, b), (-a + c, b)]
LIGHT = np.array([-.48, -.66, .58]); LIGHT /= np.linalg.norm(LIGHT)
TONE = {0: (112, 118, 128), 1: (74, 128, 214), 2: (232, 178, 58), 3: (236, 92, 32), 'bile': (148, 158, 44), 'rust': (170, 92, 38), 'blood': (140, 26, 28), 'bruise': (104, 58, 128)}
def stone(img, x0, y0, P, tone, table=.5, step=.76, bands=None, dull=False):
    E = edges(P); m = max(max(abs(a), abs(b)) for a, b in P) + 1; A, Z, L, F = [int(t * S) for t in (y0 - m, y0 + m, x0 - m, x0 + m)]; A, L, Z, F = max(A, 0), max(L, 0), min(Z, h), min(F, w); X, Y = x[A:Z, L:F] - x0, y[A:Z, L:F] - y0
    r = np.stack([(X * nx + Y * ny) / D for nx, ny, D in E]); f = r.argmax(0); r = r.max(0); on = r < 1; nn = np.array([(nx, ny) for nx, ny, _ in E])[f]; tilt = np.where(r < table, 0, np.where(r < step, .52, .86))[..., None]; n = np.dstack([nn * tilt, np.sqrt(1 - tilt ** 2)])
    dif = np.clip((n * LIGHT).sum(-1), 0, 1); hv = LIGHT + [0, 0, 1]; hv = hv / np.linalg.norm(hv); sp = np.clip((n * hv).sum(-1), 0, 1) ** 18; col = np.zeros(X.shape + (3,)) + np.array(TONE[tone] if not bands else (0, 0, 0), float)
    if bands:                                                           # several colours in one stone, joined on slanting lines
        t = (X + Y * .55) / (2 * max(p[0] for p in P)) + .5; cs = np.array([TONE[c] for c in bands], float); u = np.clip(t * len(cs) - .5, 0, len(cs) - 1.001); i = u.astype(int); fr = np.clip((u - i - .5) * 3.2 + .5, 0, 1)[..., None]; col = cs[i] * (1 - fr) + cs[i + 1] * fr
    far = np.clip((X * -LIGHT[0] + Y * -LIGHT[1]) / m, -1, 1); lum = .20 + 1.05 * dif ** 1.3; inner = np.where(r < table, .30 * far + .10, .16 * far); c = col * (lum + inner)[..., None]                     # light that has gone through the stone gathers on the side away from the lamp
    c = c + (255 - c) * (np.clip(sp * (.16 if dull else .5), 0, 1))[..., None]; line = np.exp(-((r - table) / .022) ** 2) * .30 + np.exp(-((r - step) / .02) ** 2) * .14; sheen = np.clip(1 - np.abs((X * .8 + Y * 1.0) / (m * .30) + 1.15), 0, 1) * (r < table) * (.10 if dull else .34); c = c + (255 - c) * (line + sheen)[..., None]
    c *= (1 - .55 * np.clip((r - .93) / .07, 0, 1))[..., None]; q_ = img[A:Z, L:F]; q_[on] = c[on]
def far(x0, y0, P): return np.max(np.stack([(x - x0) * nx + (y - y0) * ny - D for nx, ny, D in edges(P)]), 0)     # how far outside the outline
def claw(x0, y0, P, which=None):
    for i, (a_, b_) in enumerate(P):
        if which is not None and i not in which: continue
        l = np.hypot(a_, b_); ux, uy = a_ / l, b_ / l; lay('thorn', x0 + a_ + ux * 1.7, y0 + b_ + uy * 1.7, np.arctan2(-uy, -ux), 3.9, 1.15, 2.9)
def blur(a, r): fy = np.fft.fftfreq(a.shape[0])[:, None]; fx = np.fft.rfftfreq(a.shape[1])[None]; return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * r) ** 2 * (fy ** 2 + fx ** 2)), a.shape).astype(np.float32)
nz1 = blur(rng.random((h, w)).astype(np.float32), 5); nz1 = (nz1 - nz1.mean()) / nz1.std(); nz2 = blur(rng.random((h, w)).astype(np.float32), 1.1); nz2 = (nz2 - nz2.mean()) / nz2.std()
base = (g.copy(), solid.copy()); MID = W / 2; FOOT = H - 4.45; SEAT = 2.0
def small(d_, P, tone, tone2=None): return [(MID - d_, FOOT, P, tone, None), (MID + d_, FOOT, P, tone2 or tone, None)]
SETS = {0: [(MID, H - 6.6, loz(6.6, 4.9), 0, None)],
  1: [(MID, H - 7.2, loz(8.6, 5.5), 1, None)] + small(24, loz(3.5, 2.4), 1),
  2: [(MID, H - 7.5, loz(11, 5.8), 2, None)] + small(26.5, loz(3.6, 2.45), 2) + small(38, loz(3.1, 2.2), 2),
  3: [(MID, H - 7.6, hexa(16.5, 5.9, 6.1), 3, None)] + small(29, hexa(5.2, 2.45, 2.5), 3) + small(42, loz(3.5, 2.4), 3) + small(53, loz(3.0, 2.15), 3),
  4: [(MID, H - 7.8, hexa(19.5, 6.1, 6.3), 'rust', ['bile', 'rust', 'blood', 'bruise'])] + small(33.5, hexa(6.4, 2.5, 2.6), 'bile', 'bruise') + small(47.5, loz(3.6, 2.45), 'bile', 'bruise') + small(58.5, loz(3.2, 2.25), 'bile', 'bruise') + small(68.5, loz(2.8, 2.05), 'bile', 'bruise') + small(MID - 4.75, [(-2.6, -2.6), (2.6, -2.6), (2.6, 2.6), (-2.6, 2.6)], 'bile', 'bruise')}
for tier, stones in SETS.items():
    g, solid = base[0].copy(), base[1].copy(); holes = np.zeros((h, w), bool); e0 = far(*stones[0][:3]); D = np.minimum(d - EDGE, np.where(d > 1.15, e0 - SEAT, 9))
    g[(e0 < SEAT) & (d > 1.15)] = .02; solid |= D < 0; g[...] = np.maximum(g, np.where(D < 0, .02, 0)); g[...] = np.maximum(g, roll(-D, 0, 1.25, .8) * (D < 0) * (e0 > .2))      # the inner roll goes up round the great stone and comes down behind it
    for n, (x0, y0, P, tone, bands) in enumerate(stones):                # where a stone lies among the stems it has a thin edge of its own, and the stems go under it
        e = e0 if n == 0 else far(x0, y0, P); hole = e < .3; seat = (e < .95) & (d > 1.15) & (d < EDGE - 1.25); g[seat] = .02; g[...] = np.maximum(g, roll(e, .3, .95, .95) * seat); g[hole] = 0; holes |= hole
    keep = g.copy(); big = stones[0]; claw(big[0], big[1], big[2], [1] if tier < 3 else [1, 2])
    held = holes & (g > keep + .05); q_ = blur(np.where(solid, g, 0), .9); gy, gx = np.gradient(q_ * S); nrm = np.sqrt(gx ** 2 + gy ** 2 + 1); n = np.stack([-gx / nrm, -gy / nrm, 1 / nrm])
    dif = np.clip((n * LIGHT[:, None, None]).sum(0), 0, 1); hv = LIGHT + [0, 0, 1]; hv = hv / np.linalg.norm(hv); sp = np.clip((n * hv[:, None, None]).sum(0), 0, 1); ao = np.clip(.5 + (q_ - blur(q_, 5.5)) * .55, 0, 1)
    val = np.clip((.10 + .92 * dif) * (.24 + ao) * (1 + .06 * nz1 + .03 * nz2), 0, 1.2); stops = [0, .16, .38, .62, .85, 1.2]; ramp = np.array([[9, 8, 8], [42, 29, 17], [112, 79, 38], [182, 136, 68], [228, 186, 110], [250, 224, 164]], float)
    rgb = np.stack([np.interp(val, stops, ramp[:, i]) for i in range(3)], -1); rgb += (sp ** 26)[..., None] * np.array([120, 104, 74]) * np.clip(ao * 1.5 - .2, 0, 1)[..., None]
    low = np.clip((.34 - g) / .26, 0, 1)[..., None]; iron = np.array([15, 15, 17]) * (1 + .10 * nz1 + .10 * nz2)[..., None] * (.55 + .6 * ao)[..., None]; rgb = rgb * (1 - low) + iron * low            # the ground between the stems: black iron
    gems = rgb.copy()
    for x0, y0, P, tone, bands in stones: stone(gems, x0, y0, P, tone, bands=bands, dull=tier == 0)
    m = (holes & ~held)[..., None]; shade = 1 - .55 * np.clip(blur(held.astype(np.float32), 3) * 1.6 + blur((~holes & (g > 1)).astype(np.float32), 2.2) * .5, 0, 1)[..., None]; rgb = np.where(m, gems * shade, rgb)
    al = solid.astype(np.float32); sh = blur(np.roll(np.roll(al, int(1.1 * S), 0), int(.8 * S), 1), 1.5 * S) * .85; a_ = al + (1 - al) * np.clip(sh, 0, .85); rgb = np.clip(rgb * al[..., None] + np.array([4, 4, 6]) * (1 - al[..., None]), 0, 255)         # and what the frame throws on the painting
    im = np.dstack([rgb * a_[..., None], a_ * 255]); f = S // 3; im = im.reshape(h // f, f, w // f, f, 4).mean((1, 3)); a3 = im[..., 3:] / 255; im[..., :3] = np.where(a3 > 0, im[..., :3] / np.maximum(a3, 1e-4), 0)
    Image.fromarray(np.clip(im + .5, 0, 255).astype('uint8'), 'RGBA').save(os.path.join(OUT, f'frame-full-{tier}.png'), optimize=True)
print('five frames written')
