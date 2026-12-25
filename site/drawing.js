// Orthographic drawing tools. Local dimensions are measured along the two
// paving axes, height is measured vertically in the 1000 x 800 artboard.
export const slope=13/23
export const iso=(u,v,h=0)=>[u-v,(u+v)*slope-h]
export const tau=2*Math.PI
export function tone(hex,value){
 const n=parseInt(hex.slice(1),16)
 const c=shift=>Math.min(255,Math.max(0,Math.round(((n>>shift)&255)*value)))
 return '#'+[16,8,0].map(k=>c(k).toString(16).padStart(2,'0')).join('')
}
export function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function drawing(c,live=false){
 // CanvasGradient is evaluated in the transform at fill time. Share the
 // unit-space shader without quantizing subpixel centers, opacity or scale.
 // No cache for one-shot bakes, sweeps, or time-varying endpoints.
 const paints=live?new Map():null
 const capacity=live&&navigator.deviceMemory<=4?16:32
 function keep(key,g){
  if(!paints)return
  if(paints.size>=capacity)paints.delete(paints.keys().next().value)
  paints.set(key,g)
 }
 function clearPaints(){paints?.clear()}
 function local(x,y,draw){
  c.save();c.translate(x,y);draw();c.restore()
 }
 function line(points,color,width=1,closed=false){
  c.beginPath()
  for(const p of points)c.lineTo(...p)
  if(closed)c.closePath()
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function face(points,color,edge,width=.65){
  c.beginPath()
  for(const p of points)c.lineTo(...p)
  c.closePath()
  c.fillStyle=color;c.fill()
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
 }
 function ellipse(x,y,w,h,color,edge,width=1){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
  if(color){c.fillStyle=color;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
 }
 function gradient(x,y,a,b,...colors){
  const g=c.createLinearGradient(x,y,a,b)
  colors.forEach((t,i)=>g.addColorStop(i/(colors.length-1),t))
  return g
 }
 function glow(x,y,w,h,color){
  local(x,y,()=>{
   c.scale(w,h)
   let g=paints?.get(color)
   if(!g){
    g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,color);g.addColorStop(.52,color.slice(0,7)+'30');g.addColorStop(1,color.slice(0,7)+'00')
    keep(color,g)
   }
   ellipse(0,0,1,1,g)
  })
 }
 function orb(x,y,w,h,color){
  local(x,y,()=>{
   c.scale(w,h)
   const key=paints&&'orb'+color
   let g=paints?.get(key)
   if(!g){
    g=c.createRadialGradient(-.46,-.55,.08,-.2,-.24,1.28)
    for(const [t,l] of [[0,1.23],[.38,1.06],[.72,.89],[.88,.72],[1,.77]])g.addColorStop(t,tone(color,l))
    keep(key,g)
   }
   ellipse(0,0,1,1,g)
  })
 }
 function plane(u,v,w,d,z,color,edge,width){
  face([[u,v],[u+w,v],[u+w,v+d],[u,v+d]].map(([x,y])=>iso(x,y,z)),color,edge,width)
 }
 function box(u,v,w,d,z,h,color,trim=false){
  const a=iso(u,v+d,z),b=iso(u+w,v+d,z),e=iso(u+w,v,z)
  const lift=([x,y])=>[x,y-h],A=lift(a),B=lift(b),E=lift(e)
  const shade=k=>gradient(...B,...b,tone(color,k),tone(color,k-.065))
  face([a,b,B,A],shade(.96))
  face([b,e,E,B],shade(.75))
  plane(u,v,w,d,z+h,tone(color,1.09))
  if(trim){
   line([A,B,E],'#fffcde9c',.95)
   line([a,b,e],'#382f332f',.9)
   line([B,b],'#412f282b',.8)
  }
 }
 function drum(x,y,r,top,h,color,cap=tone(color,1.09)){
  const g=gradient(x-r,0,x+r,0,...[.91,1.04,.98,.84,.68,.76].map(k=>tone(color,k)))
  c.beginPath();c.ellipse(x,y,r,r*.4,0,0,Math.PI)
  c.ellipse(x,y-h,top,top*.4,0,Math.PI,tau);c.closePath()
  c.fillStyle=g;c.fill()
  if(top)ellipse(x,y-h,top,top*.4,cap)
 }
 // Draw joinery, masonry, and windows on either vertical face.
 function wall(u,v,z,side,fn){
  local(...iso(u,v,z),()=>{
   c.transform(side,slope,0,-1,0,0)
   fn((x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)})
  })
 }
 function beam(a,b,w,color){
  line([a,b],tone(color,.68),w+1)
  line([a,b.map((v,i)=>v-(i?1:0))],color,w-1)
  line([a,b].map(([x,y])=>[x-w*.3,y-w*.2]),tone(color,1.28),w*.18)
 }
 return {c,clearPaints,local,line,face,ellipse,gradient,glow,orb,plane,box,drum,wall,beam}
}
