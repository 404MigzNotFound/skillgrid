import {coasts} from './coasts.js'
import {random,tau} from './drawing.js'

const ice='#daffff',gold='#ffc564',ink='#274263',cream='#fff1cb'
const {sin,cos,PI}=Math

// Small coastal markers stay in map space. These sites sit beyond the
// routing grid, clear of the gates, sailboat and the outer promenade.
export function shoals(d,plan){
 const {id,tier}=plan,rand=random(124+tier*57)
 const sites={
  cyber:[[62,202],[897,172],[900,650],[621,724]],
  net:[[91,195],[835,92],[922,610],[282,681],[661,738]],
  trade:[[76,188],[888,132],[861,663],[540,726]],
  ai:[[74,212],[831,118],[918,618],[425,731]],
  music:[[83,170],[870,125],[882,657],[197,678],[665,740]],
  software:[[86,153],[844,129],[899,636],[478,740]]
 }[id]
 const points=sites.map(([x,y],i)=>({x:x+rand()*29,y:y+rand()*14,phase:rand()*tau,i}))
 for(const {x,y,i} of points)d.local(x,y,()=>{
  const {line,ellipse,face,drum,orb,box}=d
  const large=i<3
  if(!large)d.c.scale(.72,.72)
  ellipse(0,5,43,11,'#194e8845')
  ellipse(0,3,44,12,null,'#e2f8ff93',1.6)
  if(id==='cyber'){
   const top=[[-39,-3],[-15,-17],[17,-14],[37,0],[7,10],[-19,9]]
   face([[-39,-3],[-37,6],[9,18],[37,6],[37,0]],'#65afd7')
   face(top,'#d9f6fe','#f6ffff',2)
   for(const [x,h] of [[-12,29],[5,51],[18,18]]){
    face([[x-15,0],[x+3,-h],[x+13,-5],[x+2,3]],'#86c5ed',ice,1)
    face([[x-15,0],[x+3,-h],[x+2,3]],ice)
   }
  }else if(id==='net'){
   drum(0,1,19,19,10,'#dd5930')
   drum(0,-9,18,16,8,ice)
   drum(0,-17,11,6,21,'#ec7041')
   drum(0,-38,6,6,5,ink)
   orb(0,-47,5,6,'#ffe47f')
  }else if(id==='trade'){
   const tint=['#b84030','#328d9e','#e48934','#6e427d'][i%4]
   face([[-40,-16],[35,-13],[24,2],[-25,0]],'#82432e',ink,1)
   line([[-39,-15],[34,-12]],cream,4)
   line([[1,-16],[1,-74]],'#643a32',3)
   face([[-3,-66],[-32,-24],[-3,-21]],cream)
   face([[5,-63],[26,-24],[5,-24]],tint)
   line([[7,-44],[15,-29]],cream,2)
   for(let j=0;j<4;j++)ellipse(-23+14*j,-8,2,2,gold)
  }else if(id==='ai'){
   drum(0,0,29,29,9,ink)
   drum(0,-9,28,28,3,'#60ffff')
   drum(0,-12,26,21,7,ice,ink)
   for(const s of [-1,1]){
    const h=s>0?43:29
    drum(s*11,-17,5,4,h,'#636bdc')
    drum(s*11,-15-h,6,6,5,'#92fdf8')
   }
  }else if(id==='music'){
   drum(0,1,23,23,6,'#773351')
   drum(0,-4,21,22,3,gold)
   for(let j=-1;j<=1;j++){
    const x=j*12,y=-7+Math.abs(j)*4,h=36-13*Math.abs(j)
    drum(x,y,8,8,h,j?'#fb9547':'#ff6383')
    drum(x,y-h,9,9,3,ink)
    for(const s of [-1,1])line([[x+s*5,y],[x+s*5,y-h]],'#ffc198',1)
   }
  }else{
   for(const [a,b,h] of [[-17,1,23],[9,-4,34],[22,5,18]]){
    drum(a,b,13,11,h,'#6c5860')
    drum(a,b-h,12,12,5,'#e17a38',ink)
    ellipse(a,b-h-5,7,3,'#ffbe5c')
   }
  }
 })
 return points
}

export function reflections(d,scene){
 const {id,shoals}=scene,{trim}=coasts[id]
 const rand=random(1231+scene.tier)
 // Broken streaks below quay lights, baked underneath every walker.
 function path(x,y,color){
  for(let j=0;j<11;j++){
   const t=j/11,a=x+(rand()-.5)*22,b=y+j*3.6
   d.line([[a-6,b],[a+4+rand()*10,b]],color+(t<.35?'97':t<.7?'66':'36'),1.4)
  }
 }
 for(const {x,y} of shoals){
  d.glow(x,y+4,57,18,trim+'70')
  path(x,y+14,trim)
 }
 for(const o of scene.objects)if(o.kind==='lamp'&&o.y>520)path(o.x,o.y+54,id==='ai'?trim:'#ffd293')
}

// Weather intensity is shared with the existing pooled rain/snow pass.
// Only the local response changes. No new timers or particle nodes.
export function coastWeather(d,scene,clock,light,bounds){
 const {c,line,ellipse,glow,local,face}=d
 const {id,shoals}=scene,{night,wet,snow,condition}=light
 const mist=condition==='mist'
 const calm=clock===null||condition==='calm'||condition==='off'
 const color=coasts[id].trim
 const t=clock||0
 for(const {x,y,i,phase} of shoals){
  if(x+105<bounds.left||x-115>bounds.right||y+64<bounds.top||y-142>bounds.bottom)continue
  const p=t+phase
  if(calm){
   if(night&&id==='music')glow(x,y-22,39,38,'#ffc94ad9')
   continue
  }
  local(x,y,()=>{
   const alpha=c.globalAlpha
   const ripple=(r,a,shade)=>{
    c.globalAlpha=alpha*a
    ellipse(0,2,r,r*.31,null,shade,1.7)
    c.globalAlpha=alpha
   }
   const flash=(a,b,r,shade)=>{
    glow(a,b,r*3.3,r*3.3,shade+'b9')
    ellipse(a,b,r,r,shade)
   }
   if(id==='cyber'){
    // Faceted ice reflects the polar sky. Snow brings the curtain lower.
    const size=1+snow*.72+wet*.38
    for(let j=0;j<7;j++){
     const a=16*j-48,b=-23+sin(.8*p+j)*9
     c.globalAlpha=(.18+.4*night+.25*snow)*(.61+.35*sin(j+p))
     line([[a,b],[a-8,b-(21+15*cos(j*.63+p))*size]],j%2?'#7afce1':'#8aaaff',3)
    }
    c.globalAlpha=alpha
    flash(3,-46,2+1.5*sin(p*1.6),ice)
   }else if(id==='net'){
    // Radio buoys repeat a quicker pulse during squalls.
    for(let j=0;j<2;j++){
     const f=(p*(.38+wet*.34)+j/2)%1
     ripple(23+59*f,(1-f)*.8,mist?gold:ice)
    }
    flash(0,i<3?-47:-34,4+2*sin(p*4),wet||mist?gold:color)
   }else if(id==='trade'){
    const h=i<3?-74:-53
    face([[1,h],[26,h+sin(p*5)*4],[1,h+10]],wet?'#ef5534':gold)
    if(night||mist)flash(0,h-1,4,cream)
    for(let j=0;j<4;j++){
     const f=(p*(.31+wet*.52)+j/4)%1
     c.globalAlpha=(1-f)*.83
     line([[-22-f*65,8+13*f],[-45-f*55,8+13*f]],night?gold:ice,1.5+wet*2)
    }
   }else if(id==='ai'){
    // Seaborne scanners trace columns of data. Storms increase the
    // number of columns and turn the scan magenta.
    const scan=(p*.48)%1,r=17+scan*22
    face([[-10,-23],[10,-23],[r,-95],[-r,-95]],d.gradient(0,-23,0,-95,'#a7fcff75','#6185ff00'))
    ellipse(0,-22-73*scan,r,r*.37,null,wet?'#ff8fe7':ice,1.6)
    for(let j=0;j<(wet?9:5);j++){
     const f=(p*.65+j*.18)%1
     const a=(j-(wet?4:2))*6,b=-14-f*(mist?57:92)
     c.globalAlpha=sin(f*PI)
     line([[a,b],[a,b-6]],snow?ice:j%2?'#e88cff':'#75fcff',2.4)
    }
   }else if(id==='music'){
    const beat=.5+.5*sin(p*(2+wet*2))
    for(let j=0;j<3;j++){
     const f=(p*.39+j/3)%1
     ripple(26+54*f,(1-f)*.85,snow?ice:j%2?'#ff9ecf':gold)
    }
    glow(0,-24,39+beat*18,47,'#ffb33ab9')
    for(const s of [-1,0,1])flash(s*11,-13-12*(1+sin(p*3+s))*(1+wet),2.5,cream)
   }else{
    // Rain on warm exhaust ports produces steam, dry vents shed sparks.
    for(let j=0;j<7;j++){
     const f=(p*.41+j/7)%1
     c.globalAlpha=sin(f*PI)*.78
     const a=8+f*21+10*sin(j+p*.64),b=-32-f*68
     if(wet||snow||mist)ellipse(a,b,4+16*f,5+10*f,ice)
     else line([[a,b],[a+1,b+5]],j%2?gold:'#ff8457',2.3)
    }
    c.globalAlpha=alpha
    glow(8,-34,42,30,'#ff852698')
   }
  })
 }
}
