import {random,tau} from './drawing.js'

const approach=(a,b,step)=>a+Math.sign(b-a)*Math.min(step,Math.abs(b-a))
const rainfall=mode=>mode==='rain'?1:mode==='drizzle'?.42:0

// A single screen-space pass means that a zoomed-out four-tier view
// costs the same as a close-up. No per-drop DOM nodes or frame arrays.
export function weatherPass(view,sky,initial){
 const canvas=view.querySelector('.precipitation'),c=canvas.getContext('2d')
 const rand=random(601)
 const pool=Array.from({length:216},()=>({
  u:rand(),v:rand(),speed:.72+rand()*.5,radius:.85+rand()*1.55,phase:rand()*tau
 }))
 const light={sunset:sky.sunset,night:Number(sky.night),wet:rainfall(sky.weather),snow:Number(sky.weather==='snow')}
 let w=initial.width,h=initial.height,ratio=0,painted=false
 const size=new ResizeObserver(([entry])=>{
  w=entry.contentRect.width;h=entry.contentRect.height
 })
 size.observe(view)
 function draw(t,dt,still){
  const wet=rainfall(sky.weather),snow=Number(sky.weather==='snow')
  light.sunset=approach(light.sunset,sky.sunset,still?1:dt*.7)
  light.night=approach(light.night,Number(sky.night),still?1:dt*1.65)
  light.wet=approach(light.wet,wet,still?1:dt*.65)
  light.snow=approach(light.snow,snow,still?1:dt*.65)
  if(!c||!w||!h||still||(!light.wet&&!light.snow)){
   if(painted){canvas.width=canvas.height=1;painted=false}
   return light
  }
  const d=Math.min(window.devicePixelRatio||1,2)
  if(!painted||ratio!==d||canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   ratio=d;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
   c.setTransform(d,0,0,d,0,0)
  }
  painted=true
  c.clearRect(0,0,w,h)
  const capacity=Math.min(pool.length,Math.ceil(w*h/2900))
  if(light.wet){
   const speed=wet===.42?355:568
   c.strokeStyle='#e3f8ff'
   c.globalAlpha=.63*light.wet
   c.lineWidth=Math.round(d)/d
   c.beginPath()
   for(let i=0;i<capacity;i++){
    const p=pool[i],f=p.v+t*speed*p.speed/(h+28)
    const y=(f%1)*(h+28)-14
    const x=((p.u+Math.floor(f)*.317)%1)*(w+h*.21)-y*.21
    if(x<0||x>w+4||y>h)continue
    const length=p.radius*(wet===.42?4:8)
    c.moveTo(x,y);c.lineTo(x-length*.21,y+length)
   }
   c.stroke()
  }
  if(light.snow){
   c.globalAlpha=light.snow*.88
   c.fillStyle='#fffdf1';c.beginPath()
   for(let i=0;i<capacity*.68;i++){
    const p=pool[i],y=((p.v+t*39*p.speed/(h+8))%1)*(h+8)-4
    const x=p.u*(w+54)-27+23*Math.sin(t*.83+p.phase)+6*Math.sin(t*1.4+p.phase)
    if(x<0||x>w||y<0||y>h)continue
    c.moveTo(x+p.radius,y);c.arc(x,y,p.radius,0,tau)
   }
   c.fill()
  }
  return light
 }
 return {draw,dispose:()=>size.disconnect()}
}
