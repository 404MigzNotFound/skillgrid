import {drawing,random,iso,tone,tau,slope} from './drawing.js'
import {respond} from './reactions.js'
import {reduced} from './game.js'
import {building} from './landmarks.js'
import {project,plots,east,bend,spacing} from './walkways.js'

const iron='#384748',wood='#a76540',ivory='#fff1ce'
function canvas(w,h,density){
 const bitmap=document.createElement('canvas')
 bitmap.width=Math.ceil(w*density);bitmap.height=Math.ceil(h*density)
 const c=bitmap.getContext('2d',{willReadFrequently:density===.5})
 c.scale(density,density)
 c.lineJoin='round';c.lineCap='round'
 return c
}

function shore(d,rand,grassy){
 const {c,face,box,plane,ellipse,line,glow,local}=d
 // Layer the footing, wet stones and foam along the actual wall.
 function rim(r,z,color,width){
  line([[-r,-r],[r,-r],[r,r],[-r,r]].map(([x,y])=>iso(x,y,z)),color,width,true)
 }
 rim(238,-31,'#fff9c733',23)
 rim(236,-30,'#42756c45',15)
 rim(235,-30,'#feffddaf',2)
 rim(230,-27,'#2d6560ac',12)
 for(let i=0;i<320;i++){
  const v=235+rand()**2*33,u=rand()*460-230
  const [x,y]=i%2?iso(v,u,-30):iso(u,v,-30)
  line([[x,y],[x+2+rand()*10,y-rand()*2]],i%4?'#fffee18a':'#38716550',.7+rand()*1.3)
 }
 box(-230,-230,460,460,-32,30,'#937c66')
 for(let j=0;j<2;j++)for(let i=0;i<20;i++){
  const u=-230+i*23
  for(const s of [1,-1]){
   const color=tone(j?'#cabb9e':'#968f7d',.94+rand()*.11)
   const a=s===1?u:222,b=s===1?222:u
   box(a,b,s===1?22.4:8,s===1?8:22.4,-30+j*12,11.5,color,true)
  }
 }
 box(-230,-230,460,460,-7,6.8,'#ccbaa3')
 for(let x=-10;x<10;x++)for(let y=-10;y<10;y++){
  const edge=Math.min(x+10,y+10,9-x,9-y)===0
  const p=iso(x*23,y*23)
  const color=tone(edge?'#efdfc1':(x+y)%2?'#e4d4ba':'#e7d7bf',.968+rand()*.052)
  plane(x*23+.38,y*23+.38,22.32,22.32,0,color)
  line([[p[0]-22,p[1]+13],[p[0],p[1]+.5],[p[0]+22,p[1]+13]],'#ffffef80',.75)
  if(edge&&rand()<.27)line([[p[0]-4,p[1]+11],[p[0]+2,p[1]+14],[p[0]+8,p[1]+12]],'#897c602d',.75)
 }
 // Continuous walkways surround low planted beds.
 for(const [u,v] of plots){
  const x=u*23-68,y=v*23-68
  box(x-2,y-2,140,140,0,3,'#d2bf9c',true)
  plane(x,y,136,136,3.1,grassy?'#b4be63':'#9eb16c')
  for(let j=0;j<490;j++){
   const a=x+rand()*135,b=y+rand()*135
   const [px,py]=iso(a,b,3.1)
   const length=1+rand()**3*6,side=rand()*2-1
   face([[px-.85,py],[px+side*2,py-length],[px+.8,py]],j%2?'#f4e7a572':'#43632669')
   if(j%11===0)line([[px+1,py],[px+3,py-3]],'#405c2675',.9)
  }
 }
 for(const r of [48,43,38])ellipse(0,0,r,r*.565,null,r===43?'#a3907355':'#fffae09c',1.7)
 // Reflected timber is broken into bands rather than blurring the pier.
 local(...iso(0,230),()=>{
  const {drum}=d
  for(let i=0;i<60;i++){
   const x=rand()*80-90,y=42+rand()*28-x*.32
   line([[x,y],[x+rand()*18,y]],i%3?'#30554c42':'#ffefd389',1+rand()*3)
  }
  for(const u of [-24,21])for(const v of [15,63]){
   const [x,y]=iso(u,v)
   ellipse(x,y+31,11,3,null,'#fff6dcbe',1.3)
   drum(x,y+34,5.5,5,36,'#644633')
  }
  box(-24,0,48,70,-6,5,'#78513d')
  for(let j=0;j<10;j++)box(-25,j*7,50,6.6,-1,2,tone('#c58855',.92+rand()*.14),true)
  for(const u of [-24,24])for(const v of [6,64]){
   const [x,y]=iso(u,v)
   glow(x,y,11,6,'#4b2a196b');drum(x,y,4,4,13,wood)
   drum(x,y-10,4.5,4.5,2,ivory)
  }
 })
}

function tree(d,pine,seed,color){
 const {drum,orb,beam,local,ellipse,line}=d,rand=random(seed)
 drum(0,0,7,4,57,'#835437')
 if(pine){
  for(let i=0;i<4;i++){
   const r=36-i*5
   drum(0,-28-22*i,r,i===3?0:6,49,tone(color,.82+i*.082))
  }
 }else{
  for(const [x,y] of [[-16,-65],[26,-62],[5,-88]]){
   beam([0,-21],[x,y],5,'#7c512e')
   orb(x,y,26+rand()*9,22+rand()*14,tone(color,.85+rand()*.25))
  }
  for(let i=0;i<3;i++){
   const x=rand()*38-24,y=-71-rand()*33
   orb(x,y,20+rand()*11,17+rand()*14,tone(color,.96+rand()*.17))
   for(let j=0;j<9;j++){
    const px=x-7+rand()*22-11,py=y-10+rand()*12-6
    line([[px,py],[px+2.3,py-1.3]],'#fbffba3d',1.3)
   }
  }
 }
}
function bush(d,rand){
 for(const [x,y,r] of [[-9,-9,10],[6,-10,13],[0,-16,11],[1,-5,8]])d.orb(x,y,r,r*.94,tone('#719144',.9+rand()*.19))
 for(let j=0;j<6;j++)d.orb(rand()*22-10,-10-rand()*12,2.2,2.1,j%2?'#f9ce68':'#fff1bf')
}
function lamp(d){
 const {drum,orb,line,ellipse}=d
 drum(0,0,6,5,9,iron);drum(0,-8,3,1.8,58,iron)
 drum(0,-63,4,6,3,'#354445')
 drum(0,-66,5,7,13,'#ffda82')
 for(const x of [-5,5])line([[x,-65],[1.3*x,-79]],iron,1.6)
 drum(0,-79,10,3,6,iron)
 orb(0,-86,2,2,'#dda456')
}
function bench(d){
 const {box}=d
 for(const x of [-19,17])box(x,-5,3,11,0,10,iron)
 for(let j=0;j<3;j++)box(-24,-6+4*j,48,3.6,10,2,wood,true)
 for(const x of [-19,17])box(x,-7,3,2,9,15,iron)
 for(let j=0;j<2;j++)box(-24,-6,48,2,14+5*j,4,wood,true)
}
function basin(d){
 const {drum,ellipse,line,orb}=d
 drum(0,0,33,33,5,'#a18b79')
 drum(0,-5,31,31,10,'#ddc9a4')
 ellipse(0,-15,26,10.5,'#64b5b4','#8c8675',2)
 ellipse(0,-15,18,6.5,null,'#caede2',1.6)
 drum(0,-15,9,5,18,'#c4ac8e')
 drum(0,-33,6,19,8,'#dbc6a0')
 ellipse(0,-41,16,6,'#82cfca')
 for(let i=-1;i<=1;i++){
  const path=[]
  for(let j=0;j<=18;j++)path.push([i*j*.72,-42-4*j+.22*j*j])
  line(path,'#eefef7e3',2)
 }
 for(const x of [-17,16])line([[x,-39],[x+Math.sign(x)*3,-16]],'#eefef79c',2)
 orb(0,-63,2,3,ivory)
}

// One half of a two-span boardwalk, clipped at its shared landing. The
// near and far railings are separate depth layers above and below the deck.
function span(d,sign,rail){
 const {c,line,beam,face,drum,ellipse}=d
 c.save()
 c.translate(sign===1?east[0]*10:1000-east[0]*10,east[1]*8)
 c.scale(sign,1)
 const length=(bend[0]-east[0])*10
 const pt=(n,t,h=0)=>[n+t,(t-n)*slope-h]
 if(!rail){
  for(let n=12;n<length+1;n+=43){
   for(const t of [-16,16]){
    const [x,y]=pt(n,t)
    ellipse(x,y+31,13,4,null,'#fffcdaac',1.5)
    drum(x,y+32,7,7,34,'#86674c')
   }
  }
  line([pt(0,0,-28),pt(length,0,-28)],'#22454555',37)
  face([pt(0,19),pt(length+23,19),pt(length+23,19,-10),pt(0,19,-10)],'#73523a')
  const stride=length/19
  for(let j=0;j<22;j++){
   const n=j*stride
   face([pt(n,-19),pt(n,19),pt(n+stride,19),pt(n+stride,-19)],j%3?'#ce9966':'#dba673','#84512d',.75)
   line([pt(n+1,-19),pt(n+1,19)],'#ffe4b699',.9)
   for(const t of [-15,15])ellipse(...pt(n+4,t),1,.65,'#513f34')
  }
 }else{
  const t=18*rail
  for(let i=0;i<=7;i++){
   const n=i*(length-t)/7
   beam(pt(n,t),pt(n,t,26),4.6,wood)
   if(i%3===0)drum(...pt(n,t,24),4,4,3,ivory)
  }
  for(const h of [10,24])beam(pt(0,t,h),pt(length-t,t,h),h===10?2.5:4,wood)
 }
 c.restore()
}

const size=1200
function model(land,tier,id,scale){
 const floor=canvas(size,800,scale)
 floor.translate(100,0)
 const base=drawing(floor),objects=[],spans=[]
 const rand=random(193+Math.max(0,id.charCodeAt(0))*173+tier*431)
 base.local(500,404,()=>shore(base,rand,id==='game'))
 if(tier>0)spans.push(-1)
 if(tier<3)spans.push(1)
 for(const s of spans){span(base,s,0);span(base,s,-1)}
 // Each prop has its own transparent bitmap and foot pivot. Flatten a
 // silhouette in the sun direction and add a smaller contact shadow.
 function prop(u,v,w,h,r,paint,kind,index){
  const [px,py]=project(u,v),x=px*10,y=py*8
  const top=y-h,left=x-w/2,height=h+Math.ceil(r*.65)+4
  const layer=canvas(w,height,scale)
  layer.translate(w/2,h)
  paint(drawing(layer))
  const bitmap=layer.canvas
  const mask=canvas(w,height,.5)
  mask.drawImage(bitmap,0,0,w,height)
  mask.globalCompositeOperation='source-in'
  mask.fillStyle='#382c22'
  mask.fillRect(0,0,w,height)
  const silhouette=mask.getImageData(0,0,mask.canvas.width,mask.canvas.height)
  floor.save()
  floor.translate(x,y);floor.transform(1,0,-.52,.22,0,0)
  floor.globalAlpha=.23
  floor.drawImage(mask.canvas,-w/2,-h,w,height)
  floor.restore()
  base.glow(x,y,r*1.4,r*.69,'#44342088')
  base.glow(x,y,r*.82,r*.41,'#3d2f21a6')
  objects.push({bitmap,x,y,w,height,left,top,r,silhouette,alpha:1,kind,index,elapsed:Infinity,fade:index!==undefined||kind==='tree'})
 }
 // Keep footprints in the four beds. Small props are anchored beside the
 // sidewalk, leaving the centerline free even at the corners.
 const kinds=Array.from(land.querySelectorAll('.landmark'),el=>el.dataset.prop)
 plots.forEach(([u,v],i)=>prop(u,v,256,250,100,d=>{
  if(kinds[i]==='obstacle arena')d.c.scale(1.08,1.04)
  if(i===3&&kinds[i]!=='obstacle arena')d.c.scale(.89,.78)
  building(d,kinds[i],tier,i)
 },kinds[i],i))
 const trees=[[-7.3,-6.9],[-4.6,-7.45],[-7.4,-3.2],[-7.5,4.1],[-6.4,7.45],
  [2.8,-7.4],[7.35,-4.6],[7.4,-7.4],[7.35,3.4],[3.5,7.4],[7.36,6.6]]
 const greens=['#528459','#89a457','#31705a','#71953f','#adb449']
 for(const [i,[u,v]] of trees.entries()){
  // Leave the crane swing, the racing lane and the catapult wheel clear.
  if((i===8||i===9)&&['game','cloud'].includes(id)||id==='game'&&[3,4,6,10].includes(i))continue
  const pine=(i+tier)%3===0
  const color=greens[(i+2*tier)%greens.length]
  const height=(i>=8?.76:1)*(.9+rand()*.16)
  prop(u,v,132,165,46,d=>{
   d.c.scale(i>=8?.62:.84,height)
   tree(d,pine,i+67*tier,color)
  },'tree')
 }
 for(const [u,v] of [[-7.6,-1.4],[-1.5,7.5],[7.5,1.4],[1.5,-7.5],[-1.45,-2.6],[1.45,2.7]])
  prop(u,v,24,91,10,lamp,'lamp')
 for(const [u,v] of [[-4.3,-1.23],[4.5,-1.17],...(id==='game'?[]:[[4.2,7.6]])])prop(u,v,68,50,29,bench,'bench')
 for(const [u,v] of [[-7.4,2.7],[-7.25,6.5],[-3.4,7.52],[-2.43,6.9],[7.3,-2.46],[2.6,-3.2],
  [-2.65,-6.8],[7.4,4.9],[6.3,7.35],[2.46,3.4],[-3.6,2.29],[5.4,-7.5]])prop(u,v,48,34,18,d=>bush(d,rand),'bush')
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const u=-7.8+i*1.42
  const x=s>0?9.72:u,y=s>0?u:9.72
  prop(x,y,44,39,19,d=>{
   const end=s>0?-1:1
   for(const h of [8,17])d.beam([-16*end,-9-h],[16*end,9-h],3,wood)
   d.drum(0,0,3.3,3.3,23,iron);d.drum(0,-22,4,4,3,'#dbaf68')
  },'fence')
 }
 prop(0,0,76,72,34,basin,'fountain')
 objects.sort((a,b)=>a.y-b.y)
 return {floor:floor.canvas,objects,spans}
}

function ring(c,x,y,actor){
 const source=actor.ring.getContext('2d'),d=drawing(source)
 source.setTransform(3,0,0,3,132,78)
 source.clearRect(-44,-26,88,52)
 const wave=(actor.time*1.24)%1
 d.c.save()
 d.c.globalAlpha=1-wave
 d.ellipse(0,0,21+wave*18,10+wave*9,null,'#fff8dc',2.3)
 d.c.restore()
 d.ellipse(0,0,21,10,'#ffdd8673','#fffbe7',6)
 d.ellipse(0,0,21,10,null,'#ba4d27',3.1)
 c.drawImage(actor.ring,x-44,y-26,88,52)
}

// Test the visible pixels behind the head, body and legs. An empty space
// between branches or through an arch should never trigger transparency.
function covers(o,x,y,w){
 if(!o.silhouette||o.y<=y||x<o.left-w*.17||x>o.left+o.w+w*.17||y<o.top)return false
 const {data,width,height}=o.silhouette
 for(const dx of [0,-.09,.09])for(let k=1;k<=8;k++){
  const col=Math.floor((x+w*dx-o.left)/2),row=Math.floor((y-w*k*.098-o.top)/2)
  if(col>=0&&row>=0&&col<width&&row<height&&data[4*(row*width+col)+3]>110)return true
 }
 return false
}

function composite(scene,c,scale,a,shift,dt,full){
 const {objects,floor,spans}=scene
 const d=drawing(c)
 const x=a?a.x*10-shift:-1000,y=a?a.y*8:0
 const w=a?.width||0,h=w*7/6
 const dest=a&&!a.ring.hidden
 // Only repaint the actor, fading silhouettes and footprints at rest.
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
 function dirty(x,y,w,h){
  left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+w);bottom=Math.max(bottom,y+h)
 }
 if(full)dirty(-100,0,size,800)
 if(scene.previous)dirty(...scene.previous)
 if(scene.ripple)dirty(...scene.ripple)
 scene.ripple=dest?[a.tx*10-shift-44,a.ty*8-26,88,52]:null
 if(scene.ripple&&scene.ripple[0]>-200&&scene.ripple[0]<1100)dirty(...scene.ripple)
 else scene.ripple=null
 const here=a&&x>-100-w&&x<1100+w
 scene.previous=here?[x-w*.65,y-h,w*1.3,h*1.32]:null
 if(here)dirty(...scene.previous)
 for(const o of objects){
  if(o.elapsed<1.65){
   o.elapsed=reduced()?Infinity:o.elapsed+dt
   dirty(o.x-200,o.y-330,400,425)
  }
  const hidden=here&&o.fade&&covers(o,x,y,w)
  const target=hidden?.26:1
  if(target!==o.alpha){
   o.alpha+=Math.sign(target-o.alpha)*Math.min(Math.abs(target-o.alpha),dt?dt*5:1)
   dirty(o.left,o.top,o.w,o.height)
  }
 }
 for(const f of a?.dust||[])dirty(f.x-shift-12,f.y-14,24,28)
 if(right<=-100||left>=1100)return
 left=Math.floor(left)-2;top=Math.floor(top)-2;right=Math.ceil(right)+2;bottom=Math.ceil(bottom)+2
 c.save()
 // Clip on both integer pixel boundaries before applying the world matrix.
 const x0=Math.floor((left+100)*scale),y0=Math.floor(top*scale)
 c.beginPath()
 c.rect(x0,y0,Math.ceil((right+100)*scale)-x0,Math.ceil(bottom*scale)-y0)
 c.clip()
 c.clearRect(0,0,floor.width,floor.height)
 c.drawImage(floor,0,0)
 c.setTransform(scale,0,0,scale,scale*100,0)
 if(scene.ripple)ring(c,a.tx*10-shift,a.ty*8,a)
 for(const f of a?.dust||[]){
  const r=1-f.age/.36
  if(r<=0)continue
  c.globalAlpha=r*.52
  d.ellipse(f.x-shift,f.y,4,2,'#6f5936')
  d.ellipse(f.x-shift+3*(1-r),f.y-7*(1-r),2.7-r,2.7-r,'#fff1c4')
 }
 c.globalAlpha=1
 let painted=!here
 function player(){
  d.glow(x,y,w*.24,w*.085,'#352d2099')
  c.drawImage(a.canvas,x-w/2,y-h*.842,w,h)
  painted=true
 }
 for(const o of objects){
  if(o.elapsed>=1.65&&(o.left>right+1||o.left+o.w<left-1||o.top>bottom+1||o.top+o.height<top-1))continue
  if(!painted&&o.y>y)player()
  c.globalAlpha=o.alpha
  if(o.elapsed<1.65&&o.kind==='tree'){
   d.local(o.x,o.y,()=>{
    c.rotate(.074*Math.sin(o.elapsed*10)*(1-o.elapsed/1.65))
    c.drawImage(o.bitmap,-o.w/2,o.top-o.y,o.w,o.height)
   })
  }else c.drawImage(o.bitmap,o.left,o.top,o.w,o.height)
  if(o.elapsed<1.65)d.local(o.x,o.y,()=>{
   if(o.index===3&&o.kind!=='obstacle arena')c.scale(.89,.78)
   respond(d,o)
  })
  c.globalAlpha=1
 }
 if(!painted)player()
 for(const s of spans)if(s<0?left<128:right>872)span(d,s,1)
 c.restore()
}

// Build only islands near the viewport. Keep the backing scale matched to
// camera zoom as well as DPR without reallocating a bitmap every stride.
export function archipelago(view,id){
 const islands=Array.from(view.querySelectorAll('.district'),(land,tier)=>{
  const el=land.querySelector('canvas.island')
  return {el,land,tier,c:el.getContext('2d')}
 })
 let width=0,zoom=1,ratio=0
 function measure(z){
  zoom=z
  width=islands[0].el.parentElement.clientWidth
  ratio=Math.min(window.devicePixelRatio||1,3)
 }
 function paint(a,dt){
  if(!width||ratio!==Math.min(window.devicePixelRatio||1,3))measure(zoom)
  if(!width)return
  // Spend the existing supersampling margin on small camera moves. Larger
  // zooms round up in half-pixel increments to keep pinch gestures smooth.
  const density=Math.max(1.6,Math.ceil(Math.max(1.2,ratio)*zoom*2)/2)
  const resolution=Math.min(3200,Math.max(1000,Math.ceil(width*density/100)*100))
  const scale=resolution/1000
  for(const item of islands){
   const {el,land,tier,c}=item
   if(land.classList.contains('offstage')&&!land.classList.contains('active')){
    if(item.scene){item.scene=null;el.width=el.height=1}
    continue
   }
   const full=!item.scene||item.scale!==scale
   if(full){
    item.scale=scale
    el.width=resolution*1.2;el.height=resolution*.8
    const next=model(land,tier,id,scale)
    // Repainting a fixed layout at a new density preserves in-flight
    // reactions and canopy fades. The object order is stable per island.
    if(item.scene)next.objects.forEach((o,i)=>{
     const previous=item.scene.objects[i]
     o.elapsed=previous.elapsed
     o.alpha=previous.alpha
    })
    item.scene=next
   }
   composite(item.scene,c,scale,a,tier*spacing*10,dt,full)
  }
 }
 // A painted pixel is a hit even outside a landmark's accessible button.
 // Empty space between branches still accepts a walking destination.
 function pick(e,actor){
  for(const {land,el,scene,tier} of islands){
   if(!scene)continue
   const rect=el.parentElement.getBoundingClientRect()
   const x=1000*(e.clientX-rect.left)/rect.width,y=800*(e.clientY-rect.top)/rect.height
   if(x<0||x>1000||y<0||y>800)continue
   if(actor&&Math.abs(x-actor.x*10+tier*spacing*10)<actor.width*.21&&
     y>actor.y*8-actor.width*.9&&y<actor.y*8+7)return {actor}
   for(let i=scene.objects.length-1;i>=0;i--){
    const o=scene.objects[i],{data,width,height}=o.silhouette
    const u=Math.floor((x-o.left)/2),v=Math.floor((y-o.top)/2)
    if(u>=0&&v>=0&&u<width&&v<height&&data[4*(v*width+u)+3]>80)return {o,land}
   }
  }
 }
 function activate(tier,index){
  const model=islands[tier].scene?.objects.find(o=>o.index===index)
  if(model&&!reduced())model.elapsed=0
 }
 // Keep a small tap target at the center of open structures such as
 // the radio mast. Transparent button margins belong to the pavement.
 function centered(e,mark){
  if(e.type==='click'&&!e.detail)return true
  const rect=mark.getBoundingClientRect()
  return Math.hypot(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2)<=20
 }
 function interactions(actor,walk){
  view.addEventListener('click',e=>{
   if(e.defaultPrevented||e.target.closest('button:not(.landmark),a,input,summary'))return
   const mark=e.target.closest('.landmark')
   const hit=e.detail&&pick(e,actor)
   if(hit?.actor){
    actor.waveUntil=actor.time+1.8
    actor.rest=0
    e.preventDefault()
   }else if(hit?.o&&hit.o.index===undefined){
    if(!reduced())hit.o.elapsed=0
    e.preventDefault()
   }else{
    const painted=hit?.o&&hit.land.querySelectorAll('.landmark')[hit.o.index]
    if(painted&&painted!==mark){
     e.preventDefault()
     painted.click()
     return
    }
    const target=painted||(mark&&centered(e,mark)?mark:null)
    if(target){
     const item=islands.find(t=>t.land.contains(target))
     activate(item.tier,[...item.land.querySelectorAll('.landmark')].indexOf(target))
    }else if(mark)e.preventDefault()
    walk?.(e,target)
   }
  })
  let current
  function hover(next,interactive){
   if(current!==next){
    current?.classList.remove('pointed')
    current=next
    current?.classList.add('pointed')
   }
   view.style.cursor=interactive?'pointer':''
  }
  view.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return
   if(e.buttons||e.target.closest('button:not(.landmark)'))return hover()
   const mark=e.target.closest('.landmark'),hit=pick(e,actor)
   const target=hit?hit.o?.index!==undefined&&hit.land.querySelectorAll('.landmark')[hit.o.index]
    :mark&&centered(e,mark)&&mark
   hover(target||null,hit||target)
  },{passive:true})
  view.addEventListener('pointerleave',()=>hover())
 }
 return {paint,measure,interactions,activate}
}
