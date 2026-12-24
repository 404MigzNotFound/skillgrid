import {iso,tau} from './drawing.js'

const glass='#2466a0',ink='#172859',white='#eefaff',aqua='#6ffffc',pink='#ff76ee'
const {sin,cos}=Math
const buildings=['inference spire','robotics lab','neural hologram','processor core']
export const cityKind=i=>buildings[i]

function base(d,r){
 d.drum(0,0,r,r,10,ink)
 d.drum(0,-10,r,r,5,aqua)
 d.drum(0,-15,r,r-4,8,white,glass)
 d.ellipse(0,-23,r-11,(r-11)*.4,ink,'#c4ffff',2)
}

// Each floor shifts over the one below it. The offset of the roof
// antenna and its light is taken from the very same curve.
const atrium=i=>[21*sin(i*.46),6*cos(i*.46)-27-i*11]
function tower(d){
 base(d,72)
 d.c.scale(1,.8)
 for(let i=0;i<13;i++){
  const [x,y]=atrium(i),r=35+6*cos(i*.51)
  d.drum(x,y,r,r,10,'#2e65ae')
  for(let j=-3;j<=3;j++){
   const a=j*.36
   const u=x+r*sin(a),v=y+r*.4*cos(a)
   d.line([[u,v-1],[u,v-10]],(j+i)%4?aqua:pink,2)
  }
  d.drum(x,y-9,r+3,r+3,3,white)
 }
 const [x,y]=atrium(12)
 d.drum(x,y-11,27,27,6,ink,aqua)
 d.drum(x,y-17,21,11,14,'#afc8ed')
 d.drum(x,y-29,3,2,31,ink)
 d.orb(x,y-60,4,4,'#ff74eb')
}

function robot(d){
 const {orb,ellipse,drum,beam}=d
 base(d,69)
 drum(0,-21,32,23,36,'#e4f0ff')
 drum(0,-51,34,30,8,ink,aqua)
 for(const s of [-1,1]){
  beam([s*29,-45],[s*54,-29],12,glass)
  orb(s*54,-29,15,17,'#dcf2ff')
  ellipse(s*54,-29,7,8,ink,aqua,2)
 }
 orb(0,-100,68,58,'#edf6ff')
 for(const s of [-1,1]){
  orb(s*62,-102,12,22,'#3c5096')
  ellipse(s*67,-102,6,14,aqua)
 }
 ellipse(-8,-96,47,32,ink,aqua,3)
 ellipse(-9,-109,34,12,'#486fa94a')
 d.line([[-15,-80],[-10,-77],[-5,-80]],aqua,2.5)
 beam([14,-153],[21,-180],4,glass)
 orb(21,-181,7,7,'#fe6ecd')
}

// Two lobes of a projected neural graph. Bake the mesh, only pulse
// individual vertices and sweep one plane across it on the idle clock.
const neurons=[]
for(const s of [-1,1])for(let row=0;row<5;row++)for(let col=0;col<4;col++){
 const a=(col+.46)*.31
 const width=[33,55,64,53,31][row]
 neurons.push([s*(5+a*width*.86),-165+row*23+cos(col*2+row)*6])
}
function brain(d){
 base(d,74)
 for(const r of [24,42,58])d.ellipse(0,-23,r,r*.4,null,aqua,1.7)
 d.face([[-15,-23],[-58,-131],[58,-131],[15,-23]],d.gradient(0,-23,0,-131,'#5cffff75','#507bff1c'))
 d.glow(0,-115,107,89,'#5d64ffd1')
 for(const [i,[x,y]] of neurons.entries()){
  for(const step of [1,4,5]){
   const other=neurons[i+step]
   if(!other||Math.sign(x)!==Math.sign(other[0])||Math.abs(other[0]-x)>31)continue
   d.line([[x,y],other],i%3?'#71f8ff':'#ffa9ff',1.7)
  }
 }
 for(const [i,[x,y]] of neurons.entries())d.orb(x,y,4,4,i%4===2?'#ff83df':'#78fbff')
}

function processor(d){
 const {box,plane,line,ellipse}=d
 box(-48,-46,96,92,0,18,white,true)
 box(-45,-43,90,86,18,12,ink,true)
 for(let i=-4;i<=4;i++)for(const s of [-1,1]){
  box(i*9,s*41-7,4,16,25,7,aqua)
  box(s*41-7,i*9,16,4,25,7,'#ffc98a')
 }
 box(-35,-35,70,70,29,12,glass,true)
 plane(-31,-31,62,62,41,ink,aqua,2.5)
 for(const x of [-49,49]){
  d.drum(x,-24,9,8,81,white)
  d.drum(x,-105,11,11,6,'#a261cf',aqua)
  line([[x,-98],[x,-45]],ink,4)
 }
 for(let i=0;i<4;i++)ellipse(0,-42-i*5,24-i*2,10-i,null,i%2?pink:aqua,1.7)
}

const buildingsByKind=Object.fromEntries(buildings.map((name,i)=>[name,[tower,robot,brain,processor][i]]))
export function cityBuilding(d,kind){buildingsByKind[kind](d)}

export function cityLights(d,kind){
 d.glow(0,-18,93,49,'#557dff9a')
 if(kind===buildings[0]){
  d.c.scale(1,.8)
  for(let i=0;i<13;i++){
   const [x,y]=atrium(i),r=35+6*cos(i*.51)
   d.c.beginPath();d.c.ellipse(x,y-9,r,r*.4,0,0,Math.PI)
   d.c.strokeStyle=i%3?aqua:pink;d.c.lineWidth=1.7;d.c.stroke()
  }
 }else if(kind===buildings[2])brain(d)
 else if(kind===buildings[1])d.ellipse(-8,-96,47,32,null,aqua,2)
 else d.glow(0,-71,78,86,'#8851ffbd')
}

export function cityMotion(d,o,clock,wet){
 const {ellipse,line,glow,c,local}=d
 const t=clock===null?0:clock+o.phase
 const active=o.elapsed<1.65
 if(o.kind===buildings[0]){
  const [x,y]=atrium(12)
  glow(x,(y-60)*.8,21,21,'#fa71e9c4')
  ellipse(x,(y-60)*.8,3+sin(3*t),3+sin(3*t),white)
 }else if(o.kind===buildings[1]){
  const blink=t%4.6>4.44
  for(const s of [-1,1])ellipse(-10+s*19+sin(t)*3,-97,5,blink?1:9,aqua)
  glow(21,-181,21,21,'#ff53e3d5')
 }else if(o.kind===buildings[2]){
  const a=(t*.37)%1
  ellipse(0,-67-104*a,59,14,null,aqua,1.6)
  for(let i=0;i<6;i++){
   const [x,y]=neurons[(Math.floor(t*5)+i*7)%neurons.length]
   glow(x,y,14,14,'#d5ffffcc')
   ellipse(x,y,3,3,white)
  }
 }else{
  local(0,-99+sin(t*2)*6,()=>{
   const shape=Array.from({length:4},(_,i)=>[33*cos(t+i*tau/4),13*sin(t+i*tau/4)])
   glow(0,0,64,61,'#6f6effd7')
   line(shape,white,2,true)
   for(const pt of shape){
    d.face([[0,-40],pt,[0,40]],'#865cff3d')
    line([[0,-40],pt,[0,40]],aqua,2)
   }
  })
 }
 if(active||wet){
  const p=active?o.elapsed/1.65:t*.63%1
  c.globalAlpha*=(1-p)*(active?1:wet*.69)
  ellipse(0,-26-p*138,73,29,null,pink,2)
 }
}

export function cityPylon(d,seed){
 const h=37+seed%4*12
 for(const [x,y,w] of [[-22,0,21],[4,11,16]]){
  d.box(x,y-13,w,21,0,h,glass,true)
  d.box(x,y-13,w,21,h,5,white,true)
  for(let j=1;j<h/10;j++)d.line([iso(x,y+8,j*10),iso(x+w,y+8,j*10)],aqua,2)
 }
}

// Add luminous traces to the night exposure underneath the traveler.
// The walk routes, including the high bridge on Mastery, remain authoritative.
export function circuitry(d,plan){
 const {line,ellipse}=d
 for(const {a,b,side} of plan.roads.routes){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  for(const sign of [-1,1]){
   const off=sign*(side?20:27)
   const at=p=>[p[0]*46-Math.sin(angle)*off,p[1]*26+Math.cos(angle)*off*13/23]
   line([at(a),at(b)],sign>0?'#61eef4b0':'#ae8affc4',1.7)
   ellipse(...at(a),3,2,sign>0?aqua:pink)
  }
 }
 for(const [x,y,a,b] of plan.coast){
  const at=k=>iso((x+k*a)*23,(y+k*b)*23,-20)
  line([at(.14),at(.86)],(x+y)%4?aqua:pink,2)
 }
}

export function lightPost(d){
 d.drum(0,0,9,8,8,ink)
 d.drum(0,-8,4,3,58,'#636f9d')
 d.drum(0,-62,6,6,4,ink)
 d.drum(0,-66,5,5,14,aqua)
 d.drum(0,-80,7,6,4,white)
}
