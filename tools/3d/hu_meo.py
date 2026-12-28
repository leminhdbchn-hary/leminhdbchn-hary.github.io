"""Mèo Xu ngồi ôm hũ kính tiết kiệm + mô phỏng vật lý xu rơi đầy hũ.
Chạy: python tools/3d/hu_meo.py thu-3d/hu-meo.glb [thu-3d/hu-xu.json]   (mô phỏng chỉ cần chạy lại khi đổi hình hũ)"""
import json
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib3d import *  # noqa: E402,F403
import meo_xu  # noqa: E402

HU = Vector((0, -1.36, 0))     # chỗ đặt hũ, ngay trước bụng mèo
COIN_R, MIENG = .15, 1.0       # bán kính xu, cao độ miệng hũ
DUNG = Matrix.Rotation(math.pi / 2, 4, 'X')     # trục Y của lathe -> trục Z


def profile(k=1.0):
    """Đường viền hũ tròn (bán kính, cao)."""
    p = [(.001, .03)]
    for i in range(23):
        a = math.radians(-78 + 126 * i / 22)
        p.append((.72 * math.cos(a) ** .72 * k, .56 + .56 * math.copysign(abs(math.sin(a)) ** .95, math.sin(a)) * k))
    return p


def jar(root):
    cb, ct = coin('đ', 26, False)
    m = Matrix.Scale(COIN_R, 4)
    at = Matrix.Translation(HU)
    p = profile()
    r, z = p[-1]
    v, f = lathe(p + [(r - .015, z + .05), (r + .01, z + .10)], 56)
    add('Hu', *move((v, f[:-1]), at @ DUNG), mat('Kinh', '#d5f1ea', .08), root)

    def ring(rad, zz, w, n=48):
        q = [2 * math.pi * i / n for i in range(n + 1)]
        return tube([(rad * math.cos(a), rad * math.sin(a), zz) for a in q], w, 12, 1)
    add('HuVien', *move(ring(r + .012, z + .11, .038), at), mat('HuVienMau', '#eefaf6', .15), root)
    green = mat('Khan', '#6f9a55', .75)
    bow = [ring(r + .005, z + .035, .030)]
    c = Vector((0, -r - .035, z + .03))
    for s in (-1, 1):
        rot = Matrix.Rotation(s * .28, 3, 'Y')
        bow.append(ball(c + rot @ Vector((s * .10, 0, .01)), (.095, .04, .062), 18, 12, lambda x, y, zz, s=s: (x, y, zz * (.75 + .45 * x * s)), rot))
        bow.append(tube([c, c + Vector((s * .05, -.02, -.07)), c + Vector((s * .085, -.055, -.15))], lambda t: .022 + .008 * t, 10, 4))
    bow.append(ball(c + Vector((0, -.015, .005)), (.038, .038, .042), 14, 10))
    add('HuNo', *move(join(*bow), at), green, root)

    # dấu chân mèo hồng dán trên mặt hũ
    skin = Skin(move((v, f[:-1]), at @ DUNG))
    pads = []
    for x, zz, rx, rz in ((0, .50, .105, .085), (-.115, .605, .040, .048), (-.042, .655, .042, .050), (.042, .655, .042, .050), (.115, .605, .040, .048)):
        q, nr = skin.at(x, zz)
        pads.append(ball(q, (rx, .022, rz), 18, 10, rot=basis(nr)))
    add('HuDem', *join(*pads), mat('Hong', '#f49a8c', .5), root)
    c = add('XuHu', *move(cb, m), mat('Vang', '#ffbe35', .32, .12), None)
    add('XuHuChu', *move(ct, m), mat('VangNhat', '#ffe7ac', .4, .1), c)


def simulate(out, count=250, frames=420):
    """Thả xu qua miệng hũ bằng vật lý cứng của Blender, lưu chỗ nằm yên theo thứ tự rơi."""
    reset()
    rnd = random.Random(5)
    sc, K = bpy.context.scene, .215 / COIN_R      # phóng to cho bộ giải ổn định
    p = [(r * K, z * K) for r, z in profile(.955)]
    v, f = lathe(p + [(p[-1][0], 60)], 36)
    m = mat('x', '#ffffff')
    shell = add('Vo', *move((v, f[:-1]), DUNG), m)
    cb, _ = coin('đ', 14, False)
    coins = []
    for i in range(count):
        o = add(f'c{i}', *move(cb, Matrix.Scale(COIN_R * K, 4)), m)
        a = i * 2.4
        o.location = (.27 * math.cos(a), .27 * math.sin(a), 2.0 + i * .15)
        o.rotation_euler = [rnd.uniform(0, 6) for _ in range(3)]
        coins.append(o)
    bpy.ops.rigidbody.world_add()
    w = sc.rigidbody_world
    w.collection = bpy.data.collections.new('rb')
    w.substeps_per_frame, w.solver_iterations = 24, 16
    sc.frame_start, sc.frame_end = 1, frames
    w.point_cache.frame_end = frames
    for o in [shell] + coins:
        w.collection.objects.link(o)
        b = o.rigid_body
        b.type, b.collision_shape = ('PASSIVE', 'MESH') if o is shell else ('ACTIVE', 'CONVEX_HULL')
        if o is not shell:
            b.linear_damping, b.angular_damping = .2, .35
        b.friction, b.restitution = .4, .05
        b.use_margin, b.collision_margin = True, .003
    for fr in range(1, frames + 1):
        sc.frame_set(fr)
    dg = bpy.context.evaluated_depsgraph_get()
    res = []
    for o in coins:
        mw = o.evaluated_get(dg).matrix_world
        q, c = mw.to_quaternion(), mw.translation / K
        if 0 < c.z < MIENG + .02 and math.hypot(c.x, c.y) < .72:
            c = c + HU
            res.append([round(x, 3) for x in (c.x, c.z, -c.y, q.x, q.z, -q.y, q.w)])     # sang trục Three.js
    print('xu nằm trong hũ:', len(res), 'cao nhất', max(r[1] for r in res))
    with open(out, 'w') as fh:
        json.dump(res, fh, separators=(',', ':'))


if __name__ == '__main__':
    meo_xu.build(sys.argv[1], jar)
    if len(sys.argv) > 2:
        simulate(sys.argv[2])
