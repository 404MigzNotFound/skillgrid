import {spacing} from './walkways.js'

// Same seeded paired crests as the original SVGs. Use a single camera-sized
// underlay, with the map's current transform even during an eased zoom.
function wavelets(tier){
 let seed=41+tier*97
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const waves=[]
 for(const row of [-5,14,30,53,68,84,101]){
  const left=(rand()-.5)*45,side=rand()<.5?1:-1
  for(const x of [left-6,100-left]){
   waves.push({x:x/100,y:(row+rand()*12-6)/100,w:(4+rand()*5)/100,
    flow:side*(20+rand()*28),period:5+rand()*5,delay:rand()*10})
  }
 }
 return waves
}
function sprite(w,h){
 const el=document.createElement('canvas')
 el.width=w*4;el.height=h*4
 const c=el.getContext('2d')
 c.scale(4,4)
 return c
}
function crest(night){
 const c=sprite(84,22)
 c.lineWidth=2;c.lineCap='round'
 c.strokeStyle=night?'#4188cd':'#38766e66'
 c.stroke(new Path2D('M2 8q19-5 42-1t37-2M17 14q12-3 23-1t19-1'))
 c.lineWidth=1.7
 c.strokeStyle=night?'#c0f4ff':'#fffde5'
 c.stroke(new Path2D('M3 6q19-5 41-1t36-2M17 12q12-3 23-1m4 1h6m-23 6h9m-19-1h2'))
 return c.canvas
}
function firefly(){
 const c=sprite(40,40)
 for(const [radius,blur,color] of [[5.5,10,'#fad54c70'],[2.5,4,'#ffdd65']]){
  c.shadowColor=color;c.shadowBlur=blur*4
  c.beginPath();c.arc(20,20,radius,0,Math.PI*2)
  c.fillStyle=color;c.fill()
 }
 c.shadowBlur=0;c.fillStyle='#fff8b6'
 c.beginPath();c.arc(20,20,1.5,0,Math.PI*2);c.fill()
 return c.canvas
}
// Sample CSS ease-in-out once. Every six seconds the glimmer reverses.
const ease=new Float32Array(257)
for(let i=0;i<=256;i++){
 let t=i/256
 for(let k=0;k<4;k++)t-=(1.26*t-.78*t*t+.52*t*t*t-i/256)/(1.26-1.56*t+1.56*t*t)
 ease[i]=t*t*(3-2*t)
}
const frames=[[0,0,0,0],[.2,8,-13,.77],[.55,-5,-9,.18],[.78,-14,-25,.91],[1,0,0,0]]
let spark,day,moon
function lights(el,time,still,width,hiRes,ratio){
 // The eight centers span 8–68% horizontally and 10–67% vertically.
 // Match .spark-batch, allowing the full flight path and 20px halo.
 const w=width*.60+68,h=width*.8*.57+70
 const scale=ratio*(hiRes?1.25:1)
 if(el.width!==Math.round(w*scale)||el.height!==Math.round(h*scale)){
  el.width=Math.round(w*scale);el.height=Math.round(h*scale)
 }
 const c=el.getContext('2d')
 c.setTransform(scale,0,0,scale,0,0)
 c.clearRect(0,0,w,h)
 spark??=firefly()
 for(let i=0;i<8;i++){
  const p=1-Math.abs((time+i*1.31)%12/6-1)
  let j=1
  while(frames[j][0]<p)j++
  const a=frames[j-1],b=frames[j],u=ease[Math.round((p-a[0])/(b[0]-a[0])*256)]
  const x=width*(i*29%85)/100+15.5,y=width*.8*(i*19%65)/100+26.5
  c.globalAlpha=still?1:a[3]+(b[3]-a[3])*u
  c.drawImage(spark,x+(still?0:a[1]+(b[1]-a[1])*u),y+(still?0:a[2]+(b[2]-a[2])*u),40,40)
 }
}
// Drawing modules are also loaded by the terrain worker. Keep browser
// dependencies local to the mounted water surface.
export function waterMotion(view,plane,islands){
 const wide=matchMedia('(min-width: 768px)')
 const el=document.createElement('canvas')
 el.className='wave-batch'
 el.setAttribute('aria-hidden','true')
 view.prepend(el)
 const c=el.getContext('2d')
 const groups=islands.map(({land,tier})=>({
  land,tier,waves:wavelets(tier),glints:land.querySelector('.spark-batch'),elapsed:0
 }))
 // The camera only translates and scales uniformly. Read its two end
 // matrices once and sample the browser's own eased progress, including
 // overshoot and reversals. Fall back to the live matrix for other formats.
 let easing=false,glide,elapsed=0
 plane.addEventListener('transitionrun',e=>{
  if(e.target!==plane||e.propertyName!=='transform')return
  easing=true;glide=null
  const effect=plane.getAnimations?.().find(a=>a.transitionProperty==='transform')?.effect
  const keys=effect?.getKeyframes?.()
  if(keys?.length===2&&keys.every(k=>k.easing==='linear'&&/^matrix(3d)?\(/.test(k.transform))){
   const [from,to]=keys.map(k=>new DOMMatrixReadOnly(k.transform))
   glide={effect,from,to}
  }
 })
 for(const type of ['transitioncancel','transitionend'])plane.addEventListener(type,e=>{
  if(e.target===plane&&e.propertyName==='transform'){easing=false;glide=null}
 })
 return (dt,still,night,weather,width,height,ratio,center,size,x,y,z,hiRes)=>{
  if(view.hasAttribute('data-gesturing'))return
  if(wide.matches&&navigator.maxTouchPoints>0){
   ratio=Math.min(ratio,1.5)
   hiRes=false
  }
  const wPixels=Math.round(width*ratio),hPixels=Math.round(height*ratio)
  const resize=el.width!==wPixels||el.height!==hPixels
  elapsed+=dt
  if(!still&&!easing&&!resize&&dt>.016&&elapsed<.032)return
  dt=elapsed;elapsed=0
  if(easing&&!still){
   const t=glide?.effect.getComputedTiming().progress
   if(t!=null){
    const {from,to}=glide
    x=from.e+(to.e-from.e)*t;y=from.f+(to.f-from.f)*t;z=from.a+(to.a-from.a)*t
   }else{
    const transform=new DOMMatrixReadOnly(getComputedStyle(plane).transform)
    x=transform.e;y=transform.f;z=transform.a
   }
  }
  if(resize){el.width=wPixels;el.height=hPixels}
  c.setTransform(ratio,0,0,ratio,0,0)
  c.clearRect(0,0,width,height)
  const tile=night?(moon??=crest(true)):(day??=crest(false))
  const w=z*size,top=center+y-.4*w
  for(const g of groups){
   if(g.land.classList.contains('offstage')){
    if(g.glints&&g.glints.width!==1)g.glints.width=g.glints.height=1
    continue
   }
   const left=width/2+x+w*(g.tier*spacing/100-.5)
   const visible=left+w*1.4>=0&&left-w*.4<=width
   const f=g.glints
   if(f){
    if(visible&&night&&weather!=='calm')lights(f,g.elapsed,still,size,hiRes,ratio)
    else if(f.width!==1)f.width=f.height=1
   }
   if(!visible)continue
   g.elapsed+=dt
   for(const wave of g.waves){
    const p=(g.elapsed+wave.delay)%wave.period/wave.period
    const length=w*wave.w,breadth=length*(still?1:.6+.49*p)
    const px=left+w*wave.x+(length-breadth)/2+(still?0:wave.flow*p*z)
    const py=top+.8*w*wave.y+(still?0:(22*p-9)*z)
    if(px>width||px+breadth<0||py>height||py+length*22/84<0)continue
    c.globalAlpha=still?.25:p<.32?2*p:p<.58?.64-.2*(p-.32)/.26:.44*(1-p)/.42
    c.drawImage(tile,px,py,breadth,length*22/84)
   }
  }
 }
}
