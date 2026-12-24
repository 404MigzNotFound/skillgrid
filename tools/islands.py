"""Author Skillgrid's orthographic game boards with Blender 4.3.
Run from the repository root: blender -b -t 6 -P tools/islands.py -- cyber 1800 20
Optional arguments set width, sample count and tier index (0 to 3). Play and deployment use only WebP.
"""
import bpy, bmesh, math, random, sys
from math import sin, cos, pi, atan2
from mathutils import Vector
from pathlib import Path

args = sys.argv[sys.argv.index('--')+1:]
region = 'cyber' if args[0]=='objects' else args[0]
size = int(args[1]) if len(args)>1 else 1760
seed = ['cyber','net','trade','ai','sail'].index(region)
tier = int(args[3]) if len(args)>3 else 0
random.seed(721 + seed+117*tier)
pick,rand=random.choice,random.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples = int(args[2]) if len(args)>2 else 48
scene.cycles.use_denoising=False
scene.cycles.max_bounces=2
scene.cycles.diffuse_bounces=1
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.041
scene.cycles.sample_clamp_indirect=2
scene.render.film_transparent=True
scene.render.resolution_x=size
scene.render.resolution_y=int(size*.8)
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.quality=89
scene.render.image_settings.color_mode='RGBA'
scene.render.filepath=str(Path('site/islands',region+('-'+str(tier) if tier else '')+'.webp').resolve())
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.world=bpy.data.worlds.new('Bay')
scene.world.use_nodes=True
sky=scene.world.node_tree.nodes['Background'].inputs
sky[0].default_value=(.74,.86,1,1)
sky[1].default_value=1.06

def add(name,data,xyz):
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.location=xyz
    return obj

key=bpy.data.lights.new('Sun','SUN')
key.energy=4.1
key.angle=.125
key.color=(1,.88,.70)
sun=add('Evening',key,(0,0,16))
sun.rotation_euler=Vector((.36,.7,-1)).to_track_quat('-Z','Y').to_euler()
lens=bpy.data.cameras.new('Atlas')
lens.type='ORTHO'
lens.ortho_scale=25 if region!='sail' else 4
cam=add('Atlas',lens,(25,-25,25.38 if region!='sail' else 22))
cam.rotation_euler=(Vector((0,0,1.55 if region!='sail' else 1.2))-cam.location).to_track_quat('-Z','Y').to_euler()
scene.camera=cam
mats={}
def mat(c):
    if c not in mats:
        m=bpy.data.materials.new(c)
        m.use_nodes=True
        nodes=m.node_tree.nodes
        bs=nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=tuple((int(c[k:k+2],16)/255)**2.2 for k in (0,2,4))+(1,)
        bs.inputs['Roughness'].default_value=.71
        bs.inputs['Specular IOR Level'].default_value=.23
        mats[c]=m
    return mats[c]

cache={}
def shape(kind,pos,dims,c,rot=(0,0,0),bevel=0,n=16,ratio=1,smooth=False):
    key=(kind,c,n,round(ratio,4),smooth,bevel,dims if bevel else ())
    if key not in cache:
        bm=bmesh.new()
        if kind=='box':
            bmesh.ops.create_cube(bm,size=1)
        elif kind=='round':
            bmesh.ops.create_icosphere(bm,subdivisions=n,radius=1)
        elif kind=='cone':
            bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=n,radius1=1,radius2=ratio,depth=1)
        if bevel:
            bmesh.ops.scale(bm,vec=Vector(dims),verts=bm.verts[:])
            bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bevel,segments=2,affect='EDGES')
        mesh=bpy.data.meshes.new(kind)
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(mat(c))
        if smooth:
            for poly in mesh.polygons:poly.use_smooth=True
        cache[key]=mesh
    ob=add(kind,cache[key],pos)
    if not bevel:ob.scale=dims
    ob.rotation_euler=rot
    return ob

def box(x,y,z,w,d,h,c,b=0,r=0,tilt=0):
    return shape('box',(x,y,z),(w,d,h),c,(tilt,0,r),b)

def ball(x,y,z,s,c,n=2,soft=True):
    return shape('round',(x,y,z),s if type(s)==tuple else (s,s,s),c,n=n,smooth=soft)

def tube(x,y,z,r,h,c,top=None,n=24,rot=(0,0,0)):
    return shape('cone',(x,y,z),(r,r,h),c,rot,n=n,ratio=1 if top is None else top/r)

def stick(p,q,r,c,n=8):
    a,b=Vector(p),Vector(q)
    return tube(*((a+b)*.5),r,(a-b).length,c,n=n,rot=(b-a).to_track_quat('Z','Y').to_euler())

def ring(x,y,z,r,thick,c):
    for i in range(24):
        a,b=i*pi/12,(i+1)*pi/12
        stick((x+r*cos(a),y+r*sin(a),z),(x+r*cos(b),y+r*sin(b),z),thick,c)

ivory='fff0cf'
brick=['d94e31','386f9e','db642c','7563ab','d34722'][seed]
tile=['ad3223','315974','ae3f2d','51417d','9d3833'][seed]
navy='283d45'
dark='3e4340'
wood='804b30'
glass='315661'
brass='ffb128'
leaf=[['518445','73983d','357353','8aa431'],['357968','5a9862','428968'],['7f9440','b6953b','588349'],['568874','73ad5b','44855a'],[]][seed]
lawn=['97b953','85bc67','afbd5d','93bd65','84b25b'][seed]
sand='e4c898'
stone='baa787'
pine='1e604b'
if tier==1:
    leaf=['669253','c68375','90b45e','e69498']
    lawn='a7bd67'
elif tier==2:
    leaf=['dca129','b34b1f','ae7926','dc5f29']
    lawn='b5aa5c'
elif tier==3:
    leaf=['528777','789ba1','e7f1e1']
    lawn='e4ede6'
    pine='36605c'
    sand='cfc8b2'
    sky[0].default_value=(.84,.88,1,1)
    key.color=(1,.93,.84)

def tree(x,y,z,s,fir=False):
    tube(x,y,z+s*.37,s*.062,s*.74,wood,s*.035,8)
    if fir:
        for i,col in enumerate([pine,'297458','418953']):
            tube(x,y,z+s*(.52+i*.218),s*(.34-.046*i),.63*s,col,0,10)
        return
    col=pick(leaf)
    for dx,dy,dz,r in [(-.17,.04,.77,.35),(.18,0,.74,.35),(0,-.15,.94,.36)]:
        stick((x,y,z+.28*s),(x+s*dx,y+s*dy,z+s*dz),.031*s,wood)
        ball(x+s*dx,y+s*dy,z+dz*s,(s*r,s*r,s*r*1.24),col)

def fence(x,y,x1,y1,z=.2):
    n=max(1,int(math.hypot(x-x1,y-y1)/.84))
    for i in range(n+1):
        a,b=x+(x1-x)*i/n,y+(y1-y)*i/n
        box(a,b,z+.25,.09,.09,.5,wood)
        box(a,b,z+.52,.12,.12,.08,ivory)
    for h in [.22,.42]:
        stick((x,y,z+h),(x1,y1,z+h),.037,wood)

def grass(x,y,z,s):
    for _ in range(6):
        ball(x+rand(-.23,.23)*s,y+rand(-.15,.15)*s,z+.19*s,rand(.16,.32)*s,pick(leaf))
    for _ in range(5):
        ball(x+rand(-.28,.28)*s,y+rand(-.21,.21)*s,z+.41*s,.066*s,pick([ivory,brass,brick]))

def flag(x,y,z,s=1):
    tube(x,y,z+s,.038*s,2*s,navy)
    ball(x,y,z+2*s,.08*s,brass)
    for k in range(9):
        box(x+(.09+k*.123)*s,y+.08*s*sin(k*.64),z+1.66*s,.14*s,.055*s,(.51-.05*k)*s,brick)

def house(x,y,z,w,d,h,col=ivory,roof=brick):
    box(x,y,z+h/2,w,d,h,col,.035)
    box(x,y,z+.13,w+.1,d+.1,.25,stone,.015)
    for i in range(1,3):
        box(x,y,z+h*i/2,w+.1,d+.1,.092,'fae3b9')
    # gables with individual tiles and ridge seam
    a=d*.34
    for k in range(1,17):
        box(x,y,z+h+a*k/16,w,d*(17-k)/16,a/15,col)
    for side in [-1,1]:
        for k in range(6):
            t=(k+.5)/6
            box(x,y+side*t*(d*.5+.19),z+h+a*(1-t)+.038,w+.4,(d+.38)*.116,.145,roof,.022,tilt=-side*atan2(a,d*.5+.19))
    stick((x-w*.5-.26,y,z+h+a+.13),(x+w*.5+.26,y,z+h+a+.13),.095,roof)
    box(x-w*.27,y+.22*d,z+h+a*.8,.36,.4,1,brick,.025)
    box(x-w*.27,y+.22*d,z+h+a*.8+.52,.44,.47,.12,ivory)
    for side in [0,1]:
        width=w if side==0 else d
        def panel(pos,v,ww,hh,color,b=.05):
            if side==0: box(x+pos,y-d/2-b*.5,z+v,ww,b,hh,color)
            else: box(x+w/2+b*.5,y+pos,z+v,b,ww,hh,color)
        for j in [-1,0,1]:
            u=width*.314*j
            for v in [.32,.77] if h>2.15 else [.53]:
                hh=h*(.257 if h>2.15 else .34)
                if j==0 and side==0 and v<.6:
                    panel(0,.55,.59,1.1,wood,.13)
                    panel(0,.84,.4,.24,glass,.16)
                    continue
                panel(u,v*h,.49,hh+.1,wood)
                panel(u,v*h,.38,hh,glass,.075)
                panel(u,v*h,.032,hh,ivory,.085)
                panel(u,v*h-hh*.52,.55,.068,ivory,.13)
    box(x,y-d*.5-.25,z+.078,.98,.45,.156,stone)
    if region=='trade':
        for k in range(11):
            box(x+(k-5)*w/11,y-d/2-.24,z+h*.5,w/11,.59,.08,ivory if k%2 else brick,tilt=.26)

def lighthouse(x,y,z):
    tube(x,y,z+.14,1.51,.28,stone)
    tube(x,y,z+.36,1.31,.27,navy)
    for i in range(5):
        tube(x,y,z+.49+.88*(i+.5),1.106-i*.086,.882,ivory if i%2==0 else brick,1.106-(i+1)*.086,32)
        if i%2==0:
            for a in [-pi*.5,0]:
                box(x+(1.06-i*.085)*cos(a),y+(1.06-i*.085)*sin(a),z+.98+.88*i,.10,.26,.46,navy,r=a)
    tube(x,y,z+4.94,.8,.3,navy,1.21,32)
    tube(x,y,z+5.14,1.21,.12,ivory,n=32)
    tube(x,y,z+5.76,.64,1.18,'ffc744',n=12)
    for k in range(12):
        a=k*pi/6
        for r,h in [(1.14,.49),(.64,1.12)]:
            tube(x+r*cos(a),y+r*sin(a),z+5.17+h/2,.034,h,navy)
    for v in [5.4,5.66]:ring(x,y,z+v,1.14,.034,navy)
    tube(x,y,z+6.36,.83,.14,navy)
    tube(x,y,z+6.76,.85,.72,brick,.11)
    tube(x,y,z+7.25,.044,.45,brass)
    ball(x,y,z+7.52,.108,brass)

def quay():
    # Raised sea wall, tiled walks, four planted blocks.
    box(0,0,-.26,15.9,15.9,.82,stone,.29)
    box(0,0,.075,15.78,15.78,.23,sand,.108)
    for i in range(19):
        p=(i-9)*.809
        for x,y in [(p,-7.82),(7.82,p),(-7.82,p),(p,7.82)]:
            color=pick(['cec2a1','d8caaa','e3cfb0'])
            box(x,y,-.18,.795 if x==p else .45,.795 if y==p else .45,.65,color,.04)
            box(x,y,.178,.797 if x==p else .52,.797 if y==p else .52,.136,ivory,.022)
    for i in range(-10,11):
        for j in range(-10,11):
            if abs(i)>1 and abs(j)>1:continue
            box(i*.715,j*.715,.168,.708,.708,.134,pick(['dec39c','f4dbaf','edd3a6','e2c69e']),.016)
    for x,y in [(-4.34,-4.34),(4.34,4.34),(-4.34,4.34),(4.34,-4.34)]:
        box(x,y,.161,6.25,6.25,.21,lawn,.105)
        for _ in range(62):
            a,b=rand(-2.9,2.9),rand(-2.9,2.9)
            if abs(a)<2.18 and abs(b)<2.18:continue
            tube(x+a,y+b,.334,.048,rand(.12,.24),pick([lawn,'668e39','cad861']),0,4)
    # Mooring
    for i in range(12):
        box(-2.1,-7.96-i*.255,-.029,1.76,.242,.175,pick(['b46e39','ba7745','bc8550']),.02)
    for x in [-2.9,-1.3]:
        for y in [-8,-9.36,-10.75]:
            tube(x,y,-.13,.104,.99,wood)
            tube(x,y,.325,.117,.1,ivory)
    for x,y in [(-7,-7),(-7,7),(7,7),(7,-7),(-5.5,-7.6),(7.63,1.7),(7.6,-3.6)]:
        tube(x,y,.45,.15,.48,navy)
        tube(x,y,.69,.21,.073,brass)
    for i in range(2):
        for j in range(2):
            box(-3.7+i*.62,-7+j*.65,.547,.61,.6,.61,'b97e47',.036)
            box(-3.7+i*.62,-7.31+j*.65,.54,.52,.04,.068,wood)
    # Fountain
    for z,r,h,c in [(.31,1.26,.17,stone),(.447,1.13,.17,ivory),(.538,.95,.035,'57ccc2'),(.74,.214,.45,stone),(1.04,.57,.18,ivory),(1.2,.185,.19,stone)]:
        tube(0,0,z,r,h,c,n=12)
    ball(0,0,1.48,.22,brass)
    for x,y in [(-1.42,-1.48),(-1.42,1.42),(1.42,1.42),(1.42,-1.42),(-6.9,.97),(-.9,6.9),(6.9,-.97),(.97,-6.9)]:
        tube(x,y,1,.042,1.5,navy)
        tube(x,y,1.86,.14,.3,'ffdf83',.18,6)
        tube(x,y,2.075,.24,.16,navy,.006,6)
        tube(x,y,.426,.1,.36,navy,.076)
    for x in [-5.4,4.1]:
        for y in [-.96,.96]:
            box(x,y,.59,1.45,.39,.082,wood,.018)
            for a in [-.51,.51]:
                box(x+a,y,.383,.09,.29,.38,navy)
    for x,y,h in [(-7.1,6.6,2.9),(-5.5,6.88,3.55),(-7,4.6,3.1),(-6.94,3.1,2.1),(-7,-1.9,2.1),(-7,-3.18,2.6),(-6.8,-5.4,2.95),(-5.9,-6.61,1.98),(-4.9,-6.56,1.73),(-1.92,-2.0,1.46),(-1.9,6.98,2.26),(1.87,6.88,2.96),(3.06,7,2.33),(6.92,6.83,3.31),(6.99,5.24,2.6),(6.97,3.86,1.79),(6.75,1.67,2.02),(6.8,-1.85,1.9),(6.78,-3.27,2.6),(6.86,-5.11,1.76),(6.39,-6.6,1.83),(2.22,-6.77,1.59)]:
        tree(x,y,.25,h,pick([True,True,False]))
    for x,y in [(-6.9,1.75),(-2.3,1.8),(1.86,4.6),(1.95,3),(4.93,1.76),(5.83,6.59),(5.23,-6.88),(4.2,-6.88),(-1.82,-6.97),(-1.58,-3.41),(3.6,-1.7),(2.33,-1.72),(-7.11,-4.6)]:
        grass(x,y,.28,rand(.9,1.35))
    fence(-7.3,-7.16,-4.38,-7.16)
    fence(7.25,1.45,7.25,7.12)
    fence(7.25,-2.31,7.25,-6.42)
    fence(1.64,-7.27,5.98,-7.27)
    fence(-6.92,7.32,-1.7,7.32)

def keep(x,y,z):
    box(x,y,z+1.1,3.7,3.55,2.2,'d5bc94',.08)
    box(x,y,z+2.23,3.76,3.58,.18,ivory)
    box(x,y-1.78,z+.68,1,.14,1.37,wood,.05)
    for i in [-1,1]:
        for j in [-1,1]:
            a,b=x+i*1.64,y+j*1.55
            tube(a,b,z+1.59,.6,3.18,ivory,n=12)
            tube(a,b,z+2.97,.67,.21,stone,n=12)
            tube(a,b,z+3.21,.72,.19,navy,n=12)
            tube(a,b,z+3.94,.79,1.45,tile,.045,12)
            ball(a,b,z+4.68,.077,brass)
            for dx,dy in [(0,-.58),(.58,0)]:
                box(a+dx,b+dy,z+2.4,.12,.14,.48,navy)
    for i in range(4):
        box(x+1.84,y+(i-1.5)*.61,z+2.47,.31,.36,.44,ivory)
        box(x+(i-1.5)*.61,y-1.76,z+2.47,.36,.31,.44,ivory)
    box(x,y,z+2.65,1.69,1.77,2.13,sand)
    shape('cone',(x,y,z+4.3),(1.57,1.57,1.52),brick,(0,0,pi/4),n=4,ratio=.021)
    flag(x,y,z+4.93,.7)

def observatory(x,y,z):
    tube(x,y,z+.17,2.34,.34,stone)
    tube(x,y,z+1.23,2,1.94,ivory,n=32)
    for i in range(16):
        a=i*pi/8
        box(x+1.98*cos(a),y+1.98*sin(a),z+1.45,.09,.35,.76,glass,r=a)
    tube(x,y,z+2.22,2.16,.25,brass,n=32)
    ball(x,y,z+2.31,(2.07,2.07,2.06),brick,n=4)
    for t in [-.12,.12]:
        for k in range(16):
            def p(i):return (x+2.1*sin(i*pi/16)*t,y+2.1*cos(i*pi/16),z+2.31+2.1*sin(i*pi/16))
            stick(p(k),p(k+1),.064,ivory)
    stick((x,y,z+2.77),(x+.36,y-2.17,z+4.19),.47,navy,16)
    stick((x+.36,y-2.15,z+4.18),(x+.38,y-2.28,z+4.29),.55,brass,16)

def aerial(x,y,z,scale):
    def pt(i,j,k):
        w=1.23-k*.173
        return x+i*w*scale,y+j*w*scale,z+k*scale
    for i in [-1,1]:
        for j in [-1,1]:
            for k in range(5):
                c=ivory if k%2 else brick
                stick(pt(i,j,k),pt(i,j,k+1),.09*scale,c)
                stick(pt(i,j,k),pt(-i,j,k+1),.046*scale,c)
                stick(pt(i,j,k),pt(i,-j,k+1),.046*scale,c)
                stick(pt(i,j,k),pt(-i,j,k),.044*scale,c)
                stick(pt(i,j,k),pt(i,-j,k),.044*scale,c)
    tube(x,y,z+5*scale,.99*scale,.29*scale,navy)
    tube(x,y,z+5.47*scale,.76*scale,.68*scale,glass)
    tube(x,y,z+5.87*scale,.91*scale,.16*scale,brick)
    tube(x,y,z+6.78*scale,.075*scale,1.82*scale,ivory)
    ball(x,y,z+7.72*scale,.149*scale,'ff5126')
    for h in [6.1,6.4,6.7]:tube(x,y,z+h*scale,.28*scale,.071*scale,navy)

def greenhouse(x,y,z):
    box(x,y,z+.21,4.05,3.27,.42,stone,.04)
    box(x,y,z+1.13,3.95,3.1,1.48,'66a79c')
    tube(x,y,z+1.87,1.55,3.94,'75c3aa',rot=(0,pi/2,0))
    for i in range(7):
        a=x-1.98+i*.66
        for j in [-1,1]:box(a,y+j*1.55,z+1.2,.095,.09,1.7,ivory)
        for k in range(12):
            def at(j): return (a,y+1.59*cos(j*pi/12),z+1.87+1.59*sin(j*pi/12))
            stick(at(k),at(k+1),.061,ivory)
    for h in [1.24,1.85]:box(x,y-1.56,z+h,4.13,.091,.103,ivory)
    box(x+2,y,z+1.09,.11,1.1,1.8,wood)
    for i in [-1,1]:box(x+2.09,y+i*.245,z+1.31,.13,.36,1.02,glass)

def pier(x,y,z):
    for i,c in enumerate([brick,'2b8980',brass]):
        u,v=x+.15*(i==2),y+(i-1)*1.2
        box(u,v,z+.55,2.8,1.14,1.1,c,.024)
        for j in range(11):
            box(u+(j-5)*.235,v,z+1.11,.084,1.11,.043,c)
            box(u+(j-5)*.235,v-.57,z+.55,.084,.037,1,c)
        for j in [-1,1]:box(u+1.414,v+j*.21,z+.56,.052,.042,.92,ivory)
    for a in [-1,1]:
        stick((x+1.12,y+a*1.16,z),(x+.6,y,z+4.26),.15,brass)
        stick((x-.52,y+a*1.16,z),(x+.6,y,z+4.26),.15,brass)
    box(x+.6,y,z+4.26,.43,6.22,.31,brass)
    box(x+.6,y+2.41,z+4.21,1.07,.99,.98,navy)
    box(x+.6,y,z+4.96,.25,.25,1.74,brass)
    stick((x+.6,y,z+5.74),(x+.6,y-3,z+4.34),.037,navy)
    stick((x+.6,y,z+5.74),(x+.6,y+2.42,z+4.34),.037,navy)
    stick((x+.6,y-2.88,z+4.13),(x+.6,y-2.88,z+2.02),.033,navy)

def sail():
    for h,r,c in [(.02,.81,navy),(.125,.91,brick),(.231,.96,ivory),(.255,.82,wood)]:
        ball(0,0,h,(1.42*r,.61*r,.154),c,3)
    tube(0,0,1.47,.036,2.24,wood)
    flag(0,0,2.45,.27)
    for i in [-1,1]:
        a=2.46 if i<0 else 2.22
        # Ribs of a billowing canvas sail
        for k in range(46):
            u=(k+.5)/46
            w=(1-u)*1.16
            box(i*(.06+w*.5),.17*sin(pi*u),.54+u*(a-.54),w,.075,(a-.54)/44,
                brick if i==1 and k in range(5,10) else ivory)
    stick((-1.28,0,.51),(1.23,0,.51),.049,wood)

def props():
    lens.ortho_scale=4.5
    cam.location=(13,-30,18)
    cam.rotation_euler=(Vector((0,0,1.42))-cam.location).to_track_quat('-Z','Y').to_euler()
    def render(name):
        scene.render.filepath=str(Path('site/islands',name+'.webp').resolve())
        bpy.ops.render.render(write_still=True)
        for ob in list(scene.objects):
            if ob.type=='MESH':bpy.data.objects.remove(ob,do_unlink=True)
    for x in [-.71,.71]:tube(x,0,1.75,.186,.978,navy)
    for i in range(16):
        def arc(k):return (.71*cos(k*pi/16),0,2.23+.71*sin(k*pi/16))
        stick(arc(i),arc(i+1),.19,navy,16)
        ball(*arc(i),.19,navy)
    box(0,0,.92,2.29,1.06,1.64,'ffac19',.19)
    tube(0,-.544,1.08,.223,.075,'49382d',rot=(pi/2,0,0))
    box(0,-.553,.806,.231,.086,.421,'49382d',.032)
    render('lock')
    box(0,0,1.35,3.13,.32,2,'fff4ce',.12)
    for x in [-1.43,1.43]:
        stick((x,-.169,2.19),(0,-.169,1.21),.054,'b58a5b')
    ball(0,-.2,1.23,(.331,.107,.331),brick,3)
    render('mail')
    ring(-.887,0,.75,.585,.22,brass)
    box(.72,0,.75,2.17,.38,.29,brass,.071)
    for i in [.65,1.47]:box(i,-.246,.75,.33,.81,.29,brass,.063)
    render('key')
    box(0,0,1.34,3.16,.26,2.05,'357983',.117)
    box(0,-.148,1.25,2.87,.067,1.44,ivory,.023)
    ball(-.79,-.206,1.49,(.284,.07,.284),brick)
    ball(-.79,-.209,.904,(.472,.07,.274),brick)
    for index in range(3):box(.57,-.198,1.61-.34*index,1.19-.16*index,.052,.143,navy,.018)
    box(0,0,2.54,.498,.387,.614,brass,.054)
    render('pass')
    box(0,0,1.65,2.94,.93,2.12,'e9c691',.17)
    box(0,-.47,1.7,2.53,.27,1.58,navy,.127)
    stick((-.88,-.64,2.06),(-.5,-.64,1.77),.077,'9ed5a4')
    stick((-.5,-.64,1.77),(-.88,-.64,1.49),.077,'9ed5a4')
    box(.214,-.66,1.46,.809,.068,.134,ivory)
    box(0,0,.42,2.93,1.29,.52,ivory,.105)
    box(0,-1.104,.24,2.91,.752,.268,'e6bd86',.056)
    for i in range(10):box((i-4.5)*.262,-1.104,.41,.22,.49,.11,ivory,.03)
    render('screen')
    for i,c in enumerate([brick,'48817e','4474a4']):
        z=.56+i*.85
        box(0,0,z,2.55,1.98,.66,c,.11)
        for j in [-1,0,1]:ball(.64+.221*j,-1,z,.071,ivory)
        for j in range(5):box(-1+.171*j,-1,z,.078,.06,.29,navy)
    render('server')
    for i,j in [(-.65,4),(.68,7)]:
        for k in range(j):
            tube(i,-.54*i,.31+k*.292,.773,.281,'e69321')
            tube(i,-.54*i,.382+k*.292,.79,.082,'ffd650')
    render('coins')
    for i,h in enumerate([1.18,1.86,2.91]):
        box((i-1)*1.027,0,h/2,.886,1.01,h,[brick,brass,'27877e'][i],.085)
    render('bars')
    ball(0,0,1.52,1.33,'4282a0',4)
    for z in [-.71,0,.71]:ring(0,0,z+1.52,(1.34**2-z**2)**.5,.035,ivory)
    for t in range(4):
        for k in range(24):
            def lat(j):return (1.34*cos(t*pi/4)*cos(j*pi/12),1.34*sin(t*pi/4)*cos(j*pi/12),1.52+1.34*sin(j*pi/12))
            stick(lat(k),lat(k+1),.033,ivory)
    render('globe')
    for i,c in enumerate(['407976',brick,brass]):
        z=.56+i*.688
        box(0,0,z,2.51,2,.648,c,.077,r=i*.11)
        box(.17,-.04,z,2.32,2,.378,ivory,r=i*.11)
    render('books')
    for point,c in [((0,0,1.36),'9e72c9'),((-1,0,2.49),'ef9a50'),((1,0,2.24),'3d8482'),((-.799,-.443,.54),'4e79ac'),((1,.47,.76),brick)]:
        ball(*point,.484,c,3)
        if point[0]:stick((0,0,1.36),point,.129,navy)
    render('model')
    for i in [-1,1]:
        for j in range(5):
            box(1.39*i,(j-2)*.47,.747,.52,.21,.29,brass)
            box((j-2)*.47,1.39*i,.747,.21,.52,.29,brass)
    box(0,0,.91,2.72,2.72,.766,navy,.13)
    box(0,0,1.41,2.09,2.09,.266,'9067b3',.104)
    for x in [-.38,.38]:
        for y in [-.38,.38]:box(x,y,1.59,.65,.65,.151,'d0b1f1',.038)
    render('chip')

if args[0]=='objects':
    props()
elif region=='sail':
    sail()
else:
    quay()
    # Beacon, hilltop, far coast and dockyard are separate lesson anchors.
    box(-4.26,-4.13,.42,4.48,4.35,.49,'b7aa83',.2)
    box(-4.26,-4.13,.69,4.52,4.35,.17,lawn,.078)
    for i in range(5):
        box(-1.35-i*.17,-4.11,.301+i*.108,.22,1.35,.14,sand)
    flag(1.73,-4.28,.27)
    for x,y in [(-6,-2.6),(-5.8,-4.7),(-3.8,-5.74),(-2.47,-3),(-2.44,-5.4)]:grass(x,y,.77,1)
    if tier:
        # Different coastlines as the route proceeds through the seasons.
        order=(seed+tier)%4
        left=[keep,greenhouse,lighthouse,observatory][order]
        left(-4.26,-4.13,.77)
        if tier==3:keep(-4.06,4.24,.27)
        elif tier==2:aerial(-4.08,4.31,.27,.77)
        else:house(-4.08,4.26,.27,3.75,3.35,2.36,'ffda97','498178')
        [greenhouse,observatory,pier,keep][order](4.24,4.17,.27)
        if tier==2:greenhouse(4.03,-4.05,.27)
        else:house(4.03,-4.05,.27,3.4,3.1,1.99,ivory,brick)
    elif region=='cyber':
        lighthouse(-4.26,-4.13,.77)
        house(-3.95,4.58,.27,3.93,3.31,2.74,ivory,'466d72')
        aerial(4.26,4.34,.27,.76)
        house(4.03,-4.04,.27,3.34,2.88,1.93)
        tube(4,-4,2.85,.69,1.65,ivory,n=8)
        tube(4,-4,3.64,.87,.13,navy,n=8)
        tube(4,-4,4.08,.86,.83,brick,.011,8)
        flag(4,-4,4.48,.58)
    elif region=='net':
        aerial(-4.26,-4.13,.77,.94)
        observatory(-3.93,4.25,.27)
        house(4.15,4.27,.27,3.71,3.23,2.74)
        house(4.03,-4.04,.27,3.4,2.62,1.44,'f2b252','b85432')
    elif region=='trade':
        pier(-4.26,-4.13,.77)
        house(-4,4.32,.27,3.76,3.31,2.92,'ffd274','276e69')
        lighthouse(4.2,4.15,.27)
        house(4,-4.08,.27,3.87,2.81,1.66,ivory,'be4934')
    elif region=='ai':
        observatory(-4.26,-4.13,.77)
        greenhouse(-4,4.08,.27)
        keep(4.24,4.17,.27)
        house(4,-4.09,.27,3.41,2.81,1.95,ivory,'35887c')
    for x,y in [(-2.76,1.72),(-1.95,2.15),(2.04,5.75),(1.98,-5.52),(5.93,-1.9)]:
        tree(x,y,.25,rand(1.31,1.77))
    # Small expedition crew
    for x,y,c in [(2.13,.22,brick),(2.8,-.16,brass),(-.4,-3.21,navy),(-2.29,.24,'259075'),(.27,3.06,brick)]:
        for t in [-1,1]:box(x+.089*t,y,.405,.118,.159,.347,navy)
        tube(x,y,.76,.209,.413,c,.166,10)
        ball(x,y,1.115,.211,'c98653')
        tube(x,y,1.237,.258,.048,c)
        ball(x,y,1.24,(.2,.2,.113),c)
if args[0]!='objects':bpy.ops.render.render(write_still=True)
