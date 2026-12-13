"""Offline source for the three study covers. Tested with Blender 4.3.
Run from an empty output folder. Supply project, width and sample count.
Example: blender -b -P path/to/sculptures.py -- 0 1460 128
Projects: 0 Kliniq, 1 cp-binom, 2 Fortochka. Use 0 samples for SVG only.
The website loads the pre-rendered files and needs no Blender installation.
"""
import bpy, math, sys, os
from math import sin,cos,pi,radians,sqrt
from mathutils import Vector
folder=os.getcwd()
cnum,N,spp=map(int,sys.argv[-3:])
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES'
S.cycles.samples=spp
S.cycles.adaptive_threshold=.035
S.cycles.use_denoising=False
S.cycles.max_bounces=5
S.cycles.diffuse_bounces=2
S.cycles.glossy_bounces=4
S.cycles.sample_clamp_indirect=7
S.cycles.transparent_max_bounces=6
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - Medium High Contrast'
S.render.resolution_x=S.render.resolution_y=N
S.render.resolution_percentage=100
S.render.film_transparent=True
S.render.image_settings.file_format='PNG'
S.render.image_settings.color_mode='RGBA'
S.render.filepath=folder+'/case%d_%s.png'%(cnum,N)
S.world=bpy.data.worlds.new("Stage")
S.world.color=(.085,.09,.11)
tau=pi*2
white=(1,1,1); purple=(.34,.095,1); green=(.025,1,.54);blue=(.012,.07,.87)
def material(name,col,metal=0,rough=.27,glow=0,brush=0):
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 b=m.node_tree.nodes.get('Principled BSDF')
 b.inputs['Base Color'].default_value=(*col,1)
 b.inputs['Roughness'].default_value=rough
 b.inputs['Metallic'].default_value=metal
 if glow:
  b.inputs['Emission Color'].default_value=(*col,1)
  b.inputs['Emission Strength'].default_value=glow
 if brush:
  nodes=m.node_tree.nodes; links=m.node_tree.links
  noise=nodes.new("ShaderNodeTexNoise")
  noise.inputs['Scale'].default_value=brush
  noise.inputs['Detail'].default_value=1
  scale=nodes.new('ShaderNodeVectorMath');scale.operation='MULTIPLY';scale.inputs[1].default_value=(.05,1,1)
  tex=nodes.new('ShaderNodeTexCoord')
  links.new(tex.outputs['Object'],scale.inputs[0]);links.new(scale.outputs[0],noise.inputs[0])
  bump=nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.31;bump.inputs['Distance'].default_value=.002
  links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs[0],b.inputs['Normal'])
 return m
chrome=material('Bright chrome',(.74,.735,.71),1,.153)
titanium=material('Satin titanium',(.63,.63,.625),.94,.317,0,85)
steel=material('Steel',(.43,.45,.48),1,.2)
black=material('Basalt',(.046,.05,.058),.91,.222)
graphite=material('Anodized',(.011,.013,.017),.68,.22)
mint=material('Jade',(.003,.71,.37),.42,.19,.33)
lit=material('Seam',green,.04,.16,3)
uv=material('Spectral',(.27,.07,1),.59,.18,2.3)
paper=material('Paper',(.92,.9,.82),.03,.4)
cobalt=material('Ultramarine',(.013,.045,.67),.15,.34)
def mesh(name,verts,faces,mat,bevel=0,smooth=False):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
 ob=bpy.data.objects.new(name,me);S.collection.objects.link(ob)
 me.materials.append(mat)
 if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
 if bevel:
  mod=ob.modifiers.new('Machined','BEVEL')
  mod.width=bevel;mod.segments=5 if bevel>.025 else 3;mod.limit_method='ANGLE';mod.harden_normals=True
  norms=ob.modifiers.new('Light','WEIGHTED_NORMAL');norms.keep_sharp=True
 return ob
def curve(coords,r,mat,loop=False):
 cs=bpy.data.curves.new('Line','CURVE');cs.dimensions='3D';cs.bevel_depth=r;cs.bevel_resolution=3
 sp=cs.splines.new('POLY');sp.points.add(len(coords)-1);sp.use_cyclic_u=loop
 sp.points.foreach_set('co',[n for xyz in coords for n in (*xyz,1)])
 ob=bpy.data.objects.new('Line',cs);S.collection.objects.link(ob);ob.data.materials.append(mat);return ob
def light(pos,w,h,power,col=white,target=(0,0,0)):
 d=bpy.data.lights.new('Softbox','AREA');d.shape='RECTANGLE';d.energy=power;d.size=w;d.size_y=h;d.color=col
 ob=bpy.data.objects.new('Light',d);S.collection.objects.link(ob);ob.location=pos;ob.rotation_euler=(Vector(target)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
def ring(x,y,r,z,t,mat):
 return curve([(x+r*cos(a*tau/90),y+r*sin(a*tau/90),z) for a in range(90)],t,mat,True)
def slab(z,h,mat,w=.74,l=2.1,b=.035):
 path=[(l,w),(w,w),(w,l),(-w,l),(-w,w),(-l,w),(-l,-w),(-w,-w),(-w,-l),(w,-l),(w,-w),(l,-w)]
 verts=[(x,y,z+s*h/2) for s in [-1,1] for x,y in path]
 faces=[tuple(range(11,-1,-1)),tuple(range(12,24))]+[(i,(i+1)%12,(i+1)%12+12,i+12) for i in range(12)]
 return mesh('Lamella',verts,faces,mat,b)
def kliniq():
 for side in (-1,1):
  slab(side*1.12,.32,titanium,b=.078)
  slab(side*.953,.048,black,.7,2.06,.02)
  for i in range(6):
   z=side*(.4+i*.089)
   slab(z,.056,steel if i%2 else chrome,.733,2.082,.016)
   slab(z-side*.043,.042,graphite,.657,2.005,.014)
  slab(.32*side,.066,graphite,.69,2.04,.02)
  slab(.256*side,.028,lit,.65,2.02,.009)
 slab(0,.393,mint,.769,2.135,.045)
 for i in [-1,1]:slab(i*.153,.029,lit,.771,2.137,.009)
 for n in range(4):
  a=n*pi/2
  x,y=1.81*cos(a),1.81*sin(a)
  ring(x,y,.062,1.28,.009,black)
  ring(x,y,.043,1.28,.011,chrome)
  curve([(x+u*cos(a+.84),y+u*sin(a+.84),1.281) for u in (-.03,.03)],.008,graphite)
 for n in range(41):
  x=1.78-n*.089
  curve([(x,-.57,1.282),(x,-.57+(.124 if n%5==0 else .058),1.282)],.005,graphite)
 ring(0,0,.29,1.281,.006,black)
 for a in [0,pi/2]:
  curve([(u*cos(a),u*sin(a),1.282) for u in (-.44,.44)],.006,black)
 for n in range(3):ring(0,1.61,.215-.076*n,1.282,.012,graphite)
 light((-5,3.8,5),6,.9,119)
 light((4,2,0),1,7,640)
 light((.2,-4,4),2,6,195)
 light((-4,-1,1),1.2,6,510,(.79,.9,1))
 light((4.5,-4,-1),2,.35,150,green)
 light((-2,4,1),2,1.5,340,green)
 return (5.6,-9,9.25),.025
def binom():
 # One revolution, with a half-twist along the binding.
 for i in range(98):
  a=tau*i/98
  ca,sa=cos(a),sin(a); t=a*.5+.27
  def v(x,y,z):
   r=1.92+x*cos(t)-y*sin(t)
   return (r*ca-z*sa,r*sa+z*ca,x*sin(t)+y*cos(t)+.38*sin(a*2))
  pts=[v(x,y,z) for z in (-.015,.015) for x,y in [(-.76,-1.23),(-.76,1.23),(.76,1.23),(.76,-1.23)]]
  m=cobalt if i%24 in (0,1) else paper
  mesh("Page",pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,.008)
 light((-2,-5,9),5,4,1330)
 light((5,1,3),3,3,800,(.84,.89,1))
 light((-5,1,0),3,4,560,(.1,.19,1))
 light((1,5,-4),4,2,1430,(.44,.54,1))
 return (3,-9,10.5),-.7
def fortochka():
 for i in range(19):
  a=(i-9)/9
  tilt=a*.39
  r=1.65+.54*a*a
  def torus(t,d=0):
   u=(r+d)*cos(t)
   v=(r+d)*sin(t)
   return (u+.33*sin(a*2),v*cos(tilt),v*sin(tilt)+a*2.15)
  curve([torus(j*tau/192) for j in range(192)],.084,chrome if i not in (0,1,17,18) else black,True)
  if i%6==0 or i in (0,13,17,18):
   curve([torus(j*tau/192,-.081) for j in range(192)],.015,uv,True)
 light((-4,2,4),5,3,420)
 light((4,-2,5),1,7,440)
 light((1,5,-2),2,5,780,purple)
 light((-2,-5,.5),1.2,6,610,(.81,.8,1))
 light((.1,0,0),1.4,1.4,60,(.22,.045,1))
 light((5,3,-3),6,4,290,(.44,.32,1))
 return (5,-2,10),1.29
pos,roll=[kliniq,binom,fortochka][cnum]()
cam=bpy.data.cameras.new('Camera');cam.type='ORTHO'
ob=bpy.data.objects.new('Camera',cam)
S.collection.objects.link(ob);S.camera=ob
ob.location=pos
ob.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
ob.rotation_euler.rotate_axis('Z',roll)
bpy.context.view_layer.update()
R=ob.matrix_world.to_3x3();inv=R.inverted()
cloud=[inv@Vector(v.co) for obj in S.objects if obj.type=='MESH' for v in obj.data.vertices]+[inv@Vector(v.co.xyz) for obj in S.objects if obj.type=='CURVE' for sp in obj.data.splines for v in sp.points]
box=[(min(q[d] for q in cloud),max(q[d] for q in cloud)) for d in (0,1)]
ob.location+=R@Vector((sum(box[0])*.5,sum(box[1])*.5,0))
cam.ortho_scale=max(y-x for x,y in box)*1.1
S.render.threads_mode='FIXED';S.render.threads=8
# Technical drawing from exactly the same camera as the hero.
def project(v):
 x,y,z=inv@(Vector(v)-ob.location)
 return (720+1440*x/cam.ortho_scale,720-1440*y/cam.ortho_scale)
lineColor=['#76ffc7','#ffffff','#c3adff'][cnum]
svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1440" viewBox="0 0 1440 1440" fill="none" stroke="'+lineColor+'" stroke-linejoin="round">']
def path(xyz,thick,alpha,closed=True):
 svg.append('<path d="M'+' '.join('%.1f,%.1f'%project(v) for v in xyz)+('Z' if closed else '')+'" stroke-width="'+str(thick)+'" stroke-opacity="'+str(alpha)+'"/>')
for obj in S.objects:
 if obj.type=='MESH':
  vv=[v.co for v in obj.data.vertices];n=len(vv)//2
  if cnum==0:
   path(vv[:n],1.7,.54);path(vv[n:],2.8,.87)
   for a,b in zip(vv[:n],vv[n:]):path([a,b],1.5,.51,False)
  if cnum==1:path(vv[n:],1.8,.76)
 if obj.type=='CURVE':
  sp=obj.data.splines[0]
  pts=[v.co.xyz for v in sp.points]
  if cnum==0:path(pts,2.5,.85,sp.use_cyclic_u)
  elif obj.data.bevel_depth>.02:
   path(pts,2.6,.89)
   for u in (-1,1):
    center=sum(pts,Vector())/len(pts)
    path([v+(v-center).normalized()*.072*u for v in pts],1.2,.51)
   for j in range(0,len(pts),8):
    v=pts[j];n=(v-center).normalized()
    path([v+n*.072,v-n*.072],1.3,.52,False)
svg.append('</svg>')
open(folder+'/lines%d.svg'%cnum,'w').write(''.join(svg))
if spp:bpy.ops.render.render(write_still=True)
