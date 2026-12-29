"""Vẽ hang động ở phía xa (chỗ các bé rồng bay về nghỉ) rồi dán lên bốn ảnh nền sẵn có, đúng ánh sáng của từng cảnh.
Chạy: python tools/3d/hang.py <nha|vuon|co|may> <ngay|dem> <ảnh nền gốc.jpg> <ảnh ra.jpg> [số mẫu] [cỡ %]
Ảnh nền gốc phải là ảnh CHƯA có hang (phong_that.py / canh.py, hoặc bản trong lịch sử git trước v136).
Cửa hang nằm ở (CX, CY) theo trục Blender, tức x=CX, z=-CY trong phong.js (HANG)."""
import math
import os
import random
import sys

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import canh as C  # noqa: E402
import phong_that as P  # noqa: E402

CX, CY, CO_ = 1.25, 10.8, .88   # chỗ cửa hang và cỡ hang
r = random.Random(11)


def tron(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def vom(x, z, rong, cao):
    """mặt cắt cửa hang: vòm tròn trên hai vách thẳng"""
    zt = cao - rong
    return np.where(z > zt, np.hypot(x, z - zt) - rong, np.abs(x) - rong)


def khoi_hang(may):
    """khối đá tròn trịa có lòng hang rỗng; trả về đỉnh, mặt, pháp tuyến"""
    from skimage.measure import marching_cubes
    b = .05
    X, Y, Z = np.meshgrid(np.arange(-3.6, 3.6, b), np.arange(-2.2, 3.2, b), np.arange(-.5, 4.6, b), indexing='ij')
    d = None
    q = random.Random(4)
    ds = [(0, .9, 1.3, 2.35, 1.9, 2.2), (-1.7, .5, .7, 1.25, 1.2, 1.35), (1.75, .5, .8, 1.3, 1.2, 1.55), (-.9, .5, 2.5, 1.1, 1.0, .95), (.7, .6, 2.75, 1.25, 1.1, 1.0), (1.7, .3, 1.9, .8, .8, .75), (-2.5, .2, .25, .75, .75, .75), (2.65, .1, .3, .8, .8, .7)]
    if not may:   # đá tảng chồng lên nhau cho rõ khối
        for i in range(26):
            a, h = q.uniform(.1, 3.04), q.uniform(.45, 1)
            x, z = math.cos(a) * 2.35 * h, .3 + math.sin(a) * 2.75 * h
            if vom(np.array(x), np.array(z), 1.35, 2.4) > .25:
                ds.append((x, .25 - .75 * math.sqrt(max(0, 1 - h * h)) , z, q.uniform(.45, .75), q.uniform(.5, .7), q.uniform(.38, .62)))
    for i in range(16):
        a = i / 15 * math.pi
        ds.append((math.cos(a) * 1.62 + q.uniform(-.1, .1), -.35 + q.uniform(-.12, .12), .55 + math.sin(a) * 1.75, *(q.uniform(.40, .58),) * 3))
    for x, y, z, a, b_, c in ds:
        e = (np.sqrt(((X - x) / a) ** 2 + ((Y - y) / b_) ** 2 + ((Z - z) / c) ** 2) - 1) * min(a, b_, c)
        d = e if d is None else tron(d, e, .08 if may else .045)
    if not may:   # mặt đá gợn nhẹ
        d = d + .035 * np.sin(X * 3.1 + 1.3 * np.sin(Y * 2.3)) * np.sin(Z * 3.7 + X) + .015 * np.sin(X * 8 + Y * 5) * np.sin(Z * 9 - Y * 3)
    long_ = np.maximum(vom(X, Z, 1.12 + .16 * np.clip(Y, -1, 1.4), 2.15 + .10 * np.clip(Y, -1, 1.4)), Y - 1.75)
    d = np.maximum(d, -long_)
    v, f, n, _ = marching_cubes(d, 0, spacing=(b,) * 3)
    return v + [-3.6, -2.2, -.5], f, n


def pha_le(x, y, z, h, k, c, sang, nghieng=(0, 0)):
    m = C._kho.get('pl' + c)
    if not m:
        m = C._kho['pl' + c] = P.mat('pl' + c, c, .12)
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Emission Color'].default_value = (*C.mau(c), 1)
        b.inputs['Emission Strength'].default_value = sang
        b.inputs['Coat Weight'].default_value = .6
    vs, n = [], 6
    for R, t in ((k * .75, 0), (k, h * .22), (k * .82, h * .72)):
        vs += [(math.cos(i / n * 6.283) * R, math.sin(i / n * 6.283) * R, t) for i in range(n)]
    vs.append((0, 0, h))
    fs = [(a * n + i, a * n + (i + 1) % n, a * n + n + (i + 1) % n, a * n + n + i) for a in range(2) for i in range(n)] + [(2 * n + i, 2 * n + (i + 1) % n, 3 * n) for i in range(n)]
    o = C.luoi('pl', vs, fs, m, smooth=False)
    o.location, o.rotation_euler = (CX + x, CY + y, z), (nghieng[0], nghieng[1], r.uniform(0, 3))


def dung(canh, dem):
    may = canh == 'may'
    g0 = 0 if canh != 'may' else .62
    v, f, n = khoi_hang(may)
    # màu đá: trên phủ rêu, dưới đậm dần, lòng hang tím ấm
    trong = (np.abs(v[:, 0]) < 1.5) & (v[:, 1] > -.55) & (vom(v[:, 0], v[:, 2], 1.30, 2.35) < 0)
    len_ = np.clip((-n[:, 2] if n[:, 2][v[:, 2] > 3.2].mean() < 0 else n[:, 2]), -1, 1)
    da, reu, toi = (np.array(C.mau(c)) for c in (('#fff0f6', '#ffffff', '#7f5fc0') if may else ('#a3927f', '#7cb044', '#4b3568') if canh != 'nha' else ('#a8937a', '#7f9c50', '#503a5c')))
    k = np.clip((len_ - .52 + .16 * np.sin(v[:, 0] * 7 + v[:, 1] * 6) + .10 * np.sin(v[:, 0] * 17 + v[:, 2] * 13)) / .14, 0, 1)[:, None] * np.clip((v[:, 2] - .5) / .8, 0, 1)[:, None]
    m = da * (.58 + .42 * np.clip(v[:, 2:3] / 1.6, 0, 1)) * (1 + .10 * np.sin(v[:, :1] * 2.1 + v[:, 2:3] * 3))
    m = m * (1 - k) + reu * k
    m[trong] = toi
    cot = np.concatenate([m, np.ones((len(m), 1))], 1)
    vat = C.mat_dinh('Hang', .92)
    if may:
        b = vat.node_tree.nodes['Principled BSDF']
        b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Radius'].default_value = .3, (.9, .6, .7)
    C.luoi('Hang', (v + [CX, CY, g0]).tolist(), f.tolist(), vat, cot)
    # pha lê trong lòng hang và hai bên cửa
    s = 1.0 if dem else .38
    ds = [(-.78, .9, .0, .95, .17, '#2fb4f2'), (-.92, .35, 0, .62, .13, '#8458f0'), (.80, .95, 0, 1.05, .18, '#f2559f'), (.95, .40, 0, .55, .12, '#f5a623'), (-.46, 1.35, 0, .55, .13, '#2fd3a8')]
    for x, y, z, h, k_, c in ds:
        pha_le(x, y, z + g0, h, k_, c, s * 1.6, (0, -.18 * x))
    for x, y, h, k_, c in ((-1.72, -1.0, .62, .15, '#2fb4f2'), (-1.98, -.92, .40, .12, '#8458f0'), (-1.50, -1.12, .34, .10, '#2fd3a8'), (1.78, -1.0, .70, .16, '#f2559f'), (2.05, -.95, .42, .12, '#f5a623'), (1.55, -1.15, .32, .10, '#8458f0')):
        pha_le(x, y, g0 - .04, h, k_, c, s, (.08, .28 * (1 if x > 0 else -1)))
    # nền cát trong lòng hang
    C.cau((CX, CY + .4, g0 + .03), 1.0, P.mat('CatHang', '#e6c9f2' if may else '#d9b98c', .95, 6, .4), (1.25, 1.75, .07), 32)
    # ánh sáng ấm hắt ra từ trong hang, để nhìn xa cũng thấy cửa hang
    P.light('POINT', 'LongHang', (CX, CY + .75, g0 + 1.25), (0, 0, 0), 30 if dem else 42, (1, .72, .46), (.35,))
    P.light('POINT', 'LongHang2', (CX, CY + 1.35, g0 + .5), (0, 0, 0), 14 if dem else 22, (.72, .5, 1), (.25,))
    # đèn lồng nhỏ treo giữa vòm
    C.cau((CX, CY - .62, g0 + 1.93), .13, C.phat('DenHang', '#ffd58a', 7 if dem else 3.2), (1, 1, 1.15), 18)
    if canh == 'nha':   # trong nhà: hang đặt trên một tấm thảm rêu
        C.cau((CX, CY - .2, .0), 1.0, P.mat('ThamReu', '#7f9f52', .98, 9, .6), (3.75, 2.55, .10), 48)
    if may:
        mm = bpy.data.materials['May']
        for i in range(34):
            a = r.uniform(0, 6.28)
            q = r.uniform(.9, 1.25)
            x, y = math.cos(a) * 2.9 * q, math.sin(a) * 1.9 * q + .5
            if abs(x) < 1.0 and y < 0:
                y -= .5
            C.cau((CX + x, CY + y, g0 - .35 + r.uniform(-.1, .1)), r.uniform(.55, .95), mm, (1, 1, .7), 24)
        for i in range(9):
            a = i / 8 * math.pi
            sao(CX + math.cos(a) * 1.72, CY - 1.0, g0 + .72 + math.sin(a) * 1.72, .13 if i % 2 else .18, 4 if dem else 1.6)
        return
    # dây leo rủ và hoa trên vòm, cỏ hoa quanh chân
    la = [C.KHO('LaH%d' % i, c, .75) for i, c in enumerate(('#6fa548', '#8fc25c', '#568a45'))]
    for i in range(11):
        a = .30 + i / 10 * (math.pi - .6)
        x, z, L = math.cos(a) * 1.34, .60 + math.sin(a) * 1.72, r.uniform(.25, .75)
        for j in range(int(L / .085)):
            C.cau((CX + x + r.uniform(-.03, .03), CY - .95 - .02 * j, g0 + z - j * .085), .062, la[(i + j) % 3], (1, .5, .8), 8)
    cs = ('#ff9ab4', '#ffd45e', '#fff4ee', '#c79af0', '#ff7f6a')
    for i in range(17):
        a = .15 + i / 16 * (math.pi - .3) + r.uniform(-.06, .06)
        C.cau((CX + math.cos(a) * r.uniform(1.5, 1.9), CY - .92, g0 + .62 + math.sin(a) * r.uniform(1.72, 2.05)), .15, la[i % 3], (1, .6, .8), 12)
        if i % 2 == 0:
            hoa_ap(CX + math.cos(a) * 1.68, CY - 1.06, g0 + .62 + math.sin(a) * 1.86, .105, cs[i // 2 % 5])
    for i in range(46):
        x = r.uniform(-3.4, 3.4)
        if abs(x) < 1.0:
            continue
        y = -1.15 - r.uniform(0, .7)
        if i % 3:
            C.cau((CX + x, CY + y, g0 + .05), r.uniform(.13, .30), la[i % 3], (1, .8, .85), 14)
        else:
            C.hoa(CX + x, CY + y, g0, r.uniform(.25, .5), 1.0, cs[i % 5])
    da_ = P.mat('DaLot', '#cfc6b6', .9, 4, .4)
    for x, y, k_ in ((0, -1.35, .55), (-.28, -2.15, .48), (.25, -2.9, .5)):
        C.cau((CX + x, CY + y, g0 + .02), k_, da_, (1.2, .75, .15))


def hoa_ap(x, y, z, k, c):
    for i in range(6):
        a = i * 1.047
        C.cau((x + math.cos(a) * k, y, z + math.sin(a) * k), k * .72, C.KHO(c, c), (1, .4, 1), 10)
    C.cau((x, y - .05, z), k * .6, C.KHO('nhuy', '#ffd24a'), (1, .5, 1), 10)


def sao(x, y, z, k, sang):
    vs = [(0, -.35 * k, 0)] + [(math.cos(i * math.pi / 5 + math.pi / 2) * (k if i % 2 == 0 else k * .48), 0, math.sin(i * math.pi / 5 + math.pi / 2) * (k if i % 2 == 0 else k * .48)) for i in range(10)]
    m = C._kho.get('saoH') or C._kho.setdefault('saoH', C.phat('saoH', '#ffd97a', sang))
    C.luoi('sao', vs, [(0, i + 1, (i + 1) % 10 + 1) for i in range(10)], m, smooth=False).location = (x, y, z)


def main(canh, buoi, goc, ra, mau=96, co=100):
    from PIL import Image, ImageEnhance
    dem = buoi == 'dem'
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if canh == 'nha':
        P.build(dem)
    else:
        C.co = lambda *a, **k: None   # cỏ dày không lọt vào lớp hang, bỏ cho nhanh
        C.KHO_PHAT = C.phat('Sao', '#fff6d0', 12)
        {'vuon': C.vuon, 'co': C.bai_co, 'may': C.tren_may}[canh](dem)
        C.nang(dem, 1000 if canh == 'may' else 2300)
    bpy.context.view_layer.update()
    for o in list(bpy.data.objects):   # hoa, đá cũ nằm lọt trong chân hang thì bỏ, khỏi che tối
        c = o.matrix_world.translation
        if canh != 'nha' and o.type == 'MESH' and max(o.dimensions) < 6 and abs(c.x - CX) < 3.9 and 8.5 < c.y < 14:
            bpy.data.objects.remove(o)
    cu = set(bpy.data.objects)
    for o in cu:      # cảnh cũ vẫn soi sáng và che nắng, nhưng không hiện trong lớp hang
        c = o.matrix_world.translation
        gan = o.type == 'MESH' and (max(o.dimensions) > 60 and o.dimensions.z < 30 or c.y < 8.2) or o.type == 'CURVE' and o.name.startswith('rom')
        o.visible_camera, o.is_holdout = gan, gan   # đất và vật phía trước che chân hang
    dung(canh, dem)
    goc_ = bpy.data.objects.new('Goc', None)
    bpy.context.collection.objects.link(goc_)
    goc_.location = (CX, CY, 0)
    bpy.context.view_layer.update()
    for o in list(bpy.data.objects):
        if o not in cu and o is not goc_:
            o.parent = goc_
            o.matrix_parent_inverse = goc_.matrix_world.inverted()
    goc_.scale = (CO_,) * 3
    s = P.setup(mau)
    s.cycles.use_denoising = True
    s.render.film_transparent = True
    s.render.image_settings.color_mode = 'RGBA'
    cd = bpy.data.cameras.new('c')
    cam = bpy.data.objects.new('c', cd)
    bpy.context.collection.objects.link(cam)
    s.camera, cam.location = cam, P.CAM
    P.look(cam, P.AT)
    cd.sensor_fit, cd.angle, cd.clip_end = 'VERTICAL', math.radians(P.FOV), 400
    cd.dof.use_dof, cd.dof.focus_distance = True, 24
    cd.dof.aperture_fstop = cd.lens / 1000 / .07
    nen = Image.open(goc).convert('RGB')
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = *nen.size, co
    s.render.use_border, s.render.use_crop_to_border = True, False
    s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = .36, .80, .34, 1
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.view_settings.exposure = .15 if canh == 'nha' else .75 if dem else .35
    s.render.filepath = png = f'/tmp/hang-{canh}-{buoi}.png'
    bpy.ops.render.render(write_still=True)
    lop = Image.open(png).convert('RGBA')
    if lop.size != nen.size:
        nen = nen.resize(lop.size)
    if canh == 'may' and not dem:   # cùng phép chỉnh màu với ảnh nền trong canh.py
        a = lop.getchannel('A')
        lop = ImageEnhance.Color(lop.convert('RGB').point(lambda v: min(255, int((v / 255) ** .88 * 255 * 1.05)))).enhance(1.45)
        lop.putalpha(a)
    # bóng mềm dưới chân hang
    a = np.asarray(lop.getchannel('A'), np.float32) / 255
    from scipy.ndimage import gaussian_filter, shift
    w = nen.size[0]
    bong = gaussian_filter(shift(a, (w * .004, w * .003)), w * .006) * (1 - a)
    ys = np.where(a.max(1) > .5)[0]
    chan = np.clip((np.arange(len(a)) - (ys[-1] - w * .035)) / (w * .02), 0, 1)[:, None]
    n = np.asarray(nen, np.float32) * (1 - (0 if canh == 'may' else .5) * bong * chan)[..., None]
    n = n * (1 - a[..., None]) + np.asarray(lop.convert('RGB'), np.float32) * a[..., None]
    Image.fromarray(n.clip(0, 255).astype(np.uint8)).save(ra, quality=87)


if __name__ == '__main__':
    main(*sys.argv[1:5], *(int(x) for x in sys.argv[5:7]))
