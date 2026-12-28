"""Dựng Mèo Xu 3D theo ảnh mascot/coin.webp.  Chạy: python tools/3d/meo_xu.py thu-3d/meo-xu.glb
hu_meo.py dùng lại con mèo này với `hu=True` (ngồi ôm hũ tiết kiệm thay cho đồng xu)."""
import math
import os
import sys
import tempfile

import bpy
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib3d import *  # noqa: E402,F403

CREAM, PEACH, PINK = '#fdf1e6', '#f7cb98', '#f49a8c'
HC, HR = Vector((0, 0, 1.72)), Vector((1.08, .90, .84))   # tâm và bán kính đầu


def head_warp(x, y, z):
    return x * (1 + .07 * -z), y * (1 + .05 * -z), z * (.97 if z < 0 else 1)


def head_texture(path):
    """Ảnh màu đầu: nửa trái = mặt trước, nửa phải = mặt sau. Mảng cam bên phải + má hồng."""
    S = 1024
    im = Image.new('RGB', (S * 2, S), CREAM)

    def px(x, z, back=0):
        return back * S + (x / 2.4 + .5) * S, (.5 - z / 2.0) * S

    for back in (0, 1):
        m = Image.new('L', im.size, 0)
        # nửa sau soi từ cùng phía x nên mảng màu nối liền ở mép
        shape = [(.10, 1), (.10, .80), (.13, .60), (.24, .44), (.42, .31), (.64, .21), (.84, .14), (1.2, .10), (1.2, 1)]
        ImageDraw.Draw(m).polygon([px(x, z, back) for x, z in shape], fill=255)
        im.paste(Image.new('RGB', im.size, PEACH), (0, 0), m.filter(ImageFilter.GaussianBlur(14)).point(lambda v: max(0, min(255, (v - 108) * 7))))
    b = Image.new('L', im.size, 0)
    for sx in (-1, 1):
        x, y = px(sx * .66, -.26)
        ImageDraw.Draw(b).ellipse((x - 78, y - 62, x + 78, y + 62), fill=205)
    im.paste(Image.new('RGB', im.size, '#f9a69c'), (0, 0), b.filter(ImageFilter.GaussianBlur(24)))
    im.resize((S, S // 2), Image.LANCZOS).save(path)


def smooth(t):
    return t * t * (3 - 2 * t)


def build(out, hu=None):
    reset()
    cream, peach = mat('Kem', CREAM, .62), mat('Cam', PEACH, .62)
    pink, brown = mat('Hong', PINK, .5), mat('Nau', '#7a5236', .6)
    green, leaf = mat('Khan', '#6f9a55', .75), mat('La', '#7fa656', .55)
    eye, white = mat('Mat', '#17301f', .12), mat('Trang', '#ffffff', .25)
    gold, gold2 = mat('Vang', '#ffbe35', .32, .12), mat('VangNhat', '#ffe7ac', .4, .1)
    root = empty('MeoXu')

    # --- thân ---
    body = add('Than', *ball((0, .04, .60), (.80, .70, .72), 40, 26, lambda x, y, z: (x * (1 - .12 * z), y * (1 - .1 * z), max(z, -.80))), cream, root)
    for s, n in ((-1, 'ChanT'), (1, 'ChanP')):
        c = Vector((s * (.98 if hu else .52), -.86 if hu else -.66, .33))
        rot = Matrix.Rotation(s * (.34 if hu else .16), 3, 'Z') @ Matrix.Rotation(-.12, 3, 'X')
        foot = ball(c, (.315, .24, .335), 28, 18, rot=rot)
        add(n, *foot, cream, root, c)
        fs = Skin(foot)
        pads = []
        for x, z, rx, rz in ((0, -.07, .135, .12), (-.155, .10, .052, .062), (0, .175, .056, .066), (.155, .10, .052, .062)):
            p, nr = fs.at(c.x + x, c.z + z)
            pads.append(ball(p, (rx, .035, rz), 18, 10, rot=basis(nr)))
        add(n + '_dem', *join(*pads), pink, bpy.data.objects[n], c)

    # --- đuôi có vằn ---
    seg, sub = 18, 7
    tv, tf = tube([(.40, .48, .20), (.86, .58, .22), (1.20, .46, .46), (1.32, .32, .80), (1.20, .22, 1.10)],
                  lambda t: .19 + .10 * math.sin(math.pi * min(1, t * .72 + .1)), seg, sub)
    rows = len(tv) // seg
    fm = [0 if (min(f) - 1) // seg / rows < .30 else int(((min(f) - 1) // seg / rows - .30) / .145 + 1) % 2 for f in tf]
    add('Duoi', tv, tf, [cream, peach], root, (.40, .48, .24), face_mats=fm)

    # --- khăn ---
    ring = []
    for i in range(41):
        a = 2 * math.pi * i / 40
        ring.append((.70 * math.cos(a), .62 * math.sin(a) - .03, 1.06 + .03 * math.sin(a * 3)))
    add('Khan', *move(tube(ring, .155, 12, 1), Matrix.Identity(4)), green, root)
    kv, kf = ball((0, 0, -.30), (.20, .065, .36), 26, 18, lambda x, y, z: (math.copysign(abs(x) ** .55, x) * (1 - .16 * z), y, math.copysign(abs(z) ** .7, z)))
    km = Matrix.Translation((.80, -.56, 1.05)) @ Matrix.Rotation(.45, 4, 'Z') @ Matrix.Rotation(-.30, 4, 'Y') @ Matrix.Rotation(-.10, 4, 'X')
    kh = add('KhanDuoi', *move((kv, kf), km), green, root, (.80, -.56, 1.05))
    mam = join(ball((-.045, -.075, -.40), (.05, .012, .026), 12, 8, rot=Matrix.Rotation(.6, 3, 'Y')),
               ball((.045, -.075, -.39), (.05, .012, .026), 12, 8, rot=Matrix.Rotation(-.6, 3, 'Y')),
               tube([(0, -.074, -.42), (.004, -.074, -.51)], .010, 8, 2, 3))
    add('KhanMam', *move(mam, km), cream, kh, (.80, -.56, 1.05))

    # --- đầu ---
    neck = (0, .05, 1.10)
    head = empty('Dau', neck, root)
    tex = os.path.join(tempfile.mkdtemp(), 'dau.png')
    head_texture(tex)
    hp = ball(HC, HR, 64, 44, head_warp)
    ho = add('DauKhoi', *hp, mat('DauMau', CREAM, .62, image=tex), head, neck)
    uv = ho.data.uv_layers.new(name='UVMap')
    for poly in ho.data.polygons:
        back = poly.normal.y > 0
        for li in poly.loop_indices:
            w = ho.data.vertices[ho.data.loops[li].vertex_index].co + Vector(neck) - HC
            u = min(.999, max(.001, w.x / 2.4 + .5))
            uv.data[li].uv = ((u + back) / 2, w.z / 2.0 + .5)
    face = Skin(hp)

    for s, n, m in ((-1, 'TaiT', cream), (1, 'TaiP', peach)):
        base = Vector((s * .64, .05, 2.22))
        rot = Matrix.Rotation(s * .42, 3, 'Y') @ Matrix.Rotation(s * -.12, 3, 'Z')

        def ear(x, y, z):
            t = (z + 1) / 2
            return x * (1.12 - .62 * t), y * (1.1 - .5 * t), z
        c = base + rot @ Vector((0, 0, .20))
        e = add(n, *ball(c, (.40, .20, .47), 28, 20, ear, rot), m, head, base)
        add(n + '_trong', *ball(c + rot @ Vector((0, -.125, -.03)), (.262, .115, .335), 24, 16, ear, rot), pink, e, base)

    # mầm lá trên đầu
    top = Vector((.02, -.02, 2.53))
    sp = empty('Mam', top, head)
    add('MamThan', *tube([top, top + Vector((.005, 0, .10)), top + Vector((.0, 0, .20))], lambda t: .045 - .008 * t, 12, 4), leaf, sp, top)
    for s, n in ((-1, 'LaT'), (1, 'LaP')):
        b = top + Vector((0, 0, .19))
        rot = Matrix.Rotation(-s * .42, 3, 'Y') @ Matrix.Rotation(.75, 3, 'X')

        def lf(x, y, z, s=s):
            t = (x * s + 1) / 2
            return x, y * (.55 + .6 * t), z + .25 * abs(y) ** 2 - .10
        o = add(n, *ball(b + rot @ Vector((s * .23, 0, 0)), (.26, .185, .10), 26, 16, lf, rot), leaf, sp, b)
        o.name = n

    # mắt: mở / nhắm cười
    for s, n in ((-1, 'MatT'), (1, 'MatP')):
        x, z = s * .43, 1.75
        p, nr = face.at(x, z)
        r = basis(nr)
        e = empty(n, p, head)
        add(n + '_mo', *ball(p, (.148, .045, .172), 28, 18, rot=r), eye, e, p)
        add(n + '_sang', *join(ball(p + r @ Vector((.048, -.040, .066)), (.044, .016, .046), 14, 10, rot=r),
                               ball(p + r @ Vector((-.052, -.041, -.030)), (.021, .010, .022), 12, 8, rot=r)), white, e, p)
        arc = [(x + .14 * math.cos(a), z - .05 + .12 * math.sin(a)) for a in [math.pi * i / 8 for i in range(9)]]
        add(n + '_cuoi', *tube(face.line(arc, .008), .024, 10, 3), brown, head, p)
        cry = [(x + .14 * math.cos(a), z + .03 - .10 * math.sin(a)) for a in [math.pi * i / 8 for i in range(9)]]
        add(n + '_khoc', *tube(face.line(cry, .008), .024, 10, 3), brown, head, p)
        le = face.at(x + s * .02, z - .17, .035)[0]
        add('Le' + n[-1], *ball(le, (.050, .035, .075), 14, 10, lambda x, y, z: (x * (1 - .75 * max(0, z)), y * (1 - .75 * max(0, z)), z)), mat('Nuoc', '#7cc9f2', .08), head, le)
        bw = [(x + .085 * math.cos(a), z + .27 + .05 * math.sin(a)) for a in [math.pi * i / 6 for i in range(7)]]
        bp = face.at(x, z + .29)[0]
        add('May' + n[-1], *tube(face.line(bw, .008), .020, 10, 3), brown, head, bp)
    add('Rau', *join(*[tube(face.line([(s * a, b), (s * (a + .09), b + d * .6), (s * (a + .17), b + d)], .006), .0165, 8, 4)
                       for s in (-1, 1) for a, b, d in ((.80, 1.62, .035), (.80, 1.52, -.02))]), brown, head, neck)

    # mũi, miệng
    p, nr = face.at(0, 1.655)
    add('Mui', *ball(p, (.058, .040, .040), 18, 12, lambda x, y, z: (x * (1 + .25 * z), y, z), basis(nr)), pink, head, p)
    W = [(-.20, 1.60), (-.17, 1.565), (-.11, 1.55), (-.045, 1.565), (0, 1.605), (.045, 1.565), (.11, 1.55), (.17, 1.565), (.20, 1.60)]
    mp = face.at(0, 1.55)[0]
    happy = empty('MiengVui', mp, head)
    low = [(.185 * math.cos(a), 1.565 + .245 * math.sin(a)) for a in [-math.pi * i / 16 for i in range(17)]]
    outline = low + [(-.11, 1.556), (-.045, 1.568), (0, 1.59), (.045, 1.568), (.11, 1.556)]
    add('MiengTrong', *face.patch(outline, .010), mat('Mieng', '#8e2f26', .5), happy, mp)
    tg = [(.115 * math.cos(a), 1.40 + (.075 if math.sin(a) > 0 else .058) * math.sin(a)) for a in [2 * math.pi * i / 24 for i in range(24)]]
    add('Luoi', *face.patch(tg, .024), pink, happy, mp)
    add('MiengVien', *tube(face.line(W, .012), .017, 10, 3), brown, happy, mp)
    add('MiengLo', *tube(face.line([(-.13, 1.50), (-.075, 1.54), (0, 1.515), (.075, 1.54), (.13, 1.50)], .008), .019, 10, 4), brown, head, mp)
    add('MiengBuon', *tube(face.line([(-.14, 1.46), (-.085, 1.525), (0, 1.55), (.085, 1.525), (.14, 1.46)], .008), .020, 10, 4), brown, head, mp)
    o = [(.085 * math.cos(a), 1.49 + .10 * math.sin(a)) for a in [2 * math.pi * i / 24 for i in range(24)]]
    add('MiengO', *face.patch(o, .010), mat('Mieng', '#8e2f26', .5), head, mp)
    sw = face.at(.60, 2.12, .05)[0]
    add('MoHoi', *ball(sw, (.062, .05, .095), 16, 12, lambda x, y, z: (x * (1 - .75 * max(0, z)), y * (1 - .75 * max(0, z)), z)), mat('Nuoc', '#7cc9f2', .08), head, sw)

    # --- đồng xu ôm trước ngực ---
    if hu:
        hu(root)
    cc = Vector((-.02, -.98, .90))
    cm = Matrix.Translation(cc) @ Matrix.Rotation(-.10, 4, 'X') @ Matrix.Rotation(.10, 4, 'Y') @ Matrix.Scale(.43, 4)
    cb, ct = coin('$', 56)
    if not hu:
        co = add('Xu', *move(cb, cm), gold, root, cc)
        add('XuChu', *move(ct, cm), gold2, co, cc)

    # --- tay (gốc xoay ở vai) ---
    for s, n in ((-1, 'TayT'), (1, 'TayP')):
        sh = Vector((s * .50, -.24, .95))
        hand = Vector((s * .50, -1.03, .84))
        mid = Vector((s * .77, -.66, .83))
        if hu:
            hand, mid = Vector((s * .84, -1.36, .62)), Vector((s * .92, -.80, .78))
        a = add(n, *tube([sh, mid, hand], lambda t: .165 + .075 * smooth(t), 22, 9, 8), cream, root, sh)
        d = (hand - mid).normalized()
        toes = []
        for k in (-1, 1):
            q = hand + Vector((0, 0, k * .062))
            toes.append(tube([q + (d * math.cos(b) + Vector((0, -1, 0)) * math.sin(b)) * .232 for b in (.45, .7, .95)], .007, 6, 3, 3))
        add(n + '_ngon', *join(*toes), mat('Khe', '#e3c4ae', .7), a, sh)

    # đệm hồng ở lòng bàn tay, chỉ hiện khi giơ tay (hướng giơ khớp với qUp trong canh.js)
    sh, hand = Vector((-.50, -.24, .95)), Vector((-.84, -1.36, .62)) if hu else Vector((-.50, -1.03, .84))
    turn = (Vector((-.34, -1.12, -.33)) if hu else Vector((.12, -.75, -.14))).rotation_difference(Vector((-.80, -.42, .52))).to_matrix().transposed()
    pads = []
    for x, z, rx, rz in ((0, -.05, .085, .07), (-.10, .065, .034, .040), (0, .105, .036, .043), (.10, .065, .034, .040)):
        tilt = Matrix.Rotation(.75, 3, 'Y')      # xoay theo hướng bàn tay nghiêng ra ngoài
        q = tilt.transposed() @ Vector((x, 0, z))
        q.y = -math.sqrt(max(0, .238 ** 2 - q.x ** 2 - q.z ** 2))
        pads.append(ball(hand + turn @ q, (rx, .022, rz), 16, 10, rot=turn @ basis(q)))
    vs, fs = join(*pads)
    for s, n in ((1, 'TayT'), (-1, 'TayP')):     # tay phải là hình soi gương
        add(n + '_dem', [(v[0] * s, v[1], v[2]) for v in vs], fs, pink, bpy.data.objects[n], (sh.x * s, sh.y, sh.z))

    hidden = {'Hu', 'HuVien', 'HuNo', 'HuDem', 'XuHu', 'XuHuChu', 'MatT_mo', 'MatP_mo', 'MatT_sang', 'MatP_sang', 'MayT', 'MayP', 'MiengTrong', 'Luoi', 'MatT_cuoi', 'MatP_cuoi', 'MiengLo', 'MiengBuon', 'MoHoi', 'Xu', 'XuChu', 'TayT', 'TayP', 'TayT_ngon', 'TayT_dem', 'TayP_dem', 'MiengO', 'MatT_khoc', 'MatP_khoc', 'LeT', 'LeP', 'TayP_ngon', 'KhanMam', 'MiengVien', 'Rau'}
    names = ['Than', 'ChanT', 'ChanP', 'Duoi', 'Khan', 'KhanDuoi', 'DauKhoi', 'TaiT', 'TaiP', 'TaiT_trong', 'TaiP_trong', 'LaT', 'LaP']
    bake_ao([bpy.data.objects[n] for n in names], hide=hidden)
    export(out)


if __name__ == '__main__':
    build(sys.argv[-1])
