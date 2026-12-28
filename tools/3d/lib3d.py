"""Hàm dùng chung để dựng mô hình 3D bằng Blender (gói Python `bpy`).
Trục Blender: Z hướng lên, mặt trước nhân vật nhìn về -Y (xuất glTF thành +Z)."""
import math

import bmesh
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

_mats = {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()


def _lin(c):
    return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4


def mat(name, color, rough=.6, metal=0, image=None):
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    rgb = [_lin(int(color[i:i + 2], 16) / 255) for i in (1, 3, 5)]
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if image:
        t = m.node_tree.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(image)
        t.image.pack()
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    _mats[name] = m
    return m


def add(name, verts, faces, material, parent=None, pivot=(0, 0, 0), smooth=True, face_mats=None):
    """Tạo vật thể; toạ độ đưa vào là toạ độ thế giới, gốc xoay đặt ở `pivot`."""
    pivot = Vector(pivot)
    me = bpy.data.meshes.new(name)
    me.from_pydata([Vector(v) - pivot for v in verts], [], faces)
    mats = material if isinstance(material, list) else [material]
    for m in mats:
        me.materials.append(m)
    bm = bmesh.new()
    bm.from_mesh(me)
    if face_mats:
        for f, i in zip(bm.faces, face_mats):
            f.material_index = i
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    place(o, pivot, parent)
    return o


def empty(name, pivot=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    place(o, Vector(pivot), parent)
    return o


def place(o, world, parent):
    o['w'] = list(world)
    if parent:
        o.parent = parent
        o.location = Vector(world) - Vector(parent['w'])
    else:
        o.location = world


def ball(center, radii, seg=32, rings=20, warp=None, rot=None):
    """Cầu/ê-líp; `warp(x,y,z)` nắn hình trên cầu đơn vị; trả về (đỉnh, mặt)."""
    vs, fs = [], []
    c, r = Vector(center), Vector(radii)
    rm = rot or Matrix.Identity(3)

    def put(x, y, z):
        if warp:
            x, y, z = warp(x, y, z)
        vs.append(c + rm @ Vector((x * r.x, y * r.y, z * r.z)))

    put(0, 0, 1)
    for i in range(1, rings):
        a = math.pi * i / rings
        for j in range(seg):
            b = 2 * math.pi * j / seg
            put(math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a))
    put(0, 0, -1)
    last = len(vs) - 1
    for j in range(seg):
        k = (j + 1) % seg
        fs.append((0, 1 + j, 1 + k))
        for i in range(rings - 2):
            a = 1 + i * seg
            fs.append((a + j, a + seg + j, a + seg + k, a + k))
        a = 1 + (rings - 2) * seg
        fs.append((a + j, last, a + k))
    return vs, fs


def tube(points, radius, seg=10, sub=6, caps=5):
    """Ống mềm đi qua các điểm (Catmull-Rom), hai đầu bo tròn; radius là số hoặc hàm t->r."""
    p = [Vector(q) for q in points]
    ext = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    path = []
    for i in range(1, len(ext) - 2):
        for s in range(sub):
            t = s / sub
            a, b, c, d = ext[i - 1:i + 3]
            path.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    path.append(p[-1])
    n = len(path)
    rf = radius if callable(radius) else (lambda t: radius)
    rows = []
    t0 = (path[1] - path[0]).normalized()
    t1 = (path[-1] - path[-2]).normalized()
    for k in range(1, caps + 1):
        a = math.pi / 2 * k / caps
        rows.append((path[0] - t0 * rf(0) * math.cos(a), t0, rf(0) * math.sin(a)))
    for i in range(1, n - 1):
        rows.append((path[i], (path[i + 1] - path[i - 1]).normalized(), rf(i / (n - 1))))
    for k in range(caps, 0, -1):
        a = math.pi / 2 * k / caps
        rows.append((path[-1] + t1 * rf(1) * math.cos(a), t1, rf(1) * math.sin(a)))
    nrm = t0.orthogonal().normalized()
    vs, fs = [path[0] - t0 * rf(0)], []
    for c, t, r in rows:
        nrm = (nrm - t * nrm.dot(t)).normalized()
        bn = t.cross(nrm)
        for j in range(seg):
            a = 2 * math.pi * j / seg
            vs.append(c + (nrm * math.cos(a) + bn * math.sin(a)) * r)
    vs.append(path[-1] + t1 * rf(1))
    for j in range(seg):
        k = (j + 1) % seg
        fs.append((0, 1 + k, 1 + j))
        for i in range(len(rows) - 1):
            a = 1 + i * seg
            fs.append((a + j, a + k, a + seg + k, a + seg + j))
        a = 1 + (len(rows) - 1) * seg
        fs.append((a + j, a + k, len(vs) - 1))
    return vs, fs


def lathe(profile, seg=48):
    """Xoay tròn đường (r, y) quanh trục Y."""
    vs = [(r * math.cos(2 * math.pi * j / seg), y, r * math.sin(2 * math.pi * j / seg)) for r, y in profile for j in range(seg)]
    fs = []
    for i in range(len(profile) - 1):
        for j in range(seg):
            k = (j + 1) % seg
            fs.append((i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j))
    fs.append(tuple(range(seg)))
    fs.append(tuple((len(profile) - 1) * seg + j for j in range(seg)))
    return vs, fs


def join(*parts):
    vs, fs = [], []
    for v, f in parts:
        n = len(vs)
        vs += v
        fs += [tuple(i + n for i in q) for q in f]
    return vs, fs


def move(part, matrix):
    return [matrix @ Vector(v) for v in part[0]], part[1]


class Skin:
    """Chiếu điểm (x, z) lên mặt trước của một khối, để đặt mắt, miệng, râu ôm sát mặt."""

    def __init__(self, part):
        self.t = BVHTree.FromPolygons([Vector(v) for v in part[0]], part[1])

    def at(self, x, z, off=0.0):
        hit, n, _, _ = self.t.ray_cast(Vector((x, -5, z)), Vector((0, 1, 0)))
        if hit is None:
            raise ValueError(f'({x},{z}) nằm ngoài khối')
        if n.y > 0:
            n = -n
        return hit + n * off, n

    def line(self, pts, off=0.0):
        return [self.at(x, z, off)[0] for x, z in pts]

    def patch(self, outline, off=.01, rings=6):
        """Miếng phẳng có viền `outline` nằm ôm trên bề mặt."""
        cx = sum(p[0] for p in outline) / len(outline)
        cz = sum(p[1] for p in outline) / len(outline)
        n = len(outline)
        vs, fs = [self.at(cx, cz, off)[0]], []
        for r in range(1, rings + 1):
            s = r / rings
            vs += [self.at(cx + (x - cx) * s, cz + (z - cz) * s, off if r < rings else off * .2)[0] for x, z in outline]
        for j in range(n):
            k = (j + 1) % n
            fs.append((0, 1 + j, 1 + k))
            for r in range(rings - 1):
                a = 1 + r * n
                fs.append((a + j, a + n + j, a + n + k, a + k))
        return vs, fs


def basis(normal):
    """Ma trận xoay đưa trục -Y về hướng `normal`, giữ Z hướng lên."""
    y = -Vector(normal).normalized()
    x = y.cross(Vector((0, 0, 1))).normalized()
    return Matrix((x, y, x.cross(y))).transposed()


def sign(ch, rich):
    """Ký hiệu nổi trên xu ($ hoặc đ), ghép từ các ống tròn dẹt, quay mặt về -Y."""
    sg, sb = (12, 5) if rich else (6, 2)

    def st(pts, r):
        return tube([(x, 0, z) for x, z in pts], r, sg, sb, 4 if rich else 2)
    if ch == '$':
        s = [(.27, .24), (.17, .37), (0, .41), (-.19, .36), (-.27, .21), (-.18, .07), (0, 0), (.18, -.07), (.27, -.21), (.19, -.36), (0, -.41), (-.17, -.37), (-.27, -.24)]
        parts = [st(s, .098), st([(0, .42), (0, .58)], .085), st([(0, -.42), (0, -.58)], .085)]
    else:
        ring = [(-.07 + .25 * math.cos(a), -.13 + .27 * math.sin(a)) for a in [2 * math.pi * i / 10 for i in range(11)]]
        parts = [st(ring, .085), st([(.21, -.40), (.21, 0), (.21, .54)], .085), st([(.0, .33), (.42, .33)], .07)]
    return move(join(*parts), Matrix.Diagonal((1, .55, 1, 1)))


def coin(symbol, seg=48, rich=True):
    """Đồng xu bán kính 1, dày .28, trục Y; trả về (thân, chữ)."""
    if rich:
        half = [(.76, -.085), (.80, -.10), (.83, -.135), (.93, -.14), (.985, -.115), (1, -.07)]
    else:
        half = [(.78, -.09), (.82, -.14), (.95, -.14), (1, -.08)]
    body = lathe(half + [(r, -y) for r, y in reversed(half)], seg)
    front = move(sign(symbol, rich), Matrix.Translation((0, -.088, 0)))
    back = move(front, Matrix.Rotation(math.pi, 4, 'Z'))
    return body, join(front, back)


def bake_ao(objs, dist=.55, strength=.55, rays=48, hide=()):
    """Bóng đổ mềm ở khe tiếp giáp, ghi vào màu đỉnh (nhẹ, không cần thêm ảnh)."""
    bpy.context.view_layer.update()
    vs, fs = [], []
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or o.name in hide:
            continue
        n = len(vs)
        vs += [o.matrix_world @ v.co for v in o.data.vertices]
        fs += [tuple(i + n for i in p.vertices) for p in o.data.polygons]
    tree = BVHTree.FromPolygons(vs, fs)
    ga = math.pi * (3 - math.sqrt(5))
    dirs = []
    for i in range(rays):
        z = 1 - (i + .5) / rays
        r = math.sqrt(1 - z * z)
        dirs.append(Vector((r * math.cos(ga * i), r * math.sin(ga * i), z)))
    for o in objs:
        me = o.data
        at = me.color_attributes.new('Color', 'BYTE_COLOR', 'POINT')
        for v in me.vertices:
            p, n = o.matrix_world @ v.co, v.normal
            q = Vector((0, 0, 1)).rotation_difference(n)
            occ = tot = 0
            for d in dirs:
                w = d.z
                tot += w
                h = tree.ray_cast(p + n * .012, q @ d, dist)
                if h[0] is not None:
                    occ += w * (1 - h[3] / dist)
            a = 1 - strength * occ / tot
            at.data[v.index].color = (a, a * (.985 if a > .98 else a ** .12), a ** 1.1, 1)
        me.color_attributes.active_color = at


def export(path, attributes=False):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_apply=True,
                              export_image_format='WEBP', export_vertex_color='ACTIVE',
                              export_all_vertex_colors=False, export_active_vertex_color_when_no_material=False,
                              export_animations=False, export_extras=False, export_attributes=attributes, export_skins=True, export_texcoords=True)
