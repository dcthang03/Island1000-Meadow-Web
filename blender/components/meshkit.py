"""Model in lot coordinates. XY grows toward the viewer. Flip Y once for Blender."""
import bpy
from math import sin, cos, tau, pi, sqrt
from mathutils import Vector
from contextlib import contextmanager
from collections import defaultdict

groups = {}
section = 'Structure'
origin = (0, 0, 0)
turn = 0
axes = [(1, 0), (0, -1), (-1, 0), (0, 1)]


def world(p):
    x, y, z = p
    a, b = axes[turn]
    return (origin[0] + a*x - b*y, origin[1] + b*x + a*y, origin[2] + z)


@contextmanager
def local(x, y, z=0, side=0):
    global origin, turn
    old = origin, turn
    origin, turn = world((x, y, z)), (turn + side) % 4
    try:
        yield
    finally:
        origin, turn = old


@contextmanager
def group(title):
    global section
    old, section = section, title
    try:
        yield
    finally:
        section = old


def mesh(name, mat, verts, faces, bevel=0, smooth=False):
    key = (section, name, bevel, smooth)
    vs, fs, indices, slots = groups.setdefault(key, ([], [], [], {}))
    start = len(vs)
    vs.extend((x, -y, z) for x, y, z in map(world, verts))
    idx = slots.setdefault(mat, len(slots))
    for face in faces:
        fs.append(tuple(start+i for i in reversed(face)))
        indices.append(idx)


def flush(materials):
    collections = {}
    for (title, name, bevel, smooth), (verts, faces, indices, slots) in groups.items():
        if title not in collections:
            col = bpy.data.collections.new(title)
            bpy.context.scene.collection.children.link(col)
            collections[title] = col
        data = bpy.data.meshes.new(name)
        data.from_pydata(verts, [], faces)
        for mat in slots:
            data.materials.append(materials[mat])
        if len(slots) > 1:
            data.polygons.foreach_set('material_index', indices)
        if smooth:
            data.shade_smooth()
        data.update()
        obj = bpy.data.objects.new(name, data)
        collections[title].objects.link(obj)
        if bevel:
            mod = obj.modifiers.new('Rounded arris', 'BEVEL')
            mod.width, mod.segments, mod.harden_normals = bevel, 2, True
    groups.clear()


def solid(name, mat, lower, upper, bevel=0, smooth=False):
    n = len(lower)
    faces = [tuple(reversed(range(n))), tuple(range(n, 2*n))]
    for i in range(n):
        j = (i+1) % n
        faces.append((i, j, n+j, n+i))
    mesh(name, mat, lower+upper, faces, bevel, smooth)


def box(name, mat, x, y, z, w, d, h, bevel=0):
    # Centre in plan, bottom in elevation.
    a, b, c, e = x-w/2, y-d/2, x+w/2, y+d/2
    xy = [(a,b), (c,b), (c,e), (a,e)]
    solid(name, mat, [(i,j,z) for i,j in xy], [(i,j,z+h) for i,j in xy], bevel)


def profile(name, mat, pts, y, depth, bevel=0):
    # CCW profile in XZ. Its normal points to negative Y.
    solid(name, mat, [(x,y+depth/2,z) for x,z in pts],
          [(x,y-depth/2,z) for x,z in pts], bevel)


def rod(name, mat, p, q, r, end=None, n=10, smooth=False):
    v = (Vector(q)-Vector(p)).normalized()
    a = v.orthogonal().normalized()
    b = v.cross(a)
    unit = [a*cos(i*tau/n)+b*sin(i*tau/n) for i in range(n)]
    def ring(o, radius):
        return [Vector(o)+radius*u for u in unit]
    solid(name, mat, ring(p,r), ring(q,r if end is None else end), smooth=smooth)


def cyl(name, mat, x, y, z, r, h, end=None, n=24):
    rod(name, mat, (x,y,z), (x,y,z+h), r, end, n)


def chain(name, mat, pts, r, n=8):
    for a,b in zip(pts, pts[1:]):
        rod(name, mat, a, b, r, n=n)


def oval(name, mat, x, y, z, w, d, h, n=10):
    # Radii, not diameters.
    verts = [(x,y,z-h)]
    fs = []
    rows = n//2
    for j in range(1, rows):
        t = pi*j/rows
        for i in range(n):
            u = tau*i/n
            verts.append((x+w*cos(u)*sin(t), y+d*sin(u)*sin(t), z-h*cos(t)))
            a, b = 1+(j-1)*n+i, 1+(j-1)*n+(i+1)%n
            fs.append((0,b,a) if j == 1 else (a-n,b-n,b,a))
    top = len(verts)
    verts.append((x,y,z+h))
    for i in range(n):
        fs.append((top,top-n+i,top-n+(i+1)%n))
    mesh(name,mat,verts,fs,smooth=True)
