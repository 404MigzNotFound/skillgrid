import {drawing,random,tau} from './drawing.js'

// Keep geometry and random-number consumption identical in both contexts.
// The caller owns all surfaces, including a partially painted batch on error.
function texture(target,name,w,h,scale){
 const canvas=target.create(name,Math.floor(w*scale),Math.floor(h*scale))
 const c=canvas.getContext('2d')
 c.scale(scale,scale)
 return drawing(c)
}
function clouds(parent,seed,scale){
 const {c,ellipse,gradient,glow}=texture(parent,'cloud-pile pile-'+seed,620,254,scale)
 const rand=random(seed*1204)
 glow(310,147,307,99,'#faffffcb')
 for(let row=0;row<3;row++){
  const base=129+row*38
  for(let i=0;i<20;i++){
   const t=i/19,x=60+t*490
   const r=(24+Math.sin(t*Math.PI)*(row?30:58))*(.55+.54*rand())
   const y=base-r*.27+rand()*24
   const color=gradient(x-r*.45,y-r,x+r*.55,y+r,'#fffce0','#f5fdff','#cfedff','#97c7f1')
   ellipse(x,y,r*1.35,r,color)
  }
 }
 c.globalCompositeOperation='destination-in'
 c.fillStyle=gradient(0,137,0,254,'#ffffff','#ffffffde','#ffffff00')
 c.fillRect(0,0,620,254)
}

function stars(parent,scale){
 const w=Math.min(1920,Math.max(parent.width,430)),h=Math.min(1200,Math.max(parent.height,600))
 const {c,ellipse,line,glow}=texture(parent,'stardust',w,h,scale)
 const rand=random(2382)
 for(let i=0;i<w*h/550;i++){
  const x=rand()*w,y=rand()*h,r=.32+rand()**5*1.02
  const color=['#fff6d4','#c7d8ff','#ffffff','#f9b8ff'][i%4]
  c.globalAlpha=.25+rand()*.73
  if(i%56===0){
   glow(x,y,9,9,color+'ed')
   line([[x-4,y],[x+4,y]],color,.7)
   line([[x,y-5],[x,y+5]],color,.7)
  }
  ellipse(x,y,r,r,color)
 }
}

function planet(parent,scale){
 const pen=texture(parent,'giant',330,214,scale)
 pen.glow(165,107,138,107,'#f692779c')
 rings(pen,typeof document==='undefined'?'back':'both')
}
// OffscreenCanvas and DOM canvas antialias the clipped disk differently on
// software rasterizers. Preserve the original clip for this small foreground.
export function finishPlanet(canvas,scale){
 const c=canvas.getContext('2d')
 c.scale(scale,scale)
 rings(drawing(c),'front')
}
function rings({c,local,line,ellipse},pass){
 local(165,107,()=>{
  c.rotate(-.36)
  const ring=(front)=>{
   for(const [r,w,color] of [[101,11,'#ffe6ab55'],[112,8,'#ffc481be'],[119,3,'#ffdda5'],[126,6,'#fd876a'],[138,5,'#ffd6a6c4'],[144,2,'#ffc7bb']]){
    c.beginPath();c.ellipse(0,0,r,r*.225,0,front?0:Math.PI,front?Math.PI:tau)
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
   }
  }
  if(pass!=='front')ring(false)
  if(pass==='back')return
  ellipse(0,0,69,69,'#eb9678','#ffedad',2)
  c.save();c.clip()
  for(let i=0;i<25;i++){
   const y=i*6-82
   line([[-78,y],[0,y+13],[78,y]],['#f9c17f','#ffdec0','#f27f79','#b05478','#ffbd7b'][i%5],i%3?3:8)
  }
  const shade=c.createRadialGradient(-29,-52,3,-31,-40,104)
  for(const [at,col] of [[0,'#fff3b8aa'],[.49,'#ff896222'],[.68,'#aa487781'],[.9,'#341858ee'],[1,'#644b9a']])shade.addColorStop(at,col)
  ellipse(0,0,70,70,shade)
  c.restore()
  ring(true)
 })
}

export function paintSky({id,width,height,scale},create){
 const layer={width,height,create}
 stars(layer,scale)
 if(id==='game'){
  const rand=random(1723)
  const {c,ellipse,glow}=texture(layer,'nebula',800,570,scale)
  for(let i=0;i<1600;i++){
   const x=rand()*800,y=418-x*.36+Math.cos(x*.014)*39+(rand()+rand()-1)*213
   c.globalAlpha=.035+rand()*.14
   if(i%5===0){
    const r=8+rand()*84
    glow(x,y,r*1.2,r*.75,i%2?'#ed76eaf0':'#72bbfff0')
   }else ellipse(x,y,1,.8,'#effaff')
  }
  planet(layer,scale)
  const moon=texture(layer,'far-moon',166,124,scale)
  moon.glow(83,62,79,58,'#65bbffad')
  moon.orb(83,62,34,34,'#6f7bd0')
  moon.c.beginPath();moon.c.ellipse(83,62,72,13,-.45,0,Math.PI)
  moon.c.strokeStyle='#93e9ffcf';moon.c.lineWidth=3;moon.c.stroke()
 }else{
  for(let i=1;i<=5;i++)clouds(layer,i,scale)
 }
}
