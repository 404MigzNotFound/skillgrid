import {drawing,random,tau} from './drawing.js'

// These textures live behind the camera, independent of pan, zoom and
// lesson selection. CSS changes opacity and position as conditions change.
function texture(parent,name,w,h,scale){
 const canvas=document.createElement('canvas')
 canvas.width=w*scale;canvas.height=h*scale;canvas.className=name
 const c=canvas.getContext('2d')
 c.scale(scale,scale)
 parent.append(canvas)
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
 const w=Math.min(1920,Math.max(innerWidth,430)),h=Math.min(1200,Math.max(innerHeight,600))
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
 const {c,local,glow,line,ellipse}=texture(parent,'giant',330,214,scale)
 glow(165,107,138,107,'#f692779c')
 local(165,107,()=>{
  c.rotate(-.36)
  const ring=(front)=>{
   for(const [r,w,color] of [[101,11,'#ffe6ab55'],[112,8,'#ffc481be'],[119,3,'#ffdda5'],[126,6,'#fd876a'],[138,5,'#ffd6a6c4'],[144,2,'#ffc7bb']]){
    c.beginPath();c.ellipse(0,0,r,r*.225,0,front?0:Math.PI,front?Math.PI:tau)
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
   }
  }
  ring(false)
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

function element(parent,className){
 const el=document.createElement('div')
 el.className=className;parent.append(el)
 return el
}
export function horizon(id){
 const sea=document.querySelector('.sea')
 const old=sea.querySelector('.horizon')
 if(old?.dataset.track===id)return
 old?.remove()
 if(id!=='game'&&id!=='cloud')return
 const scale=Math.min(window.devicePixelRatio||1,2)
 const space=id==='game',layer=element(sea,'horizon '+(space?'cosmos':'stratus'))
 layer.dataset.track=id
 element(layer,'dusk')
 stars(layer,scale)
 if(space){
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
  element(layer,'ion-veil')
  for(let i=0;i<6;i++)element(layer,'shooting-star meteor-'+i)
 }else{
  for(let i=1;i<=5;i++)clouds(layer,i,scale)
  element(layer,'cloud-shade')
  element(layer,'sheet-light').innerHTML=`<svg viewBox="0 0 200 100" fill="none" stroke="#f9fcff" stroke-width="2">
   <path d="M3 51L45 41 37 50 89 28 79 46 128 20 148 24 193 13M79 46L70 61 109 48 98 59 136 59" /></svg>`
  element(layer,'high-wind')
 }
}

const balloon=`<svg viewBox="0 0 92 132" aria-hidden="true">
 <path d="M25 77L38 109H54L68 77M35 85L43 112M58 85L50 112" fill="none" stroke="#4a4652" stroke-width="2"/>
 <path d="M45 4C-8 4-8 61 34 91H58C99 61 99 4 45 4" fill="#ea6543" stroke="#b65337" stroke-width="2"/>
 <path d="M46 4Q-4 19 37 91H55Q96 19 46 4" fill="#fff0c8"/>
 <path d="M46 4Q25 18 42 91H50Q67 18 46 4" fill="#ff9846"/>
 <path d="M85 31C82 75 34 78 13 57Q20 76 34 91H58Q91 64 85 31" fill="#9a3f563d"/>
 <path d="M10 48Q46 61 83 48L81 55Q46 68 12 55" fill="#e79e39"/>
 <path d="M32 88H60L57 96H35" fill="#24445a"/>
 <rect x="34" y="106" width="24" height="17" rx="4" fill="#324c62" stroke="#ffe1ad" stroke-width="2"/>
 <path d="M39 113H52" stroke="#83ffed" stroke-width="4"/>
 <path d="M17 34Q21 19 32 17" stroke="#fff" opacity=".7" stroke-width="5" stroke-linecap="round" fill="none"/>
</svg>`
const probe=`<svg viewBox="0 0 126 92" aria-hidden="true">
 <g transform="rotate(-24 63 46)">
 <path d="M20 51H106" stroke="#d3bee6" stroke-width="6"/>
 <path d="M5 35H39V65H5ZM87 35H121V65H87Z" fill="#4857ab" stroke="#bbc9ff" stroke-width="2"/>
 <path d="M16 35V65M28 35V65M98 35V65M110 35V65M5 50H39M87 50H121" stroke="#88d7ff"/>
 <path d="M47 31L65 24 81 32V63L65 73 47 64" fill="#f9cf6d"/>
 <path d="M65 40L81 32V63L65 73" fill="#e28465"/>
 <path d="M48 31L65 40 81 32" stroke="#fff7cc" fill="#ffe6a8" stroke-width="2"/>
 <path d="M50 47L61 52M50 53L61 58" stroke="#2e3366" stroke-width="3"/>
 <path d="M43 6Q61 44 86 23Z" fill="#fff8d8"/><path d="M64 28L70 6" stroke="#c2c6e9" stroke-width="3"/>
 <circle cx="70" cy="6" r="4" fill="#ff76b5"/></g></svg>`
const drone=`<svg viewBox="0 0 64 58" aria-hidden="true">
 <path d="M20 40L24 53 28 40M38 40L42 53 46 40" fill="#58fafe"/>
 <path d="M32 7V20" stroke="#30426a" stroke-width="3"/><circle cx="32" cy="7" r="4" fill="#ff8366"/>
 <rect x="5" y="23" width="54" height="14" rx="6" fill="#ff9d49" stroke="#353155" stroke-width="2"/>
 <rect x="12" y="15" width="40" height="29" rx="12" fill="#fff8dd" stroke="#353155" stroke-width="2"/>
 <rect x="16" y="20" width="32" height="18" rx="8" fill="#27335d"/>
 <path d="M25 26V32M39 26V32" stroke="#8afffe" stroke-width="4" stroke-linecap="round"/></svg>`
const rock=`<svg viewBox="0 0 81 70" aria-hidden="true">
 <path d="M4 28L19 8 49 4 73 17 77 39 49 63 18 55" fill="#62588d"/>
 <path d="M4 28L19 8 49 4 73 17 38 29" fill="#bab3d5"/>
 <path d="M4 28L38 29 49 63 18 55" fill="#9184ae"/>
 <path d="M49 63L66 33 77 39" fill="#403466"/>
 <ellipse cx="24" cy="39" rx="7" ry="6" fill="#685c92"/><ellipse cx="41" cy="15" rx="10" ry="4" fill="#8a7ca3"/></svg>`
export function airborne(id,tier,x,y){
 const space=id==='game'
 const extra=space?[0,1,2,3].map(i=>`<i aria-hidden="true" class="pebble rock-${i}" style="animation-delay:-${i*4+tier*2}s">${rock}</i>`).join('')
  :`<i class="sonde" aria-hidden="true">${balloon}</i>`
 return `${extra}
 <button type="button" data-prop="boat" class="aerostat" aria-label="${space?'Ping the satellite':'Signal the weather balloon'}" style="animation-delay:-${tier*2}s">${space?probe:balloon}<span aria-hidden="true"></span></button>
 <button type="button" data-prop="gull" class="dock-drone" style="left:${x-7}%;top:${y-.6}%" aria-label="Greet the dock robot">${drone}</button>`
}
