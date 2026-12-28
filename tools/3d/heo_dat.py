"""Dựng heo đất bụng kính + mô phỏng vật lý xu rơi đầy bụng.
Chạy: python tools/3d/heo_dat.py thu-3d/heo-dat.glb thu-3d/heo-xu.json"""
import json
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib3d import *  # noqa: E402,F403

BC, BR = Vector((0, 0, 1.12)), Vector((.98, 1.10, .90))
COIN_R = .215


def body_warp(x, y, z):
    return x * (1 - .05 * y), y, z * (1 - .04 * y)


def build(out):
    reset()
    skin, deep = mat('HeoHong', '#ff9fb0', .32), mat('HeoDam', '#f0718a', .4)
    glass = mat('Kinh', '#ffb3c1', .08)
    dark, white = mat('HeoMat', '#3a1f2b', .12), mat('Trang', '#ffffff', .25)
    gold, gold2 = mat('Vang', '#ffbe35', .32, .15), mat('VangNhat', '#ffe7ac', .4, .1)
    root = empty('HeoDat')

    bp = ball(BC, BR, 56, 40, body_warp)
    add('Bung', *bp, glass, root)

    # đầu: mặt đặc nối vào bụng kính
    neck = (0, -.70, 1.20)
    head = empty('HeoDau', neck, root)
    hp = ball((0, -.86, 1.28), (.72, .52, .66), 48, 32)
    add('HeoMatKhoi', *hp, skin, head, neck)
    f = Skin(hp)
    sc = Vector((0, -1.36, 1.17))
    snout = ball(sc, (.285, .20, .215), 32, 20, lambda x, y, z: (x, math.copysign(abs(y) ** .5, y), z))
    add('Mom', *snout, deep, head, sc)
    sn = Skin(snout)
    add('LoMui', *join(*[ball(sn.at(s * .095, 1.18)[0], (.042, .022, .066), 14, 10) for s in (-1, 1)]), mat('LoMuiMau', '#b03f5b', .6), head, sc)
    for s, n in ((-1, 'T'), (1, 'P')):
        p, nr = f.at(s * .34, 1.44)
        r = basis(nr)
        e = empty('HeoMat' + n, p, head)
        add('HeoMat' + n + '_mo', *ball(p, (.088, .035, .112), 24, 16, rot=r), dark, e, p)
        add('HeoMat' + n + '_sang', *join(ball(p + r @ Vector((.028, -.030, .042)), (.028, .012, .030), 12, 8, rot=r),
                                          ball(p + r @ Vector((-.030, -.032, -.028)), (.013, .008, .014), 10, 8, rot=r)), white, e, p)
        arc = [(s * .34 + .095 * math.cos(a), 1.41 + .085 * math.sin(a)) for a in [math.pi * i / 8 for i in range(9)]]
        add('HeoMat' + n + '_cuoi', *tube(f.line(arc, .008), .020, 10, 3), dark, head, p)
        cry = [(s * .34 + .095 * math.cos(a), 1.47 - .075 * math.sin(a)) for a in [math.pi * i / 8 for i in range(9)]]
        add('HeoMat' + n + '_khoc', *tube(f.line(cry, .008), .020, 10, 3), dark, head, p)
        bw = [(s * .34 + .085 * math.cos(a), 1.605 + .04 * math.sin(a)) for a in [math.pi * i / 6 for i in range(7)]]
        add('HeoMay' + n, *tube(f.line(bw, .008), .017, 10, 3), dark, head, f.at(s * .34, 1.62)[0])
        le = f.at(s * .37, 1.31, .03)[0]
        add('HeoLe' + n, *ball(le, (.042, .030, .064), 14, 10, lambda x, y, z: (x * (1 - .75 * max(0, z)), y * (1 - .75 * max(0, z)), z)), mat('Nuoc', '#7cc9f2', .08), head, le)
        q, nq = f.at(s * .47, 1.18)
        add('HeoMa' + n, *ball(q, (.105, .014, .070), 20, 10, rot=basis(nq)), mat('HeoMaHong', '#ff7f97', .6), head, q)

        base = Vector((s * .42, -.72, 1.76))
        rot = Matrix.Rotation(s * .55, 3, 'Y') @ Matrix.Rotation(.30, 3, 'X')

        def ear(x, y, z):
            t = (z + 1) / 2
            return x * (1.15 - .75 * t), y - .55 * t * t, z
        c = base + rot @ Vector((0, 0, .12))
        o = add('HeoTai' + n, *ball(c, (.25, .11, .30), 26, 18, ear, rot), skin, head, base)
        add('HeoTai' + n + '_trong', *ball(c + rot @ Vector((0, -.068, -.015)), (.165, .07, .215), 22, 14, ear, rot), deep, o, base)
    mouth = [(-.16, .93), (-.09, .885), (0, .87), (.09, .885), (.16, .93)]
    add('HeoMieng', *tube(f.line(mouth, .006), .017, 10, 4), mat('HeoMiengMau', '#b03f5b', .6), head, sc)

    mp = f.at(0, .88)[0]
    sad = [(-.13, .845), (-.07, .895), (0, .91), (.07, .895), (.13, .845)]
    add('HeoMiengBuon', *tube(f.line(sad, .006), .018, 10, 4), mat('HeoMiengMau', '#b03f5b', .6), head, mp)
    wide = [(.15 * math.cos(a), .945 + .155 * math.sin(a)) for a in [-math.pi * i / 16 for i in range(17)]]
    add('HeoMiengVui', *f.patch(wide + [(-.075, .935), (0, .93), (.075, .935)], .010), mat('HeoMiengTrong', '#8e2740', .5), head, mp)

    for i, (x, y) in enumerate(((-.50, -.52), (.50, -.52), (-.50, .58), (.50, .58))):
        c = Vector((x, y, .36))
        add(f'HeoChan{i}', *ball(c, (.25, .25, .42), 28, 20, lambda x, y, z: (x * (1 - .06 * z), y * (1 - .06 * z), max(math.copysign(abs(z) ** .8, z), -.86))), skin, root, c)
    curl = [(.0, 1.06, .96)] + [(.10 * math.cos(a) - .02, 1.18 + .032 * a, 1.03 + .10 * math.sin(a)) for a in [-1.2 + .62 * i for i in range(12)]]
    add('HeoDuoi', *tube(curl, lambda t: .052 - .02 * t, 12, 4), deep, root, (0, 1.06, .96))

    # khe bỏ xu trên lưng
    def back(x, y, up=0):
        t = 1 - (x / BR.x) ** 2 - (y / BR.y) ** 2
        return Vector((x, y, BC.z + BR.z * math.sqrt(t) + up))

    def oval(w, l, n=40):
        an = [2 * math.pi * i / n for i in range(n)]
        return [(math.copysign(abs(math.cos(a)) ** .7, math.cos(a)) * w, .12 + math.copysign(abs(math.sin(a)) ** .7, math.sin(a)) * l) for a in an]
    ring = oval(.095, .30)
    add('KheVien', *tube([back(x, y, .004) for x, y in ring + ring[:1]], .042, 12, 1), deep, root)
    pts = [back(x * s, .12 + (y - .12) * s, .012) for s in (.001, .5, 1) for x, y in ring]
    fs = [(r * 40 + j, r * 40 + (j + 1) % 40, r * 40 + 40 + (j + 1) % 40, r * 40 + 40 + j) for r in (0, 1) for j in range(40)]
    add('Khe', pts, fs, mat('KheToi', '#5a1f33', .8), root)

    # xu mẫu: dùng chung cho xu trong bụng và xu rơi
    cb, ct = coin('đ', 26, False)
    m = Matrix.Scale(COIN_R, 4)
    c = add('XuHeo', *move(cb, m), gold, None)
    add('XuHeoChu', *move(ct, m), gold2, c)

    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and o.name.startswith(('HeoMatKhoi', 'Mom', 'HeoTai', 'HeoChan'))]
    bake_ao(objs, hide={'HeoMatT_khoc', 'HeoMatP_khoc', 'HeoMayT', 'HeoMayP', 'HeoLeT', 'HeoLeP', 'HeoMiengBuon', 'HeoMiengVui', 'HeoMatT_mo', 'HeoMatP_mo', 'HeoMatT_sang', 'HeoMatP_sang', 'HeoMaT', 'HeoMaP', 'LoMui', 'XuHeo', 'XuHeoChu', 'HeoMatT_cuoi', 'HeoMatP_cuoi', 'Khe', 'KheVien'})
    export(out)


def simulate(out, count=230, frames=620):
    """Thả xu qua phễu vào bụng heo bằng vật lý cứng của Blender, lưu vị trí nằm yên theo thứ tự rơi."""
    reset()
    rnd = random.Random(7)
    sc = bpy.context.scene
    seg, prof = 40, []
    k = .945
    for i in range(0, 27):
        a = math.pi * i / 30
        prof.append((math.sin(a), -math.cos(a)))
    fs, rows = [], []
    for r, z in prof[1:]:
        rows.append([(r * math.cos(2 * math.pi * j / seg), r * math.sin(2 * math.pi * j / seg), z) for j in range(seg)])
    pts = [[BC + k * Vector((body_warp(*p)[0] * BR.x, body_warp(*p)[1] * BR.y, body_warp(*p)[2] * BR.z)) for p in row] for row in rows]
    pts.append([Vector((p.x, p.y, 60)) for p in pts[-1]])
    vs = [p for row in pts for p in row]
    for i in range(len(pts) - 1):
        for j in range(seg):
            q = (j + 1) % seg
            fs.append((i * seg + j, i * seg + q, (i + 1) * seg + q, (i + 1) * seg + j))
    vs.append(BC - Vector((0, 0, k * BR.z)))
    fs += [(j, len(vs) - 1, (j + 1) % seg) for j in range(seg)]
    shell = add('Vo', vs, fs, mat('x', '#ffffff'))
    # lớp dày để xu không lọt ra ngoài; đầu heo chiếm phần trước nên chắn bớt
    hb = ball((0, -.86, 1.28), (.72 * 1.04, .52 * 1.04, .66 * 1.04), 32, 20)
    block = add('Chan', *hb, mat('x', '#ffffff'))
    cb, _ = coin('đ', 14, False)
    coins = []
    for i in range(count):
        o = add(f'c{i}', *move(cb, Matrix.Scale(COIN_R, 4)), mat('x', '#ffffff'))
        o.location = (rnd.uniform(-.14, .14), .1 + rnd.uniform(-.12, .12), 2.3 + i * .22)
        o.rotation_euler = (rnd.uniform(0, 6), rnd.uniform(0, 6), rnd.uniform(0, 6))
        coins.append(o)
    bpy.ops.rigidbody.world_add()
    w = sc.rigidbody_world
    col = bpy.data.collections.new('rb')
    sc.collection.children.link(col)
    w.collection = col
    w.substeps_per_frame, w.solver_iterations = 30, 20
    sc.frame_start, sc.frame_end = 1, frames
    w.point_cache.frame_end = frames
    for o in [shell, block] + coins:
        col.objects.link(o)
        b = o.rigid_body
        if o in (shell, block):
            b.type, b.collision_shape = 'PASSIVE', 'MESH' if o is shell else 'CONVEX_HULL'
        else:
            b.type, b.collision_shape = 'ACTIVE', 'CONVEX_HULL'
            b.linear_damping, b.angular_damping = .25, .35
        b.friction, b.restitution = .45, .05
        b.use_margin, b.collision_margin = True, .003
    for fr in range(1, frames + 1):
        sc.frame_set(fr)
    dg = bpy.context.evaluated_depsgraph_get()
    res = []
    for o in coins:
        mw = o.evaluated_get(dg).matrix_world
        p, q = mw.translation, mw.to_quaternion()
        e = (p - BC)
        if (e.x / BR.x) ** 2 + (e.y / BR.y) ** 2 + (e.z / BR.z) ** 2 < .93 and p.z < BC.z + .66:
            # đổi sang trục Three.js: (x, z, -y)
            res.append([round(v, 3) for v in (p.x, p.z, -p.y, q.x, q.z, -q.y, q.w)])
    print('xu nằm trong bụng:', len(res), 'cao nhất', max(r[1] for r in res))
    with open(out, 'w') as fh:
        json.dump(res, fh, separators=(',', ':'))


if __name__ == '__main__':
    build(sys.argv[1])
    if len(sys.argv) > 2:   # mô phỏng mất khoảng 5 phút, chỉ cần chạy khi đổi hình bụng heo
        simulate(sys.argv[2])
