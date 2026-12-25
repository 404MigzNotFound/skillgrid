import {nextSky,finishSky} from './horizons.js'
import {ambientRegions} from './regions.js'
import {waterMotion} from './water-motion.js'
import {drawing,random,iso,tone,tau,slope} from './drawing.js'
import {layout,footprint,ground,closest,onLand} from './layout.js'
import {details,wind,monument} from './idle.js'
import {respond} from './reactions.js'
import {platform,skySpan,transit} from './platforms.js'
import {outpost,furnish,motion} from './outposts.js'
import {coasts,terrain,foundations,coastalTree,verge} from './coasts.js'
import {landmark,mechanism,harborKind} from './ports.js'
import {lightPost} from './metropolis.js'
import {shoals,coastWeather} from './tides.js'
import {nightLayer,weatherDetail,groundEffects} from './illumination.js'
import {project,east,bend,spacing,streets,walkTo} from './walkways.js'

const iron='#384748',wood='#a76540',ivory='#fff1ce'
function canvas(w,h,density){
 const width=Math.ceil(w*density),height=Math.ceil(h*density)
 const bitmap=typeof document==='undefined'?new OffscreenCanvas(width,height)
  :Object.assign(document.createElement('canvas'),{width,height})
 const c=bitmap.getContext('2d',{willReadFrequently:density===.5})
 c.scale(density,density)
 c.lineJoin='round';c.lineCap='round'
 return c
}

// Draw in the same ground plane used by routing. Lay the borders down for
// every street first, so forks meet cleanly without a kerb across a junction.
function paving(d,plan,rand){
 const {c,line,ellipse,face,local}=d
 const {id,roads,quay,parks}=plan
 const xy=([x,y])=>[x*46,y*46]
 const lanes=roads.routes.filter(r=>!r.bridge)
 const flagstone=id==='cyber'||id==='software'
 const {deck,rail,road,trim}=coasts[id]
 const roadWidth=r=>r.side?48:id==='trade'?79:parks?58:66
 c.save()
 c.scale(1,slope)
 for(const [w,color] of [[9,'#20334354'],[6,rail],[3,trim],[0,road]]){
  for(const r of lanes)line([xy(r.a),xy(r.b)],color,roadWidth(r)+w)
 }
 for(const r of lanes){
  const [x,y]=xy(r.a),[endX,endY]=xy(r.b)
  const length=Math.hypot(endX-x,endY-y),half=roadWidth(r)/2
  local(x,y,()=>{
   c.rotate(Math.atan2(endY-y,endX-x))
   const step=length/Math.ceil(length/(flagstone?22:16))
   for(let t=step;t<length-1;t+=step){
    const inset=parks&&id!=='ai'?3+rand()*9:4
    line([[t,-half+inset],[t,half-inset]],'#99795655',.9)
    line([[t+1,-half+inset],[t+1,half-inset]],'#fff9dd87',.9)
    const seam=flagstone?Math.round(t/step)%2*12-6:0
    line([[t-step,seam],[t,seam]],'#9278544d',1)
    if(quay||id==='ai'||id==='software'||id==='music')for(const side of [-1,1]){
     const y=side*(half-5)
     line([[t-step+1,y],[t-1,y]],Math.round(t/step)%2?rail:trim,5)
    }
    if(parks&&id!=='ai')for(let j=0;j<5;j++)ellipse(t-rand()*step,(rand()-.5)*half*1.8,1.3,1,'#88664242')
   }
  })
 }
 for(const n of roads.doors){
  const [x,y]=xy(roads.nodes[n])
  ellipse(x,y,15,15,rail,trim,2)
  ellipse(x,y,11,11,road)
  face([[x-7,y],[x,y-7],[x+7,y],[x,y+7]],rail)
 }
 c.restore()
 for(const {a,b} of plan.bridges){
  const [x,y]=xy(a),[ex,ey]=xy(b)
  const len=Math.hypot(ex-x,ey-y),n=Math.ceil(len/9)
  const at=(s,t,h=0)=>[x+((ex-x)*s-(ey-y)*t)/len,(y+((ey-y)*s+(ex-x)*t)/len)*slope-h]
  line([at(0,0,-29),at(len,0,-29)],'#23585165',33)
  for(const side of [-22,22])for(const t of [8,len-8]){
   d.drum(...at(t,side,-32),4.5,4,36,'#644633')
  }
  for(const z of [-6,1])for(let i=0;i<n;i++){
   const f=i*len/n,g=(i+1)*len/n
   face([at(f,-24,z),at(f,24,z),at(g,24,z),at(g,-24,z)],z<0?rail:i%3?deck:tone(deck,1.1),rail,.85)
   if(z>0&&id==='music'&&![2,6].includes(i%7))face([at(f,-24,2),at(f,3,2),at(g-2,3,2),at(g-2,-24,2)],iron)
   if(z>0)for(const side of [-19,19])ellipse(...at(f+4,side,z),1.2,.8,'#84563a')
  }
  for(const side of [-22,22])for(const t of [8,len-8]){
   d.drum(...at(t,side),4.5,4,12,rail)
   d.drum(...at(t,side,11),4.5,4.5,2,trim)
  }
 }
}

// Set the progress dashes into the paving, below the player and props.
// Use the actual route through each junction, including timber spans.
function trail(d,plan,{quests,accent}){
 const roads=streets(plan.id,plan.tier)
 const {c,line}=d
 c.save()
 c.setLineDash([2,9])
 for(let i=quests.length-2;i>=0;i--){
  const a=roads.points[roads.stops[i]],b=roads.points[roads.stops[i+1]]
  const points=[a,...walkTo(roads,a[0],a[1],b[0],b[1])]
  const open=quests[i]
  c.globalAlpha=open?.8:.92
  line(points.map(([x,y])=>[x*10,y*8]),open?accent:'#fffbe7',open?3.4:3)
 }
 c.restore()
}

function shore(d,rand,plan){
 const {box,ellipse,line,glow,local}=d
 const {id,u,v,berth}=plan
 const {deck,rail,trim}=coasts[id]
 terrain(d,rand,plan)
 paving(d,plan,rand)
 foundations(d,plan)
 local(...iso(u*23,v*23),()=>{
  for(const r of [48,43,38])ellipse(0,0,r,r*.565,null,id==='ai'?trim:r===43?'#a3907355':'#fffae09c',1.7)
  if(id==='music'||id==='trade'||id==='software')for(let i=0;i<16;i++){
   const a=i*tau/16
   line([39,47].map(r=>[Math.cos(a)*r,Math.sin(a)*r*.565]),i%2?'#fff3d3':'#a17b58',2.7)
  }
 })
 // Reflected timber is broken into bands rather than blurring the pier.
 local(...iso(berth[0]*23,berth[1]*23),()=>{
  const {drum}=d
  for(let i=0;i<60;i++){
   const x=rand()*80-90,y=42+rand()*28-x*.32
   line([[x,y],[x+rand()*18,y]],i%3?'#34518642':'#d3f4ff89',1+rand()*3)
  }
  for(const u of [-24,21])for(const v of [15,63]){
   const [x,y]=iso(u,v)
   ellipse(x,y+31,11,3,null,'#fff6dcbe',1.3)
   drum(x,y+34,5.5,5,36,'#644633')
  }
  box(-24,0,48,70,-6,5,rail)
  for(let j=0;j<10;j++)box(-25,j*7,50,6.6,-1,2,tone(deck,.92+rand()*.14),true)
  for(const u of [-24,24])for(const v of [6,64]){
   const [x,y]=iso(u,v)
   glow(x,y,11,6,'#4b2a196b');drum(x,y,4,4,13,rail)
   drum(x,y-10,4.5,4.5,2,trim)
  }
 })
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
function span(d,sign,rail,id){
 const {deck,rail:post,trim}=coasts[id]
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
    drum(x,y+32,7,7,34,post)
   }
  }
  line([pt(0,0,-28),pt(length,0,-28)],'#22454555',37)
  face([pt(0,19),pt(length+23,19),pt(length+23,19,-10),pt(0,19,-10)],post)
  const stride=length/19
  for(let j=0;j<22;j++){
   const n=j*stride
   face([pt(n,-19),pt(n,19),pt(n+stride,19),pt(n+stride,-19)],j%3?deck:tone(deck,1.1),post,.75)
   line([pt(n+1,-19),pt(n+1,19)],'#ffe4b699',.9)
   if(id==='music'&&![2,6].includes(j%7))face([pt(n,-19),pt(n,1),pt(n+6,1),pt(n+6,-19)],iron)
   if(id==='software'&&j%2)line([pt(n,11),pt(n+5,19)],trim,4)
   for(const t of [-15,15])ellipse(...pt(n+4,t),1,.65,'#513f34')
  }
 }else{
  const t=18*rail
  for(let i=0;i<=7;i++){
   const n=i*(length-t)/7
   beam(pt(n,t),pt(n,t,26),4.6,post)
   if(i%3===0)drum(...pt(n,t,24),4,4,3,trim)
  }
  for(const h of [10,24])beam(pt(0,t,h),pt(length-t,t,h),h===10?2.5:4,post)
  if(id==='net'||id==='ai')line([pt(0,t,24),pt(length-t,t,24)],trim,2)
  if(id==='software'||id==='cyber')for(let i=0;i<7;i++)line([pt(i*(length-t)/7,t,25),pt((i+1)*(length-t)/7,t,1)],post,3)
 }
 c.restore()
}

const size=1200
export function model(source,tier,id,scale){
 const floor=canvas(size,800,scale)
 floor.translate(100,0)
 const base=drawing(floor),objects=[],spans=[],rails=[]
 const rand=random(193+Math.max(0,id.charCodeAt(0))*173+tier*431)
 const plan=layout(id,tier)
 const realm=id==='game'||id==='cloud'?id:null
 const markers=realm?[]:shoals(base,plan)
 base.local(500,404,()=>realm?platform(base,rand,plan):shore(base,rand,plan))
 trail(base,plan,source)
 if(tier>0)spans.push(-1)
 if(tier<3)spans.push(1)
 const bridge=realm?skySpan:span
 for(const s of spans){bridge(base,s,0,id);bridge(base,s,-1,id)}
 // The front railing has to stay in front of the walker. Store just the
 // strip around it, snapped to the same pixel grid as the bridge deck.
 for(const sign of spans){
  const x=sign<0?-100:900,y=250
  const strip=canvas(200,180,scale)
  strip.translate(-x,-y)
  bridge(drawing(strip),sign,1,id)
  rails.push({x,y,bitmap:strip.canvas})
 }
 // Each prop has its own transparent bitmap and foot pivot. Flatten a
 // silhouette in the sun direction and add a smaller contact shadow.
 // Only explicitly identical props share pixels. All positions, shadows,
 // occlusion and animation states remain independent. This temporary atlas
 // never spans themes, tiers or resolution changes.
 const sprites=new Map()
 function prop(u,v,w,h,r,paint,kind,index,key){
  const [px,py]=project(u,v),x=px*10,y=py*8
  const top=y-h,left=x-w/2,height=h+Math.ceil(r*.65)+4
  const sprite=key&&sprites.get(key)
  const {bitmap,mask,silhouette,panes,roof}=sprite||bake()
  function bake(){
   const layer=canvas(w,height,scale)
   layer.translate(w/2,h)
   const pen=drawing(layer)
   if(index!==undefined)pen.panes=[]
   paint(pen)
   const bitmap=layer.canvas
   const mask=canvas(w,height,.5)
   mask.drawImage(bitmap,0,0,w,height)
   if(index!==undefined||kind===plan.center){
    mask.save()
    mask.translate(w/2,h)
    if(index!==undefined)mask.scale(...footprint(plan,index,kind))
    if(realm)motion(drawing(mask),{kind,index,phase:0},null,id,plan.center,tier)
    else if(!mechanism(drawing(mask),{kind,index,phase:0},null,0,0,id))details(drawing(mask),{kind,phase:0},null)
    mask.restore()
   }
   mask.globalCompositeOperation='source-in'
   mask.fillStyle='#382c22'
   mask.fillRect(0,0,w,height)
   // Only alpha participates in hit testing and depth. Keep it lossless
   // at the same sample pitch, without retaining or transferring RGB.
   const mw=mask.canvas.width,mh=mask.canvas.height
   const rgba=mask.getImageData(0,0,mw,mh).data
   const alpha=new Uint8Array(mw*mh)
   for(let i=0;i<alpha.length;i++)alpha[i]=rgba[i*4+3]
   const silhouette={width:mw,height:mh,data:alpha}
   const result={bitmap,mask:mask.canvas,silhouette,panes:pen.panes,roof:pen.roof}
   if(key)sprites.set(key,result)
   return result
  }
  floor.save()
  floor.translate(x,y);floor.transform(1,0,-.52,.22,0,0)
  floor.globalAlpha=.23
  floor.drawImage(mask,-w/2,-h,w,height)
  floor.restore()
  base.glow(x,y,r*1.4,r*.69,'#44342088')
  base.glow(x,y,r*.82,r*.41,'#3d2f21a6')
  objects.push({bitmap,panes,roof,x,y,lean:0,phase:(x*.017+y*.038+tier*2.12)%tau,w,height,left,top,r,silhouette,alpha:1,kind,index,elapsed:Infinity,fade:!!realm||index!==undefined||kind==='tree'||kind==='pylon'||kind===plan.center})
 }
 // Keep footprints in the four beds. Small props are anchored beside the
 // sidewalk, leaving the centerline free even at the corners.
 const {kinds}=source
 plan.sites.forEach(([u,v],i)=>{
  const kind=realm?kinds[i]:harborKind(id,i,kinds[i])
  const size=footprint(plan,i,kind)
  prop(u,v,256,250,100*size[0],d=>{
   d.c.scale(...size)
   if(realm)outpost(d,id,tier,i)
   else landmark(d,kind,id,tier,i)
  },kind,i)
  objects.at(-1).size=size
 })
 // Furnish the open ground between lots. Reserve the entire width of
 // each street, the pier landing and a clear approach to each entrance.
 const {roads}=plan,spots=[]
 const [hu,hv]=plan.berth
 const [mx,my]=ground([plan.u,plan.v])
 const reserved=roads.doors.map(n=>roads.nodes[n])
 const candidates=plan.tiles.map(([x,y])=>[x+.5,y+.5,rand()]).sort((a,b)=>a[2]-b[2])
 for(const [u,v] of candidates){
  const p=ground([u,v]),[x,y]=p
  if(Math.abs(x)>8.65||Math.abs(y)>9.3||Math.hypot(hu-u,hv-v)<2.3)continue
  if(Math.hypot(u-plan.u,v-plan.v)<2.2)continue
  if(plan.blocks.some(b=>Math.max(Math.abs(b.x-u),Math.abs(b.y-v))<2.78))continue
  const clearance=Math.min(...roads.routes.map(({a,b})=>{
   const [sx,sy]=closest(p,a,b)
   return Math.hypot(sx-x,sy-y)
  }))
  if(clearance<1.02||reserved.some(([a,b])=>Math.abs(x-a)<.8&&Math.abs(y-b)<1.6))continue
  const verge=!plan.land(u+1,v)||!plan.land(u,v+1)
  const obscures=Math.abs(x-mx)<1.55&&y>my-1&&y<my+4.2||plan.sites.some(site=>{
   const [a,b]=ground(site)
   return Math.abs(a-x)<2.35&&y>b-1.15&&y<b+5.5
  })
  spots.push({u,v,x,y,clearance,verge,obscures})
 }
 const used=[]
 function place(count,r,eligible,put){
  for(const p of spots){
   if(!eligible(p)||used.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<q.r+r))continue
   used.push({...p,r})
   put(p,count)
   if(!--count)break
  }
 }
 if(realm)furnish(plan,place,prop)
 else{
  place(id==='software'?4:plan.parks?10:8,.87,p=>!p.obscures&&!p.verge&&p.clearance>1.32&&p.y<7,({u,v},i)=>{
   const h=.76+rand()*.24
   prop(u,v,148,165,39,d=>{
    d.c.scale(.9,h)
    coastalTree(d,id,i+67*tier)
   },id==='ai'||id==='software'?'pylon':'tree')
  })
  place(5,.69,p=>p.clearance<1.48&&!p.obscures,({u,v})=>prop(u,v,24,91,10,id==='ai'?lightPost:lamp,'lamp',undefined,'lamp'))
  if(id!=='ai')place(3,1.02,p=>p.clearance<1.85&&!p.verge,({u,v})=>prop(u,v,68,50,29,bench,'bench',undefined,'bench'))
  place(id==='ai'?6:11,.49,p=>!p.verge&&p.clearance>1.18,({u,v})=>prop(u,v,48,34,18,d=>verge(d,id),id==='ai'?'pylon':'bush',undefined,'verge'))
  if(id!=='ai')place(8,.68,p=>p.verge&&Math.abs(p.x)<8,({u,v})=>{
   const end=plan.land(u+1,v)?1:-1
   prop(u,v,44,39,19,d=>{
    for(const h of [8,17])d.beam([-16*end,-9-h],[16*end,9-h],3,wood)
    d.drum(0,0,4,4,23,iron);d.drum(0,-22,4,4,3,'#dbaf68')
   },'fence',undefined,'fence'+end)
  })
  prop(plan.u,plan.v,100,105,34,plan.center==='fountain'?basin:d=>monument(d,plan.center),plan.center)
 }

 objects.sort((a,b)=>a.y-b.y)
 const puddles=realm?[]:roads.routes.filter(r=>!r.bridge&&!r.side).slice(0,8).map(({a,b},i)=>({
  x:500+23*(a[0]+b[0]),y:404+13*(a[1]+b[1]),phase:i*.37
 }))
 const drops=[]
 for(let i=0;!realm&&i<24;i++){
  const x=i*317%1180-90,h=25+i*79%81+Math.abs(x-500)*.22
  const y=i%2?800-h:h
  if(!onLand(plan,x/10,y/8)&&!onLand(plan,x/10,(y-45)/8))drops.push({x,y,phase:i*.31})
 }
 return {id,shoals:markers,realm,tier,floor:floor.canvas,scale,objects,rails,puddles,drops,center:plan.center,activity:1+.05*tier+.065*source.growth}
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
  const col=Math.floor((x+w*dx-o.left-o.lean*(y-w*k*.098-o.y))/2),row=Math.floor((y-w*k*.098-o.top)/2)
  if(col>=0&&row>=0&&col<width&&row<height&&data[row*width+col]>110)return true
 }
 return false
}

// Restrict texture sampling to the changed part of the island. Snap the
// source and destination to a shared 10-unit grid so both are integer pixel
// rectangles at every supported scale. The extra cell protects filtering
// along the edge. Keep the original high resolution texture through zooms.
function restoreFloor(c,bitmap,source,target,left,top,right,bottom){
 const x=Math.max(0,Math.floor((left+100)/10)-1)
 const y=Math.max(0,Math.floor(top/10)-1)
 const w=Math.min(120,Math.ceil((right+100)/10)+1)-x
 const h=Math.min(80,Math.ceil(bottom/10)+1)-y
 const s=Math.round(source*10),t=Math.round(target*10)
 // ceil(800 * 1.1), for example, can allocate one extra source row.
 // Preserve the original scale exactly on those backing stores.
 if(bitmap.width!==120*s||bitmap.height!==80*s){
  c.drawImage(bitmap,0,0,c.canvas.width,c.canvas.height)
  return
 }
 c.drawImage(bitmap,x*s,y*s,w*s,h*s,x*t,y*t,w*t,h*t)
}

// The worker owns the full-resolution bake. Cache one screen-resolution
// floor per visible phone island so a small dirty region needs only a blit.
// Keep transitions on the original textures, never cache blended pixels.
function dropFloor(scene){
 if(!scene?.blit)return
 freeBitmap(scene.blit.bitmap)
 scene.blit=null
}
function floorPass(scene,c,scale,night,left,top,right,bottom){
 const source=night===1?scene.dark:scene.floor
 if(scale>=1||scale===scene.scale||night>0&&night<1){
  return restoreFloor(c,source,scene.scale,scale,left,top,right,bottom)
 }
 if(scene.blit?.scale!==scale||scene.blit.source!==source){
  dropFloor(scene)
  const {width,height}=c.canvas
  const bitmap=typeof OffscreenCanvas==='function'?new OffscreenCanvas(width,height)
   :Object.assign(document.createElement('canvas'),{width,height})
  const base=bitmap.getContext('2d')
  if(!base)return restoreFloor(c,source,scene.scale,scale,left,top,right,bottom)
  base.drawImage(source,0,0,width,height)
  scene.blit={bitmap,scale,source}
 }
 restoreFloor(c,scene.blit.bitmap,scale,scale,left,top,right,bottom)
}

function composite(scene,d,scale,a,shift,dt,full,time,still,light,clip){
 const {c}=d
 const {objects,rails}=scene
 const {night,wet,sunset}=light
 if(night&&!scene.dark)nightLayer(scene,scene.scale)
 if(scene.night!==night||scene.wet!==wet||scene.sunset!==sunset||scene.snow!==light.snow||
    scene.condition!==light.condition||(scene.time===null)!==still){
  full=true
  scene.night=night;scene.wet=wet;scene.sunset=sunset;scene.snow=light.snow
  scene.condition=light.condition
  scene.regions=null
 }
 const x=a?a.x*10-shift:-1000,y=a?a.y*8:0
 const w=a?.width||0,h=w*7/6
 const dest=a&&!a.ring.hidden
 // Landscapes update at 20 Hz. Walk cycles, clicks and fades retain the
 // full display cadence. Keep the same ambient pose for partial redraws.
 const now=still?null:Math.floor(time*20)/20
 const advance=scene.time!==now
 scene.time=now
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
 // Union all damage in one clip. Every overlapping pixel is restored
 // once and every layer is drawn in its original depth order.
 function dirty(x,y,w,h){
  include(Math.floor(x)-2,Math.floor(y)-2,Math.ceil(x+w)+2,Math.ceil(y+h)+2)
 }
 function include(l,t,r,b){
  if(r<=l||b<=t||r<=-100||l>=1100||b<=0||t>=800)return
  if(left===Infinity)c.beginPath()
  const x0=Math.floor((l+100)*scale),y0=Math.floor(t*scale)
  c.rect(x0,y0,Math.ceil((r+100)*scale)-x0,Math.ceil(b*scale)-y0)
  left=Math.min(left,l);top=Math.min(top,t);right=Math.max(right,r);bottom=Math.max(bottom,b)
 }
 if(full)dirty(-100,0,size,800)
 else if(advance){
  scene.regions??=ambientRegions(scene,night,wet)
  for(const r of scene.regions)include(Math.max(r.l,clip.left),Math.max(r.t,clip.top),
    Math.min(r.r,clip.right),Math.min(r.b,clip.bottom))
 }
 const moved=scene.actorX!==x||scene.actorY!==y||scene.actorWidth!==w
 const newPose=a&&(moved||a.pose!==scene.pose||a.walk||dest||a.dust.length)
 scene.pose=a?.pose
 if(!full&&scene.previous&&moved)dirty(...scene.previous)
 if(!full&&scene.ripple)dirty(...scene.ripple)
 scene.ripple=dest?[a.tx*10-shift-44,a.ty*8-26,88,52]:null
 if(scene.ripple&&(scene.ripple[0]<=-200||scene.ripple[0]>=1100))scene.ripple=null
 if(!full&&scene.ripple)dirty(...scene.ripple)
 const here=a&&x>-100-w&&x<1100+w
 if(!here)scene.previous=null
 else if(!scene.previous||moved){
  scene.previous=[x-w*.65,y-h,w*1.3,h*1.32]
 }
 if(!full&&here&&newPose)dirty(...scene.previous)
 // Pose changes (blinks, gestures, etc.) do not affect depth. Only a
 // change of world coordinates or physical footprint invalidates the tests.
 if(moved){
  scene.actorX=x;scene.actorY=y;scene.actorWidth=w
  scene.insert=here?objects.findIndex(o=>o.y>y):-1
 }
 // Include the old trail even when the final particle expires. Transient
 // marks can leave the viewport and must still be erased on that canvas.
 if(!full&&scene.trail)dirty(...scene.trail)
 if(a?.dust.length){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity
  for(const f of a.dust){
   x0=Math.min(x0,f.x);x1=Math.max(x1,f.x)
   y0=Math.min(y0,f.y);y1=Math.max(y1,f.y)
  }
  const jet=scene.realm==='game'?w*.42:0
  const trail=scene.trail??=[]
  trail[0]=x0-shift-12;trail[1]=y0-14-jet
  trail[2]=x1-x0+24;trail[3]=y1-y0+28+jet
  if(!full)dirty(...trail)
 }else scene.trail=null
 if(!full&&!advance&&!moved&&!scene.animating&&left===Infinity)return
 scene.animating=false
 for(const o of objects){
  if(o.elapsed<1.65){
   o.elapsed=still?Infinity:o.elapsed+dt
   scene.animating=true
   if(!full)dirty(o.x-200,o.y-330,400,425)
  }
  if((advance||o.elapsed<1.65)&&(o.kind==='tree'||o.kind==='bush')){
   const gust=now===null?0:wind(now,o.x+shift,o.y,o.phase)
   const shake=o.elapsed<1.65?.074*Math.sin(o.elapsed*10)*(1-o.elapsed/1.65):0
   o.lean=-(gust*(o.kind==='tree'?.045:.06)+shake)
  }
  if(moved)o.occluded=here&&o.fade&&covers(o,x,y,w)
  const target=o.occluded?.26:1
  if(target!==o.alpha){
   scene.animating=true
   o.alpha+=Math.sign(target-o.alpha)*Math.min(Math.abs(target-o.alpha),dt?dt*5:1)
   if(!full)dirty(o.left-12,o.top,o.w+24,o.height)
  }
 }
 if(left===Infinity)return
 c.save()
 c.clip()
 c.globalCompositeOperation='copy'
 floorPass(scene,c,scale,night,left,top,right,bottom)
 c.globalCompositeOperation='source-over'
 if(night>0&&night<1){
  c.globalAlpha=night
  restoreFloor(c,scene.dark,scene.scale,scale,left,top,right,bottom)
  c.globalAlpha=1
 }
 c.setTransform(scale,0,0,scale,scale*100,0)
 if(sunset){
  c.globalCompositeOperation='source-atop'
  c.globalAlpha=sunset*.15
  c.fillStyle='#ff9d34'
  c.fillRect(-100,0,size,800)
  c.globalAlpha=1
  c.globalCompositeOperation='source-over'
 }
 // The same local bounds cull rain impacts and coastal signals, including
 // the smaller redraws during gestures and character animation.
 if(!scene.realm){
  const bounds={left,right,top,bottom}
  if(wet)groundEffects(d,scene,now,wet,bounds)
  coastWeather(d,scene,now,light,bounds)
 }
 if(scene.realm)for(const rail of rails){
  if(rail.x>right||rail.x+200<left||top>455||bottom<245)continue
  transit(d,rail,now||0,scene.realm==='game')
 }
 if(scene.ripple)ring(c,a.tx*10-shift,a.ty*8,a)
 for(const f of a?.dust||[]){
  const r=1-f.age/.36
  if(r<=0)continue
  if(scene.realm==='game'){
   c.globalAlpha=r
   const y=f.y-w*(.1+.23*r)
   d.glow(f.x-shift,y,11,13,'#55eaffdc')
   d.ellipse(f.x-shift,y,3*r,4*r,'#b7ffff')
   continue
  }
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
 for(let i=0;i<objects.length;i++){
  const o=objects[i]
  if(!painted&&scene.insert===i)player()
  const pad=o.kind==='lighthouse'&&night?265:o.kind==='lamp'&&night?42:12
  if(o.elapsed>=1.65&&(o.left>right+pad||o.left+o.w<left-pad||o.top>bottom+pad+35||o.top+o.height<top-pad))continue
  const bitmap=night===1?o.dark:o.bitmap
  c.globalAlpha=o.alpha
  if(o.lean){
   c.save()
   c.translate(o.x,o.y);c.transform(1,0,o.lean,1,0,0)
   c.drawImage(bitmap,-o.w/2,o.top-o.y,o.w,o.height)
   if(night>0&&night<1){
    c.globalAlpha=o.alpha*night
    c.drawImage(o.dark,-o.w/2,o.top-o.y,o.w,o.height)
   }
   c.restore()
  }else{
   // Snap pivots to destination pixels while reusing the HiDPI source.
   const px=Math.round(o.left*scale)/scale,py=Math.round(o.top*scale)/scale
   c.drawImage(bitmap,px,py,bitmap.width/scene.scale,bitmap.height/scene.scale)
   if(night>0&&night<1){
    c.globalAlpha=o.alpha*night
    c.drawImage(o.dark,px,py,bitmap.width/scene.scale,bitmap.height/scene.scale)
    c.globalAlpha=o.alpha
   }
  }
  const active=o.index!==undefined||o.kind==='lamp'||o.kind===scene.center
  if(active||o.elapsed<1.65)d.local(o.x,o.y,()=>{
   if(o.size)c.scale(...o.size)
   if(scene.realm)return motion(d,o,now,scene.realm,scene.center,scene.tier)
   if(o.index!==undefined&&mechanism(d,o,now,night,wet,scene.id))return
   if(active&&(scene.id!=='ai'||o.kind!=='lamp'))details(d,o,now,scene.activity)
   if(active&&(wet||night))weatherDetail(d,o,now,night,wet,scene.id)
   if(o.elapsed<1.65)respond(d,o)
  })
  c.globalAlpha=1
 }
 if(!painted)player()
 for(const rail of rails){
  if(rail.x>right||rail.x+200<left||top>430||bottom<250)continue
  c.drawImage(night===1?rail.dark:rail.bitmap,rail.x,rail.y,200,180)
  if(night>0&&night<1){
   c.globalAlpha=night
   c.drawImage(rail.dark,rail.x,rail.y,200,180)
   c.globalAlpha=1
  }
 }
 c.restore()
}

// Warm adjoining tiers while the player explores. Keep a bounded cache
// and a single outstanding job so fast gestures can't queue stale builds.
// ImageBitmaps have close(). Local and fallback bakes own canvases
// instead, which can otherwise retain their backing stores until GC.
function freeBitmap(image){
 if(!image)return
 if(image.close)image.close()
 else image.width=image.height=1
}
function release(scene){
 if(!scene)return
 dropFloor(scene)
 freeBitmap(scene.floor);freeBitmap(scene.dark)
 const images=new Set()
 for(const o of [...scene.objects,...scene.rails]){images.add(o.bitmap);images.add(o.dark)}
 for(const image of images)freeBitmap(image)
}
// Keep at most one recent tier for a quick track reversal. Count both
// exposures and hit masks. Never retain DOM, output canvases or workers.
function footprintBytes(scene){
 const seen=new Set()
 function rgba(image){
  if(!image||seen.has(image))return 0
  seen.add(image)
  return image.byteLength??image.width*image.height*4
 }
 let bytes=rgba(scene.floor)+rgba(scene.dark)
 for(const o of [...scene.objects,...scene.rails]){
  bytes+=rgba(o.bitmap)+rgba(o.dark)+rgba(o.silhouette?.data)
 }
 return bytes
}
function releaseNight(scene){
 if(scene.blit?.source===scene.dark)dropFloor(scene)
 freeBitmap(scene.dark)
 scene.dark=null
 const images=new Set()
 for(const o of [...scene.objects,...scene.rails]){
  images.add(o.dark)
  o.dark=null
 }
 for(const image of images)freeBitmap(image)
}
let parked,expiry
function forget(){
 clearTimeout(expiry)
 release(parked?.scene)
 parked=null
}
function park(id,item,budget){
 dropFloor(item.scene)
 if(!item.scene||document.hidden||!budget||footprintBytes(item.scene)>budget)return false
 forget()
 const {tier,source,scene,scale}=item
 parked={id,tier,source,scene,scale}
 expiry=setTimeout(forget,8000)
 return true
}
function recover(id){
 if(parked?.id!==id)return
 clearTimeout(expiry)
 const item=parked
 parked=null
 // Keep the immutable textures. Discard the previous actor and tap state.
 const scene=item.scene
 scene.previous=scene.ripple=scene.trail=null
 scene.actorX=scene.time=undefined
 scene.animating=false
 for(const o of scene.objects){
  o.elapsed=Infinity;o.alpha=1;o.lean=0;o.occluded=false
 }
 return item
}
if(typeof document!=='undefined'){
 document.addEventListener('visibilitychange',()=>{if(document.hidden)forget()})
 window.addEventListener('pagehide',forget)
}
let previousMount
export function archipelago(view,id,reduced,refresh,initial){
 let previous=previousMount?.take(id)
 let worker=previous?.worker,busy=previous?.busy,deadline,waiting=true,lastFrame
 // An adjacent tier can take longer to generate than the entire entrance
 // animation. During a handoff, keep the worker available for visible
 // requests. Any visible tier bypasses this speculative delay.
 let warming,allowWarm=false
 let complete
 view.mapReady=new Promise(resolve=>{complete=resolve})
 const snapshots=previous?.snapshots||[]
 const islands=Array.from(view.querySelectorAll('.district'),(land,tier)=>{
  const el=land.querySelector('canvas.island')
  const source={
   kinds:Array.from(land.querySelectorAll('.landmark'),el=>el.dataset.prop),
   quests:Array.from(land.querySelectorAll('.node'),el=>!el.classList.contains('locked')),
   accent:initial.accents[tier],
   growth:Number(land.dataset.growth)
  }
  const cached=previous?.islands?.[tier]||(previous?.restored?.tier===tier?previous.restored:null)
  const item={el,land,tier,source,d:drawing(el.getContext('2d'),true),clip:{}}
  if(cached&&JSON.stringify(cached.source)===JSON.stringify(source)){
   item.ready=cached.ready
   if(cached.scene){
    release(item.ready?.scene)
    item.ready={scene:cached.scene,scale:cached.scale}
   }
  }else if(cached){
   release(cached.scene);release(cached.ready?.scene)
  }
  return item
 })
 // The tier initializer shares a closure with the live worker handlers.
 // Release old islands and their DOM listeners after adopting the scenes.
 previous=null
 let width=0,zoom=1,ratio=0,pan=0,panY=0,viewport=initial.width
 let height=initial.height,owner=true
 const compact=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4
 const reserve=(navigator.deviceMemory<=1?0:compact?24:56)*1024*1024
 function trimReserve(){
  if(!parked)return
  let remaining=2*reserve-footprintBytes(parked.scene)
  for(const item of islands){
   if(item.scene)remaining-=footprintBytes(item.scene)
   if(item.ready)remaining-=footprintBytes(item.ready.scene)
  }
  // The visible map always wins. Never lower its resolution to fit a spare.
  if(remaining<0)forget()
 }
 let daySince,previousNight
 const plane=view.querySelector('.canvas')
 const waves=id==='game'||id==='cloud'?null:waterMotion(view,plane,islands)
 let planeCenter=initial.originY,projectionDirty=true
 const nearby=[]
 // Retain only the last visible output while the worker paints the next
 // world. Moving the old canvases avoids both a screen read and a GPU copy.
 function show(){
  if(!waiting)return
  waiting=false
  for(const el of snapshots){el.remove();el.width=el.height=1}
  snapshots.length=0
  plane.style.opacity=''
  delete view.dataset.baking
  complete()
 }
 function hold(){
  if(snapshots.length)return snapshots
  const unit=width*zoom/1000
  for(const {visible,el,tier,scene} of islands){
   if(!visible||!scene||el.width<=1)continue
   const x=viewport/2+pan+(tier*spacing*10-600)*unit
   const y=planeCenter+panY-400*unit
   el.className='terrain-snapshot'
   el.style.cssText='position:absolute;pointer-events:none;left:'+x+'px;top:'+y+'px;width:'+1200*unit+'px;height:'+800*unit+'px'
   snapshots.push(el)
  }
  return snapshots
 }
 previousMount={take(track){
  clearTimeout(deadline)
  clearTimeout(warming)
  const snapshot=hold()
  owner=false
  complete()
  const restored=track!==id?recover(track):null
  if(track!==id){
   const selected=Number(view.dataset.region)
   for(const item of islands){
    if(item.tier!==selected||!park(id,item,reserve))release(item.scene)
    release(item.ready?.scene)
    item.scene=item.ready=null
   }
  }
  // Preserve the worker across track switches. Never reuse geometry from
  // another track, or a bake with different quest progress.
  return {islands:track===id?islands:null,restored,worker,busy,snapshots:snapshot}
 }}
 for(const el of snapshots)view.insertBefore(el,plane)
 if(snapshots.length)plane.style.opacity='0'
 view.dataset.baking=''
 function dispose(){
  resize.disconnect()
  clearTimeout(warming)
  for(const {d} of islands)d.clearPaints()
  for(const {el} of islands)if(!el.isConnected&&el.width>1)el.width=el.height=1
  if(!owner)return
  owner=false
  previousMount=null
  forget()
  clearTimeout(deadline)
  show()
  worker?.terminate()
  worker=null
  for(const item of islands){
   release(item.scene);release(item.ready?.scene)
   item.scene=item.ready=null
  }
 }
 function resume(){
  if(!owner||!view.isConnected)return
  // The shared animation clock may be asleep behind a modal, in a
  // background tab or in reduced-motion mode.
  if(waiting&&lastFrame)paint(lastFrame.actor,0,lastFrame.time,lastFrame.light,lastFrame.hiRes)
  refresh(view)
 }
 function watchdog(){
  clearTimeout(deadline)
  deadline=setTimeout(fail,10000)
 }
 function fail(){
  if(!owner)return
  forget()
  clearTimeout(deadline)
  worker?.terminate()
  worker=null
  busy=null
  queueMicrotask(resume)
 }
 if(typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined'&&OffscreenCanvas.prototype.transferToImageBitmap){
  try{
   worker??=new Worker(new URL('./island-worker.js',import.meta.url),{type:'module'})
   worker.onerror=worker.onmessageerror=fail
   if(busy)watchdog()
   worker.onmessage=({data})=>{
    clearTimeout(deadline)
    const job=busy,item=islands[data.tier]
    busy=null
    if(data.kind==='sky'){
     finishSky(job,data.images)
     resume()
     return
    }
    if(!view.isConnected||!worker||!owner){release(data.scene);return}
    if(job?.id!==id||!item||(!projectionDirty&&!nearby.includes(item))||job.tier!==data.tier||JSON.stringify(job.source)!==JSON.stringify(item.source)){
     release(data.scene);resume();return
    }
    release(item.ready?.scene)
    item.ready=data
    trimReserve()
    resume()
   }
  }catch{fail()}
 }
 function measure(z,x=pan,w=viewport,isletWidth,y=panY){
  projectionDirty=true
  pan=x;panY=y;viewport=w;zoom=z
  width=isletWidth??islands[0].el.parentElement.clientWidth
  ratio=Math.min(window.devicePixelRatio||1,2)
 }
 const resize=new ResizeObserver(()=>{
  projectionDirty=true
  height=view.clientHeight
  planeCenter=plane.offsetTop+plane.clientHeight/2
 })
 resize.observe(view)
 // Camera-space bounds are constant until a gesture, a crossing or a resize.
 // Visiting a far tier once releases its storage and removes it from the loop.
 function projectVisible(unit){
  projectionDirty=false
  nearby.length=0
  const cy=planeCenter+panY
  for(const item of islands){
   const {tier,el,clip}=item
   const center=pan+tier*spacing*10*unit
   const cx=viewport/2+center
   item.distance=Math.abs(center)/(width*zoom)
   item.onscreen=cx+unit*600>0&&cx-unit*600<viewport&&cy+unit*400>0&&cy-unit*400<height
   if(!item.onscreen){
    if(item.visible)dropFloor(item.scene)
    item.visible=false
    if(item.distance>=1.52){
     release(item.scene);release(item.ready?.scene)
     if(item.scene)el.width=el.height=1
     item.scene=item.ready=null
     continue
    }
   }else{
    clip.left=500-(cx+64)/unit;clip.right=500+(viewport-cx+64)/unit
    clip.top=400-(cy+64)/unit;clip.bottom=400+(height-cy+64)/unit
   }
   nearby.push(item)
  }
 }
 function paint(a,dt,time,light,hiRes){
  if(!owner)return
  if(waiting)lastFrame={actor:a,time,light,hiRes}
  if(!width||ratio!==Math.min(window.devicePixelRatio||1,2))measure(zoom)
  if(!width){show();return}
  // Budget for maximum optical zoom up front. Neither the bake key nor
  // the character's world footprint depends on a camera gesture.
  const phone=viewport<768
  const density=phone?2.5:Math.max(2.5,ratio*2)
  const resolution=Math.min(3200,Math.max(1000,Math.ceil(width*density/100)*100))
  const scale=resolution/1000
  const still=reduced(),unit=width*zoom/1000
  waves?.(dt,still,light.night>=.5,light.condition,viewport,height,ratio,planeCenter,width,pan,panY,zoom,hiRes)
  // Give a lighting reversal a chance to reuse the night pass, then
  // return those backing stores once the transition has settled.
  if(light.night)daySince=undefined
  else daySince??=time
  const daylight=daySince!==undefined&&(still||time-daySince>4)
  let candidate,priority=Infinity,nearest=Infinity,painted=false
  if(projectionDirty)projectVisible(unit)
  for(const item of nearby){
   const {el,tier,d,source,clip,onscreen:visible,distance}=item
   if(daylight){
    if(item.scene?.dark)releaseNight(item.scene)
    if(item.ready?.scene.dark)releaseNight(item.ready.scene)
   }
   if(item.ready&&item.ready.scale!==scale){
    release(item.ready.scene)
    item.ready=null
   }
   let full=false
   if(!item.scene||item.scale!==scale){
    // The main thread is a fallback only. Even a cold first island goes
    // to the worker, prioritized ahead of speculative neighboring tiers.
    if(visible&&(item.ready||!worker)){
     const next=item.ready?.scene??model(source,tier,id,scale)
     item.ready=null
     if(item.scene)next.objects.forEach((o,i)=>{
      const previous=item.scene.objects[i]
      o.elapsed=previous.elapsed
      o.alpha=previous.alpha
     })
     release(item.scene)
     item.scale=scale
     item.scene=next
     full=true
    }else if(worker&&!busy&&!item.ready){
     const rank=distance+(visible?0:4)
     if(rank<priority){priority=rank;candidate=item}
    }
   }
   if(visible&&item.scene){
    // Keep fill rate proportional to the view, not maximum zoom. Two
    // output sizes share the exact same pre-baked terrain and hit masks.
    const normal=Math.max(1000,Math.ceil(width*Math.max(1.6,ratio*1.25)/100)*100)
    // The camera promotes once at 1.25× zoom. Use only whole tenths to
    // align source rectangles and avoid resizing during every pinch event.
    const phoneSize=Math.max(100,Math.floor(width*ratio*(hiRes?1.25:1)/100)*100)
    const output=Math.min(item.scale*1000,phone?phoneSize:hiRes?resolution:normal)
    if(el.width!==Math.round(output*1.2)){
     el.width=Math.round(output*1.2);el.height=Math.round(output*.8)
     full=true
    }
    composite(item.scene,d,output/1000,a,tier*spacing*10,dt,full||!item.visible,time,still,light,clip)
   }
   if(visible&&distance<nearest){nearest=distance;painted=!!item.scene}
   item.visible=visible
  }
  if(parked&&(waiting||light.night&&!previousNight))trimReserve()
  previousNight=light.night
  if(waiting&&(painted||nearest===Infinity)){show();lastFrame=null}
  // Visible terrain first, atmosphere second, neighboring tiers last.
  // Share the worker and its existing deadline across every track.
  const sky=nextSky()
  if(sky&&!busy&&!waiting&&priority>=4){
   if(!worker){finishSky(sky);return}
   busy=sky
   watchdog()
   try{worker.postMessage(sky)}catch{fail()}
   return
  }
  if(candidate){
   if(priority>=4&&!allowWarm&&!still){
    warming??=setTimeout(()=>{
     allowWarm=true
     if(owner&&view.isConnected)refresh(view)
    },380)
    return
   }
   const {source,tier}=candidate
   busy={source,tier,id,scale,night:!!light.night}
   watchdog()
   try{worker.postMessage(busy)}catch{fail()}
  }
 }
 // A painted pixel is a hit even outside a landmark's accessible button.
 // Empty space between branches still accepts a walking destination.
 function pick(e,actor){
  for(const {land,el,scene,tier,onscreen} of nearby){
   if(!scene||!onscreen)continue
   const rect=el.parentElement.getBoundingClientRect()
   const x=1000*(e.clientX-rect.left)/rect.width,y=800*(e.clientY-rect.top)/rect.height
   if(x<0||x>1000||y<0||y>800)continue
   if(actor&&Math.abs(x-actor.x*10+tier*spacing*10)<actor.width*.21&&
     y>actor.y*8-actor.width*.9&&y<actor.y*8+7)return {actor}
   for(let i=scene.objects.length-1;i>=0;i--){
    const o=scene.objects[i],{data,width,height}=o.silhouette
    const u=Math.floor((x-o.left-o.lean*(y-o.y))/2),v=Math.floor((y-o.top)/2)
    if(u>=0&&v>=0&&u<width&&v<height&&data[v*width+u]>80)return {o,land,scene}
   }
  }
 }
 function activate(tier,index){
  const model=islands[tier].scene?.objects.find(o=>o.index===index)
  if(model&&!reduced()){model.elapsed=0;islands[tier].scene.animating=true}
 }
 // Keep a small tap target at the center of open structures such as
 // the radio mast. Transparent button margins belong to the pavement.
 function centered(e,mark){
  if(e.type==='click'&&!e.detail)return true
  const rect=mark.getBoundingClientRect()
  return Math.max(Math.abs(e.clientX-rect.left-rect.width/2),Math.abs(e.clientY-rect.top-rect.height/2))<=22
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
    if(!reduced()){hit.o.elapsed=0;hit.scene.animating=true}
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
 return {paint,measure,interactions,activate,dispose}
}
