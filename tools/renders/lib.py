"""Shared helpers for the concept renders (Blender Cycles, `pip install bpy`)."""
import math
import random

import bpy  # isort: skip (bpy must load first)
import bmesh
from mathutils import Vector

GOLD = (0.83, 0.55, 0.22)
WARM = (1.0, 0.62, 0.30)


def reset(world=(0.004, 0.0035, 0.003), strength=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    w = bpy.data.worlds.new("W")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (*world, 1)
    bg.inputs[1].default_value = strength
    random.seed(7)
    return w


def link(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def mat(name, color=(0.02, 0.02, 0.02), rough=0.5, metal=0.0, emit=0.0, emit_color=None,
        trans=0.0, coat=0.0, sheen=0.0, ior=1.45, bump=0.0, bump_scale=200.0, stretch=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get("Principled BSDF")

    def s(key, val):
        if key in b.inputs:
            b.inputs[key].default_value = val
    s("Base Color", (*color, 1))
    s("Roughness", rough)
    s("Metallic", metal)
    s("IOR", ior)
    s("Transmission Weight", trans)
    s("Coat Weight", coat)
    s("Coat Roughness", 0.04)
    s("Sheen Weight", sheen)
    s("Sheen Roughness", 0.35)
    if emit:
        s("Emission Color", (*(emit_color or color), 1))
        s("Emission Strength", emit)
    if bump:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        if stretch:
            mp.inputs["Scale"].default_value = stretch
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = bump_scale
        n.inputs["Detail"].default_value = 4
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump
        bp.inputs["Distance"].default_value = 0.002
        nt.links.new(tc.outputs["Object"], mp.inputs[0])
        nt.links.new(mp.outputs[0], n.inputs["Vector"])
        nt.links.new(n.outputs[0], bp.inputs["Height"])
        nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


def gold(rough=0.18):
    return mat("gold", GOLD, rough, 1.0)


def glass(color=(1, 1, 1), rough=0.0, ior=1.47):
    return mat("glass", color, rough, 0, trans=1.0, ior=ior)


def marble(scale=1.2, base=(0.008, 0.008, 0.009), vein=(0.55, 0.40, 0.22), rough=0.06, amount=0.035):
    """Black marble with thin champagne veins."""
    m = mat("marble", base, rough, coat=0.4)
    nt = m.node_tree
    b = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = 9
    n.inputs["Distortion"].default_value = 1.4
    r = nt.nodes.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position, e[0].color = 0.5 - amount, (*base, 1)
    e[1].position, e[1].color = 0.5 + amount, (*base, 1)
    mid = e.new(0.5)
    mid.color = (*vein, 1)
    nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    nt.links.new(n.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], b.inputs["Base Color"])
    return m


def smooth(ob, angle=40):
    ob.data.shade_smooth()
    ob.data.set_sharp_from_angle(angle=math.radians(angle))
    return ob


def box(size, loc, material, bevel=0.0, seg=4, rot=(0, 0, 0), subsurf=0):
    me = bpy.data.meshes.new("box")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=0.5, affect="EDGES")
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new("box", me))
    ob.location, ob.rotation_euler = loc, rot
    if material:
        me.materials.append(material)
    if bevel:
        smooth(ob, 60)
    if subsurf:
        mod = ob.modifiers.new("s", "SUBSURF")
        mod.levels = mod.render_levels = subsurf
    return ob


def lathe(profile, material, loc=(0, 0, 0), steps=96, rot=(0, 0, 0), angle=35):
    """Revolve a list of (radius, z) around Z."""
    me = bpy.data.meshes.new("lathe")
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        if r <= 1e-6:
            rings.append([bm.verts.new((0, 0, z))])
        else:
            rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / steps),
                                        r * math.sin(2 * math.pi * i / steps), z)) for i in range(steps)])
    for a, b in zip(rings, rings[1:]):
        for i in range(steps):
            j = (i + 1) % steps
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                bm.faces.new((a[0], b[j], b[i]))
            elif len(b) == 1:
                bm.faces.new((a[i], a[j], b[0]))
            else:
                bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new("lathe", me))
    ob.location, ob.rotation_euler = loc, rot
    if material:
        me.materials.append(material)
    return smooth(ob, angle)


def cyl(r, h, loc, material, bevel=0.002, rot=(0, 0, 0), steps=96):
    b = min(bevel, r * 0.4, h * 0.4)
    prof = [(0, -h / 2), (r - b, -h / 2)]
    for i in range(1, 4):
        a = i / 4 * math.pi / 2
        prof.append((r - b + b * math.sin(a), -h / 2 + b - b * math.cos(a)))
    prof += [(r, -h / 2 + b), (r, h / 2 - b)]
    for i in range(1, 4):
        a = i / 4 * math.pi / 2
        prof.append((r - b + b * math.cos(a), h / 2 - b + b * math.sin(a)))
    prof += [(r - b, h / 2), (0, h / 2)]
    return lathe(prof, material, loc, steps, rot, 50)


def sphere(r, loc, material, seg=48):
    me = bpy.data.meshes.new("sph")
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new("sph", me))
    ob.location = loc
    me.materials.append(material)
    me.shade_smooth()
    return ob


def tube(points, r, material, cyclic=False, smooth_curve=False):
    cu = bpy.data.curves.new("tube", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    sp = cu.splines.new("NURBS" if smooth_curve else "POLY")
    sp.points.add(len(points) - 1)
    for p, co in zip(sp.points, points):
        p.co = (*co, 1)
    if smooth_curve:
        sp.use_endpoint_u = True
        sp.order_u = 4
        sp.resolution_u = 24
    sp.use_cyclic_u = cyclic
    ob = link(bpy.data.objects.new("tube", cu))
    cu.materials.append(material)
    return ob


def text(body, size, loc, material, extrude=0.0, rot=(0, 0, 0), font=None):
    cu = bpy.data.curves.new("t", "FONT")
    cu.body, cu.size, cu.extrude = body, size, extrude
    cu.align_x, cu.align_y = "CENTER", "CENTER"
    if font:
        cu.font = bpy.data.fonts.load(font)
    ob = link(bpy.data.objects.new("t", cu))
    ob.location, ob.rotation_euler = loc, rot
    cu.materials.append(material)
    return ob


def look(ob, target):
    ob.rotation_euler = (Vector(target) - Vector(ob.location)).to_track_quat("-Z", "Y").to_euler()
    return ob


def area(loc, target, size, power, color=(1, 0.85, 0.68), size_y=None, visible=False):
    d = bpy.data.lights.new("a", "AREA")
    d.energy, d.color, d.size = power, color, size
    if size_y:
        d.shape, d.size_y = "RECTANGLE", size_y
    ob = link(bpy.data.objects.new("a", d))
    ob.location = loc
    ob.visible_camera = visible
    return look(ob, target)


def point(loc, power, color=WARM, r=0.03):
    d = bpy.data.lights.new("p", "POINT")
    d.energy, d.color, d.shadow_soft_size = power, color, r
    ob = link(bpy.data.objects.new("p", d))
    ob.location = loc
    ob.visible_camera = False
    return ob


def spot(loc, target, power, angle=45, color=WARM, blend=0.7, r=0.05):
    d = bpy.data.lights.new("s", "SPOT")
    d.energy, d.color, d.spot_size, d.spot_blend, d.shadow_soft_size = power, color, math.radians(angle), blend, r
    ob = link(bpy.data.objects.new("s", d))
    ob.location = loc
    ob.visible_camera = False
    return look(ob, target)


def camera(loc, target, lens=50, focus=None, fstop=None, shift=(0, 0)):
    c = bpy.data.cameras.new("c")
    c.lens = lens
    c.shift_x, c.shift_y = shift
    c.clip_start = 0.005
    ob = link(bpy.data.objects.new("c", c))
    ob.location = loc
    look(ob, target)
    if fstop:
        c.dof.use_dof = True
        f = Vector(focus if focus is not None else target)
        fwd = ob.rotation_euler.to_matrix() @ Vector((0, 0, -1))
        c.dof.focus_distance = (f - Vector(loc)).dot(fwd)
        c.dof.aperture_fstop = fstop
    bpy.context.scene.camera = ob
    return ob


def bokeh(n, xr, yr, zr, r=0.02, strength=(5, 25), colors=None):
    colors = colors or [(1.0, 0.55, 0.22), (1.0, 0.68, 0.36), (1.0, 0.80, 0.55)]
    ms = [mat(f"bk{i}", c, 1, emit=random.uniform(*strength), emit_color=c)
          for i, c in enumerate(colors * 2)]
    for _ in range(n):
        sphere(r * random.uniform(0.5, 1.3),
               (random.uniform(*xr), random.uniform(*yr), random.uniform(*zr)), random.choice(ms), 12)


def city(y, xr, zr, n=70, base=-12, wide=1.0):
    """Out-of-focus night skyline made of window grids."""
    dark = mat("bld", (0.01, 0.011, 0.014), 0.6)
    ems = [mat(f"win{i}", c, 1, emit=s, emit_color=c) for i, (c, s) in enumerate([
        ((1.0, 0.62, 0.30), 9), ((1.0, 0.78, 0.52), 6), ((0.75, 0.85, 1.0), 4), ((1.0, 0.5, 0.2), 14)])]
    for _ in range(n):
        w, h = wide * random.uniform(1.5, 4), random.uniform(*zr)
        x, d = random.uniform(*xr), y + random.uniform(0, 25)
        box((w, 2, h), (x, d, base + h / 2), dark)
        bm = [bmesh.new() for _ in ems]
        for i in range(int(w / 0.4)):
            for k in range(int(h / 0.55)):
                if random.random() < 0.2:
                    q = bm[random.choices(range(4), (5, 4, 2, 1))[0]]
                    cx, cz = x - w / 2 + 0.2 + i * 0.4, base + 0.3 + k * 0.55
                    vs = [q.verts.new((cx + a * 0.1, d - 1.02, cz + b * 0.14)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
                    q.faces.new(vs)
        for q, m in zip(bm, ems):
            me = bpy.data.meshes.new("wins")
            q.to_mesh(me)
            q.free()
            me.materials.append(m)
            link(bpy.data.objects.new("wins", me))


def armchair(loc, rot_z, fabric, metal, s=1.0):
    """Low club chair built from soft rounded blocks."""
    e = link(bpy.data.objects.new("chair", None))
    parts = [
        box((0.80, 0.78, 0.20), (0, 0, 0.24), fabric, 0.06, 6),
        box((0.60, 0.64, 0.16), (0, -0.06, 0.41), fabric, 0.07, 8),
        box((0.14, 0.80, 0.46), (-0.38, 0, 0.40), fabric, 0.065, 8),
        box((0.14, 0.80, 0.46), (0.38, 0, 0.40), fabric, 0.065, 8),
        box((0.86, 0.17, 0.66), (0, 0.36, 0.54), fabric, 0.08, 8, rot=(-0.13, 0, 0)),
        box((0.56, 0.15, 0.38), (0, 0.22, 0.62), fabric, 0.07, 8, rot=(-0.2, 0, 0)),
    ]
    for x in (-0.33, 0.33):
        for y in (-0.32, 0.32):
            parts.append(cyl(0.014, 0.15, (x, y, 0.075), metal))
    for p in parts:
        p.parent = e
    e.location, e.rotation_euler, e.scale = loc, (0, 0, rot_z), (s, s, s)
    return e


def lamp(loc, h=0.5, power=18, shade_r=0.13):
    g = gold(0.25)
    cyl(0.07, 0.015, (loc[0], loc[1], loc[2] + 0.008), g)
    cyl(0.008, h, (loc[0], loc[1], loc[2] + h / 2), g)
    sh = mat("shade", (0.9, 0.72, 0.5), 0.8, emit=2.6, emit_color=(1, 0.60, 0.28))
    lathe([(shade_r, -0.09), (shade_r * 0.72, 0.10)], sh, (loc[0], loc[1], loc[2] + h))
    point((loc[0], loc[1], loc[2] + h - 0.12), power)
    point((loc[0], loc[1], loc[2] + h + 0.13), power * 0.6)


def render(path, w, h, samples, exposure=0.0, look_name="AgX - Medium High Contrast", bounces=8):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device = "CPU"
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.02
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.max_bounces = bounces
    c.sample_clamp_indirect = 6
    c.caustics_reflective = False
    c.blur_glossy = 0.5
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = look_name
    except TypeError:
        pass
    sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = "PNG"
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
