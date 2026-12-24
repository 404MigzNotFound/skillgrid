import {cityPylon} from './metropolis.js'
import {iso,tone,tau,random} from './drawing.js'

// Materials for shore, walking surface, footbridges and night exposure.
// Lots and tiles are always taken from the routing plan.
export const coasts={
 cyber:{turf:'#96bad2',rim:'#e0f6ff',cliff:'#63769a',road:'#8297ae',deck:'#8ca1b1',rail:'#384d6b',trim:'#90faff',dusk:'#0b235c95'},
 net:{turf:'#91c76d',rim:'#ffdf9e',cliff:'#d5a36b',road:'#f7d58e',deck:'#cc915b',rail:'#955333',trim:'#6dfff9',dusk:'#0d316698'},
 trade:{turf:'#d5b684',rim:'#f5dfb8',cliff:'#b27752',road:'#dfac87',deck:'#deb98b',rail:'#824336',trim:'#ffce68',dusk:'#20264e97'},
 ai:{turf:'#a4b4de',rim:'#f2feff',cliff:'#384d97',road:'#768aca',deck:'#c1dbff',rail:'#444291',trim:'#6bffff',dusk:'#1b1b7196'},
 music:{turf:'#ceb7d3',rim:'#ffecd4',cliff:'#926482',road:'#f1c1ae',deck:'#fff1cf',rail:'#7f3856',trim:'#ffd26e',dusk:'#3818519c'},
 software:{turf:'#798990',rim:'#bf7751',cliff:'#594d52',road:'#647582',deck:'#70858e',rail:'#994a32',trim:'#ffac52',dusk:'#111e4296'}
}
const ivory='#fff1cd',ink='#263650'
const {sin,cos}=Math
function bank(d,u,v,left,right,id,rand){
 const {box,plane,drum}=d,{rim,cliff,rail,trim}=coasts[id]
 const h=id==='net'?15:30
 box(u,v,23,23,-h,h,cliff)
 if(id==='net'){
  box(u,v,23,23,-h-14,14,'#f3dca5')
  box(u,v,23,23,-h,h,'#ebbd82')
 }else if(id==='ai'){
  box(u,v,23,23,-25,12,ink)
  box(u,v,23,23,-22,3,trim)
  box(u,v,23,23,-8,8,rim,true)
 }else if(id==='cyber'){
  for(let k=0;k<2;k++){
   const a=u+(right?17:3)+rand()*5,b=v+(left?16:1)+rand()*5
   const [x,y]=iso(a,b)
   drum(x,y+34,9,10,22+rand()*10,tone(cliff,.85+rand()*.27),rim)
  }
 }else{
  for(let j=0;j<3;j++){
   const stone=tone(j===2?rim:cliff,.9+rand()*.21)
   if(left)box(u,v+21,22.3,2,-h+j*10,9,stone,true)
   if(right)box(u+21,v,2,22.3,-h+j*10,9,stone,true)
  }
 }
 if(id==='software'){
  box(u,v,23,23,-23,5,trim)
  const [x,y]=iso(u+23,v+23)
  if(rand()<.42)drum(x,y+31,7,7,24,rail)
 }
 if(id==='music'){
  box(u,v,23,23,-21,5,trim)
  plane(u,v,23,23,0,ivory)
 }
}

export function terrain(d,rand,plan){
 const {face,plane,line,ellipse}=d,{id,tiles,coast,land}=plan
 const {turf,rim,cliff,rail}=coasts[id]
 for(const [x,y,a,b] of coast){
  const at=(t,off)=>iso((x+a*t+b*off)*23,(y+b*t+a*off)*23,-30)
  line([at(0,.3),at(1,.3)],'#164a8361',15)
  line([at(0,.22),at(1,.22)],'#e2f9ffcf',2)
  for(let j=0;j<4;j++){
   const [px,py]=at(rand(),.36+rand()**2)
   line([[px,py],[px+2+rand()*9,py-1]],'#e3faff93',.8+rand())
  }
 }
 for(const [x,y] of tiles){
  const u=x*23,v=y*23
  const left=!land(x+.5,y+1.5),right=!land(x+1.5,y+.5)
  if(left||right)bank(d,u,v,left,right,id,rand)
  const rimTile=left||right||!land(x-.5,y+.5)||!land(x+.5,y-.5)
  const color=tone(rimTile?rim:turf,.95+.10*rand())
  const [px,py]=iso(u+11.5,v+11.5)
  plane(u-.5,v-.5,24,24,0,color)
  if(id==='ai'){
   plane(u+.6,v+.6,21.8,21.8,0,color,rail+'70',1.2)
   if((x+y)%3===0){
    line([iso(u,v+8),iso(u+9,v+8),iso(u+9,v+23)],ink,2)
    ellipse(...iso(u+9,v+8),3,1.7,'#8dffff',ink,.8)
   }
  }else if(id==='trade'||id==='software'){
   plane(u+.45,v+.45,22.1,22.1,0,color,rail+'80',1)
   if(id==='trade'){
    plane(u+8,v+8,7,7,0,rimTile?rail:'#e7cd9e')
    line([iso(u,v+23),iso(u+23,v+23),iso(u+23,v)],ivory+'88',1)
   }else{
    for(const k of [4,19])ellipse(...iso(u+k,v+4),1.6,1,ink)
    if(rimTile)for(let i=0;i<3;i++)plane(u+3+6*i,v+4,3,15,0,ink)
   }
  }else if(id==='cyber'){
   face([[px-21,py],[px,py-12],[px-5,py+7]],'#f3fdff70')
   if(rimTile)line([[px-11,py-5],[px,py+3],[px+6,py+2],[px+14,py+7]],'#73a4ca',1)
  }else if(id==='music'){
   if(rimTile){
    plane(u+1,v+1,21,21,0,ivory,cliff,.8)
    if((x+y)%3)plane(u+1,v+1,11,10,0,ink)
   }else ellipse(px,py,5,3,'#f5d3c0')
  }else for(let j=0;j<7;j++){
   const [a,b]=iso(u+rand()*23,v+rand()*23)
   if(rimTile&&id==='net')ellipse(a,b,1.1,.7,j%2?'#fefadc':'#c08a55')
   else line([[a,b],[a+2,b-4]],j%3?'#e7ffb281':'#3879698a',1.5)
  }
 }
}

export function foundations(d,plan){
 const {id,blocks}=plan,{rail,deck,trim,cliff,rim}=coasts[id]
 for(const [i,{x,y,rx,ry}] of blocks.entries()){
  const w=rx*46,h=ry*46,u=x*23-w/2,v=y*23-h/2
  if(id==='music'||id==='ai'){
   const [a,b]=iso(x*23,y*23)
   d.ellipse(a,b+3,90,48,cliff)
   d.ellipse(a,b,89,48,id==='ai'?'#2f3878':'#94536d',rim,3)
   for(const r of [79,83])d.ellipse(a,b,r,r*.53,null,trim,1.5)
   if(id==='music')for(let k=0;k<48;k++){
    const angle=k*tau/48
    d.line([76,88].map(n=>[a+n*cos(angle),b+n*.53*sin(angle)]),k%4?ivory:ink,3)
   }
  }else{
   d.box(u,v,w,h,0,5,cliff,true)
   d.plane(u+2,v+2,w-4,h-4,5,deck,rim,2)
   if(id==='net'||id==='trade'&&i===0)for(let j=0;j<w;j+=9)d.plane(u+j,v,8,h,5,j%2?'#c58757':'#e6ac6c',rail,.75)
   if(id==='cyber'||id==='software'){
    d.plane(u+7,v+7,w-14,h-14,5,rail,trim,1.6)
    for(const a of [u+4,u+w-4])for(const b of [v+4,v+h-4])d.ellipse(...iso(a,b,5),3,1.8,ink)
   }
  }
 }
}

function palm(d,rand){
 const {beam,local,c,face,orb}=d
 for(let i=0;i<9;i++)beam([i*i*.19,-i*9],[(i+1)**2*.19,-(i+1)*9],12-i*.5,i%2?'#956446':'#c58c55')
 for(let j=0;j<8;j++)local(15,-81,()=>{
  const a=j*tau/8+.28
  c.transform(cos(a),sin(a)*.56,-sin(a),.65*cos(a),0,0)
  const w=39+rand()*15
  const leaf=j%2?'#499c62':'#84b742'
  const pt=(x,y)=>[w*x+sin(a)*x*(x-1)*108,y+cos(a)*x*(x-1)*108]
  face([pt(0,0),pt(.44,-13),pt(.75,-10),pt(1,0),pt(.62,12),pt(.35,10)],leaf,'#27735c',1.2)
  face([pt(0,0),pt(.5,2),pt(1,0),pt(.62,12),pt(.35,10)],tone(leaf,.81))
  for(let k=1;k<5;k++)d.line([pt(k/6,0),pt(k/6+.07,7)],'#306e48',.9)
 })
 for(const [x,y] of [[12,-81],[20,-78],[9,-74]])orb(x,y,6,6,'#99643c')
}

export function coastalTree(d,id,seed){
 const rand=random(seed+53),{orb,drum,beam,ellipse}=d
 if(id==='ai')return cityPylon(d,seed)
 if(id==='net')return palm(d,rand)
 if(id==='software'){
  for(const [x,h] of [[-11,99],[13,64]]){
   drum(x,0,12,12,h,'#96563c')
   for(let j=0;j<4;j++)drum(x,-j*h/4,13,13,5,ink)
   drum(x,-h,15,15,6,'#ed9a4e',ink)
   ellipse(x,-h-6,10,4,'#f67d43')
  }
  return
 }
 drum(0,0,7,5,53,'#795338')
 if(id==='trade'){
  for(let i=0;i<6;i++)orb(0,-43-14*i,21-i*2.8,25-i*2,i%2?'#54754c':'#467352')
 }else if(id==='cyber'){
  for(let j=0;j<4;j++){
   const r=37-6*j,y=-27-21*j
   drum(0,y,r,3,47,'#34687b')
   drum(0,y-8,r*.85,1,42,'#d9f3ff','#f3ffff')
  }
 }else{
  const hue='#ef889e'
  for(const [x,y,r] of [[-24,-65,26],[19,-73,29],[-4,-93,33]]){
   beam([0,-27],[x,y],6,'#85465b')
   orb(x,y,r,r*.81,tone(hue,.98+rand()*.17))
   for(let i=0;i<21;i++){
    const dx=(rand()-.5)*r*1.58,dy=(rand()-.5)*r*1.05
    ellipse(x+dx,y+dy,2.6,1.8,'#ffdec7')
   }
  }
 }
}

export function verge(d,id){
 if(id==='ai'){
  d.drum(0,0,14,14,18,'#384b93')
  d.drum(0,-15,15,15,4,'#6ffeff')
  d.drum(0,-19,14,12,5,'#f6ffff')
  return
 }
 const {orb,drum,face,box,ellipse}=d
 if(id==='trade'||id==='software'){
  const c=id==='trade'?'#c78139':'#956b58'
  box(-10,-9,19,18,0,18,c,true)
  for(const v of [-7,4])box(-10,v,19,2,18,2,ink)
  drum(12,2,8,8,12,'#bf6542',ivory)
 }else if(id==='cyber'){
  for(const x of [-11,10,0]){
   const h=x===0?31:18
   face([[x-9,0],[x,-h],[x+10,0],[x,4]],'#8dceef',ivory,1)
   face([[x,-h],[x+10,0],[x,4]],'#4f87ae')
  }
 }else if(id==='music'){
  drum(0,0,13,14,12,'#995c46')
  for(const x of [-8,0,8]){
   drum(x,-10,3,3,19-Math.abs(x), '#efba5e',ink)
   ellipse(x,-29+Math.abs(x),4,2,null,ivory,1.3)
  }
 }else{
  for(let j=0;j<8;j++){
   const a=tau*j/8
   d.local(11*cos(a),5*sin(a)-6,()=>{d.c.rotate(a);ellipse(0,0,10,5,'#428055')})
  }
  orb(0,-14,8,9,'#fb7550')
  ellipse(0,-20,3,1.6,ivory)
 }
}
