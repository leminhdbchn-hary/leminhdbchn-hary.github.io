"""Render căn phòng bằng Cycles (ánh sáng thật, nền mờ như ảnh chụp) để làm nền cho mèo.
Chạy: python tools/3d/phong_that.py <ngay|dem> <thư mục ra> [số mẫu]
Ra: phong-<kiểu>.jpg (nền) và phong-<kiểu>.bin (ánh sáng quanh phòng 128x64, half float RGBA, soi lên mèo)."""
import math
import os
import random
import sys

import bpy
import numpy as np
from mathutils import Vector

W, H, FOV = 2200, 1155, 22.0          # khớp với máy quay trong phong.js
CAM, AT = (0, -19, 4.9), (0, 0, 1.75)


def mat(name, color, rough=.7, noise=None, bump=0., metal=0, sheen=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    lin = [(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))]
    b.inputs['Base Color'].default_value = (*lin, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen
    if noise:
        tc, t = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexNoise')
        t.inputs['Scale'].default_value, t.inputs['Detail'].default_value = noise, 6
        l.new(tc.outputs['Object'], t.inputs['Vector'])
        mx = n.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        mx.inputs[6].default_value = (*[c * .72 for c in lin], 1)
        mx.inputs[7].default_value = (*[min(1, c * 1.2) for c in lin], 1)
        l.new(t.outputs[0], mx.inputs[0])
        l.new(mx.outputs[2], b.inputs['Base Color'])
        if bump:
            bp = n.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = bump, .05
            l.new(t.outputs[0], bp.inputs['Height'])
            l.new(bp.outputs[0], b.inputs['Normal'])
    return m


def wood():
    """Sàn gỗ sồi: ván so le (nút Brick) + vân dài (nhiễu kéo giãn)."""
    m = mat('San', '#a9794f', .42)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    tc, mp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping')
    l.new(tc.outputs['Object'], mp.inputs['Vector'])
    br = n.new('ShaderNodeTexBrick')
    for k, v in (('Scale', 1), ('Mortar Size', .012), ('Brick Width', 13), ('Row Height', 1.35), ('Bias', 0)):
        br.inputs[k].default_value = v
    br.offset = .37
    br.inputs['Color1'].default_value, br.inputs['Color2'].default_value = (.36, .19, .095, 1), (.25, .125, .06, 1)
    br.inputs['Mortar'].default_value = (.03, .015, .008, 1)
    l.new(mp.outputs[0], br.inputs['Vector'])
    m2 = n.new('ShaderNodeMapping')
    m2.inputs['Scale'].default_value = (.12, 2.6, 1)
    l.new(tc.outputs['Object'], m2.inputs['Vector'])
    ns = n.new('ShaderNodeTexNoise')
    ns.inputs['Scale'].default_value, ns.inputs['Detail'].default_value, ns.inputs['Distortion'].default_value = 1.6, 9, .8
    l.new(m2.outputs[0], ns.inputs['Vector'])
    rp = n.new('ShaderNodeMapRange')
    rp.inputs[1].default_value, rp.inputs[2].default_value, rp.inputs[3].default_value, rp.inputs[4].default_value = .3, .7, .62, 1.25
    l.new(ns.outputs[0], rp.inputs[0])
    mu = n.new('ShaderNodeVectorMath')
    mu.operation = 'SCALE'
    l.new(br.outputs['Color'], mu.inputs[0])
    l.new(rp.outputs[0], mu.inputs['Scale'])
    l.new(mu.outputs[0], b.inputs['Base Color'])
    bp = n.new('ShaderNodeBump')
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = .25, .03
    l.new(br.outputs['Fac'], bp.inputs['Height'])
    bp.invert = True
    l.new(bp.outputs[0], b.inputs['Normal'])
    return m


def put(o, m, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False):
    o.data.materials.append(m)
    o.location, o.rotation_euler = loc, rot
    if smooth:
        o.data.shade_smooth()
    return o


def box(m, c, s, r=.12, rot=(0, 0, 0), puff=0):
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.scale = s
    bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments = min(r, min(s) * .49), 5
    o.data.shade_smooth()
    if puff:
        su = o.modifiers.new('s', 'SUBSURF')
        su.levels = su.render_levels = 2
    return put(o, m, c, rot)


def rug(rnd):
    """Thảm len lông ngắn: hàng chục nghìn sợi thật."""
    bpy.ops.mesh.primitive_cylinder_add(radius=6.3, depth=.10, vertices=96, location=(0, .2, .02))
    o = put(bpy.context.object, mat('ThamDe', '#b9ab95', .95, 9, .3), (0, .2, .02))
    m = mat('ThamLong', '#d9cdb8', .95, 1.2, 0, sheen=.3)
    cu = bpy.data.curves.new('soi', 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = '3D', .017, 0, 1
    for _ in range(62000):
        a, r = rnd.uniform(0, 2 * math.pi), 6.28 * math.sqrt(rnd.random())
        x, y, t, k = r * math.cos(a), .2 + r * math.sin(a), rnd.uniform(0, 6.3), rnd.uniform(.05, .13)
        s = cu.splines.new('POLY')
        s.points.add(2)
        for i, h in enumerate((.05, .13, .17)):
            s.points[i].co = (x + math.cos(t) * k * i * .5, y + math.sin(t) * k * i * .5, h, 1)
            s.points[i].radius = 1 - .35 * i
    c = bpy.data.objects.new('soi', cu)
    bpy.context.collection.objects.link(c)
    cu.materials.append(m)
    return o


def cushion():
    m, m2 = mat('Nem', '#8c7a66', .95, 14, .5, sheen=.5), mat('NemTrong', '#d8d0c2', .98, 6, .5, sheen=.6)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.95, minor_radius=.36, major_segments=72, minor_segments=20)
    o = put(bpy.context.object, m, (.6, 3.3, .34), smooth=True)
    o.scale = (1.05, .84, .9)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1.85, segments=48, ring_count=24)
    o = put(bpy.context.object, m2, (.6, 3.3, .20), smooth=True)
    o.scale = (1.02, .82, .13)


def plant(c, rnd, k=1.):
    bpy.ops.mesh.primitive_cone_add(radius1=.95 * k, radius2=1.25 * k, depth=2.2 * k, vertices=48)
    put(bpy.context.object, mat('Chau', '#cfc8bc', .6, 5, .1), (c[0], c[1], 1.1 * k), smooth=True)
    m = mat('La', '#3f6b3c', .38, 3)
    for i in range(24):
        a, t = i * 2.4 + rnd.uniform(-.2, .2), rnd.uniform(.25, 1.05)
        L, w, vs, fs = rnd.uniform(2.6, 4.6) * k, rnd.uniform(.42, .66) * k, [], []
        for j in range(13):
            u = j / 12
            r, z = math.sin(t * (.35 + u)) * u * L, math.cos(t * (.35 + u)) * u * L
            q = w * math.sin(math.pi * min(1, .06 + u * .94)) ** .8
            for s in (-1, 0, 1):
                vs.append((r * math.cos(a) - s * q * math.sin(a), r * math.sin(a) + s * q * math.cos(a), z + abs(s) * q * .3))
        for j in range(12):
            for s in (0, 1):
                b = j * 3 + s
                fs.append((b, b + 1, b + 4, b + 3))
        me = bpy.data.meshes.new('la')
        me.from_pydata(vs, [], fs)
        o = bpy.data.objects.new('la', me)
        bpy.context.collection.objects.link(o)
        put(o, m, (c[0], c[1], 2.0 * k), smooth=True)


def light(kind, name, loc, rot, energy, color, size=(1, 1)):
    d = bpy.data.lights.new(name, kind)
    d.energy, d.color = energy, color
    if kind == 'AREA':
        d.shape, d.size, d.size_y = 'RECTANGLE', *size
    elif kind != 'SUN':
        d.shadow_soft_size = size[0]
    else:
        d.angle = math.radians(size[0])
    o = bpy.data.objects.new(name, d)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = loc, rot
    return o


def look(o, at):
    o.rotation_euler = (Vector(at) - o.location).to_track_quat('-Z', 'Y').to_euler()


def build(night):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rnd = random.Random(4)
    wall = mat('Tuong', '#d8d2c6', .9, 1.5, .05)
    bpy.ops.mesh.primitive_plane_add(size=120)
    put(bpy.context.object, wood())
    BACK, LEFT = 27, -24
    box(wall, (0, BACK + .5, 15), (120, 1, 30), .01)
    white = mat('Trang', '#efebe3', .5)
    box(white, (0, BACK - .1, .65), (120, .3, 1.3), .08)
    # tường trái có cửa sổ lớn, nắng xiên vào
    z0, z1, y0, y1 = 4.5, 21, -13, 12
    box(wall, (LEFT - .5, 6, z0 / 2), (1, 80, z0), .01)
    box(wall, (LEFT - .5, 6, (z1 + 30) / 2), (1, 80, 30 - z1), .01)
    box(wall, (LEFT - .5, (y1 + 46) / 2, 15), (1, 46 - y1, 30), .01)
    box(wall, (LEFT - .5, (y0 - 34) / 2, 15), (1, y0 + 34, 30), .01)
    for y in (y0, (y0 + y1) / 2, y1):
        box(white, (LEFT - .2, y, (z0 + z1) / 2), (.6, .45, z1 - z0), .05)
    for z in (z0, 14, z1):
        box(white, (LEFT - .2, (y0 + y1) / 2, z), (.6, y1 - y0, .45), .05)
    rug(rnd)
    cushion()
    # ghế sofa, gối, chăn
    so = mat('Sofa', '#5f6b5e', .95, 9, .5, sheen=.4)
    box(so, (3, 20.5, 2.0), (24, 8, 2.0), .7)
    for x in (-4.6, 3, 10.6):
        box(so, (x, 19.2, 3.7), (7.4, 7.2, 1.8), .8)
        box(so, (x, 23.0, 6.4), (7.3, 2.4, 6.2), 1.0, (-.18, 0, 0))
    box(so, (3, 24.4, 4.8), (24.5, 1.8, 7.4), .8)
    for x in (-9.9, 15.9):
        box(so, (x, 20.3, 3.2), (2.4, 8.4, 4.8), .9)
    box(mat('Goi1', '#b5714c', .95, 10, .5), (-6.2, 20.4, 6.3), (4.2, 1.5, 4.2), .7, (-.35, .12, .15))
    box(mat('Goi2', '#e6ddcd', .95, 10, .5), (-3.3, 20.0, 6.1), (3.8, 1.4, 3.8), .65, (-.4, -.10, -.1))
    box(mat('Chan', '#c9b48f', .98, 7, .7), (11.5, 19.0, 4.75), (4.5, 7.8, .5), .24)
    box(mat('Chan2', '#c9b48f', .98, 7, .7), (11.5, 15.4, 3.5), (4.5, .5, 2.7), .24)
    # kệ sách
    wd = mat('GoToi', '#6d4a30', .5, 2)
    for z in (0.4, 6, 11.5, 17):
        box(wd, (23.5, 24.6, z), (10, 3.6, .4), .05)
    for x in (18.6, 28.4):
        box(wd, (x, 24.6, 9), (.4, 3.6, 18), .05)
    cs = ['#7c3b2e', '#2f4a57', '#c9b186', '#58694b', '#d8d0c0', '#3a3532', '#a8683c']
    for z in (.6, 6.2, 11.7):
        x = 19.1
        while x < 27.6:
            w, h = rnd.uniform(.35, .85), rnd.uniform(3.0, 4.4)
            box(mat('s', rnd.choice(cs), .7), (x + w / 2, 24.3, z + h / 2), (w, 2.6, h), .03)
            x += w + .03 + (1.6 if rnd.random() < .09 else 0)
    # tranh
    for x, w, h, c in ((-1.5, 5, 6.6, '#a9b3a2'), (5.2, 5, 6.6, '#c99f78')):
        box(wd, (x, BACK - .15, 16.5), (w, .3, h), .03)
        box(mat('p', '#efe9dc', .8), (x, BACK - .33, 16.5), (w - .5, .06, h - .5), .01)
        box(mat('p2', c, .9, 1.2), (x, BACK - .38, 16.5), (w - 1.9, .05, h - 2.2), .01)
    plant((-15.5, 20.5), rnd, 2.0)
    plant((12.8, 9.5), rnd, .95)
    # đèn cây
    box(mat('Den', '#2c2a28', .4, metal=.6), (-11.8, 24.5, 7.5), (.25, .25, 15), .1)
    bpy.ops.mesh.primitive_cone_add(radius1=2.3, radius2=1.6, depth=3.0, vertices=48, end_fill_type='NOTHING')
    sh = mat('Chup', '#f0e2c6', .9)
    sh.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .62, .28, 1)
    sh.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 5.5 if night else .25
    put(bpy.context.object, sh, (-11.8, 24.5, 16), smooth=True)

    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    yc, zc = (y0 + y1) / 2, (z0 + z1) / 2
    if night:
        bg.inputs[0].default_value, bg.inputs[1].default_value = (.10, .16, .34, 1), .22
        light('AREA', 'CuaSo', (LEFT + .6, yc, zc), (0, -math.pi / 2, 0), 700, (.45, .60, 1), (z1 - z0, y1 - y0))
        light('POINT', 'DenCay', (-11.8, 22, 15), (0, 0, 0), 9000, (1, .60, .28), (1.6,))
        look(light('AREA', 'DenTran', (9, -9, 24), (0, 0, 0), 9500, (1, .68, .40), (8, 8)), (0, 1, 0))
    else:
        bg.inputs[0].default_value, bg.inputs[1].default_value = (.80, .88, 1, 1), .8
        light('AREA', 'CuaSo', (LEFT + .6, yc, zc), (0, -math.pi / 2, 0), 6000, (1, .96, .90), (z1 - z0, y1 - y0))
        look(light('AREA', 'Hat', (14, -22, 22), (0, 0, 0), 2600, (1, .93, .84), (20, 14)), (0, 4, 0))
        s = light('SUN', 'Nang', (0, 0, 0), (0, 0, 0), 13, (1, .82, .60), (1.4,))
        s.rotation_euler = Vector((.80, .16, -.62)).to_track_quat('-Z', 'Y').to_euler()


def setup(samples):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = 'CPU', samples, True, .02
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 6, 4, 3
    c.sample_clamp_indirect, c.caustics_reflective, c.caustics_refractive = 4, False, False
    s.render.film_transparent = False
    s.view_settings.view_transform = 'AgX'
    return s


def smooth_noise(a, sharp):
    """Khử hạt: vùng xa (vốn mờ) làm mượt mạnh, vùng gần chỉ khử nhẹ."""
    from skimage.restoration import denoise_nl_means
    f = a.astype(np.float32) / 255
    far = denoise_nl_means(f, patch_size=5, patch_distance=7, h=.045, fast_mode=True, channel_axis=2)
    near = denoise_nl_means(f, patch_size=3, patch_distance=5, h=.018, fast_mode=True, channel_axis=2)
    y = np.linspace(0, 1, len(f))[:, None, None]
    k = np.clip((y - .50) / .1, 0, 1)
    return ((far * (1 - k) + near * k) * 255).clip(0, 255).astype(np.uint8)


def main(kind, out, samples):
    from PIL import Image
    build(kind == 'dem')
    s = setup(samples)
    cd = bpy.data.cameras.new('c')
    cam = bpy.data.objects.new('c', cd)
    bpy.context.collection.objects.link(cam)
    s.camera, cam.location = cam, CAM
    look(cam, AT)
    cd.sensor_fit, cd.angle = 'VERTICAL', math.radians(FOV)
    cd.clip_end = 300
    cd.dof.use_dof, cd.dof.focus_distance, cd.dof.aperture_fstop = True, 18.6, .03
    # tiêu cự tính bằng mm nhưng 1 đơn vị = 1 m: chỉnh khẩu để vòng mờ rộng cỡ .5 đơn vị
    cd.dof.aperture_fstop = cd.lens / 1000 / .40
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = W, H, 100
    s.view_settings.look, s.view_settings.exposure = 'AgX - Medium High Contrast', .15
    s.render.filepath = png = os.path.join('/tmp', f'phong-{kind}.png')
    bpy.ops.render.render(write_still=True)
    im = Image.fromarray(smooth_noise(np.asarray(Image.open(png).convert('RGB')), 0))
    im.save(os.path.join(out, f'phong-{kind}.jpg'), quality=86)
    # ánh sáng quanh phòng nhìn từ chỗ mèo
    cd2 = bpy.data.cameras.new('e')
    cd2.type = 'PANO'
    cd2.panorama_type = 'EQUIRECTANGULAR'
    e = bpy.data.objects.new('e', cd2)
    bpy.context.collection.objects.link(e)
    e.location, e.rotation_euler = (0, 0, 2.2), (math.pi / 2, 0, 0)
    s.camera = e
    s.render.resolution_x, s.render.resolution_y = 128, 64
    s.cycles.samples = max(256, samples)
    s.render.image_settings.file_format = 'OPEN_EXR'
    s.render.filepath = ex = os.path.join('/tmp', f'env-{kind}.exr')
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(ex)
    a = np.array(img.pixels[:], np.float32).reshape(64, 128, 4)
    a[..., 3] = 1
    np.minimum(a, 60).astype(np.float16).tofile(os.path.join(out, f'phong-{kind}.bin'))
    print('ánh sáng TB', a[..., :3].mean((0, 1)))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 160)
