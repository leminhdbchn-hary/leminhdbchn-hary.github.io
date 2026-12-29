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
    dict(hs=1.00, co=(0, .04), bung=1.16, nguc=1.00, chan=1.16, duoi=1.24, mom=0, sung=1.12, tai=1.06, gai=.95, bom=1.0),
    dict(hs=.86, co=(-.06, .34), bung=1.14, nguc=1.08, chan=1.20, duoi=1.42, mom=.02, sung=1.20, tai=1.08, gai=1.15, bom=1.05),
    dict(hs=.70, co=(-.16, 1.02), bung=1.16, nguc=1.26, chan=1.28, duoi=1.70, mom=.10, sung=1.30, tai=1.15, gai=1.45, bom=1.12),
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
    d = blend([ell(q, (0, -.90, 2.30), (.97, .86, .90)), ell(q, (.44, -1.02, 1.92), (.58, .62, .46))], .28)
    d = smin(d, ell(q, (.47, -1.42, 2.30), (.27, .30, .36)), .05)      # mắt hơi lồi
    snout = blend([ell(q, (0, -1.46 - m, 1.92), (.56, .44, .29)), ell(q, (.13, -1.64 - m, 2.02), (.27, .26, .18)), ell(q, (0, -1.38 - m * .8, 1.68), (.48, .44, .28))], .20)
    return smin(d, snout, .20)


def field(p, g, tail, n):
    q = p.copy()
    q[..., 0] = np.abs(q[..., 0])
    b, c, k = g['bung'], g['nguc'], g['chan']
    trunk = blend([cone(p, (0, .74, 1.10), (0, -.36, 1.16), .60 * b, .55 * c), ell(p, (0, .30, .96), (.66 * b, .80, .50))], .2)
    if g['co'][1] > .1:
        dai = np.clip(g['co'][1], 0, 1.0)
        gi = (0, -.44 + .10 * dai, 1.30 + (n[2] - 1.30) * .50)             # cổ thon dần, hơi lượn chữ S
        r1 = .40 * g['hs'] + .05 + .04 * dai
        trunk = blend([trunk, cone(p, (0, -.42, 1.30), gi, .54 * c, .44 * c), cone(p, gi, tuple(n + A([0, -.10, .10])), .44 * c, r1), ell(p, (0, -.46 - .10 * dai, 1.28), (.52 * c, .46 * c, .50 * c))], .22)
    hs = g['hs']
    hd = head(N0 + (p - n) / hs, g) * hs
    fore = blend([cone(q, (.36, -.40, 1.02), (.38, -.36, .62), .27 * k, .22 * k), cone(q, (.38, -.36, .62), (.38, -.45, .20), .215 * k, .205 * k),
                  ell(q, (.38, -.55, .17), (.24, .28, .17))], .10)
    fore = blend([fore] + [ell(q, (.38 + dx, -.78 + abs(dx) * .4, .14), (.092, .12, .115)) for dx in (-.135, 0, .135)], .035)
    hind = blend([cone(q, (.32, .72, 1.02), (.42, .64, .62), .42 * k, .31 * k), cone(q, (.42, .66, .60), (.42, .80, .28), .28 * k, .205 * k),
                  ell(q, (.42, .62, .17), (.24, .34, .17))], .12)
    hind = blend([hind] + [ell(q, (.42 + dx, .33 + abs(dx) * .4, .14), (.092, .12, .115)) for dx in (-.135, 0, .135)], .035)
    r = lambda i: (.36 * (1 - i / 7) ** 1.45 + .088) * (.9 + .1 * b)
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


def lock(p0, d, L, W, nm, bend=(0, 0, 0), flat=.42, seg=8, rows=9, cong=0, nhon=2.1):
    """Một lọn bờm mập, đầu nhọn: gốc p0, hướng d, mặt rộng quay về nm, cong theo bend; cong > 0: ngọn uốn ngược lại kiểu chữ S."""
    p0, d, nm, bend = Vector(p0), Vector(d).normalized(), Vector(nm).normalized(), Vector(bend)
    vs, fs, ts = [], [], []
    for i in range(rows):
        t = i / (rows - 1)
        c = p0 + d * (L * t) + bend * (L * (t * t - cong * t ** 4))
        tg = (d + bend * (2 * t - 4 * cong * t ** 3)).normalized()
        wd = tg.cross(nm).normalized()
        n2 = wd.cross(tg)
        w = W * ((min(1, .55 + 1.6 * t) if t < .28 else 1) * (1 - ((t - .28) / .72) ** nhon if t > .28 else 1) + .002)
        for j in range(seg):
            a = 2 * math.pi * j / seg
            vs.append(c + wd * (w * math.cos(a)) + n2 * (w * flat * math.sin(a)))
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
    p = [(s * .58, -1.46 - m, 1.96), (s * .84, -1.62 - m, 1.84), (s * 1.12, -1.62 - m, 1.86), (s * 1.38, -1.52 - m, 2.04), (s * 1.62, -1.46 - m, 2.12), (s * 1.80, -1.42 - m, 2.02), (s * 1.80, -1.40 - m, 1.86)]
    v, f = tube(p, lambda t: .036 * (1 - .55 * t), 8, 6, 3)
    x0, x1 = .58, 1.80
    return v, f, [float(np.clip((abs(q.x) - x0) / (x1 - x0), 0, 1)) for q in v]


def bom_dau(g, face):
    b, k, i = Bom(), g['bom'], 0
    rnd = lambda a: .5 + .5 * math.sin(a * 12.9898 + 4.1)
    lon = g['co'][1] > .8

    def them(p, loai):
        nonlocal i
        b.them(p, loai, i)
        i += 1
    for s in (-1, 1):
        # bờm má kem: lọn to, mập, xếp lớp; càng xuống dưới càng rủ, ngọn hất nhẹ ra ngoài
        for y, L, W, ds in ((-.44, .84, .24, (14, -4, -22, -40, -60, -82)), (-.70, .70, .225, (2, -18, -38, -58, -80)), (-.94, .48, .19, (-14, -36, -58, -82))):
            for a0 in ds:
                a = math.radians(a0)
                x, z = .86 * math.cos(a), 2.02 + .54 * math.sin(a)
                them(lock((s * x, y, z), (s * (math.cos(a) + .16), .16, math.sin(a) - .50), L * k * (.90 + .26 * rnd(i)), W * k * (.90 + .22 * rnd(i + 5)), (s * .35 * math.cos(a), -1, .15), (s * (.06 + .16 * rnd(i + 2)), .02 - .10 * rnd(i + 4), .22 + .16 * rnd(i + 1)), .74, seg=10, rows=12, cong=.35, nhon=1.3), 0)
        # chỏm kem cạnh sừng và trên tai, lọn lửa sau tai
        for a, y, L, W, c in ((50, -.86, .40, .20, 0), (30, -.82, .46, .22, 0), (38, -.44, .66, .25, 1), (12, -.44, .66, .25, 1)):
            a = math.radians(a)
            them(lock((s * .78 * math.cos(a), y, 2.28 + .72 * math.sin(a)), (s * math.cos(a), .35, math.sin(a) + .05), L * k, W * k, (s * .3, -1, .2), (s * .10, .20, .34), .46, cong=.2), c)
        if lon:   # bờm dài bay ra sau
            for j in range(7):
                a = math.radians(66 - 21 * j)
                them(lock((s * .62 * math.cos(a), -.40, 2.16 + .60 * math.sin(a)), (s * .46 * math.cos(a), 1, .30 * math.sin(a) - .05), 1.45 + .55 * rnd(i), .27 + .05 * rnd(i + 3), (s * 1, .2, .3), (s * .14, .05, .34 * math.sin(j * 1.7) + .10), .42, rows=12, cong=.5), (0, .5, 1)[j % 3])
    # mào lửa thấp, mập, các lọn cùng ngả một bên như ngọn lửa; chỏm vàng ba nhánh rủ trước trán. Thấp hơn sừng để sừng luôn nổi
    for x, y, z, u, L, W, c in ((.02, -.30, 3.00, .06, 1.00, .31, 1), (-.26, -.40, 2.95, -.40, .78, .27, 1), (.28, -.40, 2.95, .44, .80, .27, 1), (-.12, -.66, 3.08, -.22, .92, .28, 1), (.16, -.70, 3.07, .24, .84, .27, 1), (.02, -.94, 3.10, .02, .66, .24, .75)):
        them(lock((x, y, z), (math.sin(u), .16, math.cos(u)), L * k, W * k, (-.2 * u, -1, .30), (.46, .46, -.04), .62, seg=12, rows=13, cong=.45, nhon=1.5), c)
    for u, L, W, c in ((-1.0, .34, .11, .75), (1.0, .34, .11, .75), (-.48, .46, .13, .75), (.48, .46, .13, .75), (0, .56, .15, .75)):
        p, n = face.at(.10 * math.sin(u), 2.90)[:2]
        q = face.at(.50 * math.sin(u), 2.90 + .22 * math.cos(u))[0]
        them(lock(tuple(p - n * .03), tuple((q - p).normalized() + n * .10), L * k, W * k, tuple(n), (.12 * math.sin(u), .10, .14), .50, seg=10, rows=11, cong=.2, nhon=1.6), c)
    return b


def bom_duoi(g, e):
    """Chóp đuôi như ngọn lửa: lọn to uốn cùng chiều, xoè hai bên."""
    b, k = Bom(), .95 + .25 * (g['gai'] - .9)
    for i, (x, z, L, c) in enumerate(((0, .75, .95, 1), (.55, .62, .82, 1), (-.55, .62, .82, 1), (.22, .05, 1.10, .75), (-.25, .0, 1.02, 1), (.85, .05, .66, .75), (-.85, .05, .66, .75), (.42, -.60, .74, 1), (-.42, -.60, .74, 1), (0, -.75, .70, .75), (0, 1.35, .58, 1))):
        b.them(lock(tuple(e + A([x * .11, -.14, z * .08])), (x, 1, z), L * k, .27 * k, (1, .1, .2) if abs(x) < .3 else (-z, .2, abs(x)), (-x * .25 + .22, .05, .80), .5, cong=.30, nhon=1.5), c, i)
    return b


def tai(s, k):
    """Tai lá: mặt ngoài màu da, lòng tai là tấm riêng."""
    d, nm = (s * 1, .18, .30), (s * .28, -1, .10)
    v, f, _ = lock((0, 0, 0), d, .80 * k, .27 * k, nm, (s * .02, .10, .16), .30, 14, 14)
    o = Vector(nm).normalized() * (.050 * k)
    v2, f2, _ = lock(tuple(o + Vector((s * .08, 0, .02))), d, .62 * k, .180 * k, nm, (s * .02, .10, .16), .26, 12, 12)
    return (v, f), (v2, f2)


def build(no, out, target=5600):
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
        sz = .36 * (1 - .50 * u)
        top.append((y, sz))
        y += sz * .80 * g['gai'] ** .8 + .02
    for y, sz in top:
        hit, nr, _, _ = tree.ray_cast(Vector((0, y, 6)), Vector((0, 0, -1)))
        if hit is None:
            continue
        up = Vector((0, nr.y, max(.35, nr.z))).normalized()
        h = sz * g['gai'] ** .8
        fw = Vector((0, up.z, -up.y))
        rigid(lock(hit - up * .06 * h - fw * .25 * h, up * .95 + fw * .35, 1.30 * h, .46 * h, (1, 0, 0), tuple(fw * .70), .50)[:2], 1, at=hit)
    e = A(tail[7])
    for s, h in ((-1, 'T'), (1, 'P')):
        for bone, cx, cy in (('ct3', .38, -.78), ('cs4', .42, .33)):
            for dx in (-.135, 0, .135):
                rigid(ball((s * (cx + dx), cy + abs(dx) * .4 - .105, .115), (.078, .105, .080), 10, 8,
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
    tl = .5 + 2.2 * np.minimum(.95 * (.36 * np.clip(1 - (y - 1.14) / (2.03 * g["duoi"]), 0, 1) ** 1.6 + .075) - ax, 1.10 - z)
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

    # mắt, mày, miệng vẽ thẳng trên da bằng shader (rong3d/rong.js); ở đây chỉ có sừng, tai, bờm. JS gắn vào xương đầu với tỉ lệ hs, gốc N0
    hv, hf = cubes(lambda q: head(q, g), [-1.1, -2.5, 1.2], [1.1, .1, 3.2], .04)
    face = Skin(([Vector(q) for q in hv], [tuple(int(i) for i in q) for q in hf]))
    sung, vay = mat('Sung', '#ffffff', .35), mat('Vay', '#ffffff', .55)
    for s, h in ((-1, 'T'), (1, 'P')):
        empty('Mat' + h, tuple(face.at(s * .47, 2.30)[0]))
        k = g['sung']                            # sừng nai mập, đầu tròn: thân cong ra ngoài, nhánh trước thấp, nhánh trên ngắn
        b0 = Vector((s * .42, -.78, 2.92))
        P = lambda x, y, z: b0 + Vector((s * x, y, z)) * k
        R = lambda a, b: (lambda t: (a + (b - a) * t) * k ** .8)
        add('Sung' + h, *join(tube([b0, P(.13, .03, .20), P(.30, .08, .40), P(.38, .10, .64), P(.33, .06, .90)], R(.200, .142), 16, 7, 6),
                              tube([P(.22, .06, .30), P(.44, -.03, .33), P(.64, -.07, .43), P(.72, -.07, .60)], R(.142, .112), 14, 6, 6),
                              tube([P(.37, .10, .58), P(.50, .16, .68), P(.58, .19, .82)], R(.126, .102), 14, 6, 6)), sung, pivot=tuple(b0))
        pv = Vector((s * .84, -.72, 2.36))
        a, b = tai(s, g['tai'])
        add('Tai' + h, [pv + q for q in a[0]], a[1], vay, pivot=tuple(pv))
        add('Trong' + h, [pv + q for q in b[0]], b[1], mat('Trong', '#ffffff', .6), pivot=tuple(pv))
    b = bom_dau(g, face)
    b.xuat('Bom', mat('Bom', '#ffffff', .6), (0, 0, 0))
    b = Bom()                                    # râu để riêng vì không đổ bóng (bóng râu làm bẩn ngực)
    for s in (-1, 1):
        b.them(rau(s, g['mom'], 0), .5, s)
    b.xuat('Rau', mat('Bom', '#ffffff', .6), (0, 0, 0))
    b = bom_duoi(g, e)
    b.xuat('LongDuoi', mat('Bom', '#ffffff', .6), tuple(tail[6]))
    export(os.path.join(out, f'rong-{no + 1}.glb'), attributes=True)
    print('giai đoạn', no + 1, 'đỉnh', len(p), 'cổ', n)
    return dict(hs=hs, n=[float(n[0]), float(n[2]), float(-n[1])], mom=g['mom'])


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    r = [build(i, sys.argv[1]) for i in (map(int, sys.argv[2]) if len(sys.argv) > 2 else range(3))]
    if len(r) == 3:
        json.dump(r, open(os.path.join(sys.argv[1], 'rong.json'), 'w'))
