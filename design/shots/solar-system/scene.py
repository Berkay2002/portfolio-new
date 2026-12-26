"""A solar system built and moved by the add-on itself (public/downloads/SolarSystem.zip), filmed in Blender 5.3.
unzip public/downloads/SolarSystem.zip into <addon>, then:
blender -b --factory-startup -P design/shots/solar-system/scene.py -- <addon> <out folder> <width> <first frame> <last frame> [step]
The add-on makes the planets and runs its simulation, with its own textures. Set here: the sizes (its own field), light, stars and camera."""
import bpy, math, os, random, sys, types
addon, out, width, first, last, *step = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
code = open(os.path.join(addon, 'Solar_System.py')).read()
where = 'bpy.utils.user_resource("SCRIPTS") + "\\\\addons"'
assert where in code
mod = types.ModuleType('solar'); sys.modules['solar'] = mod
exec(compile(code.replace(where, repr(addon)), 'Solar_System.py', 'exec'), mod.__dict__) # it looks for its pictures the Windows way
mod.register()
S = bpy.context.scene
SIZE = dict(Mercury=5, Venus=9, Earth=11, Mars=8, Jupiter=26)
for i, (name, size) in enumerate(SIZE.items()):
    preset = mod.planetPresets[i]; it = S.my_list.add()
    it.name, it.aphelion, it.mass, it.initialVelocity, it.radius = name, preset[1], preset[4], preset[5], size
S.my_list[4].aphelion = 470 # Jupiter nearer than it is, or it is out of the picture
S.sim_time = 2
class Op: # what the two buttons call
    def report(self, *a): pass
mod.CreatePlanets.invoke(Op(), bpy.context, None)
mod.SimulateSystem.invoke(Op(), bpy.context, None)

it_r = {i.name: i.aphelion for i in S.my_list}
objs = bpy.data.collections['Solar System'].objects
for o in objs:
    m = o.modifiers.new('round', 'SUBSURF'); m.render_levels = 3; m.levels = 0
    if o.name == 'Sun': o.visible_shadow = False; o.active_material.node_tree.nodes['Emission'].inputs['Strength'].default_value = 3.1; continue
    b = o.active_material.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .9; b.inputs['Specular IOR Level'].default_value = .15
    dim = min(1, (it_r[o.name] / 230) ** 2) # one exposure for all: the inner planets would burn out and the outer ones go dark
    if dim < 1:
        t = o.active_material.node_tree; mix = t.nodes.new('ShaderNodeVectorMath'); mix.operation = 'SCALE'; mix.inputs['Scale'].default_value = dim
        t.links.new(b.inputs['Base Color'].links[0].from_socket, mix.inputs[0]); t.links.new(mix.outputs[0], b.inputs['Base Color'])
    o.rotation_euler = (math.radians(12), 0, math.radians(200))
# The simulation starts them in a row. Turned about the sun, each starts somewhere of its own.
START = dict(Mercury=200, Venus=-60, Earth=-118, Mars=-85, Jupiter=62)
for name, deg in START.items():
    e = bpy.data.objects.new('turn ' + name, None); S.collection.objects.link(e); e.rotation_euler.z = math.radians(deg); bpy.data.objects[name].parent = e

light = bpy.data.lights.new('sunlight', 'POINT'); light.energy = 1.5e7; light.color = (1, .93, .82); light.shadow_soft_size = 20
S.collection.objects.link(bpy.data.objects.new('sunlight', light))
fill = bpy.data.lights.new('fill', 'SUN'); fill.energy = .3; fill.color = (.5, .65, 1); fo = bpy.data.objects.new('fill', fill); fo.rotation_euler = (math.radians(70), 0, math.radians(35)); S.collection.objects.link(fo) # so that the night sides are not holes
random.seed(7)
import numpy as np
star = bpy.data.meshes.new('stars'); v, f = [], []
for i in range(5200):
    z = random.uniform(-1, 1); a = random.uniform(0, math.tau); r = math.sqrt(1 - z * z); d = np.array([r * math.cos(a), r * math.sin(a), z]) * 4000
    s = 4000 * .00030 * (1 + 2.2 * random.random() ** 9); u = np.cross(d, (0, 0, 1) if abs(z) < .9 else (1, 0, 0)); u = u / np.linalg.norm(u) * s; w = np.cross(d, u); w = w / np.linalg.norm(w) * s
    k = len(v); v += [tuple(d + math.cos(t) * u + math.sin(t) * w) for t in np.linspace(0, math.tau, 8, endpoint=False)]; f.append(tuple(range(k, k + 8)))
star.from_pydata(v, [], f); so = bpy.data.objects.new('stars', star); S.collection.objects.link(so)
sm = bpy.data.materials.new('star'); sm.use_nodes = True; n = sm.node_tree.nodes; n.clear(); e = n.new('ShaderNodeEmission'); e.inputs['Strength'].default_value = 3; e.inputs['Color'].default_value = (.85, .9, 1, 1); o = n.new('ShaderNodeOutputMaterial'); sm.node_tree.links.new(e.outputs[0], o.inputs[0]); star.materials.append(sm)
W = bpy.data.worlds.new('space'); S.world = W; W.use_nodes = True; W.node_tree.nodes['Background'].inputs[0].default_value = (.0035, .006, .02, 1)

cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); S.collection.objects.link(co); S.camera = co
co.location = (62, -350, 74); cam.lens = 38; cam.clip_end = 9000
from mathutils import Vector
co.rotation_euler = (Vector((66, 0, 4)) - co.location).to_track_quat('-Z', 'Y').to_euler()

g = bpy.data.node_groups.new('glow', 'CompositorNodeTree'); S.compositing_node_group = g
g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
rl, gl, go = g.nodes.new('CompositorNodeRLayers'), g.nodes.new('CompositorNodeGlare'), g.nodes.new('NodeGroupOutput')
def put(node, name, value):
    try: node.inputs[name].default_value = value
    except Exception as x: print('no', name, x, [i.name for i in node.inputs])
put(gl, 'Type', 'Bloom'); put(gl, 'Quality', 'High'); put(gl, 'Threshold', 1.0); put(gl, 'Strength', .9); put(gl, 'Size', .62)
g.links.new(rl.outputs['Image'], gl.inputs['Image']); g.links.new(gl.outputs['Image'], go.inputs[0])

S.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [i.identifier for i in S.render.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
S.eevee.taa_render_samples = 32
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = int(width), int(width) * 9 // 16, 100
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
S.render.image_settings.file_format = 'PNG'
if out.endswith('.blend'): bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=out); sys.exit() # to render elsewhere: blender -b x.blend -o //f/##### -s 0 -e 540 -a
for i in range(int(first), int(last) + 1, int(step[0]) if step else 1):
    S.frame_set(i); S.render.filepath = os.path.join(out, f'{i:05d}.png'); bpy.ops.render.render(write_still=True)
