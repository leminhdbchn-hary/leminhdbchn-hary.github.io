"""Dựng 7 con quái của trận đấu mỗi ngày, cùng chất với các bé rồng: thân nặn liền một khối (SDF), lông lọn mập, mặt vẽ bằng shader.
Chạy: python tools/3d/quai.py <thư_mục_ra> [các số]      (cần: bpy numpy scipy scikit-image)   Ra: 0..6.bin, chép vào rong3d/quai/
Trục: nhìn về -Y, Z lên; tệp .bin đã đổi sang trục của three.js (nhìn +Z, Y lên). Tâm mặt (giữa hai mắt) cao HZ, cỡ mặt bằng đầu rồng.
Mỗi đỉnh: vị trí, pháp tuyến, mặt nạ [r pha hai màu, g số cặp màu, b bóng kẽ, a đung đưa], dòng [x tay trái(-)/phải(+), y má hồng, z màu phụ].
Màu thật nằm ở BANG trong rong3d/quai.js, theo đúng thứ tự cặp màu dùng ở đây."""
import math
import os
import struct
import sys

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib3d import add, ball, mat, reset, tube  # noqa: E402
from meo_that import A, blend, cone, ell, smin, ss  # noqa: E402
from rong import cubes, lock  # noqa: E402

HZ = 1.95
DA, SUNG, LONG, KEM, VAT1, VAT2, VAT3, CHU = range(8)   # các cặp màu


def doi(p):
    q = p.copy()
    q[..., 0] = np.abs(q[..., 0])
    return q


def hop(p, c, h, r, xoay=None):
    q = p - A(c, float)
    if xoay is not None:
        q = q @ xoay
    d = np.abs(q) - (A(h, float) - r)
    return np.linalg.norm(np.maximum(d, 0), axis=-1) + np.minimum(d.max(-1), 0) - r


def tru(p, c, r, h, bo, truc=2, xoay=None):
    q = p - A(c, float)
    if xoay is not None:
        q = q @ xoay
    o = [i for i in range(3) if i != truc]
    d = np.stack([np.hypot(q[..., o[0]], q[..., o[1]]) - (r - bo), np.abs(q[..., truc]) - (h - bo)], -1)
    return np.linalg.norm(np.maximum(d, 0), axis=-1) + np.minimum(d.max(-1), 0) - bo


def Rx(a):
    c, s = math.cos(a), math.sin(a)
    return A([[1, 0, 0], [0, c, -s], [0, s, c]])


def Ry(a):
    c, s = math.cos(a), math.sin(a)
    return A([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def Rz(a):
    c, s = math.cos(a), math.sin(a)
    return A([[c, -s, 0], [s, c, 0], [0, 0, 1]])


class Khoi:
    def __init__(self):
        self.p, self.n, self.f, self.m, self.d = [], [], [], [], []
        self.o = 0

    def them(self, part, k, r=0., lac=0., tay=0., n=None, hong=0., phu=0.):
        p, f = A([tuple(v) for v in part[0]], float), []
        for q in part[1]:
            f += [(q[0], q[i], q[i + 1]) for i in range(1, len(q) - 1)]
        f = A(f, int)
        if n is None:
            n = np.zeros_like(p)
            fn = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]])
            for i in range(3):
                np.add.at(n, f[:, i], fn)
            n /= np.maximum(1e-9, np.linalg.norm(n, axis=1))[:, None]
            if (fn * (p[f].mean(1) - p.mean(0))).sum() < 0:   # mặt lộn ra ngoài
                n, f = -n, f[:, ::-1]
        N = len(p)
        full = lambda v: np.broadcast_to(A(v, float), (N,)).copy()
        self.p.append(p); self.n.append(n); self.f.append(f + self.o)
        self.m.append(np.c_[full(r), full(k), np.ones(N), full(lac)])
        self.d.append(np.c_[full(tay), full(hong), full(phu)])
        self.o += N

    def nan(self, f, lo, hi, k, dich=900, h=.045, r=0., lac=0., tay=0., hong=0., phu=0.):
        """Nặn một khối từ hàm khoảng cách f; r, lac… là số hoặc hàm theo toạ độ. Pháp tuyến lấy thẳng từ hàm nên bóng rất mượt."""
        v, t = cubes(f, lo, hi, h)
        o = add('t', [tuple(q) for q in v], [tuple(int(i) for i in q) for q in t], mat('t', '#ffffff'))
        dm = o.modifiers.new('d', 'DECIMATE')
        dm.ratio = min(1, dich * 2 / len(t))
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        p, fs = A([tuple(q.co) for q in me.vertices]), [tuple(q.vertices) for q in me.polygons]
        bpy.data.objects.remove(o)
        e = .006
        g = np.stack([f(p + A(d) * e) - f(p - A(d) * e) for d in np.eye(3)], -1)
        p = p - g / np.maximum(1e-9, (g ** 2).sum(-1))[:, None] * f(p)[:, None] * 2 * e   # kéo về đúng mặt cong
        n = g / np.maximum(1e-9, np.linalg.norm(g, axis=1))[:, None]
        t = A(fs)
        fn = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
        if (fn * n[t[:, 0]]).sum() < 0:
            t = t[:, ::-1]
        g_ = lambda v: v(p) if callable(v) else v
        self.them((p, t), k, g_(r), g_(lac), g_(tay), n, g_(hong), g_(phu))

    def lon(self, p0, d, L, W, nm, bend=(0, 0, 0), k=LONG, flat=.5, seg=9, rows=10, cong=.2, nhon=1.7, lac=1., tay=0.):
        v, f, t = lock(p0, d, L, W, nm, bend, flat, seg, rows, cong, nhon)
        t = A(t)
        self.them((v, f), k, t, lac * t * t, tay)

    def chu(self, txt, c, co, xoay=None, day=.02, k=CHU, tay=0.):
        """Chữ nổi, mặt quay về -Y rồi xoay thêm."""
        cu = bpy.data.curves.new('c', 'FONT')
        cu.body, cu.size, cu.extrude, cu.offset, cu.align_x, cu.align_y, cu.resolution_u = txt, 1, day / co, .022, 'CENTER', 'CENTER', 4
        o = bpy.data.objects.new('c', cu)
        bpy.context.collection.objects.link(o)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        v = A([tuple(q.co) for q in me.vertices]) * co
        v[:, :2] -= (v[:, :2].max(0) + v[:, :2].min(0)) / 2
        v = np.c_[v[:, 0], -v[:, 2], v[:, 1]]
        if xoay is not None:
            v = v @ xoay.T
        v = v + A(c)
        ps, fs, ns = [], [], []
        for q in me.polygons:
            a = [v[i] for i in q.vertices]
            nn = np.cross(a[1] - a[0], a[2] - a[0])
            nn /= max(1e-9, np.linalg.norm(nn))
            fs.append(tuple(range(len(ps), len(ps) + len(a))))
            ps += a
            ns += [nn] * len(a)
        bpy.data.objects.remove(o)
        self.them((ps, fs), k, 0, 0, tay, A(ns))

    def xuat(self, path, tay):
        p, n, f, m, d = (np.concatenate(x) for x in (self.p, self.n, self.f, self.m, self.d))
        tree = BVHTree.FromPolygons([Vector(q) for q in p], [tuple(int(i) for i in q) for q in f])
        ga, R = math.pi * (3 - math.sqrt(5)), 40
        ds = [Vector((math.sqrt(1 - z * z) * math.cos(ga * i), math.sqrt(1 - z * z) * math.sin(ga * i), z)) for i, z in ((i, 1 - (i + .5) / R) for i in range(R))]
        for i in range(len(p)):
            a, nn = Vector(p[i]), Vector(n[i])
            q = Vector((0, 0, 1)).rotation_difference(nn)
            o = t = 0
            for e in ds:
                t += e.z
                h = tree.ray_cast(a + nn * .02, q @ e, .6)
                if h[0] is not None:
                    o += e.z * (1 - h[3] / .6)
            m[i, 2] = 1 - .95 * o / t
        P, N = np.c_[p[:, 0], p[:, 2], -p[:, 1]], np.c_[n[:, 0], n[:, 2], -n[:, 1]]
        co = np.abs(P).max() * 1.001
        m[:, 1] /= 15
        with open(path, 'wb') as w:
            w.write(struct.pack('<4f', len(P), len(f) * 3, co, 0) + struct.pack('<4f', *tay, 0))
            w.write(np.c_[np.round(P / co * 32767), np.zeros(len(P))].astype('<i2').tobytes())
            w.write(np.c_[np.round(N * 127), np.zeros(len(P))].astype('i1').tobytes())
            w.write(np.round(np.clip(m, 0, 1) * 255).astype('u1').tobytes())
            w.write(np.c_[np.round(np.clip(d, -1, 1) * 127), np.zeros(len(P))].astype('i1').tobytes())
            w.write(f.astype('<u2').tobytes())
        print(os.path.basename(path), len(P), 'đỉnh', len(f), 'mặt', os.path.getsize(path) // 1024, 'KB', 'cao', round(P[:, 1].max(), 2))


# ---------- Phần dùng chung ----------
VAI, TAYC = A([.60, -.06, 1.12]), A([.96, -.40, .84])


def dau(q, r=(.98, .86, .90), ma=.46, mom=.0):
    d = blend([ell(q, (0, 0, HZ), r), ell(q, (.42, -.12, HZ - .38), (.58, .62, ma))], .28)
    d = smin(d, ell(q, (.47, -.52 * r[1] / .86, HZ), (.27, .30, .36)), .05)
    return smin(d, blend([ell(q, (0, -.56 - mom, HZ - .38), (.52, .40, .28)), ell(q, (.12, -.72 - mom, HZ - .28), (.24, .22, .16))], .18), .20)


def chan(q, x=.34, y=-.10, k=1.):
    d = blend([cone(q, (x - .03, .04, .52), (x, .0, .20), .25 * k, .22 * k), ell(q, (x, y - .08, .15), (.25 * k, .36 * k, .165 * k))], .10)
    return blend([d] + [ell(q, (x + dx * k, y - .36 * k + abs(dx) * .4, .13), (.095 * k, .12 * k, .115 * k)) for dx in (-.14, 0, .14)], .035)


def tay(q, vai=VAI, ban=TAYC, k=1.):
    vai, ban = A(vai, float), A(ban, float)
    d = blend([cone(q, vai, ban, .185 * k, .165 * k), ell(q, ban, (.20 * k, .20 * k, .20 * k))], .08)
    return blend([d] + [ell(q, ban + A(o) * k, (.078 * k, .085 * k, .095 * k)) for o in ((-.12, -.12, -.06), (0, -.17, -.08), (.11, -.10, -.09))], .035)


def nang(vai=VAI, ban=TAYC):
    """Trọng số tay: 0 ở vai, 1 từ khuỷu ra bàn tay; dấu theo bên."""
    vai, ban = A(vai, float), A(ban, float)

    def w(p):
        q = doi(p)
        t = ((q - vai) @ (ban - vai)) / ((ban - vai) @ (ban - vai))
        d = np.linalg.norm(q - vai - np.clip(t, 0, 1.2)[:, None] * (ban - vai), axis=1)
        return np.sign(p[:, 0]) * ss(-.15, .45, t) * ss(.46, .30, d)
    return w


def bung(z0=.80, rx=.46, rz=.52, y=-.12):
    """Bụng sáng: quanh .5 là ranh giới, shader cắt nét."""
    return lambda p: np.where(p[:, 1] < y, np.clip(.5 + 1.6 * (1 - np.hypot(p[:, 0] / rx, (p[:, 2] - z0) / rz)) * rx, 0, 1), 0)


def mahong(p):
    return np.exp(-(((np.abs(p[:, 0]) - .72) / .19) ** 2 + ((p[:, 2] - HZ + .37) / .13) ** 2)) * ss(-.2, -.45, p[:, 1])


LO, HI = (-1.7, -1.6, -.05), (1.7, 1.4, 3.7)


def sung(K, b0, pts, r0, r1, van=5.5, k=SUNG, mu=.8):
    for s in (-1, 1):
        v, f = tube([Vector((s * x, y, z)) + Vector((s * b0[0], b0[1], b0[2])) for x, y, z in pts], lambda t: r0 + (r1 - r0) * t ** mu, 16, 7, 6)
        q = A([tuple(a) for a in v])
        o = A([s * b0[0], b0[1], b0[2]])
        t = np.linalg.norm(q - o, axis=1) / np.linalg.norm(A(pts[-1]))
        K.them((v, f), k, .5 + .5 * np.sin(t * van * 2 * math.pi) if van else t)


def tai(K, goc, d, L, W, nm, bend=(0, 0, 0), k=DA, trong=KEM, flat=.32):
    """Tai lá nhọn mềm, lòng tai màu riêng."""
    for s in (-1, 1):
        x = lambda v: (s * v[0], v[1], v[2])
        o = Vector(x(nm)).normalized()
        K.lon(x(goc), x(d), L, W, x(nm), x(bend), k, flat, 14, 13, 0, 2.1, .25)
        a = Vector(x(goc)) + o * (W * .19) + Vector(x(d)).normalized() * (.10 * L)
        v, f, t = lock(tuple(a), x(d), L * .74, W * .64, x(nm), x(bend), flat * .8, 12, 11, 0, 2.1)
        K.them((v, f), trong, 1, .25 * A(t) ** 2)


def mao(K, dz=0., dy=.88, k=1., loai=LONG, ds=None):
    """Mào lửa của rồng: lọn mập, ngả một bên."""
    for x, y, z, u, L, W in ds or ((.02, -.30, 3.00, .06, 1.00, .31), (-.26, -.40, 2.95, -.40, .78, .27), (.28, -.40, 2.95, .44, .80, .27), (-.12, -.66, 3.08, -.22, .92, .28), (.16, -.70, 3.07, .24, .84, .27), (.02, -.94, 3.08, .02, .66, .24)):
        K.lon((x * k, y + dy, z - 2.30 + HZ + dz - .06), (math.sin(u), .16, math.cos(u)), L * k * .8, W * k, (-.2 * u, -1, .30), (.46, .46, -.04), loai, .62, 12, 12, .45, 1.5)


def longma(K, L=.50, W=.20, k=KEM, ds=(6, -16, -38, -60), y=-.02, r=(.90, .60)):
    """Lông má xù hai bên, ngọn hất ra ngoài."""
    for s in (-1, 1):
        for h, (dy, m) in enumerate(((0, 1), (.26, 1.1))):
            for i, a0 in enumerate(ds):
                a = math.radians(a0 + h * 9)
                K.lon((s * r[0] * math.cos(a), y + dy, HZ - .26 + r[1] * math.sin(a)), (s * (math.cos(a) + .1), .10, math.sin(a) - .40), L * m * (.9 + .2 * ((i * 7 + h * 3) % 5) / 4), W * m,
                      (s * .35 * math.cos(a), -1, .15), (s * .12, 0, .32), k, .46)


def than(K, f, dich=4600, h=.042, **o):
    o.setdefault('r', bung())
    o.setdefault('tay', nang())
    o.setdefault('hong', mahong)
    K.nan(f, LO, HI, DA, dich, h, **o)


# ---------- Bảy con ----------
def quy(K):
    """Quỷ Tiêu Hoang: quỷ nhỏ tròn, sừng vằn, mào lửa, hai tay hai túi đồ."""
    def f(p):
        q = doi(p)
        d = smin(dau(q), blend([ell(p, (0, .04, .86), (.70, .60, .66)), ell(p, (0, -.10, .70), (.62, .56, .50))], .2), .16)
        return smin(smin(d, chan(q), .12), tay(q), .10)
    than(K, f)
    sung(K, (.50, -.04, HZ + .74), [(0, 0, -.05), (.16, -.02, .16), (.36, -.06, .34), (.42, -.12, .60), (.32, -.16, .82)], .20, .035, 3.5)
    tai(K, (.88, .02, HZ + .22), (1, .15, .42), .62, .21, (.3, -1, .1), (.02, .1, .20))
    mao(K)
    p = [(0, .50, .60), (.16, .86, .46), (.52, 1.06, .56), (.74, 1.02, .92)]
    K.them(tube(p, lambda t: .13 - .05 * t, 12, 7, 4), DA)
    for x, z, L in ((0, 1, .60), (.7, .75, .44), (-.7, .75, .44)):
        K.lon((.74 + x * .05, 1.02, .92), (x, .05, z), L, .20, (0, -1, .1), (.15, 0, .2), LONG, .6, 12, 11, .3, 1.5)
    for s, k, t in ((-1, VAT1, 'SALE'), (1, VAT2, 'MUA')):
        R = Rz(s * .22) @ Ry(s * .06)
        c = A([s * 1.10, -.50, .36])
        K.nan(lambda p: np.maximum(hop(p, c, (.31, .17, .33), .045, R), -hop(p, c + A([0, 0, .30]), (.26, .12, .16), .03, R)), c - .55, c + .55, k, 520, .028, tay=s)
        for y in (-.13, .13):
            K.them(tube([tuple(c + R @ A(v)) for v in ((-.15, y, .26), (-.13, y * .7, .46), (0, y * .4, .55), (.13, y * .7, .46), (.15, y, .26))], .026, 8, 5, 3), VAT3, tay=s)
        K.chu(t, tuple(c + R @ A([0, -.175, -.03])), .24, R, .012, tay=s)
    return VAI


def yeutinh(K):
    """Yêu Tinh Lãi Vay: tai rất dài, áo gi-lê, ôm đồng xu vàng, bao tải sau lưng."""
    v0, b0 = (.56, -.10, 1.08), (.62, -.60, .80)

    def f(p):
        q = doi(p)
        d = dau(q, (1.04, .86, .84), .42)
        d = smin(d, ell(p, (0, -.96, HZ - .24), (.17, .20, .15)), .07)
        d = smin(d, blend([ell(p, (0, .04, .84), (.68, .58, .64)), ell(p, (0, -.06, .66), (.62, .54, .46))], .2), .15)
        return smin(smin(d, chan(q), .12), tay(q, v0, b0), .08)

    def ao(p):
        q = doi(p)
        dt = tay(q, v0, b0)
        a = np.minimum(1.28 - p[:, 2], p[:, 2] - .46)
        a = np.minimum(a, np.where(p[:, 1] < 0, np.abs(p[:, 0]) - .20 - .22 * np.maximum(0, .85 - p[:, 2]), 9))
        return np.clip(.5 + 1.6 * np.minimum(a, dt - .03), 0, 1)
    than(K, f, tay=nang(v0, b0), phu=ao)
    tai(K, (.90, .06, HZ + .10), (1, .10, .34), 1.12, .27, (.15, -1, .15), (.02, .10, .10), flat=.26)
    mao(K, -.10, .80, .62)
    longma(K, .30, .15, LONG, (-20, -44), .10)
    c = A([0, -.86, .74])
    K.nan(lambda p: tru(p, c, .40, .06, .04, 1), c - .6, c + .6, SUNG, 500, .026, r=.7)
    for y in (-.06, .06):
        K.them(tube([(.375 * math.cos(2 * math.pi * i / 28), c[1] + y, c[2] + .375 * math.sin(2 * math.pi * i / 28)) for i in range(29)], .042, 10, 2, 2), SUNG, 1)
    K.chu('%', (0, -.94, .74), .56, None, .022)
    K.nan(lambda p: blend([ell(p, (.0, .74, .98), (.58, .46, .56)), cone(p, (0, .66, 1.40), (0, .62, 1.66), .17, .10), ell(p, (.0, .60, 1.84), (.26, .20, .14))], .12), (-.9, .1, .2), (.9, 1.4, 2.2), VAT1, 700, .05)
    a = [2 * math.pi * i / 14 for i in range(15)]
    K.them(tube([(.175 * math.cos(t), .63 + .16 * math.sin(t), 1.57) for t in a], .045, 8, 2, 2), SUNG)
    return A(v0)


def trasua(K):
    """Ma Trà Sữa: cả ly là thân, kem phủ như chóp ma, trân châu nổi trong ly."""
    v0, b0 = (.80, -.10, 1.16), (1.12, -.42, .98)
    R = lambda z: .66 + .30 * np.clip((z - .2) / 2.0, 0, 1)

    def f(p):
        q = doi(p)
        r = np.hypot(p[..., 0], p[..., 1])
        d = np.stack([(r - R(p[..., 2]) + .16) * .985, np.abs(p[..., 2] - 1.36) - 1.04], -1)
        d = np.linalg.norm(np.maximum(d, 0), axis=-1) + np.minimum(d.max(-1), 0) - .16
        d = smin(d, blend([ell(q, (0, -.72, HZ - .38), (.44, .28, .24)), ell(q, (.47, -.66, HZ), (.27, .24, .34))], .10), .10)
        return smin(smin(d, chan(q, .34, -.14), .08), tay(q, v0, b0), .08)
    song = lambda p: .5 + 1.4 * (.98 + .06 * np.sin(np.arctan2(p[:, 0], -p[:, 1]) * 5) - p[:, 2])
    than(K, f, 99999, .060, r=lambda p: np.where(p[:, 2] > .20, np.clip(song(p), 0, 1), 0), tay=nang(v0, b0))
    rd, co = np.random.default_rng(4), []                         # trân châu rải ngẫu nhiên, không chồng nhau, dày dần xuống đáy
    for _ in range(4000):
        z, a = .42 + .60 * rd.random() ** 1.3, rd.random() * 2 * math.pi
        q = A([(R(z) + .015) * math.sin(a), -(R(z) + .015) * math.cos(a), z])
        if len(co) < 34 and all(np.linalg.norm(q - e) > .235 for e in co):
            co.append(q)
            K.them(ball(tuple(q), (.098, .098, .098), 12, 8), VAT1)
    vien = [2 * math.pi * i / 24 for i in range(25)]
    K.them(tube([(1.0 * math.cos(t), 1.0 * math.sin(t), HZ + .60) for t in vien], .075, 10, 2, 2), KEM, 1)
    def kem(p):                                                  # kem xoắn, ngọn cong như chóp ma
        a = np.arctan2(p[..., 1], p[..., 0])
        w = .045 * np.sin(a * 6 + p[..., 2] * 7)
        return blend([ell(p, (0, 0, HZ + .68), (.92, .92, .34)), ell(p, (.02, 0, HZ + .96), (.66, .66, .30)), ell(p, (.05, 0, HZ + 1.20), (.42, .42, .26)), cone(p, (.06, 0, HZ + 1.32), (-.06, -.04, HZ + 1.62), .20, .09), cone(p, (-.06, -.04, HZ + 1.62), (-.26, -.06, HZ + 1.66), .09, .035)], .10) + w * ss(HZ + 1.6, HZ + 1.2, p[..., 2])
    K.nan(kem, (-1.1, -1.1, HZ + .3), (1.1, 1.1, HZ + 1.9), KEM, 1500, .045, r=1., lac=lambda p: .35 * ss(HZ + 1.2, HZ + 1.7, p[:, 2]))
    v, h = tube([(.42, .16, HZ + .7), (.56, .20, HZ + 1.3), (.70, .24, HZ + 1.92)], .115, 16, 8, 2)
    q = A([tuple(a) for a in v])
    K.them((v, h), VAT2, .5 + .5 * np.sin((q[:, 2] * 1.0 + np.arctan2(q[:, 1] - .2, q[:, 0] - .56) * .10) * 18))
    for x, y, z, k in ((-.40, -.46, HZ + 1.00, VAT3), (.10, -.62, HZ + .98, SUNG), (-.62, .10, HZ + .98, VAT2), (.44, -.36, HZ + 1.02, VAT3), (-.12, -.40, HZ + 1.24, SUNG)):
        K.them(tube([(x - .06, y, z - .02), (x, y - .02, z), (x + .06, y, z + .03)], .030, 8, 3, 3), k)
    return A(v0)


def cao(K):
    """Cáo Giảm Giá: tai to, lông má xù, đuôi bông, khăn đỏ, thẻ giảm nửa giá."""
    def f(p):
        q = doi(p)
        d = dau(q, (.98, .84, .84), .42, .06)
        d = smin(d, blend([ell(p, (0, .04, .84), (.60, .54, .62)), ell(p, (0, -.04, .66), (.56, .52, .46))], .2), .15)
        return smin(smin(d, chan(q), .12), tay(q), .10)

    def kem(p):
        m = .5 + 1.5 * np.minimum(HZ - .20 + .16 * np.cos(p[:, 0] * 3.2) - p[:, 2] + .10 * np.abs(p[:, 0]), .92 - np.abs(p[:, 0]))
        return np.clip(np.where(p[:, 2] > 1.34, np.where(p[:, 1] < -.18, m, 0), bung(.80, .38, .50)(p)), 0, 1)
    gang = lambda p: np.clip(.5 + 1.8 * np.maximum(.34 - p[:, 2], np.where(np.abs(nang()(p)) > .3, np.abs(p[:, 0]) - .84, -1)), 0, 1)
    than(K, f, r=kem, phu=gang)
    K.them(ball((0, -1.075, HZ - .205), (.105, .075, .075), 16, 10), VAT3)
    tai(K, (.56, .06, HZ + .52), (.42, .10, 1), 1.02, .37, (.1, -1, .12), (.05, .06, 0), flat=.34)
    for s in (-1, 1):                                            # chóp tai sẫm
        for i in range(3):
            K.lon((s * (.60 + .02 * i), -.12, HZ + .56), (s * (.10 + .12 * i), -.3, 1), .40, .10, (0, -1, .2), (s * -.1, 0, 0), KEM, .5)
    longma(K, .50, .20, KEM, (2, -20, -42, -62))
    mao(K, -.10, .80, .55)
    duoi = [(.10, .46, .52), (.46, .84, .56), (.86, .98, 1.02), (.96, .86, 1.66), (.72, .78, 2.10)]
    c = [Vector(v) for v in duoi]
    K.nan(lambda p: blend([cone(p, duoi[i], duoi[i + 1], a, b) for i, (a, b) in enumerate(((.15, .30), (.30, .44), (.44, .36), (.36, .10)))], .10), (-.4, -.1, .1), (1.7, 1.7, 2.5), LONG, 900, .05, r=lambda p: np.clip(.5 + 1.6 * (p[:, 2] + .08 * np.sin(p[:, 0] * 14) - 1.62), 0, 1) * .0, lac=lambda p: .5 * ss(.6, 2.1, p[:, 2]))
    for i in range(16):                                          # lông đuôi xù lớp
        t = .25 + .75 * i / 15
        j = min(3, int(t * 4)); u = t * 4 - j
        o, d = c[j].lerp(c[j + 1], u), (c[j + 1] - c[j]).normalized()
        a = i * 2.4
        r = Vector((math.cos(a), math.sin(a) * .8, 0)); r = (r - d * r.dot(d)).normalized()
        K.lon(tuple(o + r * (.26 if t < .85 else .10)), tuple(d + r * .55), .56, .22, tuple(r), tuple(d * .3), KEM if t > .70 else LONG, .5, lac=.7)
    k = [2 * math.pi * i / 20 for i in range(21)]                 # khăn
    K.them(tube([(.66 * math.sin(t), .02 - .64 * math.cos(t), 1.25 + .05 * math.cos(t)) for t in k], .165, 12, 2, 2), VAT1)
    K.lon((.28, -.66, 1.20), (.22, -.35, -1), .62, .20, (0, -1, 0), (.1, 0, 0), VAT1, .4, 10, 10, 0, 6, .8)
    R = Rz(.12) @ Rx(-.12)
    o = A([-.96, -.62, .62]); R = Rz(-.18) @ Ry(.10)
    K.nan(lambda p: np.maximum(hop(p, o, (.40, .045, .25), .035, R), -tru(p, o + R @ A([-.30, 0, .13]), .045, .2, .01, 1, R)), o - .55, o + .55, VAT2, 420, .026, tay=-1)
    K.chu('-50%', tuple(o + R @ A([.03, -.048, -.02])), .27, R, .012, tay=-1)
    return VAI


def ma(K):
    """Bóng Ma Quên Ghi: bé ma tim tím, tà áo lượn sóng, ôm quyển sổ trống."""
    v0, b0 = (.62, -.20, 1.14), (.62, -.70, .92)

    def f(p):
        q = doi(p)
        a = np.arctan2(p[..., 0], -p[..., 1])
        r = np.hypot(p[..., 0], p[..., 1])
        z = p[..., 2]
        R = .74 + .16 * np.clip((1.2 - z) / .9, 0, 1) ** 1.5 + .050 * np.sin(a * 7) * np.clip((1.1 - z) / .7, 0, 1)
        ta = np.maximum(r - R, np.maximum(.28 + .11 * np.cos(a * 7) - z, z - 1.6)) * .8
        ta = np.maximum(ta, -(np.maximum(r - R + .24, z - .66)))
        d = smin(dau(q, (.98, .88, .92), .44), ta, .16)
        d = smin(d, blend([cone(p, (0, .08, HZ + .74), (.14, .12, HZ + 1.10), .34, .17), cone(p, (.14, .12, HZ + 1.10), (.42, .12, HZ + 1.20), .17, .05)], .1), .22)
        return smin(d, tay(q, v0, b0), .08)
    than(K, f, 6200, r=lambda p: np.clip(1.15 - p[:, 2] / 1.1, 0, 1), tay=nang(v0, b0), lac=lambda p: .8 * ss(.9, .3, p[:, 2]) + .6 * ss(HZ + .9, HZ + 1.2, p[:, 2]))
    R = Rx(-.22)
    o = A([0, -1.00, .84])
    K.nan(lambda p: hop(p, o, (.50, .085, .38), .05, R), o - .7, o + .7, VAT1, 420, .032)
    for s in (-1, 1):
        K.nan(lambda p: hop(p, o + R @ A([s * .235, -.075, .0]), (.215, .05, .33), .03, R), o - .7, o + .7, VAT2, 300, .03)
    for i in range(5):
        t = [tuple(o + R @ A([.045 * math.cos(a), -.13 + .055 * math.sin(a), -.26 + .13 * i])) for a in [2 * math.pi * j / 10 for j in range(11)]]
        K.them(tube(t, .016, 6, 2, 2), VAT3)
    K.chu('?', tuple(o + R @ A([.24, -.128, 0])), .42, R, .012)
    K.chu('?', tuple(o + R @ A([-.24, -.128, 0])), .42, R, .012)
    for s, z, r, y in ((-1, 2.7, .10, .3), (1, 2.35, .075, .5), (-1, .95, .07, .2)):   # đốm ma trơi
        K.them(ball((s * 1.30, y, z), (r, r, r * 1.15), 14, 10), KEM, 1, .6)
    return A(v0)


def sau(K):
    """Sâu Đăng Ký Ngầm: sâu bướm mập, cổ lông xù, râu phát sáng, giơ thẻ 0 đồng."""
    dot = [((0, .02, .78), .62), ((.30, .62, .56), .52), ((.78, 1.0, .47), .45), ((1.28, 1.06, .40), .37), ((1.66, .92, .33), .27)]
    v0, b0 = (.52, -.12, 1.10), (.88, -.44, .92)

    def f(p):
        q = doi(p)
        d = smin(dau(q, (.99, .87, .90)), smin(ell(p, dot[0][0], (.62, .56, .64)), ell(q, (.24, -.16, .16), (.21, .26, .16)), .08), .14)
        d = smin(d, tay(q, v0, b0, .82), .08)
        for (c, r) in dot[1:]:
            d = smin(d, blend([ell(p, c, (r, r, r * .96)), ell(p, (c[0] - r * .5, c[1] - r * .75, .11), (.14, .15, .13)), ell(p, (c[0] + r * .55, c[1] - r * .60, .11), (.14, .15, .13))], .07), .045)
        return d

    def van(p):
        d = np.stack([(np.linalg.norm(p - A(c), axis=1) / r) for c, r in dot[1:]], 1)
        t = np.where((p[:, 1] > .25) & (p[:, 2] < 1.15), .5 + 1.2 * (.30 - np.min(np.stack([np.hypot((p[:, 0] - c[0]) / r, (p[:, 1] - c[1]) / r) for c, r in dot[1:]], 1), 1)), 0)
        chanl = np.where((p[:, 2] < .20) & (d.min(1) > .60), 1, 0)
        return np.clip(np.maximum(t, chanl), 0, 1)
    K.nan(f, (-1.7, -1.6, -.05), (2.1, 1.7, 3.1), DA, 5600, .043, r=bung(.84, .42, .52), tay=nang(v0, b0), hong=mahong, phu=van)
    for i in range(18):                                          # cổ lông xù
        a = 2 * math.pi * i / 18
        K.lon((.56 * math.sin(a), .04 - .54 * math.cos(a), 1.32), (math.sin(a), -math.cos(a), -.62), .60 + .08 * (i % 3), .235, (math.sin(a), -math.cos(a), .9), (0, 0, .15), KEM, .5)
    for s in (-1, 1):
        p = [(s * .28, -.10, HZ + .80), (s * .36, -.14, HZ + 1.10), (s * .56, -.22, HZ + 1.30), (s * .78, -.30, HZ + 1.28)]
        v, h = tube(p, .055, 10, 7, 3)
        q = A([tuple(a) for a in v])
        w = .5 * ss(HZ + .8, HZ + 1.3, q[:, 2])
        K.them((v, h), SUNG, 0, w)
        K.them(ball(p[-1], (.17, .17, .17), 18, 12), VAT3, 0, .5)
    mao(K, -.06, .84, .66)
    R = Rz(.20) @ Ry(-.10)
    o = A([1.08, -.72, .98])
    K.nan(lambda p: np.maximum(hop(p, o, (.36, .045, .27), .04, R), -tru(p, o + R @ A([0, 0, .19]), .04, .2, .01, 1, R)), o - .5, o + .5, VAT1, 420, .026, tay=1)
    K.chu('0đ', tuple(o + R @ A([0, -.048, -.05])), .38, R, .012, tay=1)
    return A(v0)


def vua(K):
    """Đại Vương Nợ: to nhất, lông cổ kem, sừng lớn, vương miện, áo choàng, búa."""
    v0, b0 = (.78, -.08, 1.14), (1.16, -.44, .96)

    def f(p):
        q = doi(p)
        d = dau(q, (1.10, .92, .92), .52, .04)
        d = smin(d, blend([ell(p, (0, .06, .90), (.88, .72, .72)), ell(p, (0, -.10, .72), (.80, .70, .56))], .2), .18)
        return smin(smin(d, chan(q, .42, -.18, 1.15), .12), tay(q, v0, b0, 1.18), .10)
    than(K, f, 5000, r=bung(.76, .56, .56), tay=nang(v0, b0))
    sung(K, (.72, .02, HZ + .58), [(0, 0, -.06), (.28, -.02, .08), (.58, -.08, .26), (.70, -.18, .58), (.54, -.26, .86)], .25, .04, 4)
    for i in range(20):                                          # lông cổ kiểu áo vua
        a = 2 * math.pi * i / 20
        for h in (0, 1):
            K.lon(((.78 - .02 * h) * math.sin(a + h * .16), .04 - (.70 - .02 * h) * math.cos(a + h * .16), 1.34 + .10 * h), (math.sin(a), -math.cos(a), -.75 + .30 * h), .62, .235, (math.sin(a), -math.cos(a), .9), (0, 0, .15), KEM, .5, lac=.5)
    mien = A([0, .04, HZ + .84])
    def vm(p):
        q = p - mien
        a = np.arctan2(q[..., 0], -q[..., 1])
        r = np.hypot(q[..., 0], q[..., 1])
        rr = .50 + .16 * q[..., 2]
        cao_ = .16 + .24 * np.abs(np.cos(a * 3)) ** 1.6
        return smin(np.maximum(np.abs(r - rr) - .035, np.maximum(-.10 - q[..., 2], q[..., 2] - cao_)) * .8, np.hypot(r - .485, q[..., 2] + .08) - .062, .03)
    K.nan(vm, mien - .85, mien + .85, SUNG, 1900, .026)
    for i in range(6):
        a = math.pi / 3 * i
        K.them(ball(tuple(mien + A([.585 * math.sin(a), -.585 * math.cos(a), .44])), (.075, .075, .075), 14, 9), SUNG)
        K.them(ball(tuple(mien + A([.545 * math.sin(a), -.545 * math.cos(a), .10])), (.085, .085, .10), 14, 9), VAT2 if i % 2 else VAT3, i % 2)
    K.nan(lambda p: ell(p, (0, .04, HZ + .96), (.44, .44, .30)), (-.6, -.6, HZ + .5), (.6, .7, HZ + 1.4), VAT1, 260, .06)
    N, M, vs, fs = 26, 12, [], []                                 # áo choàng: hai mặt, gấu lượn
    for h in (0, 1):
        for i in range(N + 1):
            a = math.radians(62 + 236 * i / N)
            for j in range(M + 1):
                t = j / M
                r = .66 + .62 * t + .05 * math.sin(a * 9) * t - .05 * h
                vs.append((r * math.sin(a), .06 - r * .92 * math.cos(a), 1.34 - 1.24 * t + .02 * h))
    W = M + 1
    for h in (0, 1):
        o = h * (N + 1) * W
        fs += [(o + i * W + j, o + i * W + j + 1, o + (i + 1) * W + j + 1, o + (i + 1) * W + j)[::1 if h else -1] for i in range(N) for j in range(M)]
    q = A(vs)
    for h in (0, 1):
        s = slice(h * (N + 1) * W, (h + 1) * (N + 1) * W)
        e = q[s]
        n = np.c_[e[:, 0], (e[:, 1] - .06) / .92, np.full(len(e), .35)]
        n /= np.linalg.norm(n, axis=1)[:, None]
        F = [tuple(k - s.start for k in t) for t in fs if s.start <= t[0] < s.stop]
        K.them((e, F), VAT1, h * 1., .5 * ss(1.0, .1, e[:, 2]), 0, n if not h else -n)
    g = [vs[i * W + M] for i in range(N + 1)]
    K.them(tube([(x, y, z + .03) for x, y, z in g[::2]], .085, 10, 3, 3), KEM, 1, .5)
    o = A([-1.24, -.62, .98])
    R = Rz(.35) @ Ry(-.18)
    e = lambda x, y, z: tuple(o + R @ A([x, y, z]))
    K.them(tube([e(0, 0, -.55), e(0, 0, .2), e(0, 0, .95)], .065, 12, 5, 3), VAT3, 1, tay=-1)
    bd = o + R @ A([0, 0, 1.12])
    K.nan(lambda p: smin(tru(p, bd, .27, .40, .06, 0, R), np.minimum(tru(p, bd + R @ A([.30, 0, 0]), .32, .07, .04, 0, R), tru(p, bd - R @ A([.30, 0, 0]), .32, .07, .04, 0, R)), .03), bd - .7, bd + .7, SUNG, 900, .034, tay=-1)
    K.chu('NỢ', tuple(o + R @ A([0, -.275, 1.12])), .30, R, .02, tay=-1)
    return A(v0)


BAY = [quy, yeutinh, trasua, cao, ma, sau, vua]
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for i in map(int, sys.argv[2]) if len(sys.argv) > 2 else range(7):
        reset()
        K = Khoi()
        v = BAY[i](K)
        K.xuat(os.path.join(sys.argv[1], f'{i}.bin'), v)
