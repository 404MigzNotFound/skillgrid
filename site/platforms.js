import {iso,tone,slope,tau} from './drawing.js'
import {east,bend} from './walkways.js'

const cyan='#68faff',pink='#ff75de',cream='#fff2cb',navy='#263358'
const length=(bend[0]-east[0])*10
const pt=(n,t,h=0)=>[n+t,(t-n)*slope-h]
const origin=sign=>[sign>0?east[0]*10:1000-east[0]*10,east[1]*8]

// Exposed faces follow the original tile edges. Taper each column toward
// its foot, leaving clear air beneath the gaps in the road network.
function cliff(d,u,v,space,rand){
 const {face,box,line,glow,ellipse}=d
 const h=space?25:21,z=h+14+rand()*(space?34:64)
 const a=iso(u,v+23,-h),b=iso(u+23,v+23,-h),e=iso(u+23,v,-h)
 const foot=[b[0]+rand()*10-5,b[1]+z-h]
 const m=[b[0]+rand()*8-4,b[1]+(z-h)*.6]
 const l=[a[0]+3,a[1]+(z-h)*.69],r=[e[0]-3,e[1]+(z-h)*.56]
 const rock=tone(space?'#66618e':'#927469',rand()*.31+.84)
 face([a,b,e,r,foot,l],tone(rock,.58))
 face([a,b,m,l],rock)
 face([a,l,m],tone(rock,.8))
 face([b,e,r,m],tone(rock,.63))
 face([l,m,foot],tone(rock,.72))
 face([b,m,r],tone(rock,.46))
 line([a,m],space?'#d0bfff4d':'#ffeecc4d',1)
 box(u,v,23,23,-h,h,space?'#434274':'#517684',true)
 box(u,v,23,23,4-h,3,space?'#9378ea':'#efad56')
 box(u,v,23,23,-8,8,space?'#9f9dca':'#d5e8dd',true)
 if(rand()<.19){
  const [x,y]=m
  face([[x-7,y-7],[x+7,y-7],[x,y+20]],space?'#9b78f4':'#16c7c5')
  face([[x-6,y-7],[x,y-7],[x,y+18]],cyan)
  ellipse(x,y-6,8,2,navy)
  glow(x,y+5,20,24,space?'#bd72ff8a':'#70fff6bc')
 }
}

function crater(d,x,y,r){
 const {ellipse}=d
 ellipse(x,y,r,r*.53,'#c8bce9')
 ellipse(x,y-1,r*.93,r*.5,'#625a86')
 ellipse(x,y+.5,r*.78,r*.32,'#8982ac')
 ellipse(x+r*.9,y+r*.39,r*.16,r*.09,'#5f5b89')
}

function highway(d,plan,space){
 const {c,line,local,face,ellipse}=d
 const xy=([x,y])=>[x*46,y*46]
 c.save()
 c.scale(1,slope)
 for(const bridge of [false,true]){
  const sections=plan.roads.routes.filter(r=>!!r.bridge===bridge)
  const colors=space?[navy,bridge?pink:'#7d74bb',bridge?cyan:'#b2bcf7',bridge?'#42609e':'#686698']
                    :['#365771','#f1ae48',cream,bridge?'#548aa1':'#abbdc1']
  for(const [i,color] of colors.entries()){
   for(const r of sections)line([xy(r.a),xy(r.b)],color,(r.side||bridge?45:61)+[9,6,3,-2][i])
  }
  for(const r of sections){
   const [x,y]=xy(r.a),[ex,ey]=xy(r.b),len=Math.hypot(ex-x,ey-y),w=r.side||bridge?20:28
   local(x,y,()=>{
    c.rotate(Math.atan2(ey-y,ex-x))
    const step=len/Math.ceil(len/(bridge?14:34))
    for(let n=step;n<len-1;n+=step){
     line([[n,-w+2],[n,w-2]],bridge?space?'#82e9ffad':'#fff3ce8c':'#212b473b',bridge?2:1)
     for(const side of [-1,1])line([[n-5,w*side],[n+4,w*side]],space?cyan:cream,2)
    }
    if(bridge)for(const side of [-1,1])line([[0,side*14],[len,side*14]],space?cyan:'#ffca70',2)
   })
  }
 }
 for(const n of plan.roads.doors){
  const [x,y]=xy(plan.roads.nodes[n])
  ellipse(x,y,16,16,space?'#393961':'#6a8b91',space?cyan:cream,2)
  face([[x-8,y],[x,y-8],[x+8,y],[x,y+8]],space?cyan:cream)
 }
 c.restore()
}

// Bake decks, paved routes, landing pads and the projecting launch dock.
export function platform(d,rand,plan){
 const {box,plane,line,ellipse,local,drum,glow}=d
 const space=plan.id==='game'
 for(const [x,y] of plan.tiles){
  const u=x*23,v=y*23
  const front=!plan.land(x+1.5,y+.5)||!plan.land(x+.5,y+1.5)
  if(front)cliff(d,u,v,space,rand)
  const rim=front||!plan.land(x-.5,y+.5)||!plan.land(x+.5,y-.5)
  const surface=space?rim?'#b5acd1':'#9991b9':rim?'#fff4d9':'#89ccab'
  plane(u-.45,v-.45,23.9,23.9,0,tone(surface,.955+rand()*.09))
  if(rim){
   plane(u+.5,v+.5,22,22,0,space?'#918eb8':'#e1ebd9','#40477f44',.9)
   line([iso(u+2,v+21),iso(u+21,v+21),iso(u+21,v+2)],space?'#e9dbff':'#ffffff',1.4)
  }else if(space){
   if(rand()<.37)crater(d,...iso(u+11,v+11),5+rand()*9)
   else for(let i=0;i<8;i++)ellipse(...iso(u+rand()*22,v+rand()*22),1.6,.9,i%2?'#68628a':'#bdb7df')
  }else{
   for(let i=0;i<6;i++){
    const [a,b]=iso(u+rand()*22,v+rand()*22)
    line([[a,b],[a+2,b-3]],i%2?'#ffffbb88':'#2f977bd1',1.4)
   }
  }
 }
 highway(d,plan,space)
 for(const {x,y,rx,ry} of plan.blocks){
  const w=rx*46,h=ry*46,u=x*23-w/2,v=y*23-h/2
  box(u,v,w,h,0,6,space?'#343456':'#477184',true)
  box(u+1,v+1,w-2,h-2,6,2,space?'#8989b1':'#fff0c7',true)
  plane(u+5,v+5,w-10,h-10,8,space?'#514e83':'#94b7ba',space?cyan:'#ffae43',2)
  for(let i=0;i<4;i++){
   const a=u+9+i*(w-25)/3
   plane(a,v+h-5,7,3,8.5,space?pink:'#ff953d')
  }
 }
 local(...iso(...plan.berth.map(n=>n*23)),()=>{
  box(-24,0,48,70,-10,10,space?navy:'#587a8d',true)
  for(const u of [-20,18])plane(u,1,2,68,1,space?cyan:cream)
  for(let j=0;j<5;j++)line([iso(-9,j*8+12,2),iso(0,j*8+19,2),iso(9,j*8+12,2)],space?pink:'#f8ba55',3)
  for(const u of [-22,22])for(const v of [6,64]){
   const [x,y]=iso(u,v)
   drum(x,y,4,4,12,navy)
   glow(x,y-13,13,13,space?'#8dfdffac':'#ffac36a0')
   ellipse(x,y-13,4,3,space?cyan:cream)
  }
 })
}

// Night-only emission, painted once into the second exposure. All anchors
// come from the same plan as the unlit decks.
export function runway(d,plan){
 const {glow,line,ellipse,plane}=d,space=plan.id==='game'
 for(const [x,y,a,b] of plan.coast){
  const at=(n,z)=>iso((x+n*a)*23,(y+n*b)*23,z)
  const color=space?((x+y)%4?cyan:pink):'#ffce62'
  line([at(.1,-12),at(.9,-12)],color,2)
  if((x+2*y)%3===0){
   const [px,py]=at(.5,0)
   glow(px,py,20,12,space?'#77dfff9c':'#ffa432b0')
   ellipse(px,py,3,2,space?cyan:'#fff8b3')
  }
 }
 for(const {x,y,rx,ry} of plan.blocks){
  const u=(x-rx)*23,v=(y-ry)*23,w=rx*46,h=ry*46
  if(space)for(let k=1;k<5;k++){
   plane(u+w*k/5,v+3,1,h-6,8,'#8bdcff85')
   plane(u+3,v+h*k/5,w-6,1,8,'#8bdcff85')
  }
  line([iso(u,v+h,6),iso(u+w,v+h,6),iso(u+w,v,6)],space?pink:'#ffcb72',2)
 }
 for(const {a,b} of plan.bridges){
  const x=a[0]*46,y=a[1]*46,X=b[0]*46,Y=b[1]*46
  const f=20/Math.hypot(X-x,Y-y)
  for(const s of [-f,f])line([[x+s*(Y-y),(y-s*(X-x))*slope],[X+s*(Y-y),(Y-s*(X-x))*slope]],space?cyan:'#ffdf91',2.5)
 }
 const [u,v]=plan.berth.map(n=>n*23)
 for(const a of [-22,22])for(const b of [6,64]){
  const [x,y]=iso(u+a,v+b,13)
  glow(x,y,23,23,space?'#86faffdb':'#ffae34f0')
  ellipse(x,y,4,3,space?cyan:'#fff7b0')
 }
}

// Each half ends at the same x-coordinate at the bend. The near rail
// stays in its small foreground texture so the actor can walk behind it.
export function skySpan(d,sign,rail,id,lights=false){
 const {local,c,line,face,ellipse,glow}=d,space=id==='game'
 local(...origin(sign),()=>{
  c.scale(sign,1)
  const color=space?rail>0?cyan:pink:lights?'#ffdc79':cream
  if(rail){
   const t=18*rail
   for(let j=0;j<=6;j++){
    const n=(length-t)*j/6
    if(!lights)line([pt(n,t),pt(n,t,21)],space?'#665891':'#35566a',4)
    if(lights||space)glow(...pt(n,t,21),10,10,space?'#67eeffba':'#ffb735c4')
    ellipse(...pt(n,t,21),2.8,2.8,color)
   }
   line([pt(0,t,19),pt(length-t,t,19)],color,lights?1.6:2.8)
   return
  }
  const edge=(n,t,z=0)=>pt((length-t)*n/16,t,z)
  if(!space){
   const pipe=[pt(0,0,-38),pt(length,0,-38)]
   line(pipe,'#1f4669',25)
   line(pipe,'#6de5ef',21)
   line(pipe,'#26536f',17)
   for(let i=0;i<=6;i++){
    const n=length*i/6
    line([pt(n,0,-37),pt(n,0,-4)],'#446077',5)
   }
  }
  face([edge(0,19),edge(16,19),edge(16,19,-9),edge(0,19,-9)],space?'#604185':'#446177')
  for(let i=0;i<16;i++){
   face([edge(i,-19),edge(i,19),edge(i+1,19),edge(i+1,-19)],space?'#32478ad9':'#a4b9be',space?'#85faff':'#456679',1)
  }
  for(const t of [-15,15])line([pt(0,t),pt(length-t,t)],space?cyan:'#ffdf87',3)
 })
}

export function transit(d,rail,t,space){
 const sign=rail.x>0?1:-1
 d.local(...origin(sign),()=>{
  d.c.scale(sign,1)
  for(let j=0;j<4;j++){
   const travel=2*length*((t*.12+j/4)%1)
   const n=sign===1?travel:2*length-travel
   if(n< -16||n>length+16)continue
   const [x,y]=pt(n,0,space?0:-38)
   d.glow(x,y,20,16,space?'#87edffd1':'#67ffffc2')
   if(space){
    d.line([pt(n,-13),pt(n,13)],'#c7ffff',2)
   }else d.local(x,y,()=>{
    d.c.rotate(-Math.atan(slope))
    d.c.fillStyle=j%2?'#ffb346':'#3df2d2'
    d.c.fillRect(-8,-6,16,12)
    for(const a of [-5,0,5])d.line([[a,-4],[a,4]],'#315376',1.7)
    d.line([[-7,-5],[7,-5]],cream,1.5)
   })
  }
 })
}
