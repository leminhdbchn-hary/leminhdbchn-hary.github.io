"""Dựng rồng con hoạt hình (kiểu châu Âu, mũm mĩm) cho 4 giai đoạn lớn: sơ sinh, nhỏ, thiếu niên, trưởng thành.
Chạy: python tools/3d/rong.py <thư_mục_ra>      (cần: bpy numpy scipy scikit-image)
Ra: rong-1..4.glb + rong.json (thông số từng giai đoạn cho JS). Trứng và cánh dựng bằng JS (rong3d/).
Đầu rồng nhìn về -Y (glTF: +Z), 1 = 10 cm. Màu KHÔNG nằm trong mô hình: đỉnh chỉ mang "mặt nạ"
(Color: r bụng, g gai/đốm, b bóng kẽ, a vuốt; _FLOW: x nếp bụng, y má hồng, z đốm lưng) để một mô hình tô được nhiều màu."""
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
    dict(hs=1.00, co=(0, .02), bung=1.02, nguc=.94, chan=.98, duoi=.80, mom=0, sung=.34, tai=.80, gai=.62),
    dict(hs=.93, co=(-.02, .12), bung=1.02, nguc=.97, chan=1.0, duoi=.95, mom=.04, sung=.66, tai=.92, gai=.85),
    dict(hs=.82, co=(-.10, .40), bung=1.00, nguc=1.04, chan=1.06, duoi=1.10, mom=.12, sung=1.05, tai=1.0, gai=1.0),
    dict(hs=.76, co=(-.18, .66), bung=1.06, nguc=1.16, chan=1.18, duoi=1.22, mom=.20, sung=1.55, tai=1.12, gai=1.25),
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
    d = blend([ell(q, (0, -.94, 2.20), (.93, .82, .80)), ell(q, (.40, -1.12, 1.90), (.54, .58, .44))], .24)
    snout = blend([ell(q, (0, -1.58 - m, 1.90), (.55, .50, .36)), ell(q, (.20, -1.72 - m, 1.94), (.32, .33, .27))], .14)
    d = smin(d, snout, .20)
    return smin(d, ell(q, (.19, -1.93 - m, 2.13), (.12, .115, .085)), .10)      # gò lỗ mũi


def field(p, g, tail, n):
    q = p.copy()
    q[..., 0] = np.abs(q[..., 0])
    b, c, k = g['bung'], g['nguc'], g['chan']
    trunk = blend([cone(p, (0, .74, 1.10), (0, -.36, 1.16), .60 * b, .55 * c), ell(p, (0, .30, .96), (.66 * b, .80, .50))], .2)
    if g['co'][1] > .1:
        trunk = smin(trunk, cone(p, (0, -.42, 1.30), tuple(n + A([0, -.12, .12])), .50 * c, .40 * g['hs'] + .04), .22)
    hs = g['hs']
    hd = head(N0 + (p - n) / hs, g) * hs
    fore = blend([cone(q, (.36, -.40, 1.02), (.38, -.36, .62), .27 * k, .22 * k), cone(q, (.38, -.36, .62), (.38, -.45, .20), .215 * k, .205 * k),
                  ell(q, (.38, -.55, .17), (.24, .28, .17))], .10)
    fore = blend([fore] + [ell(q, (.38 + dx, -.78 + abs(dx) * .4, .13), (.088, .10, .10)) for dx in (-.125, 0, .125)], .04)
    hind = blend([cone(q, (.32, .72, 1.02), (.42, .64, .62), .42 * k, .31 * k), cone(q, (.42, .66, .60), (.42, .80, .28), .28 * k, .205 * k),
                  ell(q, (.42, .62, .17), (.24, .34, .17))], .12)
    hind = blend([hind] + [ell(q, (.42 + dx, .33 + abs(dx) * .4, .13), (.088, .10, .10)) for dx in (-.125, 0, .125)], .04)
    r = lambda i: (.36 * (1 - i / 7) ** 1.25 + .085) * (.9 + .1 * b)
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


def spike(c, up, fw, h):
    """Gai lưng: vảy tam giác bo tròn, dẹt ngang, ngả về sau."""
    rt = Vector(up).cross(Vector(fw)).normalized()

    def warp(x, y, z):
        t = (z + 1) / 2
        w = (1 - t) ** .75 * 1.12 + .10
        return x * w, y * w + .55 * t * t, z
    v, f = ball((0, 0, 0), (.30 * h, .62 * h, .62 * h), 14, 10, warp)
    return [Vector(c) + rt * q.x + Vector(fw) * q.y + Vector(up) * (q.z + .34 * h) for q in v], f


def fin(s, k):
    """Vây tai: quạt có ba nan, viền lượn; gốc tại (0,0,0) nằm trong đầu."""
    nu, nr, vs, fs = 30, 9, [], []
    for side in (1, -1):
        for i in range(nu + 1):
            u = i / nu
            a = math.radians(-34 + 104 * u)
            wv = abs(math.sin(u * 3 * math.pi))
            R = k * (.66 + .16 * math.sin(math.pi * min(1, u * 1.15))) * (1 - .20 * wv)
            for j in range(nr + 1):
                t = j / nr
                r = .05 + R * t
                rib = (1 - wv) ** 2
                th = (.018 + .030 * rib * (1 - .6 * t)) * (1 - t ** 6) + .004
                vs.append((s * r * math.cos(a), .30 * k * t * t - .12 * k * t + side * th - .05 * wv * t, r * math.sin(a)))
    m = (nu + 1) * (nr + 1)
    for o in (0, m):
        fs += [(o + i * (nr + 1) + j, o + i * (nr + 1) + j + 1, o + (i + 1) * (nr + 1) + j + 1, o + (i + 1) * (nr + 1) + j) for i in range(nu) for j in range(nr)]
    rim = [i * (nr + 1) + nr for i in range(nu + 1)]
    rim = list(range(0, nr)) + rim + [nu * (nr + 1) + j for j in range(nr - 1, -1, -1)]
    fs += [(p, q, q + m, p + m) for p, q in zip(rim, rim[1:])]
    return vs, fs


def mouth(w, h, n=17):
    """Viền miệng cười; cùng số điểm để JS nội suy ngậm <-> há."""
    y = lambda x: 1.80 + .13 * (x / .30) ** 2
    top = [(-w + 2 * w * i / n, y(-w + 2 * w * i / n)) for i in range(n + 1)]
    return top + [(w * math.cos(math.pi * i / n), y(w) + (y(0) - y(w) - h) * math.sin(math.pi * i / n) ** .8) for i in range(1, n)]


def tongue(w, h, n=24):
    return [(w * math.cos(2 * math.pi * i / n), 1.81 - h * .72 + h * .24 * math.sin(2 * math.pi * i / n)) for i in range(n)]


def build(no, out, target=6200):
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
    top = [(H(0, y, 9)[1], sz * hs) for y, sz in ((-1.18, .20), (-.84, .26), (-.48, .27))]
    y = n[1] + .62 * hs
    y1 = tail[6][1] - .02
    while y < y1:
        u = (y - n[1]) / (y1 - n[1])
        sz = .29 * (1 - .62 * u) * (.9 + .1 * math.sin(math.pi * min(1, u * 2)))
        top.append((y, sz))
        y += sz * 1.30 + .02
    for y, sz in top:
        hit, nr, _, _ = tree.ray_cast(Vector((0, y, 6)), Vector((0, 0, -1)))
        if hit is None:
            continue
        up = Vector((0, nr.y, max(.35, nr.z))).normalized()
        rigid(spike(hit, up, Vector((0, up.z, -up.y)), sz * g['gai'] ** .8), 1, at=hit)
    e = A(tail[7])
    ts = .30 * (.8 + .25 * g['gai'])
    rigid(ball(e + A([0, ts * .75, 0]), (ts, ts * 1.25, ts * .30), 24, 16,
               lambda x, y, z: (x * (1.0 - .62 * max(0, y) ** .8) * (1 - .55 * max(0, -y) ** 3), y + .18 * abs(x) * (y < 0) * y, z)), 1, bone='duoi6')
    for s, h in ((-1, 'T'), (1, 'P')):
        for bone, cx, cy in (('ct3', .38, -.78), ('cs4', .42, .33)):
            for dx in (-.125, 0, .125):
                rigid(ball((s * (cx + dx), cy + abs(dx) * .4 - .085, .095), (.052, .085, .055), 10, 8,
                           lambda x, y, z: (x * (1 - .35 * max(0, -y)), y, z - .25 * max(0, -y) ** 2)), 2, bone=bone + h)
    o = add('Rong', vs, fs, da)
    o.data.calc_loop_triangles()
    p, kind, W = A(vs), A(kind), np.concatenate(wts)
    c = N0 + (p - n) / hs
    x, y, z = p[:, 0], p[:, 1], p[:, 2]
    onhead = ss(1.44, 1.60, c[:, 2]) * ss(.0, -.2, c[:, 1])
    # bụng: hàm dưới, ngực, bụng, mặt dưới đuôi (giá trị quanh .5 là ranh giới, shader cắt gọn)
    ax = np.abs(x)
    jaw = .5 + 1.6 * (1.80 + .20 * np.clip(np.abs(c[:, 0]) / .6, 0, 1.4) ** 2 - c[:, 2])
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
    # đốm tròn ở lưng, hông và trên trán
    spot = np.zeros(len(p))
    for a, b, d, r in ((.44, .55, 1.55, .15), (.55, .20, 1.42, .11), (.36, .16, 1.68, .09), (.62, .85, 1.25, .10), (.40, -.18, 1.66, .10), (.22, 1.35, 1.42, .10), (.18, 1.72, 1.32, .08)):
        dd = np.sqrt((ax - a) ** 2 + (y - b) ** 2 + (z - d) ** 2)
        spot = np.maximum(spot, .5 + (r * 1.25 - dd) * 5)
    for a, b, d, r in ((.52, -.80, 2.88, .13), (.70, -.62, 2.72, .09), (.30, -.98, 2.97, .08)):
        dd = np.sqrt((np.abs(c[:, 0]) - a) ** 2 + (c[:, 1] - b) ** 2 + (c[:, 2] - d) ** 2)
        spot = np.maximum(spot, .5 + (r * 1.25 - dd) * 5)
    spot = np.where(kind > 0, 0, np.clip(spot, 0, 1))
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
        q, nr = face.at(s * .47, 2.27)
        empty('Mat' + h, tuple(q))
        empty('MatHuong' + h, tuple(q + nr))
        m = face.at(s * .46, 2.66, .012)[0]
        add('May' + h, *tube(face.line([(s * .35, 2.635), (s * .46, 2.67), (s * .57, 2.635)], .022), lambda t: .024 * (.55 + .45 * math.sin(math.pi * t)), 8, 5, 3), nau, pivot=tuple(m))
        k = g['sung']
        b0 = Vector((s * .40, -.74, 2.84))
        add('Sung' + h, *tube([b0, b0 + Vector((s * .07, .05, .16)) * k, b0 + Vector((s * .13, .17, .31)) * k, b0 + Vector((s * .15, .36, .42)) * k],
                              lambda t: (.115 + .02 * k) * (1 - .80 * t) + .012 + .006 * math.sin(t * 26) * (1 - t), 16, 8, 5), sung, pivot=tuple(b0))
        pv = Vector((s * .80, -.72, 2.12))
        fv, ff = fin(s, g['tai'])
        add('Vay' + h, [pv + Vector(q) for q in fv], ff, vay, pivot=tuple(pv))
        q, nr = face.at(s * .185, 2.115)
        add('Mui' + h, *ball(q + nr * .004, (.034, .022, .026), 14, 10), nau)
    lines = [tube(face.line([(x, 1.80 + .13 * (x / .30) ** 2 + (.03 if abs(x) > .38 else 0)) for x in (-.42, -.34, -.24, -.12, 0, .12, .24, .34, .42)], .004), lambda t: .0125 * (.6 + .4 * math.sin(math.pi * t)), 8, 5, 3)]
    add('Mieng', *join(*lines), nau)
    dark, pink = mat('Mom', '#7a2433', .6), mat('Luoi', '#f58a92', .5)
    for k, w, h in (('Mo', .25, .26), ('Ngam', .20, .006)):
        add('Mom' + k, *face.patch(mouth(w, h), .020, 7), dark)
        add('Luoi' + k, *face.patch(tongue(w * .62, h), .036, 6), pink)
    fg = []
    for s in (-1, 1):
        q, nr = face.at(s * .155, 1.835, .012)
        fg.append(ball(q + Vector((0, 0, -.036)), (.030, .022, .052), 12, 10, lambda x, y, z: (x * (.35 + .65 * min(1, (z + 1) / 1.1)), y, z)))
    add('Nanh', *join(*fg), mat('Nanh', '#ffffff', .3))
    export(os.path.join(out, f'rong-{no + 1}.glb'), attributes=True)
    print('giai đoạn', no + 1, 'đỉnh', len(p), 'cổ', n)
    return dict(hs=hs, n=[float(n[0]), float(n[2]), float(-n[1])], mom=g['mom'])


if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    r = [build(i, sys.argv[1]) for i in (map(int, sys.argv[2]) if len(sys.argv) > 2 else range(4))]
    if len(r) == 4:
        json.dump(r, open(os.path.join(sys.argv[1], 'rong.json'), 'w'))
