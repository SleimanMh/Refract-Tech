"""The 3D shop: an original miniature set, modelled and lit in code and rendered with Blender (Cycles).

  python shop.py SHOT OUT_DIR [--frames 0,30,60] [--scale .7] [--spp 10]      (needs: pip install bpy==5.3.1, Python 3.13)

  SHOT  story    0 to 12 s of the film: the owner at the till, coins leaking out, the shutter coming down and lighting up
        thrive   the same shop later: open, parcels going out, profit growing as stacks of coins
        products the goods on the shelves, one still each, for the website and the dashboards
Frames are transparent WebP-ready PNGs; the sky is drawn in Remotion. story also writes the shutter's corners per frame."""
import bpy, bmesh, math, random, sys, os, json, time
from mathutils import Vector, Matrix, Euler
A = sys.argv[1:]; SHOT, OUT = A[0], A[1]
opt = lambda k, d: A[A.index(k) + 1] if k in A else d
FPS = 30; SCALE = float(opt('--scale', '.7')); SPP = int(opt('--spp', '6')); HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', 'public', 'fonts'); TIMES = json.load(open(os.path.join(HERE, '..', 'src', 'shop-times.json')))['phrases']
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; rnd = random.Random(7)

# ------------------------------------------------------------ helpers
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c) + (1,)
def mat(name, col, rough=.5, metal=0, emit=0, coat=0, sss=0, alpha=1, trans=0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = lin(col); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    if emit: I['Emission Color'].default_value = lin(col); I['Emission Strength'].default_value = emit
    if coat: I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .15
    if sss and SHOT == 'products': I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.06, .03, .02); I['Subsurface Scale'].default_value = .5
    if trans: I['Transmission Weight'].default_value = trans
    return m
def obj(name, me, m=None, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, smooth=True):
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    if m: o.data.materials.append(m)
    if parent: o.parent = parent
    if smooth and hasattr(me, 'polygons'):
        for p in me.polygons: p.use_smooth = True
    return o
def box(sx, sy, sz, loc, m, r=.03, rot=(0, 0, 0), parent=None, seg=3):
    me = bpy.data.meshes.new('box'); b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=(sx, sy, sz), verts=b.verts)
    if r: bmesh.ops.bevel(b, geom=b.edges[:] , offset=min(r, sx * .49, sy * .49, sz * .49), segments=seg, affect='EDGES', profile=.5)
    b.to_mesh(me); b.free(); o = obj('box', me, m, loc, rot, parent); w = o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
def ball(r, loc, m, sc=(1, 1, 1), rot=(0, 0, 0), parent=None, seg=40, cut=None):
    me = bpy.data.meshes.new('ball'); b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=seg, v_segments=seg // 2, radius=r)
    if cut: bmesh.ops.delete(b, geom=[v for v in b.verts if cut(v.co / r)], context='VERTS')
    b.to_mesh(me); b.free(); o = obj('ball', me, m, loc, rot, parent); o.scale = sc; return o
def cyl(r, h, loc, m, r2=None, rot=(0, 0, 0), parent=None, seg=40, bev=.01):
    me = bpy.data.meshes.new('cyl'); b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if bev: bmesh.ops.bevel(b, geom=[e for e in b.edges if e.calc_length() < r * .5 and all(abs(abs(v.co.z) - h / 2) < 1e-5 for v in e.verts)], offset=bev, segments=3, affect='EDGES', profile=.5)
    b.to_mesh(me); b.free(); o = obj('cyl', me, m, loc, rot, parent); o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
def lathe(pts, loc, m, parent=None, seg=40):
    me = bpy.data.meshes.new('lathe'); v, f = [], []
    for r, z in pts: v += [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z) for i in range(seg)]
    for k in range(len(pts) - 1):
        for i in range(seg): j = (i + 1) % seg; f.append((k * seg + i, k * seg + j, (k + 1) * seg + j, (k + 1) * seg + i))
    f += [tuple(range(seg))[::-1], tuple((len(pts) - 1) * seg + i for i in range(seg))]
    me.from_pydata(v, [], f); me.update(); o = obj('lathe', me, m, loc, parent=parent); b = o.modifiers.new('b', 'BEVEL'); b.width = .004; b.segments = 2; o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
def tube(pts, r, m, parent=None, r_end=None):
    c = bpy.data.curves.new('tube', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.resolution_u = 20; c.use_fill_caps = True
    s = c.splines.new('NURBS' if len(pts) > 2 else 'POLY'); s.points.add(len(pts) - 1)
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = 1 if r_end is None else 1 + (r_end / r - 1) * i / (len(pts) - 1)
    if len(pts) > 2: s.order_u = min(4, len(pts)); s.use_endpoint_u = True
    return obj('tube', c, m, parent=parent, smooth=False)
def text(t, size, loc, m, rot=(math.pi / 2, 0, 0), font='AlbertSans-800.ttf', ext=.02, parent=None, align='CENTER'):
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = size; c.extrude = ext; c.align_x = align; c.align_y = 'CENTER'; c.font = bpy.data.fonts.load(os.path.join(FONTS, font), check_existing=True)
    if ext: c.bevel_depth = ext * .15
    return obj('t', c, m, loc, rot, parent, False)
def empty(loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new('e', None); S.collection.objects.link(o); o.location = loc; o.parent = parent; return o
def area(loc, target, size, energy, col, size_y=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = energy; l.color = lin(col)[:3]; l.size = size
    if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    o = obj('light', l, None, loc, smooth=False); o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def kf(o, path, t, v, idx=-1):
    if idx < 0: setattr(o, path, v)
    else: getattr(o, path)[idx] = v
    o.keyframe_insert(path, index=idx, frame=t * FPS)
ease = lambda x: (lambda c: c * c * (3 - 2 * c))(max(0, min(1, x)))
prog = lambda t, a, b: max(0, min(1, (t - a) / (b - a)))
def keys(t, pts):
    if t <= pts[0][0]: return pts[0][1]
    for (a, u), (b, w) in zip(pts, pts[1:]):
        if t <= b: e = ease(prog(t, a, b)); return tuple(p + (q - p) * e for p, q in zip(u, w)) if isinstance(u, tuple) else u + (w - u) * e
    return pts[-1][1]

NAVY, VIOLET, PURPLE, CORAL, CLOUD = '#11112B', '#713DE8', '#B66CFA', '#FF906B', '#F7F5FF'
M = dict(wall=mat('wall', '#3B2F7A', .7), wallin=mat('wallin', '#E9DFF7', .8), wood=mat('wood', '#B9784E', .45, coat=.2), woodd=mat('woodd', '#7A4A33', .5), floor=mat('floor', '#8C5A40', .5, coat=.2),
         slab=mat('slab', '#2A2560', .55), pave=mat('pave', '#4A4390', .7), road=mat('road', '#1C1A44', .6), violet=mat('violet', '#8557EE', .38, coat=.4), purple=mat('purple', PURPLE, .35, coat=.4), coral=mat('coral', CORAL, .4, coat=.3),
         white=mat('white', '#F3EEFA', .45, coat=.2), navy=mat('navy', '#1B1A40', .4, coat=.3), metal=mat('metal', '#C9C5DD', .28, .9), dark=mat('dark', '#15132E', .4, coat=.4), skin=mat('skin', '#D99A72', .5, sss=.15), hair=mat('hair', '#1E1512', .55),
         gold=mat('gold', '#FFBE3D', .3, .35, emit=.3, coat=.5), paper=mat('paper', '#FBF8F2', .8), leaf=mat('leaf', '#3F8F6B', .6), leaf2=mat('leaf2', '#5DB38A', .6), kraft=mat('kraft', '#C99C6B', .8), glassg=mat('glassg', '#7E8F2A', .12, coat=1), lampon=mat('lampon', '#FFD9A0', .4, emit=9), signon=mat('signon', '#FFE9DC', .4, emit=5))

# ------------------------------------------------------------ the goods, as sold in the shop and on its website
def oil(loc, s=1, p=None):
    e = empty(loc, p); e.scale = (s,) * 3
    lathe([(.0, 0), (.085, 0), (.09, .015), (.09, .27), (.075, .32), (.034, .37), (.03, .46), (.034, .465)], (0, 0, 0), M['glassg'], e); cyl(.037, .07, (0, 0, .49), M['dark'], parent=e, bev=.006)
    lathe([(.0915, .07), (.0918, .07), (.0918, .23), (.0915, .23)], (0, 0, 0), M['paper'], e); ball(.026, (0, -.088, .165), M['leaf'], (1, .25, 1.5), (0, .5, 0), e, 20); ball(.02, (.026, -.088, .15), M['glassg'], (1, .3, 1.3), (0, -.4, 0), e, 20); return e
def coffee(loc, s=1, p=None, m='navy'):
    e = empty(loc, p); e.scale = (s,) * 3; me = bpy.data.meshes.new('bag'); w, d, h = .12, .065, .4
    v = [(-w, -d, 0), (w, -d, 0), (w, d, 0), (-w, d, 0), (-w * 1.04, -d * 1.12, h * .5), (w * 1.04, -d * 1.12, h * .5), (w * 1.04, d * 1.12, h * .5), (-w * 1.04, d * 1.12, h * .5), (-w, -.012, h * .9), (w, -.012, h * .9), (w, .012, h * .9), (-w, .012, h * .9), (-w, -.01, h), (w, -.01, h), (w, .01, h), (-w, .01, h)]
    f = [(3, 2, 1, 0)] + [(i * 4 + a, i * 4 + (a + 1) % 4, i * 4 + 4 + (a + 1) % 4, i * 4 + 4 + a) for i in range(3) for a in range(4)] + [(12, 13, 14, 15)]
    me.from_pydata(v, [], f); me.update(); o = obj('bag', me, M[m], parent=e); b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 3; o.modifiers.new('s', 'SUBSURF').render_levels = 2; o.modifiers['s'].subdivision_type = 'SIMPLE'
    box(.15, .008, .13, (0, -.071, .17), M['coral'], .004, (.02, 0, 0), e); ball(.03, (0, -.078, .175), M['woodd'], (.75, .3, 1.15), (0, .45, 0), e, 24); box(.2, .006, .012, (0, -.024, .345), M['white'], .002, parent=e); return e
def soap(loc, s=1, p=None):
    e = empty(loc, p); e.scale = (s,) * 3
    for i, (x, y, z, r) in enumerate([(0, 0, .045, .1), (.02, .0, .135, -.15), (-.01, 0, .225, .22)]):
        box(.2, .13, .085, (x, y, z), mat('soap%d' % i, ['#A8B58A', '#C9BE8E', '#9FB59A'][i], .65, sss=.2), .018, (0, 0, r), e); 
    box(.07, .15, .008, (-.01, 0, .271), M['paper'], .002, (0, 0, .22), e); return e
def candle(loc, s=1, p=None):
    e = empty(loc, p); e.scale = (s,) * 3; cyl(.095, .2, (0, 0, .1), mat('cera', '#EADFF9', .35, coat=.6), parent=e, bev=.012); cyl(.083, .01, (0, 0, .198), mat('wax', '#FFF3E2', .5, sss=.4), parent=e, bev=.002)
    cyl(.004, .04, (0, 0, .22), M['hair'], parent=e, seg=10, bev=0); ball(.016, (0, 0, .262), mat('flame', '#FFB347', .5, emit=14), (1, 1, 1.9), parent=e, seg=16); box(.09, .012, .07, (0, -.092, .1), M['violet'], .004, parent=e); return e
def jar(loc, s=1, p=None, c='#8A9A3C'):
    e = empty(loc, p); e.scale = (s,) * 3; cyl(.085, .2, (0, 0, .1), mat('jar' + c, c, .25, coat=1), parent=e, bev=.02); cyl(.09, .045, (0, 0, .22), M['gold'], parent=e, bev=.008); lathe([(.0865, .05), (.087, .05), (.087, .15), (.0865, .15)], (0, 0, 0), M['paper'], e); return e
def mug(loc, s=1, p=None):
    e = empty(loc, p); e.scale = (s,) * 3; m = mat('mug', '#F08B6A', .3, coat=.7)
    lathe([(0, 0), (.075, 0), (.09, .02), (.095, .19), (.086, .19), (.08, .03), (0, .025)], (0, 0, 0), m, e); tube([(.09, 0, .155), (.15, 0, .16), (.155, 0, .06), (.088, 0, .05)], .014, m, e); return e
GOODS = dict(oil=oil, coffee=coffee, soap=soap, candle=candle, jar=jar, mug=mug)

# ------------------------------------------------------------ the owner
def owner(loc, mood):
    R = empty(loc); sad = mood == 'worried'; body = empty((0, 0, 0), R); lean = .20 if sad else -.02
    if not sad: cyl(.262, .42, (0, -.02, .74), M['coral'], .235, parent=body, bev=.03); [cyl(.268, .012, (0, -.02, .56 + .0 * i), M['violet'], .266, parent=body, bev=0) for i in range(1)]
    t = ball(.3, (0, 0, .98), M['white'], (1.0, .72, 1.35), (lean, 0, 0), body); ball(.29, (0, -.035 if sad else -.03, .92), M['coral'], (.86, .74, 1.2) if sad else (1.0, .80, 1.22), (lean, 0, 0), body, cut=lambda c: c.y > .15 or c.z > .62 or (not sad and abs(c.x) > .74))
    for s in (-1, 1): tube([(s * .15, -.2 - lean * .35, 1.13), (s * .13, -.14 - lean * .5, 1.27), (s * .1, .02 - lean * .5, 1.36)], .018, M['coral'], body)
    H = empty((0, -.13 if sad else -.02, 1.56), body); h = .245
    ball(h, (0, 0, 0), M['skin'], (.95, .95, 1.06), parent=H, seg=56); cyl(.085, .16, (0, .03, -.24), M['skin'], parent=H)
    ball(h * 1.075, (0, .012, .018), M['hair'], (.97, .97, 1.06), parent=H, seg=72, cut=lambda c: c.z < (.52 if c.y < -.45 else .52 + (c.y + .45) * -1.15) and c.z < .98 and not (abs(c.x) > .86 and c.z > .05 and c.y > -.35))
    for x, y, z, r in [(-.1, -.12, .235, .075), (-.02, -.15, .25, .085), (.07, -.13, .24, .08), (.0, -.05, .265, .1), (.12, -.05, .215, .075)]: ball(r, (x, y, z), M['hair'], (1.15, 1, .72), parent=H, seg=24)
    ball(h * 1.055, (0, -.004, -.012), M['hair'], (.95, .97, 1.07), parent=H, seg=72, cut=lambda c: c.z > -.36 + max(0, abs(c.x) - .62) * 1.6 or c.y > .18)            # beard
    for s in (-1, 1):
        ball(.05, (s * .232, .01, -.01), M['skin'], (.55, .9, 1.2), parent=H, seg=24); ball(.05, (s * .04, -.225, -.082), M['hair'], (1.1, .6, .42), (0, s * .38, 0), H, 24)
        ball(.044, (s * .088, -.213, .028), M['white'], (1, .5, 1.05), parent=H, seg=28); 
        p = ball(.026, (s * .088 + (.004 if sad else 0), -.236, .016 if sad else .03), M['dark'], (1, .5, 1.1), parent=H, seg=24)
        lid = ball(.0475, (s * .088, -.2125, .029), M['skin'], (1.03, .56, 1.06), (.0, 0, 0), H, 36, cut=(lambda c: c.z < .12) if sad else (lambda c: c.z < .62)); LIDS.append(lid)
        tube([(s * .045, -.247, .098 + (.030 if sad else .012)), (s * .09, -.246, .105 + (.012 if sad else .022)), (s * .142, -.214, .098 - (.018 if sad else .004))], .0125, M['hair'], H)
    ball(.036, (0, -.252, -.035), M['skin'], (.85, .95, 1.05), parent=H, seg=28)
    z0, dz = (-.143, -.016) if sad else (-.135, .022)
    tube([(-.05, -.225, z0 + dz), (0, -.247, z0 - dz * .8), (.05, -.225, z0 + dz)], .0095, mat('lip', '#7E3B30', .5), H)
    def hand(p, r=(0, 0, 0), pr=body):
        e = empty(p, pr); e.rotation_euler = r; ball(.075, (0, 0, 0), M['skin'], (1, .62, 1.1), parent=e, seg=28)
        for i in range(4): tube([(-.05 + i * .033, -.005, .05), (-.052 + i * .035, -.02, .115 - abs(i - 1.4) * .008)], .018, M['skin'], e); ball(.018, (-.052 + i * .035, -.02, .115 - abs(i - 1.4) * .008), M['skin'], parent=e, seg=14)
        tube([(.055, -.005, -.02), (.1, -.03, .04)], .02, M['skin'], e); ball(.02, (.1, -.03, .04), M['skin'], parent=e, seg=14); return e
    def arm(sh, el, wr):
        tube([sh, tuple((a + b) / 2 for a, b in zip(sh, el)), el], .083, M['white'], body); ball(.083, el, M['white'], parent=body, seg=28); k = tuple(e + (w - e) * .42 for e, w in zip(el, wr)); tube([el, k], .08, M['white'], body); tube([k, wr], .052, M['skin'], body)
    if sad:
        arm((-.26, -.05, 1.22), (-.44, -.44, 1.06), (-.27, -.36, 1.38)); hand((-.235, -.315, 1.44), (-.1, .5, .3))
        arm((.26, -.05, 1.22), (.44, -.34, 1.07), (.14, -.6, 1.07)); hand((.08, -.63, 1.075), (-1.45, 0, .9)); H.rotation_euler = (.16, -.20, .06)
    else:
        arm((-.26, 0, 1.22), (-.45, -.18, 1.0), (-.24, -.42, 1.14)); hand((-.19, -.46, 1.18), (-.3, .3, .4))
        box(.13, .016, .25, (-.17, -.50, 1.30), M['dark'], .02, (-.3, 0, .15), body); box(.112, .004, .225, (-.171, -.512, 1.298), mat('phone', PURPLE, .3, emit=2.2), .012, (-.3, 0, .15), body)
        arm((.26, 0, 1.22), (.52, -.1, 1.12), (.55, -.24, 1.42)); W.append(hand((.555, -.25, 1.5), (-.15, .15, -.1))); H.rotation_euler = (.06, .05, -.08)
    return R, body, H
LIDS, W = [], []

# ------------------------------------------------------------ the shop
def shop():
    box(6.4, 6.2, .34, (0, -.55, -.21), M['slab'], .14, seg=5); box(6.0, 2.05, .05, (0, -2.4, -.02), M['pave'], .03)
    for i in range(-4, 5): box(.012, 2.05, .012, (i * .66, -2.4, .006), M['slab'], 0)
    for y in (-1.95, -2.65): box(6, .012, .012, (0, y, .006), M['slab'], 0)
    box(4.1, 3.0, .06, (0, 0, .02), M['floor'], .01)
    for i in range(-6, 7): box(.01, 2.9, .01, (i * .31, 0, .048), M['woodd'], 0)
    box(4.1, .14, 3.1, (0, 1.5, 1.55), M['wallin'], .02); box(.14, 3.1, 3.1, (-2.05, 0, 1.55), M['wall'], .03); box(.14, 3.1, 3.1, (2.05, 0, 1.55), M['wall'], .03)
    for s in (-1, 1): box(.02, 2.9, 3.0, (s * 1.97, 0, 1.52), M['wallin'], 0); box(.3, .2, 2.62, (s * 1.86, -1.52, 1.31), M['wall'], .04)
    box(4.4, 3.35, .16, (0, 0, 3.16), M['wall'], .05); box(4.3, .3, .92, (0, -1.56, 3.12), M['navy'], .06); box(4.42, .1, .08, (0, -1.66, 2.72), M['violet'], .02); box(4.42, .1, .06, (0, -1.68, 3.57), M['violet'], .02)
    text('SHOP', .62, (0, -1.74, 3.15), M['signon'], ext=.035)
    # awning: striped, scalloped
    n = 10; w = 4.3 / n
    for i in range(n):
        m = M['violet'] if i % 2 else M['white']; x = -2.15 + w * (i + .5); box(w * .995, .95, .035, (x, -1.99, 2.60), m, .008, (.30, 0, 0)); c = cyl(w * .4975, .03, (x, -2.44, 2.44), m, rot=(math.pi / 2, 0, 0), bev=.005)
    # shelves with goods
    for z in (.75, 1.35, 1.95):
        box(3.5, .42, .05, (0, 1.2, z), M['wood'], .012); x = -1.6
        while x < 1.62:
            k = rnd.choice(['oil', 'oil', 'coffee', 'jar', 'jar', 'soap', 'candle', 'mug'])
            if rnd.random() < .86: g = GOODS[k]((x, 1.12 + rnd.uniform(-.03, .03), z + .025), .92 if k in ('oil', 'coffee') else 1); g.rotation_euler = (0, 0, rnd.uniform(-.2, .2))
            x += .27 if k in ('oil', 'coffee', 'candle', 'jar') else .33
    for s in (-1, 1): box(.06, .42, 2.0, (s * 1.76, 1.2, 1.0), M['wood'], .015)
    # counter
    box(2.3, .62, .92, (.28, -.72, .5), M['violet'], .04); box(2.42, .74, .07, (.28, -.72, .985), M['wood'], .025)
    for i in range(7): box(.03, .02, .74, (-.62 + i * .3, -1.035, .48), M['purple'], .008)
    # till
    T = empty((.76, -.74, 1.02)); T.rotation_euler = (0, 0, -.30); box(.58, .46, .16, (0, 0, .09), M['navy'], .035, parent=T); box(.5, .3, .16, (0, .06, .24), M['navy'], .04, (-.25, 0, 0), T)
    box(.44, .045, .3, (0, .09, .48), M['dark'], .03, (-.2, 0, 0), T); global SCR; SCR = box(.395, .01, .255, (0, .064, .483), mat('scr', '#241F55', .3, emit=.9), .015, (-.2, 0, 0), T)
    global TXT; TXT = text('$38', .15, (0, .052, .485), mat('scrt', CORAL, .4, emit=5), (math.pi / 2 - .2, 0, 0), ext=.002, parent=T)
    for i in range(3):
        for j in range(4): box(.055, .04, .02, (-.13 + j * .085, -.075 + i * .062 - .02, .315 - (2 - i) * .017 - .012), M['purple'] if (i, j) != (0, 3) else M['coral'], .008, (-.25, 0, 0), T)
    global DRW; DRW = empty((0, 0, 0), T); box(.5, .42, .02, (0, -.0, .05), M['dark'], .005, parent=DRW); box(.54, .03, .11, (0, -.225, .09), M['metal'], .01, parent=DRW)
    for s in (-1, 1): box(.015, .42, .08, (s * .25, 0, .08), M['dark'], .003, parent=DRW)
    for i in range(4): coin((-.17 + i * .11, -.1, .07), parent=DRW)
    # papers
    for i, (x, y, r) in enumerate([(-.15, -.82, .3), (.02, -.78, -.12), (.2, -.86, .12), (-.52, -.9, -.4)]):
        box(.26, .36, .004, (x, y, 1.024 + i * .004), M['paper'], .001, (0, 0, r)); [box(.18 - .05 * (j % 3), .012, .002, (x + math.sin(r) * (.12 - j * .045) * -1, y + math.cos(r) * (.12 - j * .045), 1.0275 + i * .004), M['coral'] if j == 4 else M['pave'], 0, (0, 0, r)) for j in range(5)]
    # lamps in the ceiling, plants, a crate, the street lamp
    for x in (-.95, .35, 1.3): cyl(.006, .62, (x, -.35, 2.8), M['dark'], seg=8, bev=0); cyl(.17, .16, (x, -.35, 2.45), M['navy'], .05, bev=.01); ball(.075, (x, -.35, 2.38), M['lampon'], seg=20)
    for x, s in ((-1.72, 1.0), (1.76, .85)):
        cyl(.17 * s, .32 * s, (x, -2.05, .17 * s), M['coral'], .21 * s, bev=.015)
        for i in range(16): a = i * 2.4; r = .05 + .011 * i; ball(.13 * s, (x + math.cos(a) * r * s * 1.1, -2.05 + math.sin(a) * r * s * 1.1, (.42 + .032 * i) * s), M['leaf'] if i % 3 else M['leaf2'], (.55, .55, 1.2), (math.sin(a) * -.6, math.cos(a) * .6, 0), seg=18)
    global LAMP; cyl(.035, 2.7, (-2.72, -2.5, 1.35), M['dark'], .025); cyl(.13, .09, (-2.37, -2.5, 2.9), M['dark'], .06); LAMP = ball(.07, (-2.37, -2.5, 2.85), M['lampon'], seg=18); [setattr(o, 'hide_render', True) for o in S.objects if o.location.x < -2.3 and o.type == 'MESH' and o.dimensions.x < .3]
def coin(loc, rot=(0, 0, 0), parent=None, s=1):
    if 'coin' not in bpy.data.meshes:
        me = bpy.data.meshes.new('coin'); b = bmesh.new(); bmesh.ops.create_cone(b, cap_ends=True, segments=36, radius1=.062, radius2=.062, depth=.016)
        for f in [f for f in b.faces if len(f.verts) > 4]:
            r = bmesh.ops.inset_region(b, faces=[f], thickness=.01, depth=0); bmesh.ops.translate(b, vec=(0, 0, -.004 if f.normal.z > 0 else .004), verts=f.verts)
        b.to_mesh(me); b.free(); me.materials.append(M['gold']); [setattr(p, 'use_smooth', False) for p in me.polygons]
    o = bpy.data.objects.new('coin', bpy.data.meshes['coin']); S.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = (s,) * 3; o.parent = parent; return o

# ------------------------------------------------------------ render set-up
def setup(w=1080, h=1920):
    S.render.engine = 'CYCLES'; c = S.cycles; c.samples = SPP; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'FAST'; c.max_bounces = 3; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 2
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; S.render.use_persistent_data = True; S.render.film_transparent = True
    S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = w, h, int(SCALE * 100); S.render.fps = FPS; S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.exposure = 0
    S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.image_settings.compression = 15
    W_ = bpy.data.worlds.new('w'); S.world = W_; W_.use_nodes = True; W_.node_tree.nodes['Background'].inputs[0].default_value = lin('#3A2E86'); W_.node_tree.nodes['Background'].inputs[1].default_value = .32; return W_
def camera(lens=50):
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; o = obj('cam', c, None, smooth=False); S.camera = o; return o
def look(c, p, q, roll=0): c.location = p; c.rotation_euler = ((Vector(q) - Vector(p)).to_track_quat('-Z', 'Y') @ Euler((0, 0, roll)).to_quaternion()).to_euler()
def frames(n):
    f = opt('--frames', None)
    if f: return [int(v) for v in f.split(',')]
    a = int(opt('--from', '0')); return [i for i in range(a, int(opt('--to', str(n)))) if not os.path.exists(os.path.join(OUT, '%04d.png' % i))]
def shoot(n, update):
    t0 = time.time()
    for k, i in enumerate(frames(n)):
        S.frame_set(i); update(i / FPS); S.render.filepath = os.path.join(OUT, '%04d.png' % i); bpy.ops.render.render(write_still=True); print('FRAME', i, '%.1fs' % ((time.time() - t0) / (k + 1)), flush=True)
def emit(m, v): bpy.data.materials[m].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = v

if SHOT == 'story':
    shop(); R, body, H = owner((-.12, -.12, 0), 'worried'); world = setup(); cam = camera(52)
    inside = [area((-.9, -.9, 2.75), (-.2, -.2, 1), 1.0, 60, '#FFD2A0'), area((1.1, -.9, 2.75), (.6, 0, 1), 1.0, 46, '#FFC890'), area((0, .5, 2.9), (0, 1.2, 1.2), 2.4, 30, '#FFD9B0', .5)]
    face = area((-1.0, -2.6, 2.3), (-.15, -.4, 1.5), .8, 26, '#FFE2C8'); area((-5, 1.5, 4.5), (0, 0, 1.2), 2.5, 420, '#8E5BFF'); area((5.2, -1.5, 3.6), (0, -1, 1), 2.5, 210, '#FF906B'); key = area((-2.5, -8, 6), (0, -1, 1.2), 4, 260, '#A99BFF')
    glow = area((0, -1.72, 1.35), (0, -5, 1.0), 3.3, 0, '#A97BFF', 2.4)
    T = {k: v['start'] for k, v in TIMES.items()}; E = {k: v['end'] for k, v in TIMES.items()}
    # shutter: slats that unroll from the box over the door
    N = 27; hs = 2.62 / N; slats = [box(3.46, .035, hs * .93, (0, -1.5, 2.72), M['metal'], .012) for _ in range(N)]; lock = box(3.46, .07, .07, (0, -1.5, 2.72), M['violet'], .02)
    screen = box(3.40, .012, 2.56, (0, -1.535, 1.34), mat('screen', '#6C45E0', .3, emit=0), 0); SD, SU = T['why'] + .35, E['why'] - .35
    # coins: out of the drawer, over the counter, across the pavement and off the edge
    CO = []; c0, c1 = T['lira'] - .55, E['lira'] + .15
    for i in range(64):
        u = i / 63; CO.append(dict(o=coin((0, 0, -9), s=2.15), yaw=rnd.choice((-1, 1)) * rnd.uniform(.6, 1.05), t=c0 + (c1 - c0) * u ** .9 + rnd.uniform(-.04, .04), x=rnd.uniform(-1.5, 1.45), d=rnd.uniform(1.25, 1.75), s=rnd.uniform(5, 11) * rnd.choice((-1, 1)), h=rnd.uniform(.12, .42)))
    CAM = [(0, (1.0, -4.95, 1.84), (.27, -.4, 1.34)), (T['sales'] - .1, (.82, -4.55, 1.76), (.25, -.4, 1.37)), (E['sales'] + .1, (.66, -4.25, 1.72), (.22, -.4, 1.39)), (T['lira'] - .1, (2.6, -14.1, 3.9), (0, -1.1, .98)), (E['lira'] + .3, (1.8, -14.3, 3.4), (0, -1.1, .98)), (E['why'], (.7, -13.6, 2.4), (0, -1.2, 1.15)), (T['today'], (.25, -12.8, 2.0), (0, -1.4, 1.3)), (T['online'] + .25, (0, -8.9, 1.34), (0, -1.5, 1.34)), (12.6, (0, -8.6, 1.34), (0, -1.5, 1.34))]
    corners = {}
    def update(t):
        look(cam, keys(t, [(a, b) for a, b, _ in CAM]), keys(t, [(a, c) for a, _, c in CAM])); cam.data.dof.use_dof = t < 3.9; cam.data.dof.focus_distance = 3.3; cam.data.dof.aperture_fstop = 1.6
        sigh = math.sin(t * 2.1); H.rotation_euler = (.16 + .05 * ease(prog(t, .5, 1.6)) + .012 * sigh, -.20 + .015 * math.sin(t * 1.3), .06 - .10 * ease(prog(t, .9, 1.5)) + .10 * ease(prog(t, 2.3, 3.0))); body.location = (0, 0, -.012 * sigh); body.scale = (1, 1, 1 + .006 * sigh)
        bl = max(math.exp(-((t - b) / .055) ** 2) for b in (.75, 2.15, 3.9, 6.1)); [setattr(l, 'rotation_euler', (.95 * bl, 0, 0)) for l in LIDS]
        DRW.location = (0, -.17 - .10 * ease(prog(t, c0 - .2, c0 + .1)), 0)
        for c in CO:
            a = t - c['t']; o = c['o']
            if a < 0 or a > 2.6: o.location = (0, 0, -9); continue
            x0, y0, z0 = .68, -1.02, 1.16; k = min(1, a / .55); fx = c['x'] * .62; 
            if a < .55: o.location = (x0 + (fx - x0) * k, y0 - .75 * k, z0 + c['h'] * 4 * k * (1 - k) - (z0 - .145) * k * k); o.rotation_euler = (c['s'] * a, c['s'] * .7 * a, a * 3)
            else:
                b = (a - .55) / (c['d'] - .55); y = -1.75 - 1.95 * b; roll = b * 11 * (1 if c['yaw'] > 0 else -1); x = fx + (c['x'] - fx) * b; z = .145; tip = 0
                if y < -3.66: q = (y + 3.66) / -1.95 * (c['d'] - .55); z -= 4.9 * q * q; tip = q * c['s'] * .7
                o.location = (x, y, z); o.rotation_euler = (Euler((tip, 0, c['yaw'])).to_matrix() @ Euler((roll, 0, 0)).to_matrix() @ Euler((0, math.pi / 2, 0)).to_matrix()).to_euler()
        p = ease(prog(t, SD, SU)); 
        for i, s in enumerate(slats): s.location.z = min(2.72, 2.72 - (p * (N + 1.3) - i) * hs)
        lock.location.z = max(.09, 2.72 - (p * (N + 1.3)) * hs)
        off = 1 - .93 * ease(prog(t, SU - .5, SU + .1)); [setattr(l.data, 'energy', e * off) for l, e in zip(inside, (60, 46, 30))]; face.data.energy = 26 * off * (1 - ease(prog(t, 3.3, 4.6)) * .5); emit('lampon', 9 * off); emit('signon', 5 * off + .15)
        g = ease(prog(t, T['today'] - .12, T['today'] + .35)); f = 1 if g > .98 else g * (.6 + .4 * math.sin(t * 70)); emit('screen', .9 * f); screen.hide_render = g <= 0; glow.data.energy = 75 * f; world.node_tree.nodes['Background'].inputs[1].default_value = .32 - .12 * (1 - off) + .1 * f; emit('signon', 5 * off + .15 + 5 * f)
        bpy.context.view_layer.update(); mw = cam.matrix_world.inverted(); fr = cam.data.view_frame(scene=S); from bpy_extras.object_utils import world_to_camera_view as wc
        corners[round(t * FPS)] = [[round(v[0] * 1080, 2), round((1 - v[1]) * 1920, 2)] for v in (wc(S, cam, Vector((x, -1.542, z))) for x, z in ((-1.70, 2.62), (1.70, 2.62), (1.70, .06), (-1.70, .06)))]
    if '--corners' in A:
        for i in range(380): S.frame_set(i); update(i / FPS)
        json.dump([corners[i] for i in range(380)], open(os.path.join(HERE, '..', 'src', 'shutter.json'), 'w')); sys.exit()
    shoot(372, update)
elif SHOT == 'thrive':
    shop(); R, body, H = owner((-1.08, -2.35, .02), 'happy'); R.scale = (1.02,) * 3; TXT.data.body = '$'; setup(); cam = camera(52)
    for s in (-1, 1): cyl(.085, .62, (-1.08 + s * .13, -2.35, .36), M['navy'], bev=.02); ball(.12, (-1.08 + s * .135, -2.42, .08), M['dark'], (.85, 1.35, .7), seg=24)
    area((-.9, -.9, 2.75), (-.2, -.2, 1), 1.2, 85, '#FFD2A0'); area((1.1, -.9, 2.75), (.6, 0, 1), 1.2, 70, '#FFC890'); area((0, .5, 2.9), (0, 1.2, 1.2), 2.4, 45, '#FFD9B0', .5)
    area((-5, 1.5, 4.5), (0, 0, 1.2), 2.5, 460, '#8E5BFF'); area((5.2, -1.5, 3.6), (0, -1, 1), 2.5, 330, '#FF906B'); area((-2.5, -8, 6), (0, -1.5, 1.0), 3.5, 620, '#E3D9FF')
    # parcels on the counter and by the door
    for x, y, z, w, d, h, r in [(-1.62, -1.72, .2, .5, .42, .36, .1), (-1.6, -1.72, .53, .4, .36, .28, -.12), (-.3, -.75, 1.18, .42, .34, .3, .15), (.15, -.72, 1.13, .3, .28, .22, -.2)]:
        box(w, d, h, (x, y, z), M['kraft'], .012, (0, 0, r)); box(.07, d * 1.006, h * 1.006, (x, y, z), M['violet'], .008, (0, 0, r))
    ST = []; T0 = TIMES['help']['start'] - .25
    for c, n in enumerate((4, 7, 11, 16, 23)):
        for i in range(n): ST.append((coin((0, 0, -9), (0, 0, rnd.uniform(0, 6)), s=1.8), -.36 + c * .47 + rnd.uniform(-.008, .008), -2.75 + rnd.uniform(-.008, .008), .016 + .0315 * i + .0, .45 + c * .33 + i * .042))
    def update(t):
        a = prog(t, 0, 4.2); e = 1 - (1 - a) ** 2; look(cam, (3.0 - 2.7 * e, -17.4 + 2.4 * e, 3.6 - .9 * e), (.06, -1.3 - .1 * e, 1.14 - .02 * e))
        for o, x, y, z, s in ST:
            q = prog(t, s, s + .26); o.location = (x, y, -9 if t < s else z + 1.5 * (1 - q * q))
        H.rotation_euler = (.06 + .03 * math.sin(t * 3), .05, -.08 + .12 * math.sin(t * 1.2)); W[0].rotation_euler = (-.15, .15 + .32 * math.sin(t * 7.5), -.1); body.location = (0, 0, .012 * abs(math.sin(t * 3.7)))
        bl = max(math.exp(-((t - b) / .055) ** 2) for b in (.9, 2.6)); [setattr(l, 'rotation_euler', (.95 * bl, 0, 0)) for l in LIDS]
    shoot(126, update)
elif SHOT == 'products':
    setup(900, 900); S.render.resolution_percentage = 80; S.cycles.samples = 64; cam = camera(85); cam.data.sensor_fit = 'AUTO'
    area((-1.6, -1.8, 2.0), (0, 0, .2), 1.2, 110, '#FFF6F0'); area((1.9, -.6, 1.2), (0, 0, .2), 1, 46, '#FFC7B0'); area((-.6, 1.8, 1.6), (0, 0, .2), 1, 60, '#A98BFF'); S.world.node_tree.nodes['Background'].inputs[1].default_value = 1.1
    size = dict(oil=.52, coffee=.44, soap=.34, candle=.34, jar=.29, mug=.26)
    for k, f in GOODS.items():
        e = f((0, 0, 0), 1); e.rotation_euler = (0, 0, {'oil': 0, 'mug': -.5, 'coffee': .38, 'soap': .5}.get(k, .25)); h = size[k]; d = h * 3.6 + .25; look(cam, (0, -d * .97, h * .5 + d * .24), (0, 0, h * .47)); S.render.filepath = os.path.join(OUT, k + '.png'); bpy.ops.render.render(write_still=True); print('FRAME', k, flush=True)
        for o in [e] + list(e.children_recursive): bpy.data.objects.remove(o)
