"""Concept scenes. Usage: python scenes.py <name|all> <out_dir> [--draft]"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # isort: skip (bpy must load first)
import bmesh
from lib import *  # noqa: F403

PI = math.pi


def arch_wall(y, width, spring, wall_w, wall_h, depth, material, trim, cx=0.0):
    """Wall slab at `y` with a round-headed opening, plus a slim metal trim."""
    r = width / 2
    n = 40
    arc = [(cx + r * math.cos(PI * i / n), spring + r * math.sin(PI * i / n)) for i in range(n + 1)]
    inner = [(cx + r, 0)] + arc + [(cx - r, 0)]
    cu = bpy.data.curves.new("wall", "CURVE")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.extrude = depth / 2
    outline = [(cx + r, 0), *arc, (cx - r, 0), (-wall_w / 2, 0), (-wall_w / 2, wall_h), (wall_w / 2, wall_h), (wall_w / 2, 0)]
    sp = cu.splines.new("POLY")
    sp.points.add(len(outline) - 1)
    for p, (x, z) in zip(sp.points, outline):
        p.co = (x, z, 0, 1)
    sp.use_cyclic_u = True
    cu.materials.append(material)
    ob = link(bpy.data.objects.new("wall", cu))
    ob.rotation_euler = (PI / 2, 0, 0)
    ob.location = (0, y, 0)
    if trim:
        tube([(x, y - depth / 2 - 0.004, z) for x, z in inner], 0.016, trim)
    return ob


def hero():
    reset()
    fl = marble(0.55, amount=0.018)
    wall = mat("wall", (0.050, 0.036, 0.026), 0.42, bump=0.15, bump_scale=60)
    g = gold(0.2)
    box((14, 34, 0.1), (0, 12, -0.05), fl)
    box((14, 34, 0.1), (0, 12, 5.2), wall)
    warm = mat("strip", WARM, 1, emit=85, emit_color=(1, 0.46, 0.15))
    for i, y in enumerate([2.2, 5.4, 8.6, 11.8, 15.0, 18.2]):
        arch_wall(y, 3.5, 2.25, 14, 5.2, 0.5, wall, g)
        # concealed light behind every arch, washing the next one
        n = 36
        tube([(1.83 * math.cos(PI * k / n), y + 0.29, 2.25 + 1.83 * math.sin(PI * k / n)) for k in range(n + 1)], 0.014, warm)
        for sx in (-1, 1):
            tube([(sx * 1.83, y + 0.29, 0.0), (sx * 1.83, y + 0.29, 2.25)], 0.014, warm)
            box((0.12, 2.7, 5.2), (sx * 3.2, y + 1.6, 2.6), wall)
        if i:
            spot((0, y - 1.6, 5.0), (0, y - 1.6, 0), 190, 70, (1, 0.60, 0.30))
    # glowing end wall
    box((8, 0.1, 6), (0, 21.4, 3), mat("end", (1, 0.7, 0.42), 1, emit=0.30, emit_color=(1, 0.38, 0.10)))
    vel = mat("velvet", (0.075, 0.05, 0.03), 0.75, sheen=0.7, bump=0.2, bump_scale=400)
    armchair((0.92, 0.80, 0), -0.75, vel, g, 1.06)
    armchair((-1.0, 3.7, 0), 0.9, vel, g, 1.06)
    cyl(0.27, 0.025, (0.14, 1.20, 0.50), marble(3))
    cyl(0.018, 0.48, (0.14, 1.20, 0.25), g)
    cyl(0.17, 0.02, (0.14, 1.20, 0.01), g)
    lamp((0.14, 1.20, 0.51), 0.40, 9, 0.12)
    area((0.2, -3.6, 4.6), (0.9, 0.9, 0.3), 1.4, 190, (1, 0.76, 0.52))
    area((4.4, -1.2, 2.0), (1.0, 0.5, 0.5), 1.0, 90, (1, 0.70, 0.45))
    camera((-1.35, -3.9, 1.30), (-1.15, 8, 1.66), 30, focus=(0.9, 0.6, 0.6), fstop=4, shift=(-0.075, 0.02))
    return dict(exposure=0.35)


def chip(loc, face, edge, trim, rz=0.0, rot=None):
    R, H = 0.0195, 0.0034
    e = link(bpy.data.objects.new("chip", None))
    parts = [cyl(R, H, (0, 0, 0), face, 0.0005)]
    for k in range(6):
        a = k * PI / 3
        # edge inserts
        me = box((0.0011, 0.0068, H * 0.94), (math.cos(a) * (R - 0.0002), math.sin(a) * (R - 0.0002), 0), edge, 0.0002, 2, rot=(0, 0, a))
        top = box((0.0046, 0.0066, 0.0001), (math.cos(a) * (R - 0.0026), math.sin(a) * (R - 0.0026), H / 2), edge, 0, rot=(0, 0, a))
        parts += [me, top]
    for rr in (0.0128, 0.0118):
        parts.append(lathe([(rr, 0), (rr, 0.00018), (rr - 0.00045, 0.00018), (rr - 0.00045, 0)], trim, (0, 0, H / 2), 64))
    # spade-free generic star mark
    star = tube([((0.0066 if k % 2 == 0 else 0.0030) * math.cos(k * PI / 8), (0.0066 if k % 2 == 0 else 0.0030) * math.sin(k * PI / 8), H / 2) for k in range(16)], 0.00025, trim, True)
    parts.append(star)
    for p in parts:
        p.parent = e
    e.location = loc
    e.rotation_euler = rot or (0, 0, rz)
    return e


def chips_kit():
    black = mat("cblack", (0.012, 0.012, 0.013), 0.42, coat=0.15)
    ivory = mat("civory", (0.70, 0.60, 0.46), 0.45)
    ox = mat("cox", (0.16, 0.012, 0.012), 0.42, coat=0.1)
    green = mat("cgr", (0.012, 0.07, 0.045), 0.42, coat=0.1)
    g = gold(0.25)
    return [(black, g, g), (ivory, black, g), (ox, ivory, g), (green, ivory, g)]


def casino():
    reset()
    felt = mat("felt", (0.006, 0.024, 0.018), 0.95, sheen=0.5, bump=0.6, bump_scale=2600)
    box((3, 3, 0.02), (0, 0, -0.01), felt)
    kit = chips_kit()
    H = 0.0034
    for x, y, n, k in [(0.000, 0.0, 14, 0), (0.045, 0.012, 9, 1), (-0.043, 0.020, 11, 2), (0.012, 0.050, 18, 0),
                       (0.062, 0.058, 13, 3), (-0.032, 0.066, 16, 1), (0.105, 0.030, 5, 0), (0.108, 0.080, 10, 2)]:
        for i in range(n):
            chip((x + random.gauss(0, 0.0004), y + random.gauss(0, 0.0004), H / 2 + i * (H + 0.00005)), *kit[k], rz=random.uniform(0, PI))
    chip((0.052, -0.040, H / 2), *kit[0], rz=0.3)
    chip((0.030, -0.052, H / 2 + 0.0016), *kit[2], rot=(0.0, 0.10, 0.6))
    chip((-0.045, -0.032, 0.0175), *kit[0], rot=(1.36, 0.0, 0.5))
    # brass table rail
    tube([(-1, 0.30, 0.03), (1, 0.24, 0.03)], 0.012, gold(0.2))
    leather = mat("lth", (0.02, 0.014, 0.011), 0.45, bump=0.5, bump_scale=500)
    tube([(-1, 0.36, 0.03), (1, 0.30, 0.03)], 0.045, leather)
    bokeh(120, (-1.5, 1.7), (1.8, 3.2), (-0.15, 0.95), 0.011, (6, 30))
    area((-0.35, 0.25, 0.45), (0, 0.02, 0.02), 0.12, 2.6, (1, 0.76, 0.50))
    area((0.4, 0.28, 0.25), (0.03, 0.02, 0.02), 0.10, 1.7, (1, 0.62, 0.34))
    area((0.0, -0.5, 0.35), (0, 0, 0.02), 0.3, 0.6, (1, 0.86, 0.7))
    camera((0.02, -0.245, 0.075), (0.022, 0.02, 0.030), 50, focus=(0.0, -0.018, 0.03), fstop=5.6)
    return dict(exposure=0.6)


def roulette():
    reset()
    wood = mat("wood", (0.030, 0.010, 0.005), 0.16, coat=1.0, bump=0.15, bump_scale=30, stretch=(1, 1, 12))
    g = gold(0.16)
    black = mat("rb", (0.008, 0.008, 0.009), 0.25, coat=0.5)
    red = mat("rr", (0.20, 0.010, 0.010), 0.25, coat=0.5)
    green = mat("rg", (0.008, 0.11, 0.05), 0.25, coat=0.5)
    cream = mat("cream", (0.85, 0.72, 0.52), 0.5)
    lathe([(0.42, -0.10), (0.42, 0.035), (0.415, 0.045), (0.395, 0.048), (0.38, 0.042), (0.365, 0.02), (0.30, -0.012), (0.268, -0.020)], wood, steps=160, angle=60)
    for r, z in ((0.396, 0.0485), (0.300, -0.0115)):
        lathe([(r + 0.003, z), (r + 0.002, z + 0.002), (r - 0.002, z + 0.002), (r - 0.003, z)], g, steps=160)
    order = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]
    n = len(order)
    prof = [(0.266, -0.021), (0.226, -0.026), (0.224, -0.045), (0.178, -0.043)]
    for i, num in enumerate(order):
        m = green if num == 0 else (red if i % 2 else black)
        a0, a1 = 2 * PI * i / n, 2 * PI * (i + 1) / n
        me = bpy.data.meshes.new("pk")
        bm = bmesh.new()
        S = 5
        gr = [[bm.verts.new((r * math.cos(a0 + (a1 - a0) * k / S), r * math.sin(a0 + (a1 - a0) * k / S), z)) for k in range(S + 1)] for r, z in prof]
        for p, q in zip(gr, gr[1:]):
            for k in range(S):
                bm.faces.new((p[k], p[k + 1], q[k + 1], q[k]))
        bm.to_mesh(me)
        bm.free()
        me.materials.append(m)
        link(bpy.data.objects.new("pk", me))
        am = (a0 + a1) / 2
        text(str(num), 0.021, (0.246 * math.cos(am), 0.246 * math.sin(am), -0.0225), cream, 0.0001, (0, 0, am - PI / 2))
        box((0.050, 0.0014, 0.016), (0.201 * math.cos(a0), 0.201 * math.sin(a0), -0.036), g, 0.0004, 2, rot=(0, 0, a0))
    for r, z in ((0.267, -0.020), (0.225, -0.0245), (0.177, -0.040)):
        lathe([(r + 0.0014, z), (r, z + 0.0014), (r - 0.0014, z)], g, steps=160)
    lathe([(0.176, -0.042), (0.12, -0.018), (0.05, 0.004), (0.03, 0.008)], wood, steps=160, angle=60)
    lathe([(0.05, 0.004), (0.048, 0.012), (0.03, 0.016), (0.018, 0.03), (0.014, 0.05), (0.022, 0.062), (0.024, 0.07), (0.016, 0.082), (0.010, 0.088), (0.014, 0.098), (0.010, 0.108), (0, 0.112)], g)
    for k in range(4):
        a = k * PI / 2 + 0.4
        tube([(0.01 * math.cos(a), 0.01 * math.sin(a), 0.066), (0.075 * math.cos(a), 0.075 * math.sin(a), 0.062)], 0.0042, g)
        sphere(0.0095, (0.08 * math.cos(a), 0.08 * math.sin(a), 0.0618), g)
    a = 2 * PI * 27.5 / n
    sphere(0.0085, (0.202 * math.cos(a), 0.202 * math.sin(a), -0.0355), mat("ball", (0.9, 0.88, 0.84), 0.2, coat=1))
    bokeh(60, (-1.8, 1.8), (2.2, 3.4), (0.1, 1.2), 0.02, (4, 18))
    area((-0.7, 0.5, 0.8), (0, 0, 0), 0.35, 16, (1, 0.78, 0.52))
    area((0.8, 0.2, 0.5), (0, 0, 0), 0.2, 9, (1, 0.62, 0.34))
    area((0, -0.9, 0.9), (0, 0, 0), 0.6, 6, (1, 0.88, 0.74))
    camera((0.16, -0.56, 0.36), (0.03, -0.055, -0.02), 45, focus=(0.05, -0.17, -0.03), fstop=5.6)
    return dict(exposure=0.35)


def cushion(size, loc, material, rot=(0, 0, 0), puff=1.0):
    """Pillow: a subdivided slab thinned toward its edges."""
    me = bpy.data.meshes.new("cu")
    bm = bmesh.new()
    N = 26
    rnd = random.random() * 10
    for sgn in (1, -1):
        vs = {}
        for i in range(N + 1):
            for j in range(N + 1):
                u, v = i / N * 2 - 1, j / N * 2 - 1
                t = max(0.0, (1 - abs(u) ** 2.6) * (1 - abs(v) ** 2.6)) ** 0.42
                pinch = 1 - 0.06 * (1 - abs(u)) * abs(v) ** 6
                pinch2 = 1 - 0.06 * (1 - abs(v)) * abs(u) ** 6
                w = 0.035 * math.sin(6 * u + 4 * v + rnd) * math.sin(5 * v - 3 * u + rnd) * t
                vs[i, j] = bm.verts.new((u * size[0] / 2 * pinch2, v * size[1] / 2 * pinch, sgn * (t * 0.5 + w) * size[2] * puff))
        for i in range(N):
            for j in range(N):
                f = [vs[i, j], vs[i + 1, j], vs[i + 1, j + 1], vs[i, j + 1]]
                bm.faces.new(f if sgn > 0 else f[::-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.0005)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(material)
    me.shade_smooth()
    ob = link(bpy.data.objects.new("cu", me))
    ob.location, ob.rotation_euler = loc, rot
    return ob


def hotel():
    reset((0.01, 0.012, 0.02))
    wood = mat("wd", (0.035, 0.022, 0.014), 0.35, bump=0.2, bump_scale=8, stretch=(14, 14, 0.6))
    carpet = mat("cp", (0.03, 0.026, 0.023), 0.98, bump=1.0, bump_scale=500)
    linen = mat("ln", (0.72, 0.66, 0.58), 0.85, sheen=0.3, bump=0.25, bump_scale=700)
    throw = mat("tw", (0.05, 0.036, 0.026), 0.8, sheen=0.6, bump=0.5, bump_scale=500)
    vel = mat("vl", (0.10, 0.068, 0.036), 0.65, sheen=0.7)
    head = mat("hd", (0.055, 0.040, 0.030), 0.55, sheen=0.3, bump=0.2, bump_scale=500)
    g = gold(0.22)
    box((9, 8, 0.1), (0, 0, -0.05), carpet)
    box((9, 8, 0.1), (0, 0, 3.0), mat("ceil", (0.10, 0.085, 0.07), 0.9))
    # headboard wall (left side, x=-3) and window wall (y=+3)
    box((0.1, 8, 3), (-2.6, 0, 1.5), wood)
    for i in range(13):
        box((0.10, 0.36, 1.35), (-2.50, -2.35 + i * 0.375, 0.98), head, 0.045, 6)
    tube([(-2.52, -2.6, 1.68), (-2.52, 2.4, 1.68)], 0.008, g)
    strip = mat("st", WARM, 1, emit=14, emit_color=(1, 0.58, 0.26))
    box((0.02, 5.0, 0.02), (-2.535, -0.1, 1.72), strip)
    box((0.02, 7, 0.02), (-2.50, 0, 2.93), strip)
    # window frame
    fr = mat("fr", (0.012, 0.012, 0.012), 0.3, 0.6)
    for x in (-2.55, -0.65, 1.25, 3.15):
        box((0.06, 0.10, 3), (x, 2.75, 1.5), fr)
    for z in (0.05, 2.95):
        box((9, 0.12, 0.10), (0, 2.75, z), fr)
    curtain = mat("cur", (0.10, 0.08, 0.06), 0.9, sheen=0.4)
    for x0, x1 in ((-2.5, -1.75), (2.4, 3.3)):
        pts = 90
        me = bpy.data.meshes.new("c")
        bm = bmesh.new()
        rows = [[bm.verts.new((x0 + (x1 - x0) * i / pts, 2.55 + 0.05 * math.sin(i * 0.95) + 0.012 * math.sin(i * 0.37), z)) for i in range(pts + 1)] for z in (0.02, 2.95)]
        for i in range(pts):
            bm.faces.new((rows[0][i], rows[0][i + 1], rows[1][i + 1], rows[1][i]))
        bm.to_mesh(me)
        bm.free()
        me.materials.append(curtain)
        me.shade_smooth()
        link(bpy.data.objects.new("c", me))
    city(75, (-90, 120), (12, 40), 90, -26, wide=2.6)
    # bed, headboard to the left
    box((2.15, 2.05, 0.26), (-1.40, 0.1, 0.17), head, 0.03)
    box((2.08, 1.98, 0.26), (-1.40, 0.1, 0.42), linen, 0.09, 8)
    duvet = box((1.55, 2.12, 0.20), (-1.08, 0.1, 0.52), linen, 0.09, 8, subsurf=2)
    tex = bpy.data.textures.new("n", "CLOUDS")
    tex.noise_scale = 0.38
    sd = duvet.modifiers.new("s2", "SUBSURF")
    sd.levels = sd.render_levels = 2
    dm = duvet.modifiers.new("d", "DISPLACE")
    dm.texture, dm.strength, dm.mid_level = tex, 0.045, 0.5
    box((0.62, 2.18, 0.215), (-0.72, 0.1, 0.527), throw, 0.09, 8)
    for y in (-0.42, 0.62):
        cushion((0.50, 0.86, 0.26), (-2.12, y, 0.80), linen, (0, 1.05, 0))
        cushion((0.46, 0.76, 0.24), (-1.93, y, 0.76), linen, (0, 0.95, 0))
        cushion((0.42, 0.44, 0.20), (-1.74, y, 0.74), vel, (0, 0.95, 0))
    for y in (-1.35, 1.55):
        box((0.46, 0.50, 0.46), (-2.2, y, 0.25), wood, 0.008)
        box((0.48, 0.52, 0.02), (-2.2, y, 0.49), marble(3), 0.004)
        lamp((-2.2, y, 0.50), 0.42, 12, 0.14)
    armchair((1.35, 1.65, 0), 2.6 + PI, vel, g)
    cyl(0.24, 0.02, (0.62, 1.95, 0.48), marble(3))
    cyl(0.014, 0.47, (0.62, 1.95, 0.24), g)
    cyl(0.14, 0.015, (0.62, 1.95, 0.01), g)
    area((2.6, -2.4, 2.7), (-1.2, 0.1, 0.4), 1.6, 60, (1, 0.80, 0.60))
    area((1.0, -3.4, 2.5), (-1.0, 0.4, 0.5), 2.0, 80, (1, 0.74, 0.50))
    camera((2.35, -2.75, 1.32), (-0.95, 0.75, 0.92), 26, focus=(-1.2, 0, 0.7), fstop=2.0)
    return dict(exposure=0.85)


def pool():
    reset((0.016, 0.022, 0.045), 1.0)
    dark = mat("fac", (0.05, 0.042, 0.036), 0.7)
    slab = mat("slab", (0.22, 0.18, 0.14), 0.7)
    warm = [mat(f"w{i}", c, 1, emit=s, emit_color=c) for i, (c, s) in enumerate([((1, 0.44, 0.15), 0.9), ((1, 0.55, 0.26), 0.45), ((1, 0.40, 0.12), 0.5), ((1, 0.48, 0.18), 0.22), ((1, 0.50, 0.2), 0.12)])]
    off = mat("off", (0.01, 0.012, 0.018), 0.08)
    g = gold(0.3)

    def tower(x0, y, cols, floors, w=3.2, fh=3.1, dx=0.0):
        W = cols * w
        box((W, 6, floors * fh), (x0 + W / 2, y + 3.4, floors * fh / 2 + 4.2), dark)
        for f in range(floors + 1):
            box((W + 0.5, 1.7, 0.22), (x0 + W / 2, y, 4.2 + f * fh), slab, 0.02)
        for f in range(floors):
            for c in range(cols):
                cx, cz = x0 + (c + 0.5) * w, 4.2 + f * fh + fh / 2
                lit = random.random() < 0.58
                split = random.uniform(0.3, 0.7)
                full = w - 0.35
                for k, (wd, ox) in enumerate(((full * split, -full * (1 - split) / 2), (full * (1 - split), full * split / 2))):
                    box((wd - 0.05, 0.05, fh - 0.5), (cx + ox, y + 0.42, cz), random.choice(warm) if lit else off)
                box((0.18, 1.6, fh), (x0 + c * w, y, cz), dark)
                box((w - 0.18, 0.03, 0.9), (cx, y - 0.80, 4.2 + f * fh + 0.55), mat("bal", (0.3, 0.3, 0.3), 0.05, trans=0.92))
    tower(-13, 24, 9, 9)
    tower(17, 28, 5, 6)
    # lobby podium
    box((44, 8, 0.35), (2, 25.5, 4.1), slab, 0.03)
    box((40, 0.1, 3.7), (2, 26.0, 2.0), mat("lob", (1, 0.6, 0.3), 1, emit=0.8, emit_color=(1, 0.42, 0.14)))
    for i in range(16):
        box((0.35, 0.5, 4), (-17 + i * 2.55, 22.4, 2.0), dark, 0.02)
        point((-17 + i * 2.55, 21.9, 0.4), 40)
    # water
    water = mat("wat", (0.004, 0.012, 0.016), 0.02, ior=1.33)
    nt = water.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 1.1
    n.inputs["Detail"].default_value = 3
    b = nt.nodes.new("ShaderNodeBump")
    b.inputs["Strength"].default_value = 0.10
    b.inputs["Distance"].default_value = 0.10
    nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    nt.links.new(n.outputs[0], b.inputs["Height"])
    nt.links.new(b.outputs[0], nt.nodes["Principled BSDF"].inputs["Normal"])
    box((60, 21, 0.1), (0, 7, -0.05), water)
    box((60, 5, 0.3), (0, 20, 0.0), slab, 0.02)
    # palms along the far edge
    trunk = mat("tr", (0.05, 0.035, 0.025), 0.9)
    leaf = mat("lf", (0.02, 0.05, 0.02), 0.6)
    for x, h in ((-15, 7), (-11.6, 8.4), (-6.2, 6.6), (8.6, 7.8), (13.4, 6.4), (17.5, 8.6), (22, 7)):
        y = 19 + random.uniform(-0.6, 1.4)
        lean = random.uniform(-0.5, 0.5)
        tube([(x, y, 0), (x + lean * 0.3, y, h * 0.5), (x + lean, y, h)], 0.13, trunk, smooth_curve=True)
        spot((x + 0.5, y - 1.5, 0.3), (x + lean, y, h), 900, 60)
        for k in range(22):
            a, L, dr = k * 2.399, random.uniform(2.0, 2.9), random.uniform(0.3, 2.0)
            me = bpy.data.meshes.new("l")
            bm = bmesh.new()
            S = 16
            ctr = [(x + lean + math.cos(a) * L * t / S, y + math.sin(a) * L * t / S, h + 0.9 * math.sin(PI * t / S * 0.7) - dr * (t / S) ** 2) for t in range(S + 1)]
            nx, ny = -math.sin(a), math.cos(a)
            for t in range(1, S):
                wd = 0.62 * math.sin(PI * (t / S) ** 0.7) + 0.05
                for sg in (-1, 1):
                    p0, p1 = ctr[t], ctr[t + 1]
                    v = [bm.verts.new(p0), bm.verts.new((p0[0] + (p1[0] - p0[0]) * 0.45, p0[1] + (p1[1] - p0[1]) * 0.45, p0[2] + (p1[2] - p0[2]) * 0.45)),
                         bm.verts.new((p1[0] + nx * sg * wd, p1[1] + ny * sg * wd, p1[2] - wd * 0.55))]
                    bm.faces.new(v)
            bm.to_mesh(me)
            bm.free()
            me.materials.append(leaf)
            link(bpy.data.objects.new("l", me))
    camera((-2.5, -11.5, 2.3), (1.0, 24, 8.6), 25)
    return dict(exposure=0.6)


def car_body(paint, glassm):
    """Long-wheelbase saloon lofted from cross-sections (x = length)."""
    # x, belt half-width, sill z, belt z, roof z, roof half-width
    import numpy as np
    keys = [(-2.62, 0.62, 0.46, 0.66, 0.68, 0.50), (-2.52, 0.78, 0.34, 0.76, 0.79, 0.62), (-2.25, 0.89, 0.27, 0.86, 0.90, 0.72),
            (-1.75, 0.94, 0.24, 0.93, 0.985, 0.74), (-1.25, 0.95, 0.23, 0.96, 1.035, 0.74), (-0.85, 0.955, 0.23, 0.975, 1.10, 0.72),
            (-0.35, 0.96, 0.23, 0.985, 1.335, 0.62), (0.15, 0.96, 0.23, 0.99, 1.44, 0.585), (0.75, 0.96, 0.23, 0.995, 1.46, 0.58),
            (1.35, 0.955, 0.23, 1.0, 1.385, 0.585), (1.85, 0.945, 0.24, 1.0, 1.20, 0.64), (2.2, 0.92, 0.25, 0.99, 1.06, 0.68),
            (2.5, 0.87, 0.29, 0.95, 0.985, 0.68), (2.66, 0.76, 0.42, 0.86, 0.89, 0.60)]
    k = np.array(keys)
    xs = np.linspace(k[0, 0], k[-1, 0], 220)

    def interp(col):
        from numpy.polynomial import polynomial as _p  # noqa: F401
        y = np.interp(xs, k[:, 0], k[:, col])
        ker = np.hanning(17)
        ker /= ker.sum()
        pad = np.pad(y, 8, mode="edge")
        return np.convolve(pad, ker, "valid")
    bw, sill, belt, roof, rw = (interp(i) for i in range(1, 6))
    rows = []
    for i, x in enumerate(xs):
        w, s, b, t, r = bw[i], sill[i], belt[i], roof[i], rw[i]
        mid = s + (b - s) * 0.55
        half = [(0, s), (w * 0.72, s), (w * 0.93, s + 0.03), (w * 0.985, s + 0.12), (w * 0.99, mid - 0.06), (w * 1.0, mid + 0.02), (w * 0.985, mid + 0.10),
                (w * 0.972, b - 0.07), (w * 0.962, b - 0.02), (w * 0.93, b)]
        for q in (0.12, 0.3, 0.5, 0.7, 0.86):
            half.append((w * 0.93 + (r - w * 0.93) * q ** 0.9, b + (t - b) * (1 - (1 - q) ** 1.35) * 0.93))
        half += [(r * 0.86, b + (t - b) * 0.965), (r * 0.55, b + (t - b) * 0.99), (0, t)]
        rows.append([(x, y, z) for y, z in half] + [(x, -y, z) for y, z in half[-2:0:-1]])
    me = bpy.data.meshes.new("body")
    bm = bmesh.new()
    vs = [[bm.verts.new(p) for p in r] for r in rows]
    n = len(rows[0])
    half_n = n // 2
    for a, b in zip(vs, vs[1:]):
        for j in range(n):
            jj = (j + 1) % n
            f = bm.faces.new((a[j], b[j], b[jj], a[jj]))
            x = (a[j].co.x + b[j].co.x) / 2
            jm = j if j < half_n else n - 1 - j
            side = 9 <= jm <= 13 and -0.52 < x < 1.72 and not (0.56 < x < 0.62)
            ws = 11 <= jm and (-0.80 < x < -0.02 or 1.42 < x < 2.0)
            f.material_index = 1 if (side or ws) else 0
    bm.faces.new(vs[0][::-1])
    bm.faces.new(vs[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    me.materials.append(paint)
    me.materials.append(glassm)
    ob = link(bpy.data.objects.new("body", me))
    smooth(ob, 50)
    # wheel arches
    for x in (-1.62, 1.62):
        cut = cyl(0.395, 3, (x, 0, 0.35), paint, 0.002, rot=(PI / 2, 0, 0))
        cut.hide_render = True
        md = ob.modifiers.new("b", "BOOLEAN")
        md.object, md.operation, md.solver = cut, "DIFFERENCE", "EXACT"
    return ob


def transport():
    reset((0.003, 0.003, 0.004))
    paint = mat("paint", (0.004, 0.004, 0.005), 0.16, 0.3, coat=1.0)
    gl = mat("gl", (0.002, 0.002, 0.003), 0.03, coat=1)
    car_body(paint, gl)
    tyre = mat("ty", (0.008, 0.008, 0.008), 0.7)
    rim = mat("rim", (0.45, 0.40, 0.34), 0.25, 1.0)
    chrome = mat("chr", (0.75, 0.62, 0.46), 0.12, 1.0)
    for x in (-1.62, 1.62):
        for sy in (-1, 1):
            y = sy * 0.83
            lathe([(0.245, -0.11), (0.34, -0.12), (0.362, -0.08), (0.365, 0.08), (0.34, 0.12), (0.245, 0.11)], tyre, (x, y, 0.365), rot=(PI / 2, 0, 0))
            lathe([(0.25, 0.10), (0.235, 0.105), (0.23, 0.02), (0.0, 0.0)], rim, (x, y, 0.365), rot=(PI / 2, 0, 0) if sy < 0 else (-PI / 2, 0, 0))
            for q in range(10):
                a = q * PI / 5
                box((0.20, 0.03, 0.028), (x + 0.125 * math.cos(a), y + sy * 0.085, 0.365 + 0.125 * math.sin(a)), rim, 0.006, 3, rot=(0, -a, 0))
            cyl(0.045, 0.05, (x, y + sy * 0.09, 0.365), rim, rot=(PI / 2, 0, 0))
    # lamps: slim LED signature, grille bars
    led = mat("led", (1, 0.93, 0.82), 1, emit=26, emit_color=(1, 0.90, 0.76))
    for sy in (-1, 1):
        tube([(-2.60, sy * 0.58, 0.725), (-2.555, sy * 0.76, 0.735), (-2.40, sy * 0.880, 0.755)], 0.0085, led, smooth_curve=True)
        tube([(-2.615, sy * 0.58, 0.665), (-2.565, sy * 0.77, 0.670), (-2.41, sy * 0.885, 0.685)], 0.005, led, smooth_curve=True)
        tube([(-0.62, sy * 0.925, 0.985), (0.2, sy * 0.925, 0.995), (1.0, sy * 0.925, 1.0), (1.75, sy * 0.905, 1.0)], 0.006, chrome, smooth_curve=True)
        for x in (0.32, 1.32):
            box((0.20, 0.018, 0.022), (x, sy * 0.958, 0.84), chrome, 0.006, 3)
        tube([(-1.15, sy * 0.952, 0.36), (1.15, sy * 0.957, 0.36)], 0.005, chrome)
        box((0.10, 0.20, 0.12), (-0.48, sy * 1.04, 1.03), paint, 0.045, 6)
    for i in range(15):
        y = -0.42 + i * 0.06
        tube([(-2.645, y, 0.47), (-2.640, y, 0.66)], 0.006, chrome)
    tube([(-2.65, -0.47, 0.455), (-2.65, 0.47, 0.455), (-2.635, 0.44, 0.675), (-2.635, -0.44, 0.675)], 0.009, chrome, True)
    # wet forecourt
    fl = mat("wet", (0.010, 0.010, 0.011), 0.12, bump=0.35, bump_scale=9)
    box((40, 40, 0.1), (0, 6, -0.05), fl)
    # hotel porte-cochere: fluted wall with grazing light
    wl = mat("wl", (0.05, 0.036, 0.024), 0.5)
    for i in range(110):
        cyl(0.09, 5, (-9 + i * 0.26, 5.2, 2.5), wl, steps=20)
    box((34, 0.04, 0.04), (5, 4.95, 0.06), mat("s", WARM, 1, emit=30, emit_color=(1, 0.55, 0.22)))
    box((34, 0.04, 0.03), (5, 4.9, 4.4), mat("s2", WARM, 1, emit=12, emit_color=(1, 0.55, 0.22)))
    # soft boxes that draw the silhouette
    area((0, 0.6, 3.3), (0, 0, 0.8), 5.6, 60, (1, 0.90, 0.78), 0.5)
    area((-1.5, -5.5, 1.8), (-0.5, 0, 0.7), 5.5, 62, (1, 0.84, 0.66), 0.35)
    area((-6.5, -1.2, 1.2), (-2.4, 0, 0.6), 1.4, 26, (1, 0.90, 0.78), 0.4)
    area((3.6, -3.4, 2.2), (1.4, -0.4, 0.8), 3.4, 70, (1, 0.80, 0.58), 0.3)
    area((2.5, 3.2, 2.6), (1.0, 0, 1.3), 4.5, 90, (1, 0.74, 0.46), 0.4)
    for sy in (-1, 1):
        spot((-2.75, sy * 0.68, 0.72), (-7, sy * 0.9, 0), 160, 50, (1, 0.88, 0.70), 0.9)
    camera((-5.3, -4.3, 0.92), (-0.35, 0.1, 0.72), 46, focus=(-2.2, -0.6, 0.7), fstop=5.6)
    return dict(exposure=0.7)


def road():
    reset((0.02, 0.018, 0.028), 1.0)
    w = bpy.context.scene.world
    nt = w.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    r = nt.nodes.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position, e[0].color = 0.0, (0.55, 0.20, 0.05, 1)
    e[1].position, e[1].color = 0.55, (0.004, 0.006, 0.014, 1)
    m1 = e.new(0.07)
    m1.color = (0.22, 0.085, 0.045, 1)
    m2 = e.new(0.2)
    m2.color = (0.04, 0.028, 0.045, 1)
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], r.inputs[0])
    nt.links.new(r.outputs[0], nt.nodes["Background"].inputs[0])

    def c(t):  # road centre line
        return (9 * math.sin(t * 0.019) + 0.00045 * t * t * 3, t)
    asphalt = mat("as", (0.014, 0.014, 0.015), 0.32, bump=0.5, bump_scale=14)
    line = mat("li", (0.6, 0.55, 0.45), 0.6)
    ground = mat("gr", (0.010, 0.012, 0.009), 1, bump=1, bump_scale=2)
    box((900, 900, 0.1), (0, 400, -0.15), ground)

    def ribbon(off0, off1, z, m, t0=-12, t1=420, step=2.0, dash=None):
        me = bpy.data.meshes.new("rb")
        bm = bmesh.new()
        t = t0
        prev = None
        while t <= t1:
            x, y = c(t)
            x2, _ = c(t + 0.5)
            dx = (x2 - x) / 0.5
            L = math.hypot(dx, 1)
            nx, ny = 1 / L, -dx / L
            cur = (bm.verts.new((x + nx * off0, y + ny * off0, z)), bm.verts.new((x + nx * off1, y + ny * off1, z)))
            if prev and (not dash or (t % dash[0]) < dash[1]):
                bm.faces.new((prev[0], prev[1], cur[1], cur[0]))
            prev = cur
            t += step
        bm.to_mesh(me)
        bm.free()
        me.materials.append(m)
        link(bpy.data.objects.new("rb", me))
    ribbon(-8.6, 8.6, 0, asphalt)
    for o in (-8.0, 8.0, -0.25, 0.25):
        ribbon(o - 0.07, o + 0.07, 0.012, line)
    for o in (-4.1, 4.1):
        ribbon(o - 0.07, o + 0.07, 0.012, line, dash=(10, 4))

    def trail(off, z, rad, m, t0, t1, wob):
        pts = []
        for i in range(60):
            t = t0 + (t1 - t0) * i / 59
            x, y = c(t)
            o = off + 0.35 * math.sin(t * 0.03 + wob)
            pts.append((x + o, y, z))
        tube(pts, rad, m, smooth_curve=True)
    whites = [mat(f"tw{i}", col, 1, emit=s, emit_color=col) for i, (col, s) in enumerate([((1, 0.56, 0.22), 5), ((1, 0.68, 0.36), 7), ((1, 0.46, 0.14), 4)])]
    reds = [mat(f"tr{i}", col, 1, emit=s, emit_color=col) for i, (col, s) in enumerate([((1, 0.05, 0.015), 5), ((1, 0.13, 0.03), 7), ((0.9, 0.03, 0.01), 3.5)])]
    for lane in (-2.1, -6.0):
        for k in range(8):
            o = lane + random.choice((-0.7, 0.7)) + random.gauss(0, 0.14)
            trail(o, random.uniform(0.55, 0.78), random.uniform(0.010, 0.026), random.choice(whites), random.uniform(-10, 10), random.uniform(200, 420), k)
    for lane in (2.1, 6.0):
        for k in range(8):
            o = lane + random.choice((-0.7, 0.7)) + random.gauss(0, 0.14)
            trail(o, random.uniform(0.65, 1.0), random.uniform(0.009, 0.022), random.choice(reds), random.uniform(-10, 10), random.uniform(200, 420), k)
    pole = mat("po", (0.05, 0.045, 0.04), 0.5, 0.6)
    lampm = mat("lm", (1, 0.7, 0.4), 1, emit=60, emit_color=(1, 0.66, 0.34))
    for t in range(10, 400, 26):
        x, y = c(t)
        for sg in (-1, 1):
            px = x + sg * 9.6
            tube([(px, y, 0), (px, y, 8.0), (px - sg * 0.4, y, 8.7), (px - sg * 2.0, y, 8.9)], 0.055, pole)
            box((0.55, 0.16, 0.05), (px - sg * 2.0, y, 8.83), lampm)
            if t < 170:
                spot((px - sg * 2.0, y, 8.7), (px - sg * 3.5, y, 0), 900, 110, (1, 0.62, 0.32))
    # low skyline + ridge
    ridge = mat("rg", (0.006, 0.006, 0.010), 1)
    me = bpy.data.meshes.new("ridge")
    bm = bmesh.new()
    top = [bm.verts.new((-700 + i * 10, 640, 20 + 10 * math.sin(i * 0.09 + 0.6) + 5 * math.sin(i * 0.23 + 1) + 1.2 * math.sin(i * 0.8))) for i in range(141)]
    bot = [bm.verts.new((-700 + i * 10, 640, -5)) for i in range(141)]
    for i in range(140):
        bm.faces.new((bot[i], bot[i + 1], top[i + 1], top[i]))
    bm.to_mesh(me)
    bm.free()
    me.materials.append(ridge)
    link(bpy.data.objects.new("ridge", me))
    camera((-0.3, -9, 5.4), (4.5, 80, 1.0), 32)
    return dict(exposure=0.3)


def coin(loc, m, rz=0.0, rot=None):
    R, H = 0.0135, 0.0022
    e = link(bpy.data.objects.new("coin", None))
    prof = [(0, 0), (R, 0), (R, H), (R - 0.0009, H + 0.0001), (R - 0.0016, H - 0.0004), (0, H - 0.0004)]
    p = [lathe(prof, m, steps=90, angle=30)]
    p.append(lathe([(0.0086, H - 0.0004), (0.0084, H - 0.0001), (0.0081, H - 0.0004)], m, steps=64))
    for k in range(5):
        a = k * PI / 5
        for s in (0, PI):
            p.append(box((0.0050, 0.0006, 0.0003), (0.0042 * math.cos(a + s), 0.0042 * math.sin(a + s), H - 0.0003), m, 0.0001, 2, rot=(0, 0, a + s)))
    for k in range(60):
        a = k * PI / 30
        p.append(box((0.0005, 0.0006, H * 0.85), (R * math.cos(a), R * math.sin(a), H / 2), m, 0, rot=(0, 0, a)))
    for o in p:
        o.parent = e
    e.location, e.rotation_euler = loc, rot or (0, 0, rz)
    return e


def exchange():
    reset()
    lth = mat("lt", (0.016, 0.013, 0.011), 0.42, bump=0.7, bump_scale=900)
    box((2, 2, 0.02), (0, 0, -0.01), marble(16, rough=0.09, amount=0.016))
    g = mat("cg", (0.86, 0.58, 0.24), 0.24, 1.0, bump=0.06, bump_scale=1500)
    sv = mat("cs", (0.72, 0.66, 0.58), 0.24, 1.0, bump=0.06, bump_scale=1500)
    for x, y, n, m in [(-0.040, 0.0, 9, g), (-0.008, 0.012, 14, g), (0.024, 0.022, 19, g), (0.058, 0.034, 24, g), (0.010, 0.050, 11, sv), (-0.026, 0.044, 7, sv)]:
        for i in range(n):
            coin((x + random.gauss(0, 0.0003), y + random.gauss(0, 0.0003), i * 0.00232), m, random.uniform(0, 3))
    coin((-0.012, -0.030, 0), g, 0.4)
    coin((0.020, -0.022, 0), sv, 1.0)
    coin((0.031, -0.028, 0.0023), g, rot=(0.0, 0.16, 0.4))
    # leather ledger and pen
    box((0.24, 0.17, 0.014), (-0.165, 0.10, 0.007), lth, 0.004, 4, rot=(0, 0, 0.28))
    bl = mat("pen", (0.006, 0.006, 0.007), 0.08, coat=1)
    pen = lathe([(0, -0.068), (0.0035, -0.066), (0.0052, -0.05), (0.0055, -0.004), (0.0060, 0.0), (0.0060, 0.052), (0.0045, 0.064), (0, 0.066)], bl, (-0.155, 0.055, 0.0205), rot=(PI / 2, 0, 1.15 + PI / 2))
    for z in (-0.002, 0.050):
        q = lathe([(0.0060, z), (0.0064, z + 0.0004), (0.0064, z + 0.0032), (0.0060, z + 0.0036)], gold(0.12), (-0.155, 0.055, 0.0205), rot=(PI / 2, 0, 1.15 + PI / 2))
    bokeh(80, (-1.6, 1.8), (1.8, 3.0), (-0.1, 1.0), 0.012, (5, 22))
    area((-0.3, 0.2, 0.4), (0, 0, 0.02), 0.14, 2.4, (1, 0.80, 0.56))
    area((0.4, 0.05, 0.2), (0, 0.02, 0.02), 0.10, 1.3, (1, 0.66, 0.40))
    area((0, -0.5, 0.4), (0, 0, 0.02), 0.35, 0.8, (1, 0.88, 0.72))
    camera((-0.050, -0.235, 0.100), (-0.012, 0.022, 0.020), 50, focus=(0.0, 0.0, 0.02), fstop=6.3)
    return dict(exposure=0.45)


def dimple(ball):
    # dimples: golden-spiral boolean-free displacement
    me = ball.data
    dirs = []
    N = 336
    for i in range(N):
        z = 1 - 2 * (i + 0.5) / N
        a = i * 2.399963
        q = math.sqrt(1 - z * z)
        dirs.append((q * math.cos(a), q * math.sin(a), z))
    import numpy as np
    D = np.array(dirs)
    for v in me.vertices:
        u = np.array(v.co) / 0.02135
        d = float((D @ u).max())
        ang = math.acos(min(1, d))
        lim = 0.088
        if ang < lim:
            v.co *= 1 - 0.018 * (1 - (ang / lim) ** 2)


def golf_scene(view):
    reset()
    w = bpy.context.scene.world
    nt = w.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    r = nt.nodes.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position, e[0].color = 0.0, (1.0, 0.46, 0.14, 1)
    e[1].position, e[1].color = 0.75, (0.03, 0.05, 0.10, 1)
    for p, col in ((0.09, (0.80, 0.34, 0.13, 1)), (0.26, (0.26, 0.17, 0.16, 1))):
        q = e.new(p)
        q.color = col
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], r.inputs[0])
    nt.links.new(r.outputs[0], nt.nodes["Background"].inputs[0])
    nt.nodes["Background"].inputs[1].default_value = 0.55
    grass = mat("gs", (0.055, 0.105, 0.018), 0.55, sheen=0.2)
    grass.node_tree.nodes["Principled BSDF"].inputs["Subsurface Weight"].default_value = 0.0
    soil = mat("so", (0.030, 0.055, 0.012), 1)

    def h(x, y):
        return 0.0

    def patch(x0, x1, y0, y1, nx, ny, count, length, rad, seed):
        me = bpy.data.meshes.new("gp")
        bm = bmesh.new()
        vs = [[bm.verts.new((x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny, 0)) for i in range(nx + 1)] for j in range(ny + 1)]
        for row in vs:
            for v in row:
                v.co.z = h(v.co.x, v.co.y)
        for j in range(ny):
            for i in range(nx):
                bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
        bm.to_mesh(me)
        bm.free()
        me.materials.append(soil)
        me.materials.append(grass)
        me.shade_smooth()
        ob = link(bpy.data.objects.new("gp", me))
        if count:
            md = ob.modifiers.new("h", "PARTICLE_SYSTEM")
            st = ob.particle_systems[0].settings
            ob.particle_systems[0].seed = seed
            st.type, st.count, st.hair_length, st.hair_step = "HAIR", count, length, 3
            st.use_advanced_hair = True
            st.brownian_factor = length * 0.32
            st.length_random = 0.5
            st.root_radius, st.tip_radius = 1.0, 0.15
            st.radius_scale = rad
            st.material = 2
            st.render_step = 3
        return ob
    white = mat("wh", (0.86, 0.84, 0.80), 0.28, coat=0.5)
    pole = mat("pl", (0.8, 0.75, 0.66), 0.4)
    flag = mat("fl", (0.45, 0.30, 0.10), 0.7, sheen=0.3)
    treem = mat("tm", (0.010, 0.014, 0.008), 1)

    def trees(y, xr, n, hr, z=0):
        for _ in range(n):
            x, s = random.uniform(*xr), random.uniform(*hr)
            yy = y + random.uniform(-6, 6)
            for _k in range(6):
                o = sphere(s * random.uniform(0.25, 0.42), (x + random.gauss(0, s * 0.22), yy, z + s * random.uniform(0.35, 0.85)), treem, 16)
                dm = o.modifiers.new("d", "DISPLACE")
                t = bpy.data.textures.get("cl") or bpy.data.textures.new("cl", "CLOUDS")
                t.noise_scale = 0.5
                dm.texture, dm.strength = t, s * 0.16
                dm.texture_coords = "GLOBAL"

    def flagpole(x, y, H, R):
        z = h(x, y)
        cyl(R, H, (x, y, z + H / 2), pole, steps=24)
        me = bpy.data.meshes.new("flag")
        bm = bmesh.new()
        S = 24
        rows = [[bm.verts.new((x + H * 0.24 * i / S, y + H * 0.018 * math.sin(i * 0.55), z + H * zz + H * 0.02 * (i / S) * (0.5 - (zz - 0.8) / 0.18))) for i in range(S + 1)] for zz in (0.82, 0.99)]
        for i in range(S):
            bm.faces.new((rows[0][i], rows[0][i + 1], rows[1][i + 1], rows[1][i]))
        bm.to_mesh(me)
        bm.free()
        me.materials.append(flag)
        me.shade_smooth()
        link(bpy.data.objects.new("flag", me))
    if view == "ball":
        patch(-0.30, 0.34, -0.36, 0.40, 8, 8, 90000, 0.013, 0.0011, 1)
        patch(-1.6, 1.8, 0.40, 3.0, 12, 12, 70000, 0.018, 0.0035, 2)
        patch(-60, 60, 3.0, 90, 40, 40, 0, 0, 0, 3)
        ball = sphere(0.02135, (0, 0, 0.0265), white, 128)
        dimple(ball)
        tee = mat("tee", (0.75, 0.55, 0.32), 0.5)
        lathe([(0, -0.02), (0.0018, -0.01), (0.0022, 0.0), (0.0055, 0.0045), (0.006, 0.0062), (0.0045, 0.0058)], tee, (0, 0, 0.0005))
        flagpole(0.75, 4.6, 1.15, 0.007)
        trees(42, (-40, 44), 34, (3, 7))
        sun = area((1.6, 5.0, 0.9), (0, 0, 0.02), 0.5, 210, (1, 0.60, 0.28))
        area((-0.6, -0.5, 0.5), (0, 0, 0.02), 0.5, 2.0, (1, 0.82, 0.62))
        bokeh(26, (-9, 10), (30, 36), (0.5, 3.4), 0.10, (3, 8))
        camera((-0.055, -0.27, 0.045), (0.030, 0.05, 0.040), 50, focus=(0, -0.018, 0.026), fstop=4.5)
        return dict(exposure=0.35)
    # putting green: ball resting short of the cup
    hx, hy = 0.10, 0.30
    patch(-0.55, 0.65, -0.45, 1.0, 240, 290, 150000, 0.0065, 0.0009, 1)
    green = bpy.data.objects["gp"].data
    bm = bmesh.new()
    bm.from_mesh(green)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if math.hypot(f.calc_center_median().x - hx, f.calc_center_median().y - hy) < 0.054], context="FACES")
    bm.to_mesh(green)
    bm.free()
    lathe([(0.054, -0.0015), (0.054, -0.025), (0.0535, -0.11), (0, -0.11)], mat("cup", (0.80, 0.77, 0.70), 0.5), (hx, hy, 0), 96)
    cyl(0.0065, 2.2, (hx, hy, 1.0), pole, steps=32)
    patch(-3, 3, 1.0, 6.0, 12, 12, 90000, 0.02, 0.005, 2)
    patch(-60, 60, 6.0, 90, 40, 40, 0, 0, 0, 3)
    ball = sphere(0.02135, (-0.055, 0.02, 0.0245), white, 128)
    dimple(ball)
    trees(42, (-40, 44), 34, (3, 7))
    area((-1.6, 4.6, 0.8), (0, 0.2, 0.0), 0.5, 190, (1, 0.60, 0.28))
    area((0.6, -0.6, 0.6), (0, 0.1, 0.0), 0.5, 2.6, (1, 0.82, 0.62))
    camera((-0.10, -0.34, 0.105), (0.035, 0.18, 0.030), 46, focus=(-0.055, 0.0, 0.026), fstop=5)
    return dict(exposure=0.4)


def golf():
    return golf_scene("ball")


def putting():
    return golf_scene("putt")


def wine_glass(loc, liquid=None, s=1.0):
    g = glass()
    out = [(0, 0), (0.034, 0.0006), (0.035, 0.0016), (0.02, 0.003), (0.005, 0.008), (0.0036, 0.02), (0.0036, 0.085), (0.006, 0.095), (0.024, 0.107), (0.038, 0.128), (0.042, 0.150), (0.039, 0.180), (0.033, 0.212)]
    inn = [(0.0322, 0.212), (0.0382, 0.180), (0.0412, 0.150), (0.0372, 0.129), (0.0235, 0.1088), (0, 0.099)]
    o = lathe(out + inn, g, loc, 96, angle=60)
    o.scale = (s,) * 3
    if liquid:
        q = lathe([(0, 0.0995), (0.0232, 0.1094), (0.0368, 0.1292), (0.0406, 0.146), (0, 0.146)], liquid, loc, 96)
        q.scale = (s,) * 3


def dining():
    reset()
    cloth = mat("tc", (0.026, 0.023, 0.021), 0.85, sheen=0.4, bump=0.35, bump_scale=900)
    box((3, 2.4, 0.03), (0, 0.4, -0.015), cloth)
    plate = mat("pl", (0.018, 0.017, 0.017), 0.22, coat=0.8)
    plate2 = mat("pl2", (0.62, 0.55, 0.46), 0.25, coat=0.6)
    g = gold(0.18)
    nap = mat("np", (0.62, 0.54, 0.44), 0.9, sheen=0.3, bump=0.3, bump_scale=900)
    red = mat("wine", (0.22, 0.008, 0.012), 0.0, trans=1.0, ior=1.34)
    champ = mat("ch", (1.0, 0.74, 0.38), 0.0, trans=1.0, ior=1.34)
    for x, y, a in ((-0.02, 0.02, 0), (0.10, 0.92, PI)):
        lathe([(0, 0.004), (0.09, 0.004), (0.145, 0.016), (0.147, 0.018), (0.144, 0.0195), (0.09, 0.008), (0, 0.0075)], plate, (x, y, 0), 128, angle=60)
        lathe([(0.1475, 0.0172), (0.1485, 0.0188), (0.1465, 0.0204), (0.1445, 0.0195)], g, (x, y, 0), 128)
        lathe([(0, 0.010), (0.06, 0.010), (0.100, 0.020), (0.101, 0.022), (0.098, 0.0225), (0.06, 0.0140), (0, 0.0135)], plate2, (x, y, 0), 128, angle=60)
        box((0.060, 0.150, 0.012), (x, y, 0.026), nap, 0.005, 5, rot=(0, 0, a + 0.12))
        lathe([(0.034, -0.007), (0.036, 0), (0.034, 0.007), (0.032, 0)], g, (x, y, 0.027), rot=(PI / 2, 0, a + 0.12)).scale = (1, 0.35, 1)
        sg = 1 if a == 0 else -1
        for dx in (-0.195, -0.170):
            box((0.007, 0.13, 0.0022), (x + dx, y - 0.02 * sg, 0.003), g, 0.001, 3)
            box((0.021, 0.045, 0.002), (x + dx, y + 0.062 * sg, 0.0035), g, 0.0009, 3)
        for dx in (0.175,):
            box((0.009, 0.10, 0.003), (x + dx, y - 0.05 * sg, 0.003), g, 0.0012, 3)
            box((0.017, 0.11, 0.0016), (x + dx, y + 0.05 * sg, 0.003), g, 0.0007, 3)
    wine_glass((0.195, 0.185, 0), red)
    wine_glass((0.290, 0.150, 0), champ, 0.92)
    wine_glass((-0.14, 0.72, 0), red)
    wine_glass((-0.22, 0.76, 0), champ, 0.92)
    # candles
    wax = mat("wax", (0.85, 0.66, 0.42), 0.5, emit=0.9, emit_color=(1, 0.50, 0.18))
    fl = mat("flm", (1, 0.7, 0.3), 1, emit=70, emit_color=(1, 0.60, 0.22))
    for x, y, hh in ((-0.23, 0.40, 0.085), (-0.31, 0.46, 0.055), (0.34, 0.52, 0.07)):
        lathe([(0, 0), (0.036, 0), (0.037, 0.002), (0.037, hh + 0.045), (0.035, hh + 0.045), (0.035, 0.004), (0, 0.004)], glass((1, 0.93, 0.84)), (x, y, 0))
        cyl(0.028, hh, (x, y, 0.005 + hh / 2), wax)
        lathe([(0, 0), (0.0035, 0.004), (0.0042, 0.009), (0.002, 0.019), (0, 0.026)], fl, (x, y, hh + 0.012))
        point((x, y, hh + 0.05), 0.9, (1, 0.55, 0.22), 0.006)
    bokeh(90, (-2.4, 2.6), (3.4, 5.4), (0.0, 2.0), 0.02, (6, 26))
    area((-0.7, 0.8, 1.2), (0, 0.1, 0), 0.4, 14, (1, 0.78, 0.54))
    area((0.8, 0.9, 0.7), (0.1, 0.1, 0.05), 0.25, 9, (1, 0.68, 0.40))
    area((0.2, -0.9, 0.8), (0, 0.1, 0), 0.5, 4, (1, 0.86, 0.70))
    camera((-0.10, -0.66, 0.27), (0.045, 0.22, 0.095), 42, focus=(0.10, 0.08, 0.08), fstop=4)
    return dict(exposure=0.35)


def bar():
    reset()
    box((3, 1.2, 0.04), (0, 0.1, -0.02), marble(11, rough=0.07, amount=0.014))
    g = gold(0.2)
    gl = glass()
    whisky = mat("wk", (0.95, 0.42, 0.08), 0.0, trans=1.0, ior=1.36)
    ice = mat("ice", (0.97, 0.98, 1.0), 0.05, trans=1.0, ior=1.31, bump=0.4, bump_scale=60)
    for x, y, fill in ((-0.055, 0.0, True), (0.085, 0.10, True)):
        n = 18
        lathe([(0, 0), (0.037, 0), (0.040, 0.004), (0.042, 0.092), (0.0395, 0.092), (0.0375, 0.014), (0, 0.012)], gl, (x, y, 0), n * 6, angle=30)
        for k in range(n):
            a = 2 * PI * k / n
            box((0.0035, 0.0042, 0.040), (x + 0.0405 * math.cos(a), y + 0.0405 * math.sin(a), 0.028), gl, 0.001, 2, rot=(0, 0, a + PI / 4))
        lathe([(0, 0.0125), (0.0370, 0.0145), (0.0382, 0.040), (0, 0.040)], whisky, (x, y, 0))
        box((0.038, 0.038, 0.038), (x + 0.002, y + 0.003, 0.043), ice, 0.005, 5, rot=(0.18, 0.12, 0.6))
    # decanter
    lathe([(0, 0), (0.052, 0), (0.055, 0.004), (0.055, 0.11), (0.045, 0.135), (0.018, 0.155), (0.016, 0.195), (0.022, 0.202), (0.019, 0.202), (0.013, 0.194), (0.014, 0.158), (0.040, 0.132), (0.050, 0.108), (0.050, 0.010), (0, 0.010)], gl, (0.235, 0.24, 0), 8, angle=20)
    lathe([(0, 0.0105), (0.0495, 0.0105), (0.0495, 0.082), (0, 0.082)], whisky, (0.235, 0.24, 0), 8, angle=20)
    sphere(0.024, (0.235, 0.24, 0.226), gl)
    # back bar: lit shelves
    wood = mat("wd", (0.03, 0.018, 0.011), 0.4)
    st = mat("st", WARM, 1, emit=14, emit_color=(1, 0.56, 0.24))
    box((6, 0.1, 3), (0, 2.6, 1.0), wood)
    cols = [(0.9, 0.38, 0.08), (0.95, 0.62, 0.25), (0.25, 0.10, 0.03), (0.08, 0.20, 0.10), (0.92, 0.86, 0.78)]
    ms = [mat(f"bt{i}", c, 0.05, trans=0.85, emit=0.25, emit_color=c) for i, c in enumerate(cols)]
    for z in (0.0, 0.50, 1.0):
        box((6, 0.34, 0.03), (0, 2.36, z - 0.02), wood)
        box((6, 0.02, 0.012), (0, 2.52, z + 0.005), st)
        x = -1.9
        while x < 2.2:
            r, H = random.uniform(0.033, 0.048), random.uniform(0.19, 0.25)
            lathe([(0, 0), (r, 0), (r, H * 0.7), (r * 0.35, H * 0.9), (r * 0.32, H * 1.3), (0, H * 1.3)], random.choice(ms), (x, 2.36, z), 24)
            x += r * 2 + random.uniform(0.025, 0.09)
    area((-0.5, 0.35, 0.6), (0, 0, 0.04), 0.2, 5, (1, 0.80, 0.56))
    area((0.55, 0.4, 0.35), (0, 0, 0.04), 0.15, 4, (1, 0.62, 0.32))
    area((0, -0.7, 0.6), (0, 0, 0.03), 0.4, 1.4, (1, 0.88, 0.74))
    camera((-0.06, -0.43, 0.145), (0.045, 0.1, 0.075), 48, focus=(-0.055, -0.03, 0.05), fstop=4)
    return dict(exposure=0.9)


def package():
    reset()
    lth = mat("lt", (0.030, 0.020, 0.014), 0.45, bump=0.8, bump_scale=420)
    box((1.6, 1.4, 0.02), (0, 0, -0.01), lth)
    g = gold(0.2)
    paper = mat("pp", (0.60, 0.50, 0.38), 0.85, bump=0.15, bump_scale=1200)
    blk = mat("bk", (0.012, 0.012, 0.013), 0.55, bump=0.3, bump_scale=1100)
    navy = mat("nv", (0.018, 0.026, 0.040), 0.5, bump=0.6, bump_scale=1300)
    # envelope with wax seal
    rz = 0.22
    env = link(bpy.data.objects.new("env", None))
    parts = [box((0.23, 0.155, 0.003), (0, 0, 0.0015), blk, 0.0008, 2)]
    parts.append(tube([(-0.113, 0.076, 0.0032), (0, -0.012, 0.0036), (0.113, 0.076, 0.0032)], 0.0006, g))
    seal = lathe([(0, 0.0055), (0.0105, 0.0055), (0.0118, 0.0068), (0.0145, 0.0066), (0.0168, 0.004), (0.0165, 0.001), (0, 0.001)], g, (0, -0.008, 0.0032), 60, angle=60)
    for v in seal.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        if v.co.xy.length > 0.012:
            v.co.xy *= 1 + 0.06 * math.sin(3 * a + 1) + 0.03 * math.sin(7 * a)
    parts.append(seal)
    for k in range(4):
        a = k * PI / 4
        parts.append(box((0.015, 0.0008, 0.0008), (0, -0.008, 0.0088), g, 0.0002, 2, rot=(0, 0, a)))
    for p in parts:
        p.parent = env
    env.location, env.rotation_euler = (0.035, 0.012, 0.0012), (0, 0, rz)
    box((0.21, 0.145, 0.0012), (0.022, 0.034, 0.0006), paper, 0.0002, 1, rot=(0, 0, rz + 0.10))
    # travel document (generic, unbranded)
    box((0.090, 0.126, 0.006), (-0.155, 0.045, 0.003), navy, 0.0022, 4, rot=(0, 0, -0.16))
    e = link(bpy.data.objects.new("e", None))
    for rr in (0.018, 0.0155):
        lathe([(rr, 0), (rr, 0.0003), (rr - 0.0006, 0.0003), (rr - 0.0006, 0)], g, (-0.155 + 0.002, 0.058, 0.006), 64)
    tube([(-0.155 + 0.002 - 0.0155, 0.058, 0.0062), (-0.155 + 0.002 + 0.0155, 0.058, 0.0062)], 0.0003, g)
    for k in (-0.5, 0.5):
        tube([(-0.153 + k * 0.016 * math.cos(t), 0.058 + 0.0155 * math.sin(t), 0.0062) for t in [PI * (i / 20 - 0.5) for i in range(21)]], 0.0003, g)
    # key cards
    box((0.0856, 0.054, 0.0009), (-0.140, -0.070, 0.0005), g, 0.0003, 2, rot=(0, 0, 0.42))
    box((0.0856, 0.054, 0.0009), (-0.122, -0.080, 0.0016), blk, 0.0003, 2, rot=(0, 0, 0.16))
    tube([(-0.155, -0.098, 0.0023), (-0.082, -0.086, 0.0023)], 0.0004, g)
    # pen
    bl = mat("pen", (0.006, 0.006, 0.007), 0.08, coat=1)
    L, R = (0.150, -0.075, 0.0062), (PI / 2, 0, 1.9)
    lathe([(0, -0.068), (0.0035, -0.066), (0.0052, -0.05), (0.0055, -0.004), (0.0060, 0.0), (0.0060, 0.052), (0.0045, 0.064), (0, 0.066)], bl, L, rot=R)
    for z in (-0.002, 0.050):
        lathe([(0.0060, z), (0.0064, z + 0.0004), (0.0064, z + 0.0032), (0.0060, z + 0.0036)], g, L, rot=R)
    # golf ball + chips
    kit = chips_kit()
    for i, (x, y, k) in enumerate(((0.178, 0.085, 0), (0.1785, 0.0855, 1), (0.196, 0.052, 2))):
        chip((x, y, 0.0017 + (0.0034 if i == 1 else 0)), *kit[k], rz=i)
    area((-0.45, 0.45, 0.5), (0, 0, 0), 0.22, 4.4, (1, 0.80, 0.56))
    area((0.5, 0.35, 0.25), (0, 0, 0), 0.16, 1.8, (1, 0.66, 0.40))
    area((0.1, -0.6, 0.6), (0, 0, 0), 0.5, 1.2, (1, 0.88, 0.74))
    camera((0.0, -0.30, 0.40), (0.010, -0.002, 0), 48, focus=(0.02, 0.0, 0.004), fstop=8)
    return dict(exposure=0.55)


def bell():
    reset()
    box((3, 0.9, 0.05), (0, 0.12, -0.025), marble(13, rough=0.07, amount=0.014))
    g = mat("brass", (0.83, 0.55, 0.22), 0.13, 1.0, bump=0.02, bump_scale=900)
    dk = mat("wdb", (0.03, 0.014, 0.008), 0.25, coat=0.8)
    lathe([(0, 0), (0.049, 0), (0.051, 0.002), (0.051, 0.010), (0.047, 0.014), (0.044, 0.015), (0, 0.015)], dk)
    lathe([(0.047, 0.0142), (0.0475, 0.016), (0.044, 0.0175), (0, 0.0175)], g)
    dome = [(0.0445, 0.021), (0.0455, 0.0215), (0.0455, 0.0235), (0.0432, 0.026)]
    dome += [(0.0425 * math.cos(t), 0.026 + 0.031 * math.sin(t)) for t in [i / 24 * PI / 2 * 0.93 for i in range(1, 25)]]
    dome += [(0.0045, 0.0572), (0.0042, 0.062), (0.0095, 0.0635), (0.0105, 0.066), (0.0085, 0.0685), (0, 0.0695)]
    lathe(dome, g, steps=160, angle=30)
    # key on a leather tag
    lth = mat("lt", (0.05, 0.022, 0.012), 0.45, bump=0.6, bump_scale=900)
    kx, ky = 0.105, -0.035
    e = link(bpy.data.objects.new("key", None))
    ps = [tube([(0.013 * math.cos(t), 0.013 * math.sin(t), 0) for t in [i * PI / 18 for i in range(36)]], 0.0021, g, True),
          tube([(0.013, 0, 0), (0.066, 0, 0)], 0.0022, g),
          box((0.0035, 0.013, 0.0026), (0.061, -0.007, 0), g, 0.0005, 2), box((0.0035, 0.010, 0.0026), (0.054, -0.0055, 0), g, 0.0005, 2),
          lathe([(0.0022, -0.002), (0.0036, 0), (0.0022, 0.002)], g, (0.018, 0, 0), rot=(0, PI / 2, 0))]
    for p in ps:
        p.parent = e
    e.location, e.rotation_euler = (kx, ky, 0.0026), (0, 0, -0.5)
    box((0.026, 0.060, 0.003), (kx - 0.028, ky - 0.012, 0.0016), lth, 0.0012, 4, rot=(0, 0, 1.2))
    # reception wall
    wood = mat("wd", (0.045, 0.026, 0.015), 0.4)
    for i in range(46):
        box((0.05, 0.05, 2.4), (-1.9 + i * 0.085, 2.4, 0.9), wood, 0.01, 3)
    box((3.6, 0.02, 0.02), (0, 2.34, 0.86), mat("st", WARM, 1, emit=14, emit_color=(1, 0.56, 0.24)))
    bokeh(46, (-1.6, 1.9), (1.8, 2.25), (0.05, 0.85), 0.013, (8, 30))
    lamp((-0.62, 1.1, 0), 0.42, 5, 0.13)
    area((-0.35, 0.1, 0.45), (0, 0, 0.03), 0.16, 3.4, (1, 0.82, 0.60))
    area((0.4, 0.22, 0.25), (0, 0, 0.03), 0.12, 2.0, (1, 0.62, 0.34))
    area((0.1, -0.5, 0.30), (0, 0, 0.03), 0.35, 0.8, (1, 0.88, 0.74), 0.1)
    camera((0.02, -0.30, 0.092), (0.028, 0.02, 0.040), 50, focus=(0, -0.035, 0.04), fstop=4.5)
    return dict(exposure=0.5)


def lounge():
    reset()
    box((10, 8, 0.1), (0, 0, -0.05), marble(0.7, amount=0.016))
    wl = mat("wl", (0.045, 0.030, 0.020), 0.42)
    for i in range(60):
        cyl(0.075, 3.4, (-4.4 + i * 0.15, 2.7, 1.7), wl, steps=24)
    st = mat("st", WARM, 1, emit=18, emit_color=(1, 0.56, 0.24))
    box((9, 0.03, 0.03), (0, 2.56, 0.05), st)
    box((9, 0.03, 0.03), (0, 2.56, 3.32), st)
    box((10, 8, 0.1), (0, 0, 3.45), mat("ceil", (0.03, 0.026, 0.023), 0.8))
    rug = mat("rug", (0.055, 0.044, 0.034), 1, sheen=0.4, bump=1, bump_scale=300)
    cyl(1.75, 0.02, (0, 0.6, 0.01), rug)
    g = gold(0.2)
    vel = mat("vl", (0.085, 0.052, 0.026), 0.7, sheen=0.8, bump=0.15, bump_scale=500)
    blk = mat("vb", (0.022, 0.020, 0.019), 0.7, sheen=0.7, bump=0.15, bump_scale=500)
    # sofa
    for x in (-0.58, 0.58):
        box((1.12, 0.84, 0.20), (x, 1.72, 0.33), blk, 0.07, 8)
        cushion((0.95, 0.62, 0.26), (x, 2.02, 0.68), blk, (1.25, 0, 0))
    box((2.62, 0.96, 0.18), (0, 1.76, 0.17), blk, 0.05, 6)
    box((2.62, 0.2, 0.72), (0, 2.18, 0.46), blk, 0.08, 8)
    for x in (-1.28, 1.28):
        box((0.2, 0.96, 0.54), (x, 1.76, 0.37), blk, 0.08, 8)
    cushion((0.48, 0.46, 0.20), (-0.92, 1.72, 0.66), vel, (1.2, 0, 0.3))
    cushion((0.48, 0.46, 0.20), (0.90, 1.72, 0.66), vel, (1.2, 0, -0.25))
    armchair((-1.55, 0.15, 0), -2.0 + PI, vel, g)
    armchair((1.55, 0.15, 0), 2.0 - PI, vel, g)
    for x, y, r, z in ((-0.12, 0.62, 0.42, 0.36), (0.42, 0.36, 0.27, 0.46)):
        cyl(r, 0.03, (x, y, z), marble(2.5))
        lathe([(r + 0.004, -0.017), (r + 0.004, 0.017), (r, 0.017), (r, -0.017)], g, (x, y, z), 128)
        cyl(0.03, z, (x, y, z / 2), g)
        cyl(r * 0.6, 0.015, (x, y, 0.028), g)
    champ = mat("ch", (1.0, 0.74, 0.38), 0.0, trans=1.0, ior=1.34)
    wine_glass((-0.02, 0.50, 0.375), champ)
    wine_glass((-0.20, 0.58, 0.375), champ)
    for x in (-1.95, 1.95):
        cyl(0.23, 0.025, (x, 1.95, 0.52), marble(3))
        cyl(0.016, 0.52, (x, 1.95, 0.26), g)
        cyl(0.14, 0.015, (x, 1.95, 0.01), g)
        lamp((x, 1.95, 0.53), 0.46, 13, 0.15)
    # pendant rings
    ring = mat("rg", WARM, 1, emit=9, emit_color=(1, 0.66, 0.36))
    for x, y, r, z in ((0, 0.7, 0.62, 2.55), (0.1, 0.72, 0.42, 2.80)):
        tube([(x + r * math.cos(t), y + r * math.sin(t), z) for t in [i * PI / 40 for i in range(80)]], 0.013, ring, True)
        tube([(x + (r + 0.018) * math.cos(t), y + (r + 0.018) * math.sin(t), z + 0.012) for t in [i * PI / 40 for i in range(80)]], 0.012, g, True)
        for k in range(3):
            a = k * 2 * PI / 3
            tube([(x + r * math.cos(a), y + r * math.sin(a), z), (x, y, 3.4)], 0.0015, g)
    # framed gold relief on the wall
    for r in (0.40, 0.31, 0.22, 0.13):
        tube([(r * math.cos(t), 2.58, 1.85 + r * math.sin(t)) for t in [i * PI / 40 for i in range(80)]], 0.012, g, True)
    area((-2.6, -2.6, 2.8), (0, 1, 0.4), 1.4, 75, (1, 0.80, 0.58))
    area((2.8, -2.2, 2.2), (0.3, 1, 0.4), 1.0, 45, (1, 0.68, 0.42))
    camera((0.25, -3.75, 1.20), (0.0, 1.4, 1.02), 30, focus=(0, 0.9, 0.5), fstop=5.6)
    return dict(exposure=0.75)


SCENES = dict(hero=(hero, 2400, 1350), casino=(casino, 1800, 1200), roulette=(roulette, 1800, 1200), hotel=(hotel, 1800, 1200),
              pool=(pool, 1800, 1200), transport=(transport, 1800, 1200), road=(road, 1800, 1200), exchange=(exchange, 1800, 1200),
              golf=(golf, 1800, 1200), putting=(putting, 1800, 1200), dining=(dining, 1800, 1200), bar=(bar, 1800, 1200),
              package=(package, 1800, 1200), bell=(bell, 1800, 1200), lounge=(lounge, 1800, 1200))

if __name__ == "__main__":
    names = list(SCENES) if sys.argv[1] == "all" else sys.argv[1].split(",")
    out, draft = sys.argv[2], "--draft" in sys.argv
    os.makedirs(out, exist_ok=True)
    for nm in names:
        fn, w, h = SCENES[nm]
        opts = fn() or {}
        k = 3.2 if draft else 1
        render(os.path.join(out, nm + ".png"), int(w / k), int(h / k), 32 if draft else 96, **opts)
        print("DONE", nm, flush=True)
