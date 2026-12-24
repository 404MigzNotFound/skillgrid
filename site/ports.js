import {iso,tau,tone} from './drawing.js'
import {building} from './landmarks.js'
import {cityKind,cityBuilding,cityLights,cityMotion} from './metropolis.js'
import {coasts} from './coasts.js'

// The lesson and its interaction keep their original data-prop. Only
// the map's model, hit silhouette and accessible name change.
const ports={
 cyber:['lighthouse','shield gate','tower','key vault'],
 net:['tower','relay dome','packet switch','cable station'],
 trade:['spice market','exchange','lighthouse','merchant scales'],
 software:['traffic bridge','steam engine','database silos','API foundry']
}
export function harborKind(id,index,original){
 if(id==='ai')return cityKind(index)
 if(id==='music'&&original==='concert hall')return 'pipe organ'
 return ports[id]?.[index]||original
}
const ink='#222f48',iron='#445370',cream='#fff0ce',gold='#ffc45b',copper='#df8248'
const {sin,cos}=Math
function slit(d,x,y,w,h){
 d.c.fillStyle=ink;d.c.fillRect(x-w/2-2,y-h-2,w+4,h+4)
 d.c.fillStyle=gold;d.c.fillRect(x-w/2,y-h,w,h)
 d.line([[x,y-h],[x,y]],iron,1.5)
}

function gate(d){
 const {box,drum,ellipse,line,face}=d
 box(-47,-39,94,78,0,86,'#617996',true)
 box(-47,-39,94,78,83,10,'#c1d8df',true)
 for(const x of [-57,57]){
  drum(x,0,28,23,102,'#6d82a1')
  for(const h of [8,43,96])drum(x,-h,29-h/23,29-h/23,7,'#b3ceda')
  for(let j=-1;j<=1;j++)slit(d,x+j*14,-57-Math.abs(j)*3,5,18)
  drum(x,-103,31,27,6,'#384e6d')
  drum(x,-109,32,1,54,'#366686')
  drum(x,-130,21,1,35,'#def7ff')
  line([[x,-162],[x,-179]],ink,2)
  face([[x,-179],[x+22,-173],[x,-166]],'#df524a')
 }
 box(-20,12,48,30,0,76,iron,true)
 d.wall(-20,42,0,1,rect=>{
  rect(3,0,42,63,ink)
  for(let i=0;i<7;i++)rect(6+i*6,1,2,59,'#a5c7d8')
  for(let j=0;j<3;j++)rect(4,15+j*17,44,3,'#7392a6')
 })
 face([[0,-129],[29,-120],[26,-90],[0,-65],[-26,-90],[-29,-120]],'#18375b','#8dfaff',4)
 ellipse(0,-107,9,9,null,gold,4)
 box(-8,-8,16,16,86,19,gold)
 ellipse(0,-96,3,4,ink)
}

function vault(d){
 const {box,wall,ellipse,local,c,line}=d
 for(let i=0;i<4;i++)box(-46-i,-43-i,92+i*2,86+i*2,i*24,23,i===3?'#b5cfda':'#677997',true)
 box(-52,-48,104,96,96,9,'#cdebf3',true)
 for(let i=0;i<4;i++){
  box(-49+i*27,37,15,10,105,13,'#b3c4d2',true)
  box(40,15-i*19,11,12,105,13,'#b3c4d2',true)
 }
 wall(49,-42,0,-1,rect=>{
  for(let i=0;i<4;i++){rect(9+i*18,49,8,24,ink);rect(11+i*18,52,4,18,gold)}
 })
 local(-45,-42,()=>{
  c.transform(1,.56,0,1,0,0)
  ellipse(0,0,39,40,ink,cream,4)
  ellipse(0,0,31,32,iron,'#95abc7',3)
  for(let i=0;i<8;i++){
   const a=i*tau/8
   line([14,28].map(r=>[r*cos(a),r*sin(a)]),gold,3)
  }
  ellipse(0,0,12,12,ink,gold,4)
 })
}

function radome(d){
 const {drum,orb,ellipse,c,line}=d
 drum(0,0,67,67,12,'#866141')
 drum(0,-12,54,48,55,'#f8eccc')
 drum(0,-29,54,52,19,'#42859d')
 drum(0,-67,61,61,7,'#e05c36')
 orb(0,-99,60,61,'#c5ebf6')
 c.save();c.clip()
 for(let j=-3;j<=3;j++){
  const y=-98+j*22
  line([[-68,y],[68,y]],'#5186a585',1.6)
  for(let x=-80;x<=80;x+=26){
   const dx=x+(j%2===0?13:0)
   line([[dx-13,y-22],[dx,y],[dx+13,y-22]],'#5085a597',1.5)
  }
 }
 c.restore()
 ellipse(-21,-132,11,5,'#ffffffae')
}

function packetSwitch(d){
 const {box,wall,drum,orb,line}=d
 for(const x of [-67,67]){
  drum(x,0,8,7,31,ink)
  drum(x,-27,4,3,87,cream)
  orb(x,-114,5,5,'#eb6041')
 }
 for(let i=0;i<3;i++){
  const z=i*31
  box(-47,-37,94,74,z,28,'#447f95',true)
  wall(-47,37,z,1,rect=>{
   rect(3,4,88,20,ink)
   for(let k=0;k<6;k++){rect(7+k*14,8,9,7,'#658ead');rect(8+k*14,17,7,3,k%2?'#7dffac':gold)}
  })
  wall(47,-37,z,-1,rect=>{for(let j=0;j<12;j++)rect(7+j*5,7,2,15,ink)})
  box(-48,-38,96,76,z+27,4,cream,true)
 }
 for(const x of [-1,1]){
  line([[0,-93],[x*36,-93],[x*17,-104]],'#11627e',6)
  line([[0,-93],[x*36,-93],[x*17,-82]],'#11627e',6)
 }
}

function reel(d){
 const {local,box,c,ellipse,line,beam}=d
 box(-46,-42,92,84,0,9,'#b77847',true)
 for(const x of [26,-21]){
  local(x,-63-x*.52,()=>{
   c.transform(.9,.46,0,1,0,0)
   ellipse(0,0,51,51,'#e39649',ink,3)
   for(let i=0;i<8;i++){
    const a=i*tau/8
    line([18,47].map(r=>[r*cos(a),r*sin(a)]),'#8a4826',4)
   }
   ellipse(0,0,14,14,cream,ink,3)
  })
  if(x>0)for(let i=0;i<13;i++){
   const a=23-i*3.6
   ellipse(a,-63-a*.52,39,42,'#176781','#64d6dc',2)
  }
 }
 for(const s of [-1,1])beam([-21,-52],[-21+34*s,1+s*17],9,ink)
 d.orb(-21,-52,9,9,'#ffb14c')
}

function market(d,tier){
 const {box,beam,face,orb,ellipse}=d
 const canvas=['#bc4932','#258375','#304e86','#dd7741'][tier]
 box(-50,-42,100,84,0,8,'#bc8d5b',true)
 for(const u of [-42,42])for(const v of [-35,35])beam(iso(u,v,8),iso(u,v,93),5,'#805134')
 for(let i=0;i<10;i++){
  const u=-54+10.8*i,color=i%2?cream:canvas
  for(const v of [-47,47]){
   face([iso(u,v,86),iso(u+11,v,86),iso(u+11,0,125),iso(u,0,125)],v<0?tone(color,.82):color)
   if(v>0)face([iso(u,v,86),iso(u+11,v,86),iso(u+10,v,75),iso(u+5,v,72),iso(u,v,75)],tone(color,.9))
  }
 }
 box(-40,8,80,29,9,24,'#b06939',true)
 for(let k=0;k<4;k++){
  const u=-38+k*20
  box(u,9,18,24,32,4,'#e4ad5d')
  for(let j=0;j<9;j++)orb(...iso(u+4+j%3*5,14+Math.floor(j/3)*6,39),4,4,['#ff9240','#a0bd44','#d44337','#724d85'][k])
 }
 for(const x of [-72,72]){d.drum(x,4,12,15,32,'#a45c35');ellipse(x,-28,15,6,'#daba87',ink,1.5)}
}

function exchange(d){
 const {box,drum,face,ellipse,line}=d
 for(let j=0;j<4;j++)box(-56+j*2,-45+j*2,112-j*4,90-j*4,j*4,4,'#eddbaf',true)
 box(-42,-36,84,58,16,68,'#9c684e')
 for(const v of [-33,0,33])for(const u of [-41,-21,0,21,41]){
  if(v!==33&&u!==41)continue
  const [x,y]=iso(u,v,16)
  drum(x,y,9,9,6,'#e0bc88');drum(x,y-6,6,5,62,cream);drum(x,y-66,9,9,6,'#d4af78')
 }
 box(-53,-43,106,86,86,12,cream,true)
 const a=iso(-56,46,98),b=iso(56,46,98),c=iso(0,46,138)
 face([c,b,iso(56,-46,98),iso(0,-46,138)],'#c95336','#863d32',3)
 for(let j=1;j<10;j++)line([iso(0,46-j*9,138),iso(56,46-j*9,98)],'#ee9262',2)
 face([a,b,c],'#b56537',cream,5)
 ellipse(-46,-85,12,13,'#ffcb57',cream,2)
 line([[-46,-91],[-46,-85],[-40,-81]],ink,2.3)
}

function scaleBase(d){
 d.drum(0,0,62,62,10,'#c5966c')
 d.drum(0,-10,51,44,12,'#873c26')
 d.drum(0,-22,22,15,19,copper)
 d.drum(0,-41,8,6,98,'#dc9d39')
 d.orb(0,-141,10,10,'#ffbd32')
 for(const x of [-60,30])for(let j=0;j<3;j++)d.box(x+j*4,2,26-j*4,22-j*3,9+j*12,11,gold,true)
}

function organ(d){
 const {box,drum,ellipse,plane}=d
 box(-44,-42,88,84,0,25,'#854256',true)
 for(let i=-6;i<=6;i++){
  const x=i*12,y=-24+13*cos(i*.32),h=84+i*i*1.75
  drum(x,y,6,6,h,'#df9839',ink)
  drum(x,y-h+6,7,7,6,gold,ink)
  ellipse(x,y-h+20,4,6,'#6b3834')
 }
 box(-44,7,88,19,24,34,'#a05142',true)
 box(-46,25,92,18,34,6,ink)
 for(let i=0;i<18;i++){
  plane(-45+i*5,25,4.7,17,41,cream)
  if(i%7!==2&&i%7!==6)plane(-42+i*5,25,2.8,10,42,ink)
 }
 for(const x of [-72,72]){
  drum(x,0,11,11,38,'#72374a');drum(x,-38,6,19,33,gold,ink)
 }
}

function foundry(d,api){
 const {box,wall,drum,beam,line,ellipse,face}=d
 for(const [x,y,h] of [[30,-24,163],[55,-9,124]]){
  drum(x,y,14,11,h,'#ae5939')
  for(let j=1;j<=4;j++)drum(x,y-h*j/4+6,15,15,6,iron,ink)
 }
 box(-46,-40,92,80,0,71,api?'#477b80':'#a45538',true)
 for(const side of [-1,1])wall(side>0?-46:46,side>0?40:-40,0,side,rect=>{
  rect(0,0,80,10,iron)
  for(let i=0;i<4;i++){
   const x=5+i*19
   rect(x,17,14,43,ink)
   for(let j=0;j<4;j++)rect(x+2,20+j*10,10,7,j%2?'#ffb753':'#fa7535')
  }
 })
 for(let j=0;j<3;j++){
  const u=-46+j*31
  face([iso(u,41,71),iso(u+31,41,71),iso(u,41,98)],'#db8250',ink,2)
  face([iso(u,41,98),iso(u,-39,98),iso(u+31,-39,71),iso(u+31,41,71)],'#536d78',ink,2)
  line([iso(u,41,99),iso(u,-39,99)],cream,2)
 }
 if(api){
  for(let i=0;i<3;i++){
   const x=-67+i*25
   beam([x,-43],[x,-4+i*9],13,copper)
   beam([x,-4+i*9],[x+19,6+i*9],13,copper)
   ellipse(x+19,6+i*9,7,8,ink,gold,2)
  }
 }else{
  box(-46,40,81,14,6,48,'#344359',true)
  ellipse(-46,-25,32,35,ink,'#edac52',6)
 }
}

const draws={
 'shield gate':gate,'key vault':vault,'relay dome':radome,'packet switch':packetSwitch,
 'cable station':reel,'spice market':market,exchange,'merchant scales':scaleBase,
 'pipe organ':organ,
 'steam engine':d=>foundry(d,false),'API foundry':d=>foundry(d,true)
}

export function landmark(d,kind,id,tier,index){
 if(id==='ai')return cityBuilding(d,kind)
 if(draws[kind])draws[kind](d,tier)
 else building(d,kind,tier,index)
 if(kind==='tower'){
  const color=coasts[id].trim
  for(const x of [-1,1]){
   d.beam([0,-119],[x*36,-140],4,iron)
   d.drum(x*36,-130,6,6,32,color)
  }
 }
 if(kind==='lighthouse'&&id==='cyber'){
  d.face([[-18,-98],[18,-98],[15,-70],[0,-57],[-15,-70]],ink,'#99fdff',2)
  d.line([[-8,-80],[-2,-74],[10,-89]],cream,4)
 }
}

export function portLight(d,kind,id){
 if(id==='ai')return cityLights(d,kind)
 if(kind==='steam engine'||kind==='API foundry'){
  d.glow(39,-34,62,68,'#ff7933bc')
  d.glow(-30,-17,54,53,'#ff872187')
 }else if(kind==='spice market'||kind==='exchange'){
  d.glow(-36,-25,60,43,'#ffc35ab0')
 }else if(kind==='pipe organ'||kind==='bell tower'){
  d.glow(0,kind==='pipe organ'?-71:-160,54,57,'#ffbd4986')
 }else if(kind==='packet switch'||kind==='relay dome'){
  d.glow(0,-54,81,66,'#48d9ff55')
 }else if(kind==='shield gate'){
  d.line([[-28,-119],[0,-128],[28,-119],[24,-91],[0,-66],[-24,-91],[-28,-119]],'#78e9ff',3)
  for(const x of [-57,57])d.glow(x,-64,27,27,'#ffbd40ac')
 }
}

// Reuse the island's idle clock. Only moving pieces and small highlights
// belong here. Drawing at rest also supplies the picking and shadow mask.
export function mechanism(d,o,clock,night,wet,id){
 if(id==='ai'&&o.index!==undefined){cityMotion(d,o,clock,wet);return true}
 const {line,ellipse,local,c,glow,orb,beam,drum}=d
 const t=clock===null?0:clock+o.phase
 const kind=o.kind,active=o.elapsed<1.65
 const pulse=(x,y,shade,r=4)=>{
  glow(x,y,r*4,r*4,shade+'bb')
  ellipse(x,y,r,r,shade)
 }
 if(kind==='merchant scales'){
  const swing=sin(t*1.34)*(active?23:11)
  beam([-63,-121+swing],[63,-121-swing],6,gold)
  for(const s of [-1,1]){
   const x=s*55,y=-121-s*swing
   for(const side of [-19,19])line([[x,y],[x+side,y+52]],'#53392d',2)
   drum(x,y+61,9,22,10,'#d8932e','#ffe488')
   for(let j=-1;j<=1;j++)orb(x+j*8,y+48,6,6,s>0?'#ed7537':gold)
  }
 }else if(kind==='steam engine'){
  local(-46,-25,()=>{
   c.transform(.9,.4,0,1,0,0);c.rotate(t*(active?2:1))
   ellipse(0,0,27,27,null,copper,6)
   for(let i=0;i<6;i++)line([[0,0],[26*cos(i*tau/6),26*sin(i*tau/6)]],gold,4)
   orb(0,0,7,7,'#a14d35')
  })
 }else if(kind==='packet switch'){
  for(let k=0;k<3;k++){
   const i=(Math.floor(t*3)+k*2)%6
   pulse(...iso(-36+14*i,37,18+k*31),'#8cfff1',2.6)
  }
 }else if(kind==='relay dome'){
  const a=t*1.15
  pulse(49*cos(a),-38+18*sin(a),'#68feff')
 }else if(kind==='cable station'||kind==='key vault'){
  const x=kind==='key vault'?-45:-21,y=kind==='key vault'?-42:-52
  const a=t*(active?3:.74)
  pulse(x+24*cos(a),y+24*sin(a)+13*cos(a),'#78fbff')
 }else if(kind==='pipe organ'){
  for(let i=-6;i<=6;i+=2)pulse(i*12,-108+13*cos(i*.32)-i*i*1.75,'#ffe5a5',3+sin(2.4*t+i))
 }else if(kind==='shield gate')pulse(0,-94,'#86fdff',3+sin(t*2))
 else if(kind==='exchange'||kind==='spice market'){
  const y=kind==='exchange'?-85:-67
  for(const x of [-57,35])pulse(x,y+2*sin(t+x),night?'#ffe992':'#ffd277',4)
 }
 if(clock!==null&&(kind==='steam engine'||kind==='API foundry')){
  const count=wet?8:5
  for(let i=0;i<count;i++)local(30,-187,()=>{
   const p=(t*.39+i/count)%1
   c.globalAlpha*=(.45+wet*.37)*sin(p*Math.PI)
   ellipse(33*p,-48*p,5+11*p,5+9*p,'#ffeccf')
  })
 }
 if(active&&draws[kind]){
  const p=o.elapsed/1.65
  c.globalAlpha*=1-p
  ellipse(0,-24-92*p,43+50*p,18+16*p,null,cream,3)
 }
 return !!draws[kind]
}
