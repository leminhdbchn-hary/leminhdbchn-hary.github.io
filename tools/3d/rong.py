"""Dựng rồng hoạt hình theo ảnh mẫu của Minh Lê (sừng nai, bờm lửa, râu, đuôi lửa, bụng kem) cho 3 giai đoạn: rồng con, thiếu niên, trưởng thành.
Chạy: python tools/3d/rong.py <thư_mục_ra>      (cần: bpy numpy scipy scikit-image)
Ra: rong-1..3.glb + rong.json (thông số từng giai đoạn cho JS). Trứng và cánh dựng bằng JS (rong3d/).
Đầu rồng nhìn về -Y (glTF: +Z), 1 = 10 cm. Màu KHÔNG nằm trong mô hình: đỉnh chỉ mang "mặt nạ"
(Color: r bụng, g gai/đốm, b bóng kẽ, a vuốt; _FLOW: x nếp bụng, y má hồng, z vàng sáng ở đầu) để một mô hình tô được nhiều màu.
Bờm (Bom, LongDuoi): Color r = loại lọn (0 kem, .5 vàng, 1 lửa), g = gốc→ngọn, b = nhịp riêng."""
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.sparse import coo_matrix, diags
from skimage.measure import marching_cubes

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib3d import Skin, add, ball, empty, export, join, mat, reset, tube  # noqa: E402
from meo_that import A, blend, cone, ell, occlusion, smin, ss  # noqa: E402

N0 = A([0, -.70, 1.48])                 # gốc xương đầu ở kích thước chuẩn
# hs: cỡ đầu · co: cổ vươn (y, z) · bung/nguc: độ mập · chan: độ to chân · duoi: độ dài đuôi · mom: mõm dài · sung/tai/gai: cỡ sừng, vây tai, gai
GD = [
    dict(hs=1.00, co=(0, .04), bung=1.06, nguc=.94, chan=1.02, duoi=.92, mom=0, sung=.72, tai=1.0, gai=.80, bom=.90),
    dict(hs=.86, co=(-.06, .34), bung=1.06, nguc=1.02, chan=1.08, duoi=1.08, mom=.02, sung=.86, tai=1.0, gai=1.0, bom=1.0),
    dict(hs=.70, co=(-.16, 1.02), bung=1.10, nguc=1.20, chan=1.20, duoi=1.35, mom=.10, sung=1.10, tai=1.1, gai=1.30, bom=1.05),
]


def rig(g):
    n = N0 + A([0, *g['co']])
    B = {
        'hong': (None, (0, .80, 1.15), (0, .35, 1.15)), 'lung': ('hong', (0, .35, 1.15), (0, -.10, 1.15)),
        'nguc': ('lung', (0, -.10, 1.15), (0, -.50, 1.24)), 'co': ('nguc', (0, -.50, 1.24), tuple(n)),
        'dau': ('co', tuple(n), (0, n[1] - .6, n[2] + .4)),
    }
    side = {
        'ct1': ('nguc', (.36, -.40, 1.06), (.38, -.34, .66)), 'ct2': ('ct1', (.38, -.34, .66), (.38, -.44, .32)),
        'ct3': ('ct2', (.38, -.44, .32), (.38, -.52, .12)),
        'cs1': ('hong', (.36, .74, 1.06), (.42, .60, .68)), 'cs2': ('cs1', (.42, .60, .68), (.42, .82, .40)),
        'cs3': ('cs2', (.42, .82, .40), (.42, .78, .16)), 'cs4': ('cs3', (.42, .78, .16), (.42, .62, .12)),
    }
    for k, (p, a, b) in side.items():
        for s, h in ((-1, 'T'), (1, 'P')):
            B[k + h] = (p + h if p[:2] in ('ct', 'cs') else p, (a[0] * s, *a[1:]), (b[0] * s, *b[1:]))
    L = .29 * g['duoi']
    tail = [(0, 1.14 + L * i, 1.16) for i in range(8)]
    for i in range(7):
        B[f'duoi{i}'] = ('hong' if i == 0 else f'duoi{i - 1}', tail[i], tail[i + 1])
    return B, tail, n


def head(p, g):
    """Khối đầu ở kích thước chuẩn (p đã đưa về hệ chuẩn)."""
    q = p.copy()
    q[..., 0] = np.abs(q[..., 0])
    m = g['mom']
    d = blend([ell(q, (0, -.94, 2.22), (.97, .82, .78)), ell(q, (.46, -1.12, 1.90), (.55, .58, .42))], .24)
    snout = blend([ell(q, (0, -1.52 - m, 1.95), (.50, .44, .27)), ell(q, (.17, -1.66 - m, 1.97), (.30, .30, .20)), ell(q, (0, -1.42 - m * .8, 1.70), (.44, .40, .25))], .14)
    return smin(d, snout, .20)


def field(p, g, tail, n):
    q = p.copy()
    q[..., 0] = np.abs(q[..., 0])
    b, c, k = g['bung'], g['nguc'], g['chan']
    trunk = blend([cone(p, (0, .74, 1.10), (0, -.36, 1.16), .60 * b, .55 * c), ell(p, (0, .30, .96), (.66 * b, .80, .50))], .2)
    if g['co'][1] > .1:
        dai = np.clip(g['co'][1], 0, 1.0)
        trunk = smin(trunk, cone(p, (0, -.42, 1.30), tuple(n + A([0, -.10, .10])), .52 * c, .40 * g['hs'] + .05 + .04 * dai), .22)
    hs = g['hs']
    hd = head(N0 + (p - n) / hs, g) * hs
    fore = blend([cone(q, (.36, -.40, 1.02), (.38, -.36, .62), .27 * k, .22 * k), cone(q, (.38, -.36, .62), (.38, -.45, .20), .215 * k, .205 * k),
                  ell(q, (.38, -.55, .17), (.24, .28, .17))], .10)
    fore = blend([fore] + [ell(q, (.38 + dx, -.78 + abs(dx) * .4, .14), (.092, .12, .115)) for dx in (-.135, 0, .135)], .035)
    hind = blend([cone(q, (.32, .72, 1.02), (.42, .64, .62), .42 * k, .31 * k), cone(q, (.42, .66, .60), (.42, .80, .28), .28 * k, .205 * k),
                  ell(q, (.42, .62, .17), (.24, .34, .17))], .12)
    hind = blend([hind] + [ell(q, (.42 + dx, .33 + abs(dx) * .4, .14), (.092, .12, .115)) for dx in (-.135, 0, .135)], .035)
    r = lambda i: (.36 * (1 - i / 7) ** 1.05 + .100) * (.9 + .1 * b)
    tl = blend([cone(p, tail[i], tail[i + 1], r(i), r(i + 1)) for i in range(7)], .06)
    d = smin(trunk, hd, .10 if g['co'][1] < .1 else .16)
    return smin(smin(smin(d, fore, .14), hind, .18), tl, .24)


def cubes(f, lo, hi, h):
    lo, hi = A(lo, float), A(hi, float)
    ax = [np.arange(lo[i], hi[i], h) for i in range(3)]
    p = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    v, t, _, _ = marching_cubes(np.concatenate([f(c) for c in np.array_split(p, 12)]), 0, spacing=(h, h, h))
    return v + lo, t


def weights(p, faces, B, g, n):
    names, W = list(B), np.zeros((len(p), len(B)))
    rad = {'hon': .58, 'lun': .58, 'ngu': .54, 'co': .42, 'dau': .85, 'ct1': .26, 'ct2': .21, 'ct3': .22, 'cs1': .36, 'cs2': .25, 'cs3': .21, 'cs4': .24, 'duo': .22}
    for j, m in enumerate(names):
        _, a, b = B[m]
        a, b = A(a, float), A(b, float)
        t = np.clip((p - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1)
        d = np.linalg.norm(p - a - t[:, None] * (b - a), axis=1)
        w = 1 / (.12 + d / rad[m if m == 'co' else m[:3]]) ** 6
        if m[:2] in ('ct', 'cs'):
            w *= ss(-.06, .10, p[:, 0] * (-1 if m[-1] == 'T' else 1))
        W[:, j] = w
    W /= W.sum(1, keepdims=True)
    e = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]])
    M = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(p),) * 2).tocsr()
    M.data[:] = 1
    M = diags(1 / np.maximum(1, A(M.sum(1)).ravel())) @ M
    for _ in range(10):
        W = .5 * W + .5 * (M @ W)
    hd = names.index('dau')                     # cả khối đầu cứng theo xương đầu
    c = N0 + (p - n) / g['hs']
    k = np.maximum(ss(1.42, 1.68, c[:, 2]) * ss(.10, -.15, c[:, 1]), ss(-.98, -1.18, c[:, 1]) * ss(1.25, 1.42, c[:, 2]))[:, None]
    W = W * (1 - k)
    W[:, hd] += k[:, 0]
    top = np.sort(W, 1)[:, -4][:, None]
    W = np.where(W >= top, W, 0)
    return names, W / W.sum(1, keepdims=True)


def lock(p0, d, L, W, nm, bend=(0, 0, 0), flat=.42, seg=8, rows=9):
    """Một lọn bờm hình lá: gốc p0, hướng d, mặt rộng quay về nm, cong theo bend; trả về (đỉnh, mặt, t)."""
    p0, d, nm, bend = Vector(p0), Vector(d).normalized(), Vector(nm).normalized(), Vector(bend)
    vs, fs, ts = [], [], []
    for i in range(rows):
        t = i / (rows - 1)
        c = p0 + d * (L * t) + bend * (L * t * t)
        tg = (d + bend * 2 * t).normalized()
        wd = tg.cross(nm).normalized()
        n2 = wd.cross(tg)
        w = W * (math.sin(math.pi * min(1, .16 + .84 * t)) ** .85 * (1 - .25 * t) + .002)
        for j in range(seg):
            a = 2 * math.pi * j / seg
            vs.append(c + wd * (w * math.cos(a)) + n2 * (w * flat * math.sin(a) * (1 + .25 * math.cos(2 * a))))
            ts.append(t)
    for i in range(rows - 1):
        for j in range(seg):
            k = (j + 1) % seg
            fs.append((i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j))
    fs += [tuple(range(seg - 1, -1, -1)), tuple((rows - 1) * seg + j for j in range(seg))]
    return vs, fs, ts


class Bom:
    """Gom nhiều lọn thành một khối, giữ loại màu, vị trí dọc lọn và nhịp đung đưa."""

    def __init__(self):
        self.v, self.f, self.c = [], [], []

    def them(self, part, loai, i):
        o = len(self.v)
        self.v += part[0]
        self.f += [tuple(a + o for a in q) for q in part[1]]
        self.c += [(loai, t, (i * .618) % 1, 1) for t in part[2]]

    def xuat(self, ten, m, pivot):
        o = add(ten, self.v, self.f, m, pivot=pivot)
        at = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        at.data.foreach_set('color', A(self.c, dtype=np.float32).ravel())
        o.data.color_attributes.active_color = at


def rau(s, m, i):
    """Râu rồng: sợi mảnh uốn chữ S từ mép mõm."""
    p = [(s * .46, -1.60 - m, 1.97), (s * .72, -1.72 - m, 1.90), (s * .98, -1.70 - m, 1.96), (s * 1.20, -1.60 - m, 2.12), (s * 1.42, -1.50 - m, 2.12), (s * 1.50, -1.46 - m, 2.00)]
    v, f = tube(p, lambda t: .026 * (1 - .60 * t), 7, 6, 3)
    x0, x1 = .46, 1.50
    return v, f, [float(np.clip((abs(q.x) - x0) / (x1 - x0), 0, 1)) for q in v]


def bom_dau(g, face):
    b, k, i = Bom(), g['bom'], 0
    rnd = lambda a: .5 + .5 * math.sin(a * 12.9898 + 4.1)
    lon = g['co'][1] > .8
    for s in (-1, 1):
        # viền kem quanh má: ba lớp, lớp sau dài hơn
        for lop, (y, L, W, tu, den, n) in enumerate(((-.60, .66, .225, 16, -84, 7), (-.80, .54, .205, 6, -76, 6), (-1.00, .36, .155, -6, -56, 4))):
            for j in range(n):
                a = math.radians(tu + (den - tu) * (j + .5 * (lop % 2)) / (n - 1 + .5 * (lop % 2)))
                x, z = .90 * math.cos(a), 2.05 + .56 * math.sin(a)
                l = L * k * (.80 + .45 * rnd(i))
                b.them(lock((s * x * .92, y, z), (s * math.cos(a) * 1.0, .28 + .12 * lop, math.sin(a) - .28), l, W * k * (.85 + .3 * rnd(i + 7)), (s * .35 * math.cos(a), -1, .1), (s * .02, .26, .34 * math.cos(a) - .02)), 0, i)
                i += 1
        # chỏm kem cạnh sừng, chỏm lửa sau tai
        for a, y, L, W, c in ((60, -.92, .42, .17, 0), (44, -.84, .50, .18, 0), (42, -.48, .70, .21, 1), (22, -.44, .68, .21, 1), (2, -.42, .60, .20, 1)):
            a = math.radians(a)
            b.them(lock((s * .80 * math.cos(a), y, 2.22 + .66 * math.sin(a)), (s * math.cos(a), .45, math.sin(a) + .10), L * k, W * k, (s * .3, -1, .2), (s * .05, .25, .18)), c, i)
            i += 1
        b.them(rau(s, g['mom'], i), .5, i)
        i += 1
        if lon:   # bờm dài bay ra sau
            for j in range(9):
                a = math.radians(70 - 17 * j)
                L = 1.30 + .55 * rnd(i)
                b.them(lock((s * .66 * math.cos(a), -.42, 2.16 + .62 * math.sin(a)), (s * .42 * math.cos(a), 1, .30 * math.sin(a) - .05), L, .20 + .05 * rnd(i + 3), (s * 1, .2, .3), (s * .10, .05, .30 * math.sin(j * 1.7) - .12), rows=13), (0, .5, 1)[j % 3], i)
                i += 1
    # mào lửa trên trán: quạt lọn dựng, lớp sau cao hơn; giữa là chiếc lá vàng
    for y, z, n, L, W, mo, c in ((-1.10, 2.86, 5, .60, .200, 40, 1), (-.78, 2.90, 5, .72, .215, 44, 1), (-.42, 2.78, 4, .66, .21, 48, 1), (-1.36, 2.72, 3, .40, .150, 40, .5)):
        for j in range(n):
            u = j / (n - 1) * 2 - 1
            a = math.radians(u * mo)
            b.them(lock((u * .20, y, z - .05 * u * u), (math.sin(a) * .9, .42, math.cos(a)), L * k * (1 - .28 * abs(u)) * (.9 + .2 * rnd(i)), W * k, (0, -1, .35), (.22 * u, .50, -.02)), c, i)
            i += 1
    return b


def bom_duoi(g, e):
    """Chóp đuôi như ngọn lửa."""
    b, k = Bom(), .85 + .25 * (g['gai'] - .8)
    for i, (x, z, L, c) in enumerate(((0, .60, .84, 1), (.50, .50, .72, 1), (-.50, .50, .72, 1), (.10, -.05, .92, .75), (.80, .0, .62, .75), (-.80, .0, .62, .75), (.40, -.55, .66, 1), (-.40, -.55, .66, 1), (0, 1.3, .60, .75), (0, -.9, .50, 1))):
        b.them(lock(tuple(e + A([x * .10, -.10, z * .08])), (x, 1, z), L * k, .205 * k, (1, .1, .2) if abs(x) < .2 else (-z, .2, abs(x)), (-x * .30, .15, .45 if z >= 0 else .25)), c, i)
    return b


def tai(s, k):
    """Tai lá: mặt ngoài màu da, lòng tai là tấm riêng."""
    d, nm = (s * 1, .18, .30), (s * .28, -1, .10)
    v, f, _ = lock((0, 0, 0), d, .66 * k, .235 * k, nm, (s * .02, .10, .10), .30, 14, 14)
    o = Vector(nm).normalized() * (.050 * k)
    v2, f2, _ = lock(tuple(o + Vector((s * .08, 0, .02))), d, .50 * k, .150 * k, nm, (s * .02, .10, .10), .26, 12, 12)
    return (v, f), (v2, f2)


def mouth(w, h, n=17):
    """Viền miệng cười: mép trên hơi nhô giữa, đáy tròn; cùng số điểm để JS nội suy ngậm <-> há."""
    y = moi
    top = [(-w + 2 * w * i / n, y(-w + 2 * w * i / n)) for i in range(n + 1)]
    return top + [(w * math.cos(math.pi * i / n), y(w) + (y(0) - y(w) - h) * math.sin(math.pi * i / n) ** .72) for i in range(1, n)]


def moi(x):
    return 1.80 + .085 * (x / .30) ** 2 - .022 * math.cos(min(1, abs(x) / .22) * math.pi)


def tongue(w, h, n=24):
    return [(w * math.cos(2 * math.pi * i / n), 1.80 - h * .70 + h * .27 * math.sin(2 * math.pi * i / n)) for i in range(n)]


def build(no, out, target=6800):
    g = GD[no]
    reset()
    B, tail, n = rig(g)
    hs = g['hs']
    v, f = cubes(lambda p: field(p, g, tail, n), [-1.25, n[1] - 1.85 * hs - g['mom'], -.08], [1.25, tail[7][1] + .3, n[2] + 1.75 * hs], .042)
    v[:, 2] = np.maximum(v[:, 2], .005)
    da = mat('Da', '#ffffff', .6)
    o = add('Tho', [tuple(q) for q in v], [tuple(int(i) for i in q) for q in f], da)
    sm = o.modifiers.new('s', 'SMOOTH')
    sm.factor, sm.iterations = .5, 3
    dm = o.modifiers.new('d', 'DECIMATE')
    dm.ratio, dm.use_symmetry = min(1, target * 2 / len(f)), True
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    vs, fs = [tuple(q.co) for q in me.vertices], [tuple(p.vertices) for p in me.polygons]
    bpy.data.objects.remove(o)
    nb = len(vs)
    pb, tb = A(vs), A(fs)
    names, W = weights(pb, tb, B, g, n)
    tree = BVHTree.FromPolygons([Vector(q) for q in vs], fs)
    # gai dọc sống lưng, vuốt chân, chóp đuôi: khối cứng, lấy trọng số xương của điểm da gần nhất
    kind, wts = [0] * nb, [W]

    def rigid(part, k, bone=None, at=None):
        pv, pf = part
        o0 = len(vs)
        vs.extend(tuple(q) for q in pv)
        fs.extend(tuple(i + o0 for i in q) for q in pf)
        kind.extend([k] * len(pv))
        w = np.zeros(len(names))
        if bone:
            w[names.index(bone)] = 1
        else:
            w = W[np.argmin(np.linalg.norm(pb - A(at), axis=1))]
        wts.append(np.tile(w, (len(pv), 1)))
    H = lambda x, y, z: tuple(n + (A([x, y, z]) - N0) * hs)
    top = [(H(0, y, 9)[1], sz * hs) for y, sz in ((-.10, .24),)]
    y = n[1] + .62 * hs
    y1 = tail[6][1] + .10
    while y < y1:
        u = (y - n[1]) / (y1 - n[1])
        sz = .30 * (1 - .50 * u)
        top.append((y, sz))
        y += sz * .80 * g['gai'] ** .8 + .02
    for y, sz in top:
        hit, nr, _, _ = tree.ray_cast(Vector((0, y, 6)), Vector((0, 0, -1)))
        if hit is None:
            continue
        up = Vector((0, nr.y, max(.35, nr.z))).normalized()
        h = sz * g['gai'] ** .8
        fw = Vector((0, up.z, -up.y))
        rigid(lock(hit - up * .06 * h - fw * .25 * h, up * .85 + fw * .55, 1.35 * h, .42 * h, (1, 0, 0), tuple(fw * .45), .50)[:2], 1, at=hit)
    e = A(tail[7])
    for s, h in ((-1, 'T'), (1, 'P')):
        for bone, cx, cy in (('ct3', .38, -.78), ('cs4', .42, .33)):
            for dx in (-.135, 0, .135):
                rigid(ball((s * (cx + dx), cy + abs(dx) * .4 - .105, .115), (.066, .095, .070), 10, 8,
                           lambda x, y, z: (x * (1 - .35 * max(0, -y)), y, z - .25 * max(0, -y) ** 2)), 2, bone=bone + h)
    o = add('Rong', vs, fs, da)
    o.data.calc_loop_triangles()
    p, kind, W = A(vs), A(kind), np.concatenate(wts)
    c = N0 + (p - n) / hs
    x, y, z = p[:, 0], p[:, 1], p[:, 2]
    onhead = ss(1.44, 1.60, c[:, 2]) * ss(.0, -.2, c[:, 1])
    # bụng: hàm dưới, ngực, bụng, mặt dưới đuôi (giá trị quanh .5 là ranh giới, shader cắt gọn)
    ax = np.abs(x)
    jaw = .5 + 1.8 * (2.155 - .13 * ss(.12, .50, np.abs(c[:, 0])) + .05 * ss(.6, .95, np.abs(c[:, 0])) - .30 * ss(-1.05, -.60, c[:, 1]) - c[:, 2])
    neck = .5 + 1.8 * ((.40 * hs + .10) * .74 - ax) - 4 * np.maximum(0, y - (n[1] * .5 - .25) + (z - 1.2) * .15)
    tr = .5 + 1.8 * np.minimum(.50 - ax, 1.02 - z + .55 * np.maximum(0, -y - .1))
    tl = .5 + 2.2 * np.minimum(.95 * (.36 * np.clip(1 - (y - 1.14) / (2.03 * g['duoi']), 0, 1) ** 1.25 + .085) - ax, 1.10 - z)
    front = .5 + 1.8 * np.minimum(.44 - .16 * np.clip((1.0 - z) / .4, 0, 1) - ax, -(y + .50) * 1.4)
    body = np.where(y > 1.0, tl, np.maximum(tr, front))
    if g['co'][1] > .1:
        body = np.maximum(body, np.where((z > 1.25), neck, -1))
    belly = np.clip(jaw * onhead + np.clip(body, 0, 1) * (1 - onhead), 0, 1)
    q = np.c_[ax, y, z]                          # chân luôn là màu da: ranh giới bụng dừng ngay mép chân
    ch = g['chan']
    dl = np.minimum(np.minimum(cone(q, (.37, -.40, .95), (.38, -.40, .20), .27 * ch, .24 * ch), ell(q, (.38, -.58, .14), (.28, .40, .22))),
                    np.minimum(cone(q, (.34, .72, .95), (.42, .70, .30), .40 * ch, .27 * ch), ell(q, (.42, .55, .14), (.28, .45, .22))))
    leg = ss(.05, -.01, dl) * ss(1.02, .86, z)
    belly = np.where(kind > 0, 0, belly * (1 - leg))
    fold = np.where(y > 1.0, (y - 1.0) * 1.15 + 2.95, np.where(onhead > .5, -9, 0))
    ang = np.unwrap(np.arctan2(z - 1.45, -(y - .30)))
    mid = (y <= 1.0) & (onhead <= .5)
    fold = np.where(mid, np.where(z > 1.45, -(z - 1.45) * 1.15, -np.arctan2(z - 1.45, -(y - .30)) * 1.0), fold)
    blush = np.exp(-(((np.abs(c[:, 0]) - .72) / .19) ** 2 + ((c[:, 2] - 1.93) / .13) ** 2)) * ss(-1.0, -1.3, c[:, 1])
    # đầu và sống cổ sáng vàng hơn thân
    spot = np.where(kind > 0, 0, onhead * ss(-.2, -.9, c[:, 1]))
    at = o.data.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.c_[belly, kind == 1, occlusion(o), kind == 2].astype(np.float32).ravel())
    o.data.color_attributes.active_color = at
    fl = o.data.attributes.new('_FLOW', 'FLOAT_VECTOR', 'POINT')
    fl.data.foreach_set('vector', np.c_[fold, blush, spot].astype(np.float32).ravel())
    for j, m in enumerate(names):
        vg = o.vertex_groups.new(name=m)
        for i in np.nonzero(W[:, j] > .004)[0]:
            vg.add([int(i)], float(W[i, j]), 'REPLACE')
    arm = bpy.data.objects.new('Xuong', bpy.data.armatures.new('Xuong'))
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    for m, (par, a, b) in B.items():
        eb = arm.data.edit_bones.new(m)
        eb.head, eb.tail = a, b
        if par:
            eb.parent = arm.data.edit_bones[par]
    bpy.ops.object.mode_set(mode='OBJECT')
    o.parent = arm
    o.modifiers.new('a', 'ARMATURE').object = arm

    # nét mặt ở kích thước chuẩn; JS gắn vào xương đầu với tỉ lệ hs, gốc N0
    hv, hf = cubes(lambda q: head(q, g), [-1.1, -2.5, 1.2], [1.1, .1, 3.2], .04)
    face = Skin(([Vector(q) for q in hv], [tuple(int(i) for i in q) for q in hf]))
    nau, sung, vay = mat('Net', '#4a2a2a', .5), mat('Sung', '#ffffff', .35), mat('Vay', '#ffffff', .55)
    for s, h in ((-1, 'T'), (1, 'P')):
        q, nr = face.at(s * .475, 2.30)
        empty('Mat' + h, tuple(q))
        empty('MatHuong' + h, tuple(q + nr))
        m = face.at(s * .44, 2.70, .02)[0]
        add('May' + h, *tube(face.line([(s * .29, 2.665), (s * .37, 2.715), (s * .47, 2.720), (s * .57, 2.660)], .030), lambda t: .046 * math.sin(math.pi * (.14 + .80 * t)) ** .8, 10, 6, 4), mat('May', '#ffffff', .6), pivot=tuple(m))
        k = g['sung']                            # sừng nai: thân cong ra ngoài, hai nhánh tròn đầu
        b0 = Vector((s * .40, -.76, 2.80))
        P = lambda x, y, z: b0 + Vector((s * x, y, z)) * k
        R = lambda a, b: (lambda t: (a + (b - a) * t) * k ** .7)
        add('Sung' + h, *join(tube([b0, P(.13, .02, .20), P(.32, .06, .40), P(.40, .08, .64), P(.36, .06, .88)], R(.160, .105), 14, 7, 6),
                              tube([P(.26, .05, .34), P(.48, .0, .40), P(.68, -.03, .50), P(.76, -.03, .66)], R(.108, .084), 12, 6, 6),
                              tube([P(.39, .08, .60), P(.52, .16, .70), P(.60, .20, .82)], R(.092, .076), 12, 6, 6)), sung, pivot=tuple(b0))
        pv = Vector((s * .84, -.70, 2.36))
        a, b = tai(s, g['tai'])
        add('Tai' + h, [pv + q for q in a[0]], a[1], vay, pivot=tuple(pv))
        add('Trong' + h, [pv + q for q in b[0]], b[1], mat('Trong', '#ffffff', .6), pivot=tuple(pv))
        q, nr = face.at(s * .135, 2.085)
        add('Mui' + h, *ball(q + nr * .002, (.032, .020, .017), 14, 10), nau)
    b = bom_dau(g, face)
    b.xuat('Bom', mat('Bom', '#ffffff', .6), (0, 0, 0))
    b = bom_duoi(g, e)
    b.xuat('LongDuoi', mat('Bom', '#ffffff', .6), tuple(tail[6]))
    lines = [tube(face.line([(x, moi(x) + (.02 if abs(x) > .36 else 0)) for x in (-.40, -.34, -.27, -.20, -.10, 0, .10, .20, .27, .34, .40)], .004), lambda t: .0125 * (.5 + .5 * math.sin(math.pi * t)), 8, 5, 3)]
    add('Mieng', *join(*lines), nau)
    dark, pink = mat('Mom', '#7a2433', .6), mat('Luoi', '#f58a92', .5)
    for k, w, h in (('Mo', .295, .335), ('Ngam', .20, .006)):
        add('Mom' + k, *face.patch(mouth(w, h), .020, 7), dark)
        add('Luoi' + k, *face.patch(tongue(w * .62, h), .036, 6), pink)
    fg = []
    for s in (-1, 1):
        q, nr = face.at(s * .185, moi(.185) + .012, .012)
        fg.append(ball(q + Vector((0, 0, -.036)), (.030, .022, .052), 12, 10, lambda x, y, z: (x * (.35 + .65 * min(1, (z + 1) / 1.1)), y, z)))
    add('Nanh', *join(*fg), mat('Nanh', '#ffffff', .3))
    export(os.path.join(out, f'rong-{no + 1}.glb'), attributes=True)
    print('giai đoạn', no + 1, 'đỉnh', len(p), 'cổ', n)
    return dict(hs=hs, n=[float(n[0]), float(n[2]), float(-n[1])], mom=g['mom'])


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    r = [build(i, sys.argv[1]) for i in (map(int, sys.argv[2]) if len(sys.argv) > 2 else range(3))]
    if len(r) == 3:
        json.dump(r, open(os.path.join(sys.argv[1], 'rong.json'), 'w'))
