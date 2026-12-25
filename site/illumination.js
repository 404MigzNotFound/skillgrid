import {drawing,iso} from './drawing.js'
import {coasts} from './coasts.js'
import {portLight} from './ports.js'
import {circuitry} from './metropolis.js'
import {reflections} from './tides.js'
import {layout} from './layout.js'
import {runway,skySpan} from './platforms.js'
import {power} from './outposts.js'

// One extra exposure of each immutable texture. Source-atop keeps the
// original alpha at the shoreline and in the gaps between tree branches.
function shade(image,scale,color){
 const {width,height}=image
 const canvas=typeof document==='undefined'?new OffscreenCanvas(width,height)
  :Object.assign(document.createElement('canvas'),{width,height})
 const c=canvas.getContext('2d')
 c.drawImage(image,0,0)
 c.globalCompositeOperation='source-atop'
 c.fillStyle=color
 c.fillRect(0,0,width,height)
 c.globalCompositeOperation='source-over'
 c.scale(scale,scale)
 return c
}
export function nightLayer(scene,scale){
 const {realm,tier}=scene
 const tint=realm==='game'?'#17144594':realm?'#13215cad':coasts[scene.id].dusk
 const base=shade(scene.floor,scale,tint),d=drawing(base)
 base.translate(100,0)
 if(realm)d.local(500,404,()=>runway(d,layout(realm,tier)))
 else{
  reflections(d,scene)
  if(scene.id==='ai')d.local(500,404,()=>circuitry(d,layout('ai',tier)))
 }
 for(const rail of scene.rails){
  const strip=shade(rail.bitmap,scale,'#1729409c')
  if(realm){
   const sign=rail.x>0?1:-1
   skySpan(d,sign,-1,realm,true)
   strip.translate(-rail.x,-rail.y)
   skySpan(drawing(strip),sign,1,realm,true)
  }
  rail.dark=strip.canvas
 }
 // Match day-sprite identity. Every lamp still contributes both of its
 // light pools to the floor, even when its night sprite is shared.
 const shaded=new Map()
 for(const o of scene.objects){
  if(o.kind==='lamp'){
   const cold=scene.id==='ai'
   d.glow(o.x,o.y,68,32,cold?'#3879e292':'#ffa83992')
   d.glow(o.x,o.y,33,15,cold?'#90fff7ad':'#ffe395ad')
  }
  if(shaded.has(o.bitmap)){o.dark=shaded.get(o.bitmap);continue}
  const c=shade(o.bitmap,scale,realm?'#19194975':o.kind==='tree'?'#0e2447a8':'#192b4a96')
  c.translate(o.w/2,o.y-o.top)
  if(o.size)c.scale(...o.size)
  if(realm)power(drawing(c),o,realm,tier)
  else if(o.index!==undefined)portLight(drawing(c),o.kind,scene.id)
  if(o.panes?.length){
   const pen=drawing(c)
   // Coordinates come directly from the two isometric walls. The
   // mullions, doors and frames stay clear of the illuminated glass.
   for(const [i,p] of o.panes.entries()){
    const {u,v,direction,x,y,width,a}=p
    if((i+o.index)%5===2)continue
    pen.wall(u,v,0,direction,rect=>{
     const tint=(i+o.index)%3?'#ffc45a':'#ff9a41'
     for(const [left,w] of [[1.8,width*.49-1.8],[width*.49+1,width*.51-2.4]]){
      rect(x+left,y+1.3,w,a*.65-1.3,tint)
      rect(x+left,y+a*.65+1.2,w,a*.35-3.6,'#ffebaa')
     }
    })
   }
   pen.glow(-38,-40,66,55,'#ffb34042')
   d.glow(o.x-33,o.y+26,72,33,'#f09a383b')
  }
  o.dark=c.canvas
  shaded.set(o.bitmap,o.dark)
 }
 scene.dark=base.canvas
}

export function weatherDetail(d,o,t,night,wet,id){
 const {c,glow,ellipse,face,gradient}=d
 const alpha=c.globalAlpha
 const clock=(t||0)+o.phase
 if(night&&o.kind==='lamp'){
  c.globalAlpha=alpha*night
  glow(0,-72,39,39,id==='ai'?'#58edffcd':'#ffbe39cf')
  ellipse(0,-72,4.8,6.4,id==='ai'?'#c6ffff':'#fff3b4')
 }else if(night&&o.kind==='lighthouse'){
  c.globalAlpha=alpha*night
  const angle=clock*.81,x=327*Math.cos(angle),y=114*Math.sin(angle)
  const beam=gradient(0,-164,x,y-164,'#fff8c7c2','#ffe9a654','#ffedaf00')
  const dx=43*Math.sin(angle),dy=37*Math.cos(angle)
  face([[0,-168],[x+dx,y-164-dy],[x-dx,y-164+dy],[0,-160]],beam)
  glow(0,-164,68,62,'#ffd152ed')
  ellipse(0,-164,10,11,'#fff8cc')
 }
 if(wet&&o.roof){
  const [w,b,h,rise]=o.roof
  const at=(u,p)=>iso(u,b*p,h+rise*(1-p))
  const sheen=gradient(...at(-w,0),...at(w,0),'#c3eaff08','#c3eaff70','#c3eaff0c')
  c.globalAlpha=alpha*wet*(.69+.14*Math.sin(clock*2))
  face([at(-w,0),at(w,0),at(w,1),at(-w,1)],sheen)
  for(let i=0;i<4;i++){
   const p=(clock*.85+i*.21)%1,u=(i-1.6)*w*.48
   d.line([at(u,p),at(u,Math.min(1,p+.13))],'#f1ffffab',1.5)
  }
 }
 c.globalAlpha=alpha
}

// Fixed impact sites on the street network and in open water. Paint under
// the walker and the trees so rings never cross a roof or the character.
export function groundEffects(d,scene,t,wet,clip){
 const {c,ellipse}=d
 function impact(x,y,phase,puddle){
  if(x<clip.left-25||x>clip.right+25||y<clip.top-10||y>clip.bottom+10)return
  const f=(t*.92+phase)%1
  c.globalAlpha=wet
  if(puddle)ellipse(x,y,19,6,'#82b5c74d')
  for(let j=0;j<2;j++){
   const p=f-j*.24
   if(p<=0)continue
   const radius=(puddle?18:24)*p
   c.globalAlpha=wet*(1-p)*.75
   ellipse(x,y,radius,radius*.34,null,'#e7fcff',1.45)
  }
 }
 for(const p of scene.puddles)impact(p.x,p.y,p.phase,true)
 for(const p of scene.drops)impact(p.x,p.y,p.phase,false)
 c.globalAlpha=1
}
