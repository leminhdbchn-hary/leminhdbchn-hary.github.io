"""Dựng mèo giống thật (lông vàng trắng) để nuôi trong app: khối cơ thể, xương, màu lông, độ dài và hướng lông.
Chạy: python tools/3d/meo_that.py tools/3d/nguon/meo-that.glb      (cần thêm: numpy scipy scikit-image)
Đơn vị: 1 = 10 cm ngoài đời. Đầu mèo nhìn về -Y (glTF: +Z)."""
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.sparse import coo_matrix, diags
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib3d import Skin, add, ball, empty, export, join, mat, reset, tube  # noqa: E402

A = np.array
# mắt: điểm trên mặt da; cầu mắt bán kính .15 đặt chìm, chỉ nhô MAT_NHO ra ngoài
EYE, EYE_R, EYE_DIR, MAT_NHO = A([.212, -2.20, 2.950]), .108, A([.36, -.92, .06]), .048
# khớp xương: tên -> (cha, gốc, ngọn); chân phải là hình soi gương của chân trái
BONES = {
    'hong': (None, (0, 1.45, 2.18), (0, .75, 2.18)), 'lung': ('hong', (0, .75, 2.18), (0, -.10, 2.14)),
    'nguc': ('lung', (0, -.10, 2.14), (0, -.95, 2.18)), 'co': ('nguc', (0, -.95, 2.18), (0, -1.55, 2.74)),
    'dau': ('co', (0, -1.55, 2.74), (0, -2.30, 2.90)), 'ham': ('dau', (0, -1.86, 2.76), (0, -2.30, 2.62)),
}
SIDE = {
    'tai': ('dau', (.27, -1.70, 3.24), (.41, -1.68, 3.72)),
    'ct1': ('nguc', (.38, -.82, 1.95), (.42, -.58, 1.25)), 'ct2': ('ct1', (.42, -.58, 1.25), (.40, -.78, .48)),
    'ct3': ('ct2', (.40, -.78, .48), (.40, -.98, .10)),
    'cs1': ('hong', (.34, 1.42, 1.98), (.44, 1.00, 1.28)), 'cs2': ('cs1', (.44, 1.00, 1.28), (.40, 1.74, .74)),
    'cs3': ('cs2', (.40, 1.74, .74), (.40, 1.54, .16)), 'cs4': ('cs3', (.40, 1.54, .16), (.40, 1.24, .10)),
}
for n, (p, a, b) in SIDE.items():
    for s, k in ((-1, 'T'), (1, 'P')):
        BONES[n + k] = (p + k if p[:2] in ('ct', 'cs') else p, (a[0] * s, *a[1:]), (b[0] * s, *b[1:]))
TAIL = [(0, 1.80, 2.32), (0, 2.18, 2.22), (0, 2.56, 2.06), (0, 2.94, 1.90), (0, 3.32, 1.78), (0, 3.70, 1.72), (0, 4.08, 1.72), (0, 4.42, 1.78)]
for i in range(7):
    BONES[f'duoi{i}'] = ('hong' if i == 0 else f'duoi{i - 1}', TAIL[i], TAIL[i + 1])


def cone(p, a, b, ra, rb):
    a, b = A(a, float), A(b, float)
    ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * ab, axis=-1) - (ra + (rb - ra) * t)


def ell(p, c, r):
    q = (p - A(c)) / A(r)
    k = np.linalg.norm(q, axis=-1)
    return (k - 1) * min(r)


def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def blend(ds, k):
    d = ds[0]
    for e in ds[1:]:
        d = smin(d, e, k)
    return d


def field(p):
    q = p.copy()
    q[..., 0] = np.abs(q[..., 0])
    b = p * A([1.12, 1, 1])                      # thân hẹp ngang
    trunk = blend([cone(b, (0, 1.45, 2.16), (0, .60, 2.10), .48, .54), cone(b, (0, .60, 2.10), (0, -.35, 2.05), .54, .58),
                   cone(b, (0, -.35, 2.05), (0, -.98, 2.10), .57, .46), cone(b, (0, -.95, 2.22), (0, -1.52, 2.74), .45, .385)], .22)
    head = blend([ell(q, (0, -1.80, 2.97), (.485, .50, .42)), ell(q, (.23, -1.92, 2.78), (.25, .27, .23)),
                  cone(q, (0, -2.05, 3.02), (0, -2.36, 2.85), .20, .085), ell(q, (.17, -2.08, 3.12), (.17, .13, .09))], .12)
    head = blend([head, ell(q, (.100, -2.335, 2.735), (.125, .125, .098))], .045)
    toe = [ell(q, (.40 + dx, -1.14 + abs(dx) * .35, .085), (.058, .10, .075)) for dx in (-.115, -.04, .04, .115)]
    fore = blend([cone(q, (.36, -.80, 1.98), (.42, -.58, 1.25), .36, .185), cone(q, (.42, -.58, 1.25), (.40, -.78, .48), .185, .125),
                  cone(q, (.40, -.78, .48), (.40, -.86, .16), .125, .135), ell(q, (.40, -.97, .12), (.165, .21, .12))], .10)
    fore = blend([fore] + toe, .03)
    toe = [ell(q, (.40 + dx, 1.15 + abs(dx) * .35, .08), (.056, .10, .072)) for dx in (-.11, -.037, .037, .11)]
    hind = blend([cone(q, (.30, 1.40, 1.95), (.42, 1.05, 1.32), .46, .27), cone(q, (.42, 1.02, 1.30), (.40, 1.72, .75), .25, .115),
                  cone(q, (.40, 1.74, .74), (.40, 1.54, .16), .115, .115), ell(q, (.40, 1.36, .115), (.155, .27, .11))], .10)
    hind = blend([hind] + toe, .03)
    tail = blend([cone(p, TAIL[i], TAIL[i + 1], .135 - .008 * i, .135 - .008 * (i + 1)) for i in range(7)], .05)
    d = smin(trunk, head, .16)
    return smin(smin(smin(d, fore, .20), hind, .26), tail, .16)


def body_mesh():
    h = .034
    lo, hi = A([-1.0, -2.75, -.06]), A([1.0, 4.75, 3.65])
    ax = [np.arange(lo[i], hi[i], h) for i in range(3)]
    p = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    v, f, _, _ = marching_cubes(np.concatenate([field(c) for c in np.array_split(p, 12)]), 0, spacing=(h, h, h))
    v += lo
    v[:, 2] = np.maximum(v[:, 2], .005)
    return v, f


def jaw():
    """Hàm dưới rời để há miệng, nhai: mặt trên phẳng là sàn miệng, ngậm lại thì chìm trong mõm."""
    h = .02
    ax = [np.arange(a, b, h) for a, b in ((-.30, .30), (-2.50, -1.75), (2.42, 2.80))]
    p = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    q = p.copy()
    q[..., 0] = np.abs(q[..., 0])
    d = blend([ell(q, (0, -2.255, 2.625), (.118, .125, .085)), cone(q, (.03, -2.20, 2.63), (.13, -1.92, 2.66), .085, .10)], .05)
    d = -smin(-d, -(p[..., 2] - 2.672), .012)
    v, f, _, _ = marching_cubes(d, 0, spacing=(h, h, h))
    return v + A([a[0] for a in ax]), f


def ear(s):
    """Vành tai cong: mặt ngoài và mặt trong; trả về đỉnh, mặt, cờ mặt trong."""
    a, b = A(BONES['taiP'][1]) + (0, 0, -.06), A(BONES['taiP'][2])
    up = b - a
    L = np.linalg.norm(up)
    up /= L
    fw = A([.42, -.90, .10])
    fw -= up * (fw @ up)
    fw /= np.linalg.norm(fw)
    rt = np.cross(up, fw)
    nu, nv, vs, fs, inner = 14, 12, [], [], []
    for side in (0, 1):
        for j in range(nv + 1):
            t = j / nv
            w = .262 * (1 - t ** 1.7) ** .8 + .006
            for i in range(nu + 1):
                u = (i / nu * 2 - 1) * 1.25
                th = .026 * (1 - t * .6) * (1 - abs(i / nu * 2 - 1) ** 6)
                q = a + up * (t * L * (1 - .05 * u * u * (1 - t))) + rt * math.sin(u) * w - fw * ((math.cos(u) - .3) * w * .85 + (th if side == 0 else -th)) - fw * .05 * t
                vs.append(q * (s, 1, 1))
                inner.append(side * (1 - (i / nu * 2 - 1) ** 2))
        o = side * (nu + 1) * (nv + 1)
        for j in range(nv):
            for i in range(nu):
                k = o + j * (nu + 1) + i
                fs.append((k, k + 1, k + nu + 2, k + nu + 1))
    o = (nu + 1) * (nv + 1)                      # khâu mép hai mặt thành vỏ kín để lông mọc đúng phía
    loop = [j * (nu + 1) for j in range(nv + 1)] + [nv * (nu + 1) + i for i in range(1, nu + 1)] + [j * (nu + 1) + nu for j in range(nv - 1, -1, -1)] + list(range(nu - 1, 0, -1))
    fs += [(p, q, q + o, p + o) for p, q in zip(loop, loop[1:] + loop[:1])]
    return vs, fs, inner


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def wob(p, f, s=0.):
    return (np.sin(p[:, 0] * f * 1.3 + s) * np.sin(p[:, 1] * f + 1.7 * s) + np.sin(p[:, 2] * f * 1.1 + 2 * s + p[:, 1] * f * .6)) * .5


def hexc(h):
    return A([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])


WHITE, GINGER, DARK, PINK, LINER = map(hexc, ('#efe8df', '#c99763', '#96602f', '#d9a598', '#33211a'))
CREAM = hexc('#e6cfae')


def coat(p, inner, nor, is_jaw):
    """Màu lông (sRGB) và độ dài lông theo vị trí trên thân."""
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    n = wob(p, 3.1, .4)
    head = ss(-1.42, -1.62, y) * ss(2.35, 2.5, z)
    tail = ss(1.95, 2.1, y)
    # mảng vàng trên lưng, sườn; bụng, ngực, chân dưới trắng
    g = ss(-.10, .10, z - (1.78 + .16 * n + .75 * ss(-.55, -1.35, y)))
    g = np.maximum(g, ss(.55, .8, y) * ss(-.10, .10, z - (1.02 + .14 * n)))
    # mặt: vàng hai bên trên mắt, vệt trắng giữa trán mở rộng xuống mõm
    blaze = .055 + .33 * ss(3.12, 2.72, z) + .02 * n
    gh = ss(-.035, .035, x - blaze) * ss(2.60, 2.72, z + .25 * ss(-2.0, -1.6, y))
    gh = np.maximum(gh, ss(3.28, 3.36, z) * ss(-2.02, -1.9, y))
    g = g * (1 - head) + gh * head
    g = np.maximum(g, tail)
    # vằn sẫm
    st = ss(.30, .95, np.sin(y * 14.5 + 1.1 * np.sin(z * 3.2) + 1.9 * n)) * (.55 + .45 * ss(-.5, .3, wob(p, 6.5, 1.3))) * ss(1.2, 1.7, z) * (1 - head)
    st = np.maximum(st * (1 - tail), tail * ss(.1, .7, np.sin(y * 8.6)))
    st = np.maximum(st, ss(.13, .03, x) * ss(-.9, -.6, y) * ss(2.35, 2.5, z) * (1 - head) * .8)
    sh = np.maximum(ss(.45, .9, np.sin(x * 34 + 1.2)) * ss(3.10, 3.20, z), ss(.5, .95, np.sin(z * 30 + x * 9)) * ss(.36, .46, x) * ss(3.0, 2.9, z))
    st = np.maximum(st, sh * head * .85)
    c = GINGER + (DARK - GINGER) * (.80 * st)[:, None]
    c = c * (1 + .09 * wob(p, 9, 2.) + .05 * wob(p, 17, 5.))[:, None]
    lt = ss(2.05, 1.35, z + .1 * n) * (1 - head) * (1 - tail) * .55         # sườn dưới nhạt dần sang kem
    c = c + (CREAM - c) * lt[:, None]
    m = 4 * g * (1 - g)                          # mép mảng màu pha kem, không cắt gắt
    c = WHITE + (c - WHITE) * g[:, None]
    c = c + (CREAM - c) * (.45 * m)[:, None]
    ln = .135 + .035 * ss(1.95, 1.6, z) * ss(1.0, .7, np.abs(y)) * ss(.42, .30, x) + .055 * ss(-.7, -1.1, y) * ss(2.7, 2.2, z) * ss(1.2, 1.6, z)
    ln = ln * (1 - .72 * ss(1.35, .55, z) * (1 - tail)) + .085 * tail
    face = ss(-1.72, -2.12, y) * head
    ln = ln * (1 - head * .15) * (1 - .58 * face) + .06 * head * ss(.36, .48, x) * ss(3.0, 2.8, z)
    ln = ln * (1 - .30 * ss(-2.22, -2.36, y) * head)
    ln *= ss(.0, .10, z)
    # viền mắt sẫm, không lông
    e = np.linalg.norm(np.stack([x, y, z], 1) - EYE, axis=1)
    k = ss(EYE_R + .040, EYE_R - .005, e)[:, None]
    c = c * (1 - .30 * k)                        # chỉ sẫm nhẹ: mi mắt cùng màu lông quanh mắt
    ln *= ss(EYE_R - .02, EYE_R + .06, e)
    # tai: ngoài vàng ngắn, trong hồng
    mid, inner = inner, inner > .02
    ears = ss(3.30, 3.36, z) * ss(.10, .16, x)
    c = np.where(inner[:, None], PINK + (WHITE - PINK) * (.85 * ss(3.62, 3.34, z))[:, None], c)
    ln = np.where(inner, .03 + .20 * ss(3.58, 3.30, z) * mid, ln * (1 - .72 * ears))
    # trong miệng: vòm trên và sàn hàm dưới hồng sẫm, không lông
    mouth = np.where(is_jaw, ss(.55, .8, nor[:, 2]), ss(-.80, -.93, nor[:, 2]) * ss(2.70, 2.66, z) * ss(-2.02, -2.08, y) * ss(-2.41, -2.38, y) * ss(.17, .14, x))
    c = np.where(is_jaw[:, None], WHITE, c)
    ln = np.where(is_jaw, .045 + .05 * ss(-2.25, -2.05, y), ln) * ss(.25, 0, mouth)
    mouth = ss(.35, .75, mouth)
    c = c + (hexc('#7d3f3c') - c) * mouth[:, None]
    return np.clip(c, 0, 1), np.maximum(ln, 0)


def flow(p):
    """Hướng lông nằm: đầu -> đuôi trên thân, xuống dưới ở chân, tỏa ra từ mũi ở mặt."""
    y, z = p[:, 1], p[:, 2]
    f = np.tile(A([0, 1., -.25]), (len(p), 1))
    leg = ss(1.7, 1.2, z)[:, None]
    f = f * (1 - leg) + A([0, .12, -1.]) * leg
    chest = (ss(-.7, -1.05, y) * ss(2.7, 2.3, z) * ss(1.3, 1.6, z))[:, None]
    f = f * (1 - chest) + A([0, .1, -1.]) * chest
    hd = (ss(-1.45, -1.65, y) * ss(2.35, 2.5, z))[:, None]
    r = p - A([0, -2.45, 2.85])
    f = f * (1 - hd) + r / np.linalg.norm(r, axis=1)[:, None] * hd
    e = (ss(3.30, 3.38, z) * ss(.1, .16, np.abs(p[:, 0])))[:, None]
    f = f * (1 - e) + A([0, .1, 1.]) * e
    return f / np.linalg.norm(f, axis=1)[:, None]


def weights(p, faces, ear_of):
    names = list(BONES)
    W = np.zeros((len(p), len(names)))
    rad = {'hong': .5, 'lung': .52, 'nguc': .55, 'co': .36, 'dau': .46}
    for j, n in enumerate(names):
        if n == 'ham':
            continue
        _, a, b = BONES[n]
        a, b = A(a, float), A(b, float)
        t = np.clip((p - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1)
        d = np.linalg.norm(p - a - t[:, None] * (b - a), axis=1)
        r = rad.get(n, {'ct1': .24, 'ct2': .15, 'ct3': .15, 'cs1': .34, 'cs2': .18, 'cs3': .12, 'cs4': .15, 'duo': .13, 'tai': .001}[n[:3]] if n not in rad else .5)
        w = 1 / (.12 + d / r) ** 7
        if n[:2] in ('ct', 'cs'):
            s = -1 if n[-1] == 'T' else 1
            w *= ss(-.06, .10, p[:, 0] * s)
        W[:, j] = w
    W /= W.sum(1, keepdims=True)
    e = np.concatenate([faces[:, [0, 1]], faces[:, [1, 2]], faces[:, [2, 0]]])
    M = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(p),) * 2).tocsr()
    M.data[:] = 1
    M = diags(1 / np.maximum(1, A(M.sum(1)).ravel())) @ M
    for _ in range(7):
        W = .5 * W + .5 * (M @ W)
    hd = names.index('dau')                      # mặt cứng theo xương đầu
    k = (ss(-1.62, -1.85, p[:, 1]) * ss(2.3, 2.45, p[:, 2]))[:, None]
    W = W * (1 - k)
    W[:, hd] += k[:, 0]
    for s, n in ((-1, 'taiT'), (1, 'taiP')):
        m = ear_of == s
        k = ss(3.20, 3.36, p[m, 2])
        W[m] = 0
        W[m, names.index(n)] = k
        W[m, hd] = 1 - k
    m = ear_of == 9                              # hàm dưới
    W[m] = 0
    W[m, names.index('ham')] = 1
    top = np.sort(W, 1)[:, -4][:, None]
    W = np.where(W >= top, W, 0)
    return names, W / W.sum(1, keepdims=True)


def occlusion(o, rays=40, dist=1.1):
    """Bóng mềm ở bụng, kẽ chân, dưới cằm."""
    t = BVHTree.FromPolygons([v.co for v in o.data.vertices], [tuple(p.vertices) for p in o.data.polygons])
    ga, ds = math.pi * (3 - math.sqrt(5)), []
    for i in range(rays):
        z = 1 - (i + .5) / rays
        r = math.sqrt(1 - z * z)
        ds.append(Vector((r * math.cos(ga * i), r * math.sin(ga * i), z)))
    k = sum(d.z for d in ds)
    out = np.ones(len(o.data.vertices))
    for v in o.data.vertices:
        q, s = Vector((0, 0, 1)).rotation_difference(v.normal), 0
        for d in ds:
            h = t.ray_cast(v.co + v.normal * .05, q @ d, dist)
            if h[0] is not None:
                s += d.z * (1 - h[3] / dist)
        out[v.index] = 1 - .62 * s / k
    return out


def build(out, target=13000):
    reset()
    v, f = body_mesh()
    EYE[1] = Skin(([Vector(q) for q in v], [tuple(int(i) for i in q) for q in f])).at(EYE[0], EYE[2])[0].y
    d = EYE_DIR / np.linalg.norm(EYE_DIR)
    empty('TamMat', tuple(EYE - d * (.150 - MAT_NHO)))
    fur = mat('Long', '#ffffff', .85)
    o = add('Meo', [tuple(q) for q in v], [tuple(int(i) for i in q) for q in f], fur)
    g = o.vertex_groups.new(name='giam')          # giữ nhiều lưới ở mặt, giảm ở thân
    hd = ss(-1.5, -1.9, v[:, 1]) * ss(2.3, 2.5, v[:, 2])
    for i, w in enumerate(1 - .93 * hd):
        g.add([i], float(w), 'REPLACE')
    sm = o.modifiers.new('s', 'SMOOTH')
    sm.factor, sm.iterations = .5, 2
    dm = o.modifiers.new('d', 'DECIMATE')
    dm.ratio, dm.vertex_group, dm.use_symmetry = min(1, target * 2 / len(f)), 'giam', True
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    vs = [tuple(q.co) for q in me.vertices]
    fs = [tuple(p.vertices) for p in me.polygons]
    bpy.data.objects.remove(o)
    inner, ear_of = [0.] * len(vs), [0] * len(vs)
    for s in (-1, 1):
        ev, ef, ei = ear(s)
        n = len(vs)
        vs += [tuple(q) for q in ev]
        fs += [tuple(i + n for i in q) for q in ef]
        inner += ei
        ear_of += [s] * len(ev)
    jv, jf = jaw()
    fs += [tuple(int(i) + len(vs) for i in q) for q in jf]
    vs += [tuple(q) for q in jv]
    inner += [0.] * len(jv)
    ear_of += [9] * len(jv)
    o = add('Meo', vs, fs, fur)
    o.data.validate()
    o.data.calc_loop_triangles()
    p = A([tuple(q.co) for q in o.data.vertices])
    tri = A([tuple(t.vertices) for t in o.data.loop_triangles])
    print('đỉnh', len(p), 'tam giác', len(tri))
    c, ln = coat(p, A(inner), A([tuple(q.normal) for q in o.data.vertices]), A(ear_of) == 9)
    ao = occlusion(o)
    ao[A(ear_of) == 9] = np.maximum(ao[A(ear_of) == 9], .86)
    c = c * ao[:, None]
    at = o.data.color_attributes.new('Color', 'BYTE_COLOR', 'POINT')
    at.data.foreach_set('color_srgb', np.c_[c, np.clip(ln / .4, 0, 1)].astype(np.float32).ravel())
    o.data.color_attributes.active_color = at
    fl = o.data.attributes.new('_FLOW', 'FLOAT_VECTOR', 'POINT')
    fw = flow(p)
    fl.data.foreach_set('vector', np.c_[fw[:, 0], fw[:, 2], -fw[:, 1]].astype(np.float32).ravel())   # trục Three.js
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

    # mũi, miệng, râu: vật rời, gắn vào xương đầu trong Three.js
    face = Skin(([Vector(q) for q in v], [tuple(int(i) for i in q) for q in f]))
    nz, _ = face.at(0, 2.845)
    add('Mui', *ball(nz + Vector((0, .012, 0)), (.054, .034, .034), 20, 14, lambda x, y, z: (x * (.62 + .50 * z), y, z * (1.0 if z > 0 else 1.25))), mat('Mui', '#a4695f', .42))
    for s in (-1, 1):                            # lỗ mũi
        q = nz + Vector((s * .024, -.020, -.006))
        add('LoMui' + ('T' if s < 0 else 'P'), *ball(q, (.012, .010, .008), 10, 8), mat('LoMui', '#3a1f1b', .7))
    mouth = [tube(face.line([(0, 2.795), (0, 2.75), (0, 2.705)], .008), .0060, 6, 3, 2)]
    for s in (-1, 1):
        mouth.append(tube(face.line([(0, 2.705), (s * .045, 2.674), (s * .088, 2.668), (s * .122, 2.682)], .008), .0060, 6, 4, 2))
    add('Mieng', *join(*mouth), mat('Mieng', '#4d2c25', .6))
    add('Hong', *ball((0, -2.12, 2.612), (.115, .17, .085), 24, 16), mat('Hong', '#5b2624', .55))
    add('Nanh', *join(*[tube([(s * .048, -2.315, 2.70), (s * .049, -2.325, 2.655), (s * .047, -2.318, 2.612)], lambda t: .011 * (1 - .85 * t), 8, 4, 2) for s in (-1, 1)]), mat('Nanh', '#f3ecdc', .3))
    rng, brow = np.random.default_rng(3), []
    for s in (-1, 1):
        wh = []
        for i in range(9):
            a = face.at(s * (.10 + .035 * (i % 3)), 2.765 - .034 * (i // 3))[0]
            L, up = .62 + .25 * rng.random(), (.16 - .13 * (i // 3)) + .06 * rng.random()
            d = Vector((s * 1., .10 + .35 * rng.random(), up))
            wh.append(tube([a, a + d * L * .5 + Vector((0, 0, .015)), a + d * L + Vector((0, .05, -.10))], lambda t: .0042 * (1 - .85 * t), 5, 5, 1))
        for i in range(3):
            a = face.at(s * (.17 + .035 * i), 3.10)[0]
            brow.append(tube([a, a + Vector((s * .10, .02, .20)), a + Vector((s * .22, .14, .38))], lambda t: .0032 * (1 - .85 * t), 5, 4, 1))
        add('Rau' + ('T' if s < 0 else 'P'), *join(*wh), mat('Rau', '#fffdf8', .5), pivot=(s * .10, -2.30, 2.73))
    add('RauMay', *join(*brow), mat('Rau', '#fffdf8', .5))
    export(out, attributes=True)


if __name__ == '__main__':
    build(sys.argv[1])
