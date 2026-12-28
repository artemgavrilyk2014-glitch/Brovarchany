"""blender -b -t 2 -P art/build.py"""
import bpy
import json
from pathlib import Path
from math import sin, cos, pi
from random import Random

root = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
rng = Random(77)
palette = {}
models = {}
verts, faces, paints = [], [], []
snow, charcoal, glass, trim = '8896ad','171923','172339','485265'
gold, light, blue = 'ff9b36','ffd592','4fbddd'
stone, brick = '3c4051','603931'

def solid(points, polygons, color):
    off=len(verts)
    verts.extend((x,-z,y) for x,y,z in points)
    for face in polygons:
        faces.append(tuple(i+off for i in face))
        paints.append(color)

def block(c,x,y,z,w,h,d,a=0):
    pts=[]
    for i in range(8):
        u=w*(.5 if i&1 else -.5)
        v=h*(.5 if i&2 else -.5)
        pts.append((x+u*cos(a)-v*sin(a),y+v*cos(a)+u*sin(a),z+d*(.5 if i&4 else -.5)))
    solid(pts,[(0,2,3,1),(4,5,7,6),(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3)],c)

def cone(c,x,y,z,r,top,h,n=10):
    pts=[(x+radius*cos(i*2*pi/n),Y,z+radius*sin(i*2*pi/n)) for radius,Y in [(r,y),(top,y+h)] for i in range(n)]
    solid(pts,[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]+[tuple(range(n)),tuple(reversed(range(n,2*n)))],c)

def bake(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.location=(len(models)%4*48,len(models)//4*48,0)
    colors=list(dict.fromkeys(paints))
    for c in colors:
        if c not in palette:
            mat=bpy.data.materials.new(c)
            mat.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
            palette[c]=mat
        mesh.materials.append(palette[c])
    for poly,c in zip(mesh.polygons,paints):
        poly.material_index=colors.index(c)
    mesh.calc_loop_triangles()
    positions=[round(v*100) for p in mesh.vertices for v in (p.co.x,p.co.z,-p.co.y)]
    triangles=[v for t in mesh.loop_triangles for v in (*t.vertices,t.material_index)]
    models[name]=[positions,[int(c,16) for c in colors],triangles]
    verts.clear()
    faces.clear()
    paints.clear()

def facade(w,y,h,z,spacing):
    for j in range(-w,w+1):
        x=j*spacing
        block(rng.choice(['b06536','db8a45','ecb967','81432a']),x,y,z,spacing-.09,h,.1)
        block(charcoal,x,y,z+.1,.055,h,.09)
        block(trim,x-spacing*.47,y,z+.1,.073,h,.16)
        block(snow,x,y-h*.5,z+.11,spacing,.08,.18)
        block(light,x,y+h*.37,z+.12,spacing*.67,.057,.1)
        for j in range(3):
            block("844724",x,y-h*(.13+.07*j),z+.08,spacing*.78,.048,.09)
        block(trim,x,y+h*.22,z+.1,spacing,.06,.1)
        block('452b23',x,y-h*.37,z+.13,spacing*.76,h*.23,.11)

block(stone,0,5,0,36,10,24)
block(snow,0,10,0,36.6,.4,24.6)
facade(10,2.5,4.8,12.05,1.6)
for s in [-1,1]:
    for i in range(10):
        block(blue,18.05*s,5,-11+i*2.4,.1,8,.06)
    for j in range(6):
        block('293c59',s*(7+j*1.85),7.5,12.16,1.78,4.8,.3)
    block(trim,s*6,3,14,.6,6,.6)
block(charcoal,0,7.6,12.5,16,4,.6)
block(blue,0,9.85,12.4,36,.13,.14)
block(blue,0,5.48,13.9,35,.1,.14)
block(snow,0,5.7,13.2,35,.32,1.8)
block(charcoal,0,5.15,14,15,.47,4)
for i in range(-6,7):
    block(light,i,4.9,15.6,.38,.07,.16)
bake('terminal')

for floors,name in [(6,'residence'),(12,'tower')]:
    h=floors*3
    block(stone,0,h/2,0,19,h,14)
    block(snow,0,h,0,19.8,.38,14.8)
    block(trim,2,h+1,0,6,2,4)
    for s in [-1,1]:
        block(brick,s*5,h/2,7.1,3.5,h,.24)
        for level in range(floors):
            y=1.65+3*level
            for j in range(4):
                c=rng.choice([glass,glass,'10131f','a15c32','ffd799','50638a'])
                block(c,s*(1.2+2.3*j),y,7.26,1.45,1.52,.09)
                block(charcoal,s*(1.2+2.3*j),y,7.35,.09,1.55,.1)
                block(snow,s*(1.2+2.3*j),y-.79,7.36,1.62,.11,.26)
                block(trim,s*(1.2+2.3*j),y+.41,7.34,1.48,.06,.12)
                block(rng.choice([glass,glass,'c68653','ffe1a1']),s*9.54,y,j*3.3-5,.13,1.48,1.7)
            block(trim,s*5,y-.68,7.75,3.6,.8,1.12)
            block(snow,s*5,y-.23,7.75,3.65,.1,1.23)
    block(charcoal,0,1.3,7.66,3.6,2.6,1.4)
    block(light,0,2.5,8.38,1.6,.1,.16)
    bake(name)

for name,accent in [('diner',gold),('shop',blue)]:
    block(brick if name=='diner' else stone,0,2.7,0,13,5.4,11)
    facade(3,1.95,3.4,5.54,1.7)
    block(charcoal,0,4.68,5.64,12.8,2,.3)
    for s in [-1,1]:
        block(accent,6.6*s,4.45,0,.1,.16,11.8)
        for i in range(5):
            block('d29055',6.52*s,1.94,2*i-4,.13,3.4,1.78)
        if name=='diner':
            block(snow,3.4*s,7,0,7.9,.4,12.2,-s*.39)
            for j in range(18):
                block(light,s*j*.4,8.15-j*.164,6.15,.11,.14,.12)
        else:
            block(snow,0,5.72,0,13.7,.24,11.9)
    block(accent,0,3.72,5.92,13.4,.16,.18)
    block(charcoal,0,3.41,6.21,13.5,.19,1.62)
    block(snow,0,3.57,6.21,13.6,.14,1.68)
    for i in range(-3,4):
        block(light,i*1.8,3.27,6.74,.62,.055,.26)
    bake(name)

block(stone,0,1.9,-9,15,3.8,6)
facade(4,1.9,3.3,-5.95,1.58)
block(snow,0,6.1,3,23,.6,12)
block(blue,0,5.73,3,23.1,.23,12.1)
for x in [-8,0,8]:
    block(trim,x,2.83,3,.63,5.66,.65)
    block(blue,x,.9,4,1.3,1.8,.8)
    block(light,x,1.55,4.42,.87,.45,.1)
    for z in [-1,7]:
        block(light,x,5.57,z,3,.1,.64)
bake('station')

for x in [-3,0,3]:
    block(charcoal,x,1.55,0,.12,3.1,.12)
block(glass,0,1.65,-.6,6,2.8,.09)
block(snow,0,3.1,0,6.5,.25,2.6)
block(light,0,2.92,.8,5.8,.07,.12)
block('784536',0,.65,.4,5,.2,.68)
for x in [-2,2]:
    block(charcoal,x,.32,.4,.12,.65,.43)
bake('shelter')

cone('382621',0,0,0,.24,.06,8)
for layer in range(9):
    base=1.18+layer*.94
    span=2.66-layer*.251
    for branch in range(8):
        a=branch*pi/4+layer*1.82
        radius=span*rng.uniform(.83,1.11)
        def point(length,side,h):
            return (radius*(length*cos(a)-side*sin(a)),base+span*h,radius*(length*sin(a)+side*cos(a)))
        drop=rng.uniform(-.28,-.1)
        solid([point(.02,0,.51),point(.65,.35,.08),point(1,0,drop),point(.65,-.35,.08),point(.58,0,-.15)],
              [(0,1,2),(0,2,3),(1,4,2),(3,2,4)],rng.choice(['142f32','122329','1e3e42']))
        solid([point(.03,0,.55),point(.58,.29,.17),point(.88,0,drop+.13),point(.58,-.29,.17),point(.48,0,.39)],
              [(0,1,4),(1,2,4),(2,3,4),(3,0,4)],rng.choice(['778ca6','b1c5dc','98aec2']))
cone('92a6b5',0,9.1,0,.56,.005,1.68)
bake('spruce')

for s in [-1,1]:
    block(stone,4.5*s,3,0,.78,6,.78)
    block(gold,4.5*s,2.9,0,.86,.12,.86)
    for j in range(6):
        block(trim,s*(5+j*1.3),1.1,0,.1,2.2,.1)
    block(trim,s*8,1.8,0,7,.14,.12)
block(charcoal,0,5.56,0,11.7,2.2,.9)
block(snow,0,6.78,0,12,.26,1)
bake('park')

for s in [-1,1]:
    block('414f66',s*10.2,14,0,2.1,38,3,s*.105)
    block(blue,s*11.27,14,1.54,.12,38,.07,s*.105)
    block(gold,s*8.2,33.15,0,.42,.38,.4)
    for j in range(1,8):
        for side in [-1,1]:
            y=31-j*1.18
            run=side*j*6
            length=(run*run+y*y)**.5
            points=[]
            for k in [0,1]:
                for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]:
                    points.append((s*(8.4+k)+u*.052,1+y*(1-k)+v*.05*run/length,k*run+v*.05*y/length))
            solid(points,[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],'8595b0')
block(trim,0,26,0,18,1.5,2.4)
bake('pylon')

bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Brovary.blend'),compress=True)
(root.parent/'www'/'city.js').write_text('const cityData='+json.dumps(models,separators=(',',':'))+'\n')
