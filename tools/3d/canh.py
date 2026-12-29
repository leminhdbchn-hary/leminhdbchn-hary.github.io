"""Render ba cảnh chơi ngoài phòng cho bầy rồng: vuon (khu vườn), co (bãi cỏ), may (trên mây). Khớp máy quay với phong.js.
Chạy: python tools/3d/canh.py <vuon|co|may> <ngay|dem> <thư mục ra> [số mẫu] [cỡ %]
Sau đó: python tools/3d/canh.py goi <thư mục ra> rong3d/canh-sang.js, chép ảnh .jpg vào rong3d/.
Ra: canh-<cảnh>-<buổi>.jpg và canh-<cảnh>-<buổi>.bin (ánh sáng quanh cảnh 64x32, half float RGBA).
Ổ trứng luôn nằm đúng chỗ cái nệm trong phòng, mặt đất cao .14 như mặt thảm, nên phong.js dùng chung mọi vật vô hình."""
import math
import os
import random
import sys

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from phong_that import AT, CAM, FOV, box, light, look, mat, put, setup  # noqa: E402

DAT = .14
rnd = random.Random(5)


def phat(name, color, k=1.):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    n.clear()
    e, o = n.new('ShaderNodeEmission'), n.new('ShaderNodeOutputMaterial')
    c = mau(color)
    e.inputs[0].default_value, e.inputs[1].default_value = (*c, 1), k
    m.node_tree.links.new(e.outputs[0], o.inputs[0])
    return m


def mau(h):
    f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))


def luoi(ten, vs, fs, m, cols=None, smooth=True):
    me = bpy.data.meshes.new(ten)
    me.from_pydata(vs, [], fs)
    if cols is not None:
        a = me.color_attributes.new('mau', 'FLOAT_COLOR', 'POINT')
        a.data.foreach_set('color', np.asarray(cols, np.float32).ravel())
    o = bpy.data.objects.new(ten, me)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(m)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return o


def mat_dinh(ten, rough=.8, trans=0.):
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    n = m.node_tree.nodes
    b = n['Principled BSDF']
    a = n.new('ShaderNodeVertexColor')
    a.layer_name = 'mau'
    m.node_tree.links.new(a.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    return m


def cau(c, r, m, s=(1, 1, 1), seg=28):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=seg // 2)
    o = put(bpy.context.object, m, c, smooth=True)
    o.scale = s
    return o


def co(n, x, y, h, w, goc, ngon, cao=None, tranh=()):
    """n nhánh cỏ nhỏ, mỗi nhánh 2 đốt; màu pha từ gốc tới ngọn"""
    r = np.random.default_rng(3)
    X, Y = r.uniform(*x, n), r.uniform(*y, n)
    ok = np.ones(n, bool)
    for cx, cy, R in tranh:
        ok &= (X - cx) ** 2 + ((Y - cy) * 1.2) ** 2 > R * R
    X, Y = X[ok], Y[ok]
    n = len(X)
    Z = (cao(X, Y) if cao else np.full(n, 0.)) - .02
    a, H, W = r.uniform(0, 6.28, n), h * r.uniform(.6, 1.25, n), w * r.uniform(.7, 1.3, n)
    tilt, b = r.uniform(.1, .6, n) * H, r.uniform(0, 6.28, n)
    dx, dy = np.cos(a) * W, np.sin(a) * W
    tx, ty = np.cos(b) * tilt, np.sin(b) * tilt
    V = np.stack([np.stack([X - dx, Y - dy, Z], 1), np.stack([X + dx, Y + dy, Z], 1),
                  np.stack([X + dx * .7 + tx * .35, Y + dy * .7 + ty * .35, Z + H * .6], 1), np.stack([X - dx * .7 + tx * .35, Y - dy * .7 + ty * .35, Z + H * .6], 1),
                  np.stack([X + tx, Y + ty, Z + H], 1)], 1).reshape(-1, 3)
    i = np.arange(n)[:, None] * 5
    F = np.concatenate([(i + [0, 1, 2]), (i + [0, 2, 3]), (i + [3, 2, 4])]).tolist()
    k = r.uniform(.82, 1.18, (n, 1, 1)) * (1 + .10 * np.sin(X * .9 + Y * .5))[:, None, None]
    g, t = np.array(mau(goc)), np.array(mau(ngon))
    C = np.stack([g, g, g * .4 + t * .6, g * .4 + t * .6, t])[None] * k
    C = np.concatenate([C, np.ones((n, 5, 1))], 2)
    luoi('Co', V.tolist(), F, mat_dinh('Co', .7), C, False)


def nen(m, cao=None, x=(-40, 40), y=(-16, 40), n=120):
    X, Y = np.meshgrid(np.linspace(*x, n), np.linspace(*y, n))
    Z = cao(X, Y) if cao else X * 0
    vs = np.stack([X, Y, Z], 2).reshape(-1, 3).tolist()
    return luoi('Dat', vs, [(j * n + i, j * n + i + 1, j * n + n + i + 1, j * n + n + i) for j in range(n - 1) for i in range(n - 1)], m)


def to_rom(m1='#a67c4a', m2='#c9a066', long_='#f4ead8'):
    """ổ trứng bện rơm, cùng chỗ và cùng cỡ với cái nệm trong phòng"""
    cau((.6, 3.3, .20), 1.85, mat('Long', long_, .95, 9, .5), (1.02, .82, .13), 40)
    ms = [mat('Rom%d' % i, c, .85) for i, c in enumerate((m1, m2, '#8a6238'))]
    for i in range(46):
        cu = bpy.data.curves.new('rom', 'CURVE')
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution = '3D', rnd.uniform(.045, .085), 2
        sp = cu.splines.new('NURBS')
        N = 34
        sp.points.add(N - 1)
        a0, p0, w = rnd.uniform(0, 6.28), rnd.uniform(0, 6.28), rnd.choice((-1, 1)) * rnd.uniform(2, 4.5)
        rr = rnd.uniform(.20, .34)
        for j in range(N):
            a = a0 + j / (N - 1) * 6.0
            q = p0 + a * w
            R = 1.95 + rr * math.cos(q)
            sp.points[j].co = (.6 + math.cos(a) * R * 1.05, 3.3 + math.sin(a) * R * .84, .36 + rr * math.sin(q) * .95, 1)
        sp.use_endpoint_u = True
        o = bpy.data.objects.new('rom', cu)
        bpy.context.collection.objects.link(o)
        cu.materials.append(ms[i % 3])


def hoa(x, y, z, h, k, c, nhuy='#ffd24a', kieu='cuc'):
    bpy.ops.mesh.primitive_cylinder_add(radius=.035 * k, depth=h, vertices=8)
    put(bpy.context.object, KHO('Cuong', '#5f9a48'), (x, y, z + h / 2))
    if kieu == 'tulip':
        for i in range(5):
            a = i * 1.257
            cau((x + math.cos(a) * .10 * k, y + math.sin(a) * .10 * k, z + h + .16 * k), .17 * k, KHO(c, c), (.62, .62, 1.35), 12)
        return
    for i in range(7):
        a = i * .898
        o = cau((x + math.cos(a) * .17 * k, y - .03, z + h + math.sin(a) * .17 * k), .12 * k, KHO(c, c), (1, .35, 1), 10)
    cau((x, y - .07 * k, z + h), .10 * k, KHO(nhuy, nhuy), (1, .5, 1), 10)


_kho = {}


def KHO(k, c, r=.7):
    return _kho.setdefault(k, None) or _kho.__setitem__(k, mat(k, c, r)) or _kho[k]


def bui(x, y, z, R, m, n=16, det=1.):
    for i in range(n):
        a, b = rnd.uniform(0, 6.28), rnd.uniform(-.2, 1)
        q = R * rnd.uniform(.45, .72)
        s = math.sqrt(max(0, 1 - b * b * .8))
        cau((x + math.cos(a) * s * R * .62, y + math.sin(a) * s * R * .5, z + b * R * .55 * det), q, m, (1, 1, .92), 20)


def cay(x, y, z, h, R, la, than='#8a5f3e'):
    bpy.ops.mesh.primitive_cone_add(radius1=.16 * R + .12, radius2=.09 * R + .05, depth=h, vertices=20)
    put(bpy.context.object, KHO(than, than, .9), (x, y, z + h / 2), smooth=True)
    bui(x, y, z + h + R * .3, R, la, 18)


def dam_may(x, y, z, R, m, n=12, det=.55):
    for i in range(n):
        a = rnd.uniform(0, 6.28)
        q = rnd.uniform(0, 1) ** .6
        cau((x + math.cos(a) * q * R * 1.25, y + math.sin(a) * q * R * .6, z + (1 - q) * R * .38 + rnd.uniform(-.06, .06) * R), R * rnd.uniform(.32, .52) * (1.15 - .45 * q), m, (1, 1, det + .25), 26)


def troi(tren, duoi, k=1.):
    """trời: chuyển màu theo hướng nhìn, cả phần dưới chân trời vì máy quay hơi cúi"""
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    bg = n['Background']
    bg.inputs[1].default_value = k
    tc, sp, mp, rp = (n.new('ShaderNode' + t) for t in ('TexCoord', 'SeparateXYZ', 'MapRange', 'ValToRGB'))
    l.new(tc.outputs['Generated'], sp.inputs[0])
    l.new(sp.outputs[2], mp.inputs[0])
    mp.inputs[1].default_value, mp.inputs[2].default_value = -.36, .12
    l.new(mp.outputs[0], rp.inputs[0])
    rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = (*mau(duoi), 1), (*mau(tren), 1)
    l.new(rp.outputs[0], bg.inputs[0])


def nang(dem, am=2300):
    if dem:
        s = light('SUN', 'Trang', (0, 0, 0), (0, 0, 0), 1.5, (.62, .74, 1), (3,))
        s.rotation_euler = Vector((-.45, .30, -.80)).to_track_quat('-Z', 'Y').to_euler()
        look(light('AREA', 'Am', (9, -12, 16), (0, 0, 0), am, (1, .74, .48), (9, 9)), (0, 1, 0))
    else:
        s = light('SUN', 'Nang', (0, 0, 0), (0, 0, 0), 4.6, (1, .92, .78), (4,))
        s.rotation_euler = Vector((.66, .16, -.70)).to_track_quat('-Z', 'Y').to_euler()


def den_treo(x0, x1, y, z, vong, n, m):
    cu = bpy.data.curves.new('day', 'CURVE')
    cu.dimensions, cu.bevel_depth = '3D', .025
    sp = cu.splines.new('POLY')
    sp.points.add(40)
    for j in range(41):
        t = j / 40
        sp.points[j].co = (x0 + (x1 - x0) * t, y, z - vong * 4 * t * (1 - t), 1)
    o = bpy.data.objects.new('day', cu)
    bpy.context.collection.objects.link(o)
    cu.materials.append(KHO('Day', '#5a4a3a'))
    for i in range(n):
        t = (i + .5) / n
        cau((x0 + (x1 - x0) * t, y, z - vong * 4 * t * (1 - t) - .22), .20, m, seg=16)


def vuon(dem):
    troi('#22305c' if dem else '#8ccfff', '#3a4a6a' if dem else '#d4f0ff', .28 if dem else 1.35)
    nen(mat('DatCo', '#86b45a', .95))
    co(230000, (-13, 13), (-9, 13), .17, .030, '#6d9f45', '#b9da7a', tranh=((.6, 3.3, 2.2),))
    to_rom()
    # hàng rào trắng, luống hoa, bụi tròn, cây ăn quả: để xa nên tự mờ
    rao = KHO('Rao', '#fffaf0', .6)
    for i in range(34):
        x = -17 + i * 1.05
        box(rao, (x, 14.5, 1.5), (.62, .18, 3.0 + .25 * (i % 2)), .16)
    for z in (.95, 2.25):
        box(rao, (0, 14.7, z), (38, .16, .34), .05)
    cs = ('#ff9ab4', '#ffd45e', '#ff7f6a', '#c79af0', '#fff4ee')
    for i in range(80):
        x = rnd.uniform(-14, 14)
        y = rnd.uniform(11.2, 13.8)
        hoa(x, y, 0, rnd.uniform(.7, 1.5), rnd.uniform(1.5, 2.1), cs[int((x + 14) / 4.2 + rnd.uniform(-.35, .35)) % 5], kieu='tulip' if int((x + 14) / 4.2) % 2 else 'cuc')
    la, la2, la3 = mat('La1', '#7fb552', .8, 5, .4), mat('La2', '#a2cc66', .8, 5, .4), mat('La3', '#5f9d58', .8, 5, .4)
    for x, y, R, m in ((-13.5, 17, 3.0, la3), (-9, 18, 2.4, la), (-3.5, 18.5, 2.5, la2), (3, 18, 2.8, la3), (8.5, 18, 2.4, la), (13.5, 17, 3.2, la2)):
        bui(x, y, 1.6, R, m)
    for x, y, m in ((-8.5, 22, la), (6.2, 23, la3)):
        cay(x, y, 0, 5, 4.6, m)
        for i in range(12):
            cau((x + rnd.uniform(-3.4, 3.4), y - 3.2, 6 + rnd.uniform(-2, 2)), .34, KHO('Qua', '#f2604a', .4), seg=14)
    for x, y in ((-7.6, 1.2), (-6.7, 3.4), (-5.4, 5.6), (-3.6, 7.6), (-1.4, 9.2)):
        cau((x, y, .03), .85, mat('Da', '#d8d2c4', .9, 4, .4), (1.15, .8, .16))
    for x, y, c in ((-7.2, 6.6, 0), (6.6, 4.4, 1), (7.4, 1.6, 3), (5.9, 7.6, 2), (-8.4, 4.4, 4)):
        for j in range(5):
            hoa(x + rnd.uniform(-.6, .6), y + rnd.uniform(-.5, .5), 0, rnd.uniform(.35, .7), 1.25, cs[c])
    if dem:
        den_treo(-15, 15, 13.6, 5.3, .7, 19, phat('Den', '#ffcf7a', 9))
        for x in (-9.5, 8.6):
            light('POINT', 'd', (x, 12, 6), (0, 0, 0), 900, (1, .7, .38), (.8,))


def bai_co(dem):
    troi('#1c2a58' if dem else '#5cb8ff', '#4a5a8c' if dem else '#c4ecff', .30 if dem else 1.35)
    cao = lambda x, y: -np.clip(y - 9.5, 0, None) ** 1.7 * .16 - np.clip(np.abs(x) - 11, 0, None) ** 1.6 * .05
    nen(mat('DatCo', '#9cc65a', .95), cao)
    co(250000, (-14, 14), (-9, 13), .22, .032, '#7fae48', '#d2e88a', cao, ((.6, 3.3, 2.2),))
    to_rom('#b08a50', '#d8b474')
    for i in range(90):
        x, y = rnd.uniform(-12, 12), rnd.uniform(-1, 11)
        if (abs(x) < 4.6 and y < 7) or (x - .6) ** 2 + (y - 3.3) ** 2 < 9:
            continue
        hoa(x, y, float(cao(np.array(x), np.array(y))), rnd.uniform(.22, .45), rnd.uniform(.8, 1.2), ('#ffffff', '#fff2a8', '#ffc2d4')[i % 3])
    # đồi xa lớp lớp, nhạt dần, hồ nước, cối xay gió
    for i, (x, y, z, R, c) in enumerate(((-26, 62, -19, 24, '#a8d07a'), (22, 66, -21, 26, '#b4d884'), (-4, 90, -28, 34, '#b4dca4'), (-46, 104, -30, 40, '#b8dcc0'), (44, 108, -30, 40, '#c0e0c8'), (4, 150, -42, 52, '#c4e0dc'))):
        cau((x, y, z), R, mat('Doi%d' % i, c, .95), (1.5, 1, .62), 48)
    la = mat('LaD', '#74ae5c', .85, 4, .4)
    for x, y, z, k in ((-22, 45, -8.2, 2.6), (-17, 47, -8.6, 2.0), (15, 46, -9.5, 2.4), (20, 48, -8.4, 3.0), (26, 50, -7.5, 2.4)):
        cay(x, y, z, 2.6, k, la)
    may_ = phat('MayT', '#53648f' if dem else '#ffffff', .5 if dem else 1.05)
    for x, y, z, R in ((-34, 150, 4.5, 9), (30, 160, 3, 11), (0, 170, 6.5, 8)):
        dam_may(x, y, z, R, may_, 12, .3)
    if dem:
        for i in range(120):
            cau((rnd.uniform(-60, 60), 190, rnd.uniform(-9, 14)), rnd.uniform(.08, .24), KHO_PHAT, seg=8)
        for i in range(40):
            cau((rnd.uniform(-11, 11), rnd.uniform(3, 11), rnd.uniform(.6, 2.6)), .045, phat('Dom', '#eaff8a', 14), seg=8)


KHO_PHAT = None


def tren_may(dem):
    troi('#1b1f54' if dem else '#58a8ff', '#5a4a94' if dem else '#ffc0d8', .34 if dem else 1.3)
    m = mat('May', '#ffd9e6', .95)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Subsurface Weight'].default_value = .35
    b.inputs['Subsurface Radius'].default_value = (.9, .6, .7)
    # đảo mây: mặt trên phẳng cho các bé đứng, mép phồng
    cau((0, 1.2, -1.36), 1.5, m, (6.6, 4.5, 1.0), 96)
    for i in range(420):
        x, y = rnd.uniform(-9, 9), rnd.uniform(-5.5, 8)
        q = (x / 9.4) ** 2 + ((y - 1.2) / 6.6) ** 2
        if q > .92 or (x - .6) ** 2 + (y - 3.3) ** 2 < 4.4:
            continue
        R = rnd.uniform(.7, 1.4)
        cau((x, y, -R * .33 + .06 + rnd.uniform(-.05, .03)), R, m, (1, 1, .33), 26)
    for i in range(70):
        a = i / 70 * 6.283
        R = rnd.uniform(.75, 1.45)
        k = rnd.uniform(.96, 1.08)
        cau((math.cos(a) * 8.9 * k, 1.2 + math.sin(a) * 6.3 * k, rnd.uniform(-.55, -.05) + (.35 if math.sin(a) > .2 else -.25)), R, m, (1, 1, .85), 28)
    # ổ trứng bằng mây, viền kim sa vàng
    cau((.6, 3.3, .20), 1.85, mat('Long', '#ffe2ea', .95, 6, .3), (1.02, .82, .13), 40)
    for i in range(30):
        a = i / 30 * 6.283
        cau((.6 + math.cos(a) * 2.02, 3.3 + math.sin(a) * 1.62, .34 + rnd.uniform(-.04, .05)), rnd.uniform(.34, .44), m, seg=22)
    # mây trôi phía xa, càng xa càng chìm vào trời
    for x, y, z, R in ((-17, 26, -1.4, 4.2), (15, 24, -2.2, 3.8), (-6, 40, -2.4, 5), (22, 46, -.4, 6), (-30, 52, .5, 7), (6, 64, -1.5, 7.5), (40, 80, 1, 9), (-20, 90, -1, 10), (-13, 13, -5.5, 3), (13, 12, -6, 3)):
        dam_may(x, y, z, R, m, 16)
    # cầu vồng
    if not dem:
        for i, c in enumerate(('#ff9a9a', '#ffc58a', '#fff0a0', '#b4eaa8', '#a4dcff', '#c8b8ff')):
            bpy.ops.mesh.primitive_torus_add(major_radius=19 - i * .72, minor_radius=.37, major_segments=128, minor_segments=10)
            put(bpy.context.object, phat('cv%d' % i, c, .92), (-3, 56, -13.5), (math.pi / 2, 0, 0))
    else:
        cau((11, 70, 4.2), 2.6, phat('Trang', '#fff0c0', 3), seg=48)
        for i in range(150):
            cau((rnd.uniform(-50, 50), 120, rnd.uniform(-24, 9)), rnd.uniform(.06, .20), phat('s', '#fff6d0', 12) if i == 0 else bpy.data.materials['s'], seg=8)


def main(canh, buoi, out, samples=64, co_=82):
    from PIL import Image
    global KHO_PHAT
    dem = buoi == 'dem'
    bpy.ops.wm.read_factory_settings(use_empty=True)
    KHO_PHAT = phat('Sao', '#fff6d0', 12)
    {'vuon': vuon, 'co': bai_co, 'may': tren_may}[canh](dem)
    nang(dem, 1000 if canh == 'may' else 2300)
    s = setup(samples)
    s.cycles.use_denoising = True
    cd = bpy.data.cameras.new('c')
    cam = bpy.data.objects.new('c', cd)
    bpy.context.collection.objects.link(cam)
    s.camera, cam.location = cam, CAM
    look(cam, AT)
    cd.sensor_fit, cd.angle, cd.clip_end = 'VERTICAL', math.radians(FOV), 400
    cd.dof.use_dof, cd.dof.focus_distance = True, 18.6
    cd.dof.aperture_fstop = cd.lens / 1000 / (.34 if canh == 'vuon' else .07 if dem else .22)
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = 2200, 1155, co_
    s.view_settings.look, s.view_settings.exposure = 'AgX - Medium High Contrast', .35 if not dem else .75
    s.render.filepath = png = f'/tmp/canh-{canh}-{buoi}.png'
    bpy.ops.render.render(write_still=True)
    im = Image.open(png).convert('RGB')
    if canh == 'may' and not dem:      # cho mây sáng và ngọt màu hơn
        from PIL import ImageEnhance
        im = ImageEnhance.Color(im.point(lambda v: min(255, int((v / 255) ** .88 * 255 * 1.05)))).enhance(1.45)
    im.save(os.path.join(out, f'canh-{canh}-{buoi}.jpg'), quality=86)
    if co_ < 40:
        return
    cd2 = bpy.data.cameras.new('e')
    cd2.type, cd2.panorama_type = 'PANO', 'EQUIRECTANGULAR'
    e = bpy.data.objects.new('e', cd2)
    bpy.context.collection.objects.link(e)
    e.location, e.rotation_euler = (0, 0, 2.2), (math.pi / 2, 0, 0)
    s.camera = e
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = 64, 32, 100
    s.cycles.samples, s.cycles.use_denoising = 256, False
    s.render.image_settings.file_format = 'OPEN_EXR'
    s.render.filepath = ex = f'/tmp/env-{canh}-{buoi}.exr'
    bpy.ops.render.render(write_still=True)
    a = np.array(bpy.data.images.load(ex).pixels[:], np.float32).reshape(32, 64, 4)
    a[..., 3] = 1
    np.minimum(a, 60).astype(np.float16).tofile(os.path.join(out, f'canh-{canh}-{buoi}.bin'))
    print('ánh sáng TB', a[..., :3].mean((0, 1)))


def goi(tu, den):
    """gộp các tệp .bin thành rong3d/canh-sang.js"""
    import base64
    ds = sorted(f for f in os.listdir(tu) if f.startswith('canh-') and f.endswith('.bin'))
    with open(den, 'w') as f:
        f.write('/* Ánh sáng quanh từng cảnh ngoài phòng (64×32, half float RGBA), sinh bằng tools/3d/canh.py goi */\nexport default {\n')
        for x in ds:
            f.write("'%s':'%s',\n" % (x[5:-4], base64.b64encode(open(os.path.join(tu, x), 'rb').read()).decode()))
        f.write('};\n')


if __name__ == '__main__' and sys.argv[1] == 'goi':
    goi(sys.argv[2], sys.argv[3])
elif __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 64, int(sys.argv[5]) if len(sys.argv) > 5 else 82)
