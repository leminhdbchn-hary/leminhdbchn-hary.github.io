"""Dựng Mèo Xu hoạt hình để nuôi trong app: đầu to, mắt to, thân mũm mĩm, lông nhung ngắn, khăn xanh.
Chạy: python tools/3d/meo_hoat_hinh.py tools/3d/nguon/meo-hoat-hinh.glb      (cần thêm: numpy scipy scikit-image)
Dùng lại khung tính khối, xương của meo_that.py. Đầu mèo nhìn về -Y (glTF: +Z), 1 = 10 cm."""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector
from scipy.sparse import coo_matrix, diags
from skimage.measure import marching_cubes

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib3d import Skin, add, ball, empty, export, join, mat, reset, tube  # noqa: E402
from meo_that import A, blend, cone, ell, hexc, occlusion, smin, ss, wob  # noqa: E402

BONES = {
    'hong': (None, (0, .80, 1.15), (0, .35, 1.15)), 'lung': ('hong', (0, .35, 1.15), (0, -.10, 1.15)),
    'nguc': ('lung', (0, -.10, 1.15), (0, -.50, 1.24)), 'co': ('nguc', (0, -.50, 1.24), (0, -.70, 1.48)),
    'dau': ('co', (0, -.70, 1.48), (0, -1.60, 1.90)),
}
SIDE = {
    'tai': ('dau', (.56, -.95, 2.66), (.80, -.93, 3.26)),
    'ct1': ('nguc', (.36, -.40, 1.06), (.38, -.34, .66)), 'ct2': ('ct1', (.38, -.34, .66), (.38, -.44, .32)),
    'ct3': ('ct2', (.38, -.44, .32), (.38, -.52, .12)),
    'cs1': ('hong', (.36, .74, 1.06), (.42, .60, .68)), 'cs2': ('cs1', (.42, .60, .68), (.42, .82, .40)),
    'cs3': ('cs2', (.42, .82, .40), (.42, .78, .16)), 'cs4': ('cs3', (.42, .78, .16), (.42, .62, .12)),
}
for n, (p, a, b) in SIDE.items():
    for s, k in ((-1, 'T'), (1, 'P')):
        BONES[n + k] = (p + k if p[:2] in ('ct', 'cs') else p, (a[0] * s, *a[1:]), (b[0] * s, *b[1:]))
TAIL = [(0, 1.18 + .27 * i, 1.24) for i in range(8)]
for i in range(7):
    BONES[f'duoi{i}'] = ('hong' if i == 0 else f'duoi{i - 1}', TAIL[i], TAIL[i + 1])


def field(p):
    q = p.copy()
    q[..., 0] = np.abs(q[..., 0])
    trunk = blend([cone(p, (0, .72, 1.12), (0, -.36, 1.16), .60, .54), ell(p, (0, .30, .98), (.60, .75, .48))], .2)
    head = blend([ell(q, (0, -.98, 2.10), (1.03, .86, .82)), ell(q, (.42, -1.14, 1.86), (.60, .62, .50))], .22)
    head = smin(head, ell(q, (.095, -1.76, 1.90), (.15, .115, .105)), .12)
    fore = blend([cone(q, (.36, -.40, 1.02), (.38, -.36, .62), .27, .22), cone(q, (.38, -.36, .62), (.38, -.45, .20), .215, .20),
                  ell(q, (.38, -.54, .17), (.23, .27, .17))], .10)
    toe = [ell(q, (.38 + dx, -.76 + abs(dx) * .4, .14), (.082, .09, .10)) for dx in (-.115, 0, .115)]
    fore = blend([fore] + toe, .035)
    hind = blend([cone(q, (.32, .72, 1.02), (.42, .64, .62), .40, .30), cone(q, (.42, .66, .60), (.42, .80, .28), .27, .20),
                  ell(q, (.42, .62, .17), (.23, .33, .17))], .12)
    toe = [ell(q, (.42 + dx, .35 + abs(dx) * .4, .14), (.082, .09, .10)) for dx in (-.115, 0, .115)]
    hind = blend([hind] + toe, .035)
    tail = blend([cone(p, TAIL[i], TAIL[i + 1], .175 + .010 * i, .185 + .010 * i) for i in range(7)], .05)
    d = smin(trunk, head, .10)
    return smin(smin(smin(d, fore, .14), hind, .18), tail, .14)


def body_mesh():
    h = .038
    lo, hi = A([-1.25, -2.1, -.08]), A([1.25, 3.45, 3.1])
    ax = [np.arange(lo[i], hi[i], h) for i in range(3)]
    p = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    v, f, _, _ = marching_cubes(np.concatenate([field(c) for c in np.array_split(p, 12)]), 0, spacing=(h, h, h))
    v += lo
    v[:, 2] = np.maximum(v[:, 2], .005)
    return v, f


def ear(s):
    """Tai tròn đầu, dày, lòng hồng; hai mặt khâu kín."""
    a, b = A(BONES['taiP'][1]) + (-.02, 0, -.14), A(BONES['taiP'][2])
    up = b - a
    L = np.linalg.norm(up)
    up /= L
    fw = A([.12, -1, .05])
    fw -= up * (fw @ up)
    fw /= np.linalg.norm(fw)
    rt = np.cross(up, fw)
    nu, nv, vs, fs, inner = 18, 14, [], [], []
    for side in (0, 1):
        for j in range(nv + 1):
            t = j / nv
            w = .43 * (1 - t ** 2.1) ** .62 * (1 - .25 * t) + .004
            for i in range(nu + 1):
                k = i / nu * 2 - 1
                rim = (1 - abs(k) ** 4) * (1 - t ** 6)
                y = .16 * k * k * (1 - t) + (-.12 * rim if side == 0 else .055 * rim - .075 * (1 - k * k) * ss(1, .55, t))
                q = a + up * (t * L) + rt * k * w + fw * y
                vs.append(q * (s, 1, 1))
                inner.append(side * float(ss(.80, .62, abs(k)) * ss(.88, .74, t)))
        o = side * (nu + 1) * (nv + 1)
        fs += [(o + j * (nu + 1) + i, o + j * (nu + 1) + i + 1, o + (j + 1) * (nu + 1) + i + 1, o + (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    o = (nu + 1) * (nv + 1)
    loop = [j * (nu + 1) for j in range(nv + 1)] + [nv * (nu + 1) + i for i in range(1, nu + 1)] + [j * (nu + 1) + nu for j in range(nv - 1, -1, -1)] + list(range(nu - 1, 0, -1))
    fs += [(p, q, q + o, p + o) for p, q in zip(loop, loop[1:] + loop[:1])]
    return vs, fs, inner


CREAM, GINGER, DARK, PINK, BLUSH = map(hexc, ('#fff6ea', '#fbb163', '#ee9643', '#ff9f98', '#ff9184'))


def coat(p, inner, ear_of):
    x, y, z = p[:, 0], p[:, 1], p[:, 2]
    n = wob(p, 2.3, .4)
    head = ss(1.45, 1.62, z) * ss(-.05, -.25, y)
    tail = ss(1.15, 1.25, y)
    # mảng vàng: lưng, một mảng lệch trên trán, hai tai, đuôi sọc
    g = ss(-.05, .05, z - (1.36 + .10 * n)) * (1 - head) * (1 - tail) * ss(-.55, -.35, y)
    top = np.linalg.norm((p - A([.62, -1.02, 2.86])) / A([.62, .80, .52]), axis=1)
    top2 = np.linalg.norm((p - A([-.80, -.70, 2.78])) / A([.42, .60, .36]), axis=1)
    g = np.maximum(g, head * np.maximum(ss(1.05, .97, top), ss(1.05, .97, top2)))
    g = np.maximum(g, head * ss(-.52, -.40, y))
    g = np.maximum(g, tail * ss(-.16, .16, np.sin((y - 1.1) * 9.2)))
    st = ss(.35, .65, np.sin(y * 9.5 + .6)) * ss(1.45, 1.58, z) * (1 - head) * (1 - tail)
    for cx, w, lo in ((-.20, .062, 2.62), (0, .070, 2.55), (.20, .062, 2.62)):                  # ba vạch trên trán
        k = ss(w + .018, w - .018, np.abs(x - cx)) * ss(lo - .02, lo + .05, z) * head * ss(-.75, -.95, y)
        g = np.maximum(g, k)
        st = np.maximum(st, k)
    c = GINGER + (DARK - GINGER) * (.75 * st)[:, None]
    c = CREAM + (c - CREAM) * g[:, None]
    e = ear_of != 0
    c = np.where(e[:, None], GINGER, c)
    c = c + (PINK - c) * inner[:, None]
    q = (np.abs(x) - .70) ** 2 / .20 ** 2 + (z - 1.83) ** 2 / .135 ** 2                         # má hồng
    c = c + (BLUSH - c) * (.62 * np.exp(-q * .9) * ss(-1.2, -1.45, y))[:, None]
    ln = .058 + .035 * tail + .02 * ss(.75, .95, np.abs(x)) * head
    ln = ln * (1 - .45 * ss(-1.45, -1.7, y) * head) * (1 - .5 * e) * (1 - .88 * inner) * (.55 + .45 * ss(.15, .5, z)) * ss(0, .06, z)
    ln = ln * (1 - .85 * ss(.25, .19, np.abs(x)) * ss(1.52, 1.58, z) * ss(1.94, 1.89, z) * ss(-1.4, -1.5, y))      # quanh miệng lông sát để không đâm vào môi
    return np.clip(c, 0, 1), np.maximum(ln, 0)


def flow(p):
    y, z = p[:, 1], p[:, 2]
    f = np.tile(A([0, 1., -.35]), (len(p), 1))
    leg = ss(.9, .6, z)[:, None]
    f = f * (1 - leg) + A([0, .12, -1.]) * leg
    hd = (ss(1.45, 1.65, z) * ss(-.05, -.25, y))[:, None]
    r = p - A([0, -2.1, 1.95])
    f = f * (1 - hd) + r / np.linalg.norm(r, axis=1)[:, None] * hd
    return f / np.linalg.norm(f, axis=1)[:, None]


def weights(p, faces, ear_of):
    names, W = list(BONES), np.zeros((len(p), len(BONES)))
    rad = {'hon': .58, 'lun': .58, 'ngu': .54, 'co': .42, 'dau': .85, 'ct1': .26, 'ct2': .21, 'ct3': .22, 'cs1': .36, 'cs2': .25, 'cs3': .21, 'cs4': .24, 'duo': .19}
    for j, n in enumerate(names):
        if n[:3] == 'tai':
            continue
        _, a, b = BONES[n]
        a, b = A(a, float), A(b, float)
        t = np.clip((p - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1)
        d = np.linalg.norm(p - a - t[:, None] * (b - a), axis=1)
        w = 1 / (.12 + d / rad[n if n == 'co' else n[:3]]) ** 6
        if n[:2] in ('ct', 'cs'):
            w *= ss(-.06, .10, p[:, 0] * (-1 if n[-1] == 'T' else 1))
        W[:, j] = w
    W /= W.sum(1, keepdims=True)
    e = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]])
    M = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(p),) * 2).tocsr()
    M.data[:] = 1
    M = diags(1 / np.maximum(1, A(M.sum(1)).ravel())) @ M
    for _ in range(8):
        W = .5 * W + .5 * (M @ W)
    hd = names.index('dau')                      # cả khối đầu cứng theo xương đầu
    k = np.maximum(ss(1.40, 1.66, p[:, 2]) * ss(.10, -.15, p[:, 1]), ss(-.95, -1.15, p[:, 1]) * ss(1.2, 1.4, p[:, 2]))[:, None]
    W = W * (1 - k)
    W[:, hd] += k[:, 0]
    for s, n in ((-1, 'taiT'), (1, 'taiP')):
        m = ear_of == s
        k = ss(2.50, 2.64, p[m, 2])
        W[m] = 0
        W[m, names.index(n)] = k
        W[m, hd] = 1 - k
    top = np.sort(W, 1)[:, -4][:, None]
    W = np.where(W >= top, W, 0)
    return names, W / W.sum(1, keepdims=True)


def mouth(w, h, n=15):
    """Viền miệng cười: mép trên hình ω nhẹ, đáy tròn. Cùng số điểm để JS nội suy ngậm <-> há."""
    top = [(-w + 2 * w * i / n, 1.865 - .022 * abs(math.sin(math.pi * 2 * i / n)) * min(1, h * 9)) for i in range(n + 1)]
    return top + [(w * math.cos(math.pi * i / n), 1.865 - h * math.sin(math.pi * i / n) ** .75) for i in range(1, n)]


def tongue(w, h, n=24):
    return [(w * math.cos(2 * math.pi * i / n), 1.865 - h * .74 + h * .25 * math.sin(2 * math.pi * i / n)) for i in range(n)]


def build(out, target=12000):
    reset()
    v, f = body_mesh()
    fur = mat('Long', '#ffffff', .85)
    o = add('Tho', [tuple(q) for q in v], [tuple(int(i) for i in q) for q in f], fur)
    g = o.vertex_groups.new(name='giam')
    for i, w in enumerate(1 - .9 * ss(-1.0, -1.5, v[:, 1])):
        g.add([i], float(w), 'REPLACE')
    sm = o.modifiers.new('s', 'SMOOTH')
    sm.factor, sm.iterations = .5, 3
    dm = o.modifiers.new('d', 'DECIMATE')
    dm.ratio, dm.vertex_group, dm.use_symmetry = min(1, target * 2 / len(f)), 'giam', True
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    vs, fs = [tuple(q.co) for q in me.vertices], [tuple(p.vertices) for p in me.polygons]
    bpy.data.objects.remove(o)
    inner, ear_of = [0.] * len(vs), [0] * len(vs)
    for s in (-1, 1):
        ev, ef, ei = ear(s)
        fs += [tuple(i + len(vs) for i in q) for q in ef]
        vs += [tuple(q) for q in ev]
        inner += ei
        ear_of += [s] * len(ev)
    o = add('Meo', vs, fs, fur)
    o.data.validate()
    o.data.calc_loop_triangles()
    p, tri = A([tuple(q.co) for q in o.data.vertices]), A([tuple(t.vertices) for t in o.data.loop_triangles])
    print('đỉnh', len(p), 'tam giác', len(tri))
    c, ln = coat(p, A(inner), A(ear_of))
    c = c * (1 - (1 - occlusion(o)[:, None]) * A([.55, .75, .85]))       # bóng kẽ ngả ấm
    at = o.data.color_attributes.new('Color', 'BYTE_COLOR', 'POINT')
    at.data.foreach_set('color_srgb', np.c_[c, np.clip(ln / .4, 0, 1)].astype(np.float32).ravel())
    o.data.color_attributes.active_color = at
    fl, fw = o.data.attributes.new('_FLOW', 'FLOAT_VECTOR', 'POINT'), flow(p)
    fl.data.foreach_set('vector', np.c_[fw[:, 0], fw[:, 2], -fw[:, 1]].astype(np.float32).ravel())
    names, W = weights(p, tri, A(ear_of))
    for j, n in enumerate(names):
        g = o.vertex_groups.new(name=n)
        for i in np.nonzero(W[:, j] > .004)[0]:
            g.add([int(i)], float(W[i, j]), 'REPLACE')
    arm = bpy.data.objects.new('Xuong', bpy.data.armatures.new('Xuong'))
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    for n, (par, a, b) in BONES.items():
        e = arm.data.edit_bones.new(n)
        e.head, e.tail = a, b
        if par:
            e.parent = arm.data.edit_bones[par]
    bpy.ops.object.mode_set(mode='OBJECT')
    o.parent = arm
    o.modifiers.new('a', 'ARMATURE').object = arm

    # nét mặt: vật rời gắn vào xương đầu trong Three.js
    face = Skin(([Vector(q) for q in v], [tuple(int(i) for i in q) for q in f]))
    brown = mat('Nau', '#5a3524', .55)
    for s, k in ((-1, 'T'), (1, 'P')):
        q, n = face.at(s * .44, 2.10)
        empty('Mat' + k, tuple(q))
        empty('MatHuong' + k, tuple(q + n))
        m = face.at(s * .43, 2.42, .012)[0]
        add('May' + k, *tube(face.line([(s * .35, 2.405), (s * .43, 2.43), (s * .51, 2.405)], .030), lambda t: .017 * (.6 + .4 * math.sin(math.pi * t)), 8, 5, 3), brown, pivot=tuple(m))
        wh = []
        for i in range(3):
            a, n = face.at(s * (.80 - .012 * abs(i - 1)), 1.985 - .115 * i)
            wh.append(tube([a - n * .02, a + n * .02 + Vector((s * .13, .02, .028 * (1 - i))), a + n * .01 + Vector((s * .27, .08, .060 * (1 - i)))], lambda t: .013 * (1 - .55 * t), 8, 5, 3))
        add('Rau' + k, *join(*wh), brown, pivot=tuple(face.at(s * .80, 1.87)[0]))
    nz = face.at(0, 1.955)[0]
    add('Mui', *ball(nz + Vector((0, .008, 0)), (.062, .040, .042), 24, 16, lambda x, y, z: (x * (.72 + .38 * z), y, z)), mat('Mui', '#ef8481', .35))
    mo = [tube(face.line([(0, 1.918), (0, 1.892), (0, 1.868)], .006), .0105, 8, 4, 2)]
    for s in (-1, 1):
        mo.append(tube(face.line([(0, 1.868), (s * .055, 1.838), (s * .115, 1.842), (s * .155, 1.876)], .006), .0105, 8, 5, 3))
    add('Mieng', *join(*mo), brown)
    dark, pink = mat('Mom', '#8a2f2b', .6), mat('Luoi', '#f58a86', .5)
    for k, w, h in (('Mo', .165, .255), ('Ngam', .120, .006)):
        add('Mom' + k, *face.patch(mouth(w, h), .024, 7), dark)
        add('Luoi' + k, *face.patch(tongue(w * .66, h), .044, 6), pink)
    # khăn xanh và mầm lá
    ks = mat('Khan', '#5f8f57', .9)
    ring = []
    N, K = 56, 18
    for i in range(N):
        a = 2 * math.pi * i / N
        fold = 1 + .05 * math.sin(a * 5) + .03 * math.sin(a * 9 + 1)
        cx, cy = math.cos(a) * .62, math.sin(a) * .56
        for j in range(K):
            b = 2 * math.pi * j / K
            r = .105 * fold * (1 + .10 * math.sin(3 * b + a * 2))
            ring.append((cx + math.cos(a) * r * math.cos(b), -.50 + cy + math.sin(a) * r * math.cos(b), 1.40 - .16 * -cy * .6 + 1.35 * r * math.sin(b)))
    rf = [(i * K + j, i * K + (j + 1) % K, (i + 1) % N * K + (j + 1) % K, (i + 1) % N * K + j) for i in range(N) for j in range(K)]
    add('Khan', ring, rf, ks)
    for i, (dx, lean) in enumerate(((.10, .10), (-.12, -.06))):          # hai đuôi khăn
        vs, fs = [], []
        for side in (-1, 1):
            for a in range(9):
                for b in range(7):
                    t, u = a / 8, b / 6 * 2 - 1
                    w = .085 + .075 * t
                    vs.append((.26 + dx + lean * t + u * w, -1.10 - .035 * math.sin(t * 3) - .03 * i + side * .024 * (1 - u ** 4) * (1 - t ** 8), 1.34 - .50 * t - .03 * u * u))
        for side in (0, 1):
            fs += [(side * 63 + a * 7 + b, side * 63 + a * 7 + b + 1, side * 63 + a * 7 + b + 8, side * 63 + a * 7 + b + 7) for a in range(8) for b in range(6)]
        rim = list(range(7)) + [a * 7 + 6 for a in range(1, 9)] + [62 - b for b in range(1, 7)] + [a * 7 for a in range(7, 0, -1)]
        fs += [(p, q, q + 63, p + 63) for p, q in zip(rim, rim[1:] + rim[:1])]
        add(f'DuoiKhan{i}', vs, fs, ks, pivot=(.26 + dx, -1.08, 1.34))
    add('NutKhan', *ball((.27, -1.12, 1.36), (.115, .085, .105), 24, 16), ks)
    top = max(v[:, 2])
    add('Mam', *tube([(0, -.98, top - .04), (.012, -.99, top + .12), (0, -1.0, top + .24)], .022, 10, 6, 3), mat('Cuong', '#6d8f4a', .6), pivot=(0, -.98, top - .02))
    for s in (-1, 1):
        vs, fs = [], []
        for side in (1, -1):
            for a in range(11):
                t = a / 10
                w = .125 * math.sin(math.pi * min(1, .04 + t * .96)) ** .75
                for b in range(9):
                    u = b / 8 * 2 - 1
                    vs.append((s * (.02 + .34 * t), -1.0 + u * w, top + .23 + .12 * math.sin(t * 2.2) + .05 * abs(u) + side * .020 * (1 - u ** 4) * math.sin(math.pi * min(1, .02 + t * .97))))
        for k in (0, 1):
            fs += [(k * 99 + a * 9 + b, k * 99 + a * 9 + b + 1, k * 99 + a * 9 + b + 10, k * 99 + a * 9 + b + 9) for a in range(10) for b in range(8)]
        rim = list(range(9)) + [a * 9 + 8 for a in range(1, 11)] + [98 - b for b in range(1, 9)] + [a * 9 for a in range(9, 0, -1)]
        fs += [(p, q, q + 99, p + 99) for p, q in zip(rim, rim[1:] + rim[:1])]
        add('La' + ('T' if s < 0 else 'P'), vs, fs, mat('La', '#86b55a', .5), pivot=(0, -1.0, top + .23))
    export(out, attributes=True)


if __name__ == '__main__':
    build(sys.argv[1])
