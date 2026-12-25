import {iso,tau} from './drawing.js'

const ink='#202849',milk='#f5f4dd',gold='#ffb13f',aqua='#59f6ff',rose='#ff65bc',mint='#66ffd2'
const metal='#7884a5',steel='#435277'
const {sin,cos,PI}=Math

function crystal(d,x,y,r,color){
 const a=[x-r,y],b=[x,y+r*.46],c=[x+r,y],top=[x,y-r*1.9],foot=[x,y+r*1.24]
 d.face([a,top,c,foot],color)
 d.face([a,b,top],'#eeffff8c')
 d.face([a,b,foot],'#27459099')
 d.face([b,c,foot],'#3841a851')
 d.line([a,top,b,c],'#ebffffcc',1)
}

function socket(d,r,space){
 const {drum,ellipse}=d
 drum(0,-5,r,r,8,ink)
 drum(0,-13,r-1,r-1,4,space?rose:'#3ce5db')
 drum(0,-17,r,r-3,6,space?metal:milk,steel)
 ellipse(0,-23,r-9,(r-9)*.4,ink,space?aqua:gold,2.5)
}

function freight(d,tier){
 const {box,plane,wall,beam,drum,line}=d
 box(-48,-43,96,86,8,7,'#497485',true)
 for(const [i,[u,v,z]] of [[-38,-36,15],[2,-36,15],[-38,0,15],[2,0,15],[-38,-36,41]].entries()){
  const color=['#ff9845','#308cab','#ffc352','#2db6bc','#f58050'][(i+tier)%5]
  box(u,v,37,33,z,26,color,true)
  for(const side of [-1,1])wall(u+(side<0?37:0),v+(side<0?0:33),z,side,rect=>{
   for(let x=3;x<32;x+=5)rect(x,3,2,20,'#1638634d')
   rect(5,12,13,9,milk)
   rect(7,15,8,2,steel)
  })
  for(let i=0;i<5;i++)plane(u+2,v+4+i*6,33,1.2,z+26,'#ffffff66')
 }
 for(const x of [-64,64]){
  const h=x<0?5:3
  drum(x,h,9,9,23,ink)
  drum(x,h-20,6,6,104,gold)
  drum(x,h-91,7,7,12,steel)
 }
 for(let x=-63;x<60;x+=16)line([[x,-128],[x+8,-113],[x+16,-128]],'#be6627',4)
 for(const y of [-129,-112])beam([-68,y],[68,y],8,gold)
}

const rackPositions=[[-40,-37],[2,-31],[-31,6],[9,9]]
const rackHeight=(i,tier)=>[144,111,82,65][i]+(i===tier?12:0)
function racks(d,tier){
 const {box,wall,plane,ellipse,drum}=d
 for(const [i,[u,v]] of rackPositions.entries()){
  const h=rackHeight(i,tier)
  box(u-2,v-2,40,37,8,8,steel,true)
  box(u,v,36,33,16,h,'#35506b',true)
  for(const side of [-1,1])wall(u+(side<0?36:0),v+(side<0?0:33),16,side,rect=>{
   rect(2,2,29,h-4,ink)
   rect(0,0,2,h,'#d0ebe4')
   for(let y=6;y<h-8;y+=11){
    rect(4,y,26,8,'#52728a');rect(6,y+2,14,4,'#15263e')
    rect(23,y+2,5,3,(y+i)%3?mint:gold)
   }
  })
  box(u-1,v-1,38,35,h+16,5,'#d9f1e6',true)
  const [x,y]=iso(u+18,v+16,h+21)
  ellipse(x,y,13,7,steel,ink,1.5)
  for(let k=0;k<4;k++)plane(u+11+k*4,v+9,2,15,h+22,'#9fbbc1')
  if(!i){drum(x,y,2,1.5,24,ink);ellipse(x,y-24,3,3,'#fc6545')}
 }
}

function turbine(d){
 const {drum,box,wall}=d
 socket(d,60,false)
 drum(0,-23,24,20,24,'#d5e7df')
 drum(0,-43,20,19,9,'#16888c')
 drum(0,-52,17,8,77,milk)
 drum(0,-112,10,10,10,'#e76c3d')
 box(-8,-18,20,27,118,18,'#d7e7e2',true)
 wall(-8,9,118,1,rect=>{for(let j=3;j<=15;j+=4)rect(j,5,2,9,steel)})
}

function rotor(d,t){
 const {c,local,face,line,orb}=d
 local(-7,-130,()=>{
  c.transform(.93,.24,0,1,0,0)
  for(let j=0;j<3;j++)local(0,0,()=>{
   c.rotate(t+j*tau/3)
   face([[0,0],[-7,-18],[-3,-75],[2,-87],[6,-28],[4,-6]],milk,'#476382',1)
   face([[-3,-75],[2,-87],[3,-66],[-4,-66]],'#ef7445')
   line([[0,-4],[-4,-19],[0,-64]],'#9bbdc6',2.5)
  })
  orb(0,0,11,11,'#e57442')
  orb(-2,1,6,6,'#ffda8a')
 })
}

function arrayBase(d,space){
 const {drum,box,beam,wall}=d
 socket(d,66,space)
 drum(0,-23,37,29,42,space?metal:'#c2dcd5')
 drum(0,-43,35,34,13,ink)
 drum(0,-47,35,35,4,space?rose:gold)
 for(const side of [-1,1]){
  beam([side*27,-64],[side*15,-106],10,steel)
  box(side*37-11,8,22,21,9,27,space?'#b4b7e5':milk,true)
  wall(side*37-11,29,9,1,rect=>{
   for(let j=5;j<=20;j+=5)rect(4,j,14,2,ink)
  })
 }
 drum(0,-64,17,10,41,ink)
}

function dish(d,t,space){
 const {ellipse,face,line,orb,gradient,c,local}=d
 const angle=t*.65,dir=sin(angle)
 local(0,-106,()=>{
  c.rotate(.81*dir)
  const rim=space?rose:'#ffa632',h=18+cos(angle)*12
  face([[-63,-16],[-52,2],[-30,18],[0,23],[30,18],[52,2],[63,-16]],gradient(-60,0,57,0,milk,metal,ink))
  const inside=cos(angle)>-.58
  const mast=()=>{
   for(const x of [-48,0,48])line([[x,-16],[0,-77]],steel,2.5)
   orb(0,-76,7,8,rim)
  }
  if(!inside)mast()
  ellipse(0,-16,63,h,gradient(0,-16-h,0,h-16,space?'#57569e':'#5788a1','#c5dfef',milk),rim,4)
  for(let j=0;j<12;j++){
   const a=j*tau/12
   line([[0,-10],[61*cos(a),-16+(h-1)*sin(a)]],'#3652826b',1.2)
  }
  if(inside)mast()
 })
}

function launcher(d){
 const {local,c,drum,face,line,ellipse,orb}=d
 socket(d,65,true)
 drum(0,-24,43,31,20,metal)
 for(const s of [-1,1])face([[s*41,-38],[s*13,-106],[0,-103],[s*19,-38]],steel,ink,3)
 local(0,-82,()=>{
  c.rotate(.54)
  for(const [y,w,h,color] of [[34,27,60,steel],[23,28,10,'#eb8754'],[-26,20,60,ink],[-35,25,44,'#8074bf'],[-76,30,14,'#afb5da']]){
   drum(0,y,w,w,h,color)
  }
  for(let j=0;j<3;j++)drum(0,-38-j*13,26,26,5,aqua)
  ellipse(0,-90,23,10,ink,rose,3)
  orb(0,-94,12,12,gold)
 })
 orb(0,-82,21,21,'#afb0d0')
 ellipse(0,-82,14,14,ink,rose,3)
 line([[-5,-81],[0,-87],[5,-81]],milk,3)
}

function forge(d){
 d.c.scale(1,.86)
 const {box,wall,plane}=d
 box(-47,-42,94,86,8,10,ink,true)
 box(-43,-40,85,79,18,77,'#565281',true)
 for(const x of [-43,32])box(x,38,10,8,18,76,'#aca4d2',true)
 wall(-31,40,18,1,rect=>{
  rect(0,0,60,64,ink)
  rect(2,0,56,61,rose)
  rect(6,0,48,58,'#202444')
  for(let j=0;j<5;j++)rect(8,33+j*5,44,2,'#55527e')
  for(let j=0;j<3;j++){
   rect(9+j*15,0,12,26,'#6e67a2')
   rect(10+j*15,10,10,12,ink)
   rect(11+j*15,12,8,8,j===1?rose:aqua)
   rect(10+j*15,6,10,2,gold)
  }
 })
 wall(42,-40,18,-1,rect=>{
  for(let j=0;j<=3;j++){
   rect(6+j*18,6,12,60,ink)
   rect(8+j*18,10,7,54,j%2?rose:aqua)
  }
 })
 box(-46,-43,92,86,94,6,rose)
 box(-48,-44,96,88,100,9,'#978bc0',true)
 plane(-42,-38,84,76,109,steel,ink,3)
 box(-35,-6,70,12,109,52,'#db5099',true)
 wall(-35,6,109,1,rect=>{
  rect(2,2,66,48,ink)
  // A pixel heart on the marquee, drawn on the actual sign plane.
  const pixels=['0110110','1111111','1111111','0111110','0011100','0001000']
  pixels.forEach((row,j)=>[...row].forEach((b,i)=>{
   if(+b)rect(10+i*7,40-j*7,7.2,7.2,i===1&&j===1?milk:rose)
  }))
 })
}

function dome(d){
 const {c,drum,ellipse,line,gradient}=d
 socket(d,78,true)
 drum(0,-24,68,68,19,metal,ink)
 drum(0,-32,69,69,5,aqua,ink)
 for(const r of [27,45,64])ellipse(0,-43,r,r*.4,null,'#56f7ff8c',1.5)
 c.beginPath()
 c.ellipse(0,-60,69,87,0,PI,tau)
 c.ellipse(0,-60,69,40,0,0,PI)
 c.fillStyle=gradient(-69,-87,69,-87,'#abe6ff','#446cc7cd','#412f7bd9','#7e8fdc')
 c.fill();c.strokeStyle='#bdffff';c.lineWidth=3;c.stroke()
 for(const r of [31,53]){
  c.beginPath();c.ellipse(0,-60,r,87,0,PI,tau)
  c.strokeStyle='#c5ecff7a';c.lineWidth=1.5;c.stroke()
 }
 ellipse(0,-82,65,25,null,'#bafaff73',1.3)
 line([[-55,-86],[-51,-102],[-41,-117]],'#ffffffcb',5)
 ellipse(-34,-124,3,3,milk)
 for(let i=0;i<9;i++){
  const x=(i-4)*13
  ellipse(x,-31+Math.sqrt(69*69-x*x)*.39,3,2,i%2?rose:aqua)
 }
}

export function outpost(d,id,tier,index){
 const space=id==='game'
 if(index===3)arrayBase(d,space)
 else if(space)[launcher,forge,dome][index](d)
 else [freight,racks,turbine][index](d,tier)
}

export function furnish(plan,place,prop){
 const space=plan.id==='game'
 place(7,.58,p=>!p.obscures&&p.clearance<1.9,({u,v})=>{
  prop(u,v,52,78,14,d=>{
   d.drum(0,0,10,8,10,steel)
   d.drum(0,-9,5,3,33,ink)
   d.drum(0,-42,6,6,10,space?rose:gold)
   d.drum(0,-51,7,4,4,metal)
  },'beacon',undefined,'beacon')
 })
 place(17,.56,p=>p.clearance>1.05,({u,v},i)=>{
  prop(u,v,56,55,22,d=>{
   if(space){
    for(const [x,y,r] of [[-6,-7,12],[10,-4,8],[-14,2,5]]){
     d.face([[x-r,y],[x-r*.5,y-r],[x+r*.6,y-r*.7],[x+r,y+r*.3],[x,y+r*.6]],'#68618c')
     d.face([[x-r,y],[x-r*.5,y-r],[x+r*.6,y-r*.7],[x,y]],'#c8c0d8')
     d.face([[x,y],[x+r*.6,y-r*.7],[x+r,y+r*.3],[x,y+r*.6]],steel)
    }
    if(i%3===0)crystal(d,2,-16,12,rose)
   }else{
    for(const [x,y,r] of [[-9,-7,7],[9,-7,8],[0,-16,13]])crystal(d,x,y,r,i%3?'#29dfcf':'#ffb934')
   }
  },'mineral',undefined,i%3?'mineral':'rare')
 })
 prop(plan.u,plan.v,110,110,43,d=>socket(d,41,space),plan.center)
}

export function power(d,o,id,tier){
 const space=id==='game',color=space?aqua:gold
 if(o.kind==='beacon'){
  d.glow(0,-46,25,25,space?'#ff79dfcc':'#ffb34ad9')
  d.ellipse(0,-46,6,5,space?'#ffacf6':'#fff292')
 }else if(o.index!==undefined){
  if(o.index===1){
   if(space){
    d.glow(0,-106,70,56,'#ff52b890')
    d.glow(-42,-33,65,50,'#ff4ec188')
   }else racks(d,tier)
  }
  d.glow(0,-13,94,43,space?'#9b5fff72':'#58fffe55')
  if(o.index===3||o.index===2||space&&o.index===0)d.ellipse(0,-20,58,23,null,color+'99',2)
 }
}

function experiment(d,t){
 const {local,c,line,orb,ellipse,box}=d
 local(-25,-77+sin(t*1.6)*9,()=>box(-12,-12,24,24,0,24,'#fb77c1',true))
 orb(25,-97+10*cos(t*1.6),14,14,'#ffb335')
 local(13,-51+6*sin(t*2),()=>{
  c.globalAlpha*=.76+.24*sin(t*3)
  const points=[]
  for(let i=0;i<5;i++){
   const a=t+i*tau/5
   points.push([23*cos(a),8*sin(a)])
  }
  line(points,aqua,1.8,true)
  for(const p of points)line([[0,-24],p,[0,20]],aqua,1.7)
 })
 ellipse(0,-61,69,40,null,'#c0ffff9e',1.75)
}

export function motion(d,o,time,id,center,tier){
 const {line,ellipse,local,glow,orb,c}=d,space=id==='game'
 const t=(time||0)+(o.phase||0),action=o.elapsed<1.65
 if(o.kind===center){
  if(space){
   for(let i=0;i<3;i++){
    const p=(t*.58+i/3)%1
    local(0,-23-p*42,()=>{
     c.globalAlpha*=1-p
     ellipse(0,0,30,13,null,i%2?rose:aqua,2.8)
    })
   }
  }else{
   const y=-60+6*sin(t*2.3)
   glow(0,y,47,48,'#3effebac')
   crystal(d,0,y,20,'#14ecca')
   ellipse(0,y,33,10,null,'#feffffcc',2)
  }
 }else if(o.index===3)dish(d,t,space)
 else if(o.index===2){
  if(space)experiment(d,t)
  else rotor(d,t*.9)
 }else if(o.index===0){
  if(space){
   const f=action?o.elapsed/1.65:t*.27%1
   for(let j=0;j<12;j++){
    const p=j/12
    ellipse(48+68*p,-162-150*p*(1-p)+77*p,2,2,'#fff1adcb')
   }
   const x=48+68*f,y=-162-150*f*(1-f)+77*f
   glow(x,y,21,21,'#ff9d31ac');orb(x,y,7,7,gold)
  }else{
   const x=46*sin(t*.64),y=-79+11*cos(t*1.28)
   for(const a of [-7,7])line([[x+a,-112],[x+a,y-20]],ink,2)
   local(x,y,()=>{
    d.box(-11,-10,22,20,0,21,'#26ddd1',true)
    line([[-8,-22],[-1,-18],[9,-24]],milk,2)
   })
  }
 }else if(o.index===1){
  if(!space){
   for(const [i,[u,v]] of rackPositions.entries()){
    const y=rackHeight(i,tier)
    for(const side of [-1,1]){
     const [x,a]=iso(u+(side<0?36:0),v+(side<0?0:33),16)
     for(let j=0;j<y-14;j+=11){
      if(sin(t*3+i+j)>.44)line([[x+side*23,a+3-j],[x+side*28,a+6-j]],j%2?gold:mint,3)
     }
    }
   }
  }else{
   for(let j=0;j<8;j++){
    const [x,y]=iso(6*j-22,40,83)
    ellipse(x,y*.86,2.4,2.4,sin(t*4+j)>0?gold:aqua)
   }
  }
 }
 if(action){
  const f=o.elapsed/1.65
  c.globalAlpha*=1-f
  const r=(o.index===undefined?38:95)*(.65+f*.55)
  ellipse(0,-16-55*f,r,r*.42,null,space?rose:mint,3)
 }
}
