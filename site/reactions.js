import {iso,tau} from './drawing.js'

// All coordinates are local to the same foot pivot as the original prop.
// The depth pass draws effects before nearer silhouettes and after the base.
const honey='#ffdf73',cream='#fff5cf',teal='#77f4d6'
function sparks(d,x,y,p,ink,count=12){
 for(let j=0;j<count;j++){
  const t=(p+j*.134)%1
  const a=tau*j/count
  const u=x+Math.cos(a)*t*48,v=y-t*(92+17*Math.sin(a))+28*t*t
  d.line([[u,v],[u-Math.cos(a)*2,v+4]],ink,2.3*(1-t)+.6)
 }
}
function music(d,p){
 for(let j=0;j<4;j++){
  const t=(p+.25*j)%1
  const x=-40+j*26+Math.sin(t*tau)*8,y=-73-110*t
  d.ellipse(x,y,6,4,j%2?cream:honey,'#553e36',1.4)
  d.line([[x+5,y],[x+5,y-16],[x+11,y-12]],'#50382b',2.8)
 }
}
function windows(d,p){
 const {wall,glow}=d
 glow(-36,-18,68,82,'#ffbd3066')
 for(const side of [1,-1]){
  const n=side===1?5:4,pitch=side===1?20.8:21
  wall(side===1?-52:52,side===1?42:-42,0,side,rect=>{
   for(let k=0;k<n;k++)for(let j=0;j<2;j++){
    if((side===1&&k===2&&!j)||p*9<k+j)continue
    const x=k*pitch+6.5,y=j*42+11
    for(const a of [0,5.2]){
     rect(x+a,y,3.5,12,honey)
     rect(x+a,y+14,3.5,5,cream)
    }
   }
  })
 }
}

export function respond(d,o){
 const {c,line,face,drum,ellipse,orb,glow,box}=d
 const p=Math.min(1,o.elapsed/1.65)
 const arc=Math.sin(Math.PI*p)
 const wave=Math.sin(p*tau*2)
 c.globalAlpha*=Math.min(1,arc*5)
 switch(o.kind){
  case 'cup':case 'windsock':case 'dish':case 'sundial':case 'prism':case 'gear':
   sparks(d,0,-34,p,o.kind==='prism'?teal:honey,8)
   break
  case 'gramophone':music(d,p);break
  case 'tree':case 'bush':
   for(let j=0;j<7;j++){
    const t=(p+j*.13)%1,x=32*Math.sin(t*5+j)+15*t,y=(t-1)*(o.kind==='tree'?97:39)
    face([[x,y],[x+6,y-4],[x+4,y+1],[x,y+2]],j%2?'#d6b651':'#96ac4d')
   }
   break
  case 'lamp':
   glow(0,-72,41,42,'#ffcf54bb')
   glow(0,0,40,21,'#f9d2739c')
   break
  case 'fountain':
   for(let i=0;i<11;i++){
    const t=(p*2+i/11)%1,a=i*2.4
    const x=Math.cos(a)*24*t,y=-48+30*t-64*Math.sin(t*Math.PI)
    ellipse(x,y,2.2,3.2,i%2?'#dbffff':'#93edeb')
   }
   ellipse(0,-16,22*arc,10*arc,null,'#fffdee',2)
   break
  case 'lighthouse':
  case 'bell tower':
   glow(0,-163,56,51,'#ffd246b0')
   for(let k=0;k<3;k++){
    const r=24+((p+k/3)%1)*77
    ellipse(0,-163,r,r*.36,null,cream,2)
   }
   break
  case 'tower':
   for(let k=0;k<4;k++)orb(0,-53-k*38,4,4,(p*9|0)%4===k?cream:'#eab741')
   glow(0,-208,25,25,'#ff543acc')
   break
  case 'observatory':{
   const x=48+126*arc,y=-165-86*arc
   line([[48,-165],[x,y]],'#fff4afc4',2)
   glow(x,y,19,19,'#ffe660df')
   line([[x-9,y],[x+9,y]],cream,2);line([[x,y-9],[x,y+9]],cream,2)
   break
  }
  case 'castle':
   for(const x of [-62,0,62]){
    const y=x===0?-218:x<0?-159:-165
    face([[x,y],[x+12,y+3*wave],[x+26,y-2*wave],[x+23,y+11],[x,y+12]],'#d55034')
    sparks(d,x,y,p,honey,5)
   }
   break
  case 'greenhouse':
   for(let j=0;j<7;j++){
    const x=j*13-77,y=(x+80)*.56-9
    const h=(25+12*Math.sin(j*7))*arc
    line([[x,y],[x-4,y-h]],'#617b31',2)
    for(let i=0;i<5;i++)ellipse(x-4+4*Math.cos(i*tau/5),y-h+4*Math.sin(i*tau/5),3.6,3.4,j%2?'#ec7f55':cream)
    ellipse(x-4,y-h,2.6,2.6,honey)
   }
   break
  case 'pier':
   for(let i=0;i<5;i++){
    const x=i*20-40,y=-46+Math.sin(p*tau+i)*6
    glow(x,y,18,23,'#ffc64299');orb(x,y,6,9,i%2?honey:'#f57c39')
   }
   break
  case 'piano pavilion':
   for(let i=0;i<13;i++)if(i===Math.floor(13*p))box(-52+i*8,-23,7.4,49,63,4,honey)
   music(d,p)
   break
  case 'vinyl studio':case 'amphitheater':case 'concert hall':
   music(d,p)
   break
  case 'catapult':{
   const x=-55+182*p,y=-176-136*arc+179*p
   ellipse(x,5,10,4,'#3c291a47')
   orb(x,y,13,13,'#454d4a')
   if(p>.82)ellipse(127,0,52*(p-.82),26*(p-.82),null,cream,2)
   break
  }
  case 'sprite forge':
   glow(-34,-13,68,64,'#ffb321a4')
   sparks(d,-35,-23,p,honey,19)
   sparks(d,10,-157,p,'#ffcd78',7)
   break
  case 'pendulum':
   for(let i=-2;i<=2;i++){
    const a=.78*Math.sin(p*tau*2+i*.18)
    ellipse(Math.sin(a)*109,-145+Math.cos(a)*109,15,15,null,'#fff0b6ad',1.8)
   }
   break
  case 'obstacle arena':
   for(let i=0;i<3;i++){
    const t=(p+i/3)%1
    const x=-61+t*126,y=-92-Math.sin(t*Math.PI)*68
    ellipse(x,y,2+Math.abs(Math.cos(6*Math.PI*t))*6,10,honey,'#b57d30',2)
   }
   break
  case 'traffic bridge':
   for(const v of [-12,12]){
    const u=v>0?126*p-68:58-126*p
    box(u,v-5,16,10,46,6,v<0?'#d86038':'#fff3da',true)
    box(u+4,v-4,8,8,52,4,'#80acb9')
   }
   break
  case 'turbine':case 'scaling turbine':
   for(let i=0;i<4;i++){
    const x=180*((p+i*.25)%1)-105,y=-162+i*17
    line([[x,y],[x+22,y-4],[x+35,y-2]],cream,2)
   }
   break
  case 'container crane':
  case 'container dock':
   box(-9,-9,18,18,85+40*arc,16,'#d6843f',true)
   line([iso(0,0,101+40*arc),[0,-146]],'#574032',2)
   break
  case 'database silos':
   for(const [x,y] of [[-45,0],[45,0],[0,29]]){
    const v=y-15-(p*110)%98
    ellipse(x,v,31,12,null,teal,2)
   }
   break
  case 'server pods':
   for(let j=0;j<3;j++)for(let k=0;k<5;k++){
    const [x,y]=iso(-27+34*j,30,19+15*k)
    if((k+j+Math.floor(p*12))%4<2)orb(x,y,3,3,teal)
   }
   break
  case 'bench':case 'fence':
   for(let i=0;i<3;i++){
    const x=45*p-i*17,y=-22-62*p+7*i
    line([[x-6,y-wave*6],[x,y],[x+6,y-wave*6]],cream,2)
   }
   break
  default:windows(d,p)
 }
}
