"""Generate the right-hand grip in millimetres. Mirror in the game for the left."""
import bpy
import json
from pathlib import Path
from math import sin, cos
from mathutils import Vector

root = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)

def ellipsoid(center, size, tilt=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, location=center)
    part = bpy.context.object
    part.scale = size
    part.rotation_euler.z = tilt

def link(a,b,r):
    p,q = Vector(a),Vector(b)
    ellipsoid((p+q)*.5,(r,r,(q-p).length*.5+r*.7))
    bpy.context.object.rotation_euler = (q-p).to_track_quat('Z','Y').to_euler()

ellipsoid((18,-13,12),(21,43,23),-.19)
ellipsoid((15,-35,24),(24,27,21),-.21)
ellipsoid((16,-53,34),(22,32,19),-.04)
ellipsoid((5,5,21),(24,28,13),-.21)
for k in range(4):
    y=26-16*k
    r=[8.8,8.9,8.2,7.4][k]
    x=5*k
    points=[(x+7,y-16,22),(x+16,y,10),(x+13,y+1,-12),(x-5,y,-24),(x-19,y-4,-15)]
    for i in range(4):
        link(points[i],points[i+1],r-.3*i)
    ellipsoid(points[1],(10,9,10))
link((6,-24,27),(-17,1,26),12)
link((-17,1,26),(-22,24,15),10)
link((-22,24,15),(-17,34,4),9)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.join()
hand=bpy.context.object
hand.name='Grip'
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
hand.data.remesh_voxel_size=1.6
bpy.ops.object.voxel_remesh()
smooth=hand.modifiers.new('Blend','SMOOTH')
smooth.factor=.65
smooth.iterations=8
bpy.ops.object.modifier_apply(modifier=smooth.name)
dec=hand.modifiers.new('Mobile','DECIMATE')
dec.ratio=min(1,2200/len(hand.data.polygons))
bpy.ops.object.modifier_apply(modifier=dec.name)
hand.data.calc_loop_triangles()
vertices=[round(v*10) for p in hand.data.vertices for v in p.co]
indices=[j for tri in hand.data.loop_triangles for j in tri.vertices]
(root.parent/'www'/'grip.js').write_text('const gripData='+json.dumps([vertices,indices],separators=(',',':'))+'\n')
