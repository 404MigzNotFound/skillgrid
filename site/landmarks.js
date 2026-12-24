import {iso,tone,slope,tau} from './drawing.js'

const iron='#3c4a4b',brass='#da9b42',cedar='#ab603b',stone='#c7b398',ivory='#fff1cd'
const roofs=['#507986','#bf593a','#498477','#665370']

function windows(d,u,v,direction,w,h,count,levels,door=false,glass=false){
 const {line,wall,gradient}=d
 wall(u,v,0,direction,rect=>{
  const pitch=w/count,light=direction===1
  rect(0,0,w,5,light?'#ae9578':'#857261')
  rect(0,h-9,w,9,'#432e322e')
  for(let row=0;row<levels;row++){
   const height=h/levels
   if(row)rect(0,row*height,w,2,'#56361e33')
   for(let i=0;i<count;i++){
    const entrance=door&&row===0&&i===count>>1
    const width=glass?pitch-3:entrance?20:pitch*.56
    const x=(i+.5)*pitch-width/2,y=entrance?3:row*height+(glass?5:height*.21)
    const a=entrance?height*.78:glass?height-9:height*.56
    const frame=light?'#faeccf':'#c7bca5'
    rect(x-2,y-2,width+4,a+5,'#46393148')
    rect(x-1,y-1,width+3,a+3,frame)
    rect(x,y,width,a,entrance?'#573526':iron)
    rect(x+1.8,y+1.3,width-3.2,a-3.7,entrance?cedar:gradient(0,y,0,y+a,light?'#85a4a0':'#628588','#344955'))
    if(entrance){
     rect(x+2.5,y+a*.46,width-5,a*.43,'#253d43')
     rect(x+3.5,y+3,width-7,a*.3,'#874329')
     rect(x+width-4,y+a*.38,2.4,2.4,'#ffc84e')
    }else{
     rect(x+width*.49,y,1,a,light?'#d7c2a7':'#ac9e85')
     rect(x,y+a*.65,width,1.2,frame)
     rect(x+2.2,y+4,1.2,a*.4,'#fffbe353')
     rect(x-2.5,y-2,width+5,2.3,frame)
    }
   }
  }
  line([[0,h-2],[w,h-2]],'#593d303d',2)
 })
}

function gable(d,w,b,h,rise,color,chimney=true){
 const {face,line,beam,box}=d
 const ridgeL=iso(-w,0,h+rise),ridgeR=iso(w,0,h+rise)
 const left=iso(-w,b,h),front=iso(w,b,h),right=iso(w,-b,h)
 face([front,right,ridgeR],'#b8a68e')
 face([ridgeL,ridgeR,right,iso(-w,-b,h)],tone(color,.7))
 face([left,front,ridgeR,ridgeL],color)
 const at=(u,t)=>iso(u,b*t,h+rise*(1-t))
 for(let i=1;i<9;i++){
  const t=i/9
  line([at(-w,t),at(w,t)],tone(color,.69),1.8)
  line([at(-w,t+.018),at(w,t+.018)],tone(color,1.21),1)
  for(let j=-w+8+(i%2)*8;j<w;j+=16)line([at(j,t),at(j,t-.1)],'#2c32331e',.8)
 }
 beam(left,front,4,tone(color,.75))
 beam(front,ridgeR,5,tone(color,.83));beam(ridgeR,right,5,tone(color,.8))
 beam(ridgeL,ridgeR,4,tone(color,1.17))
 const [x,y]=iso(w,0,h+rise*.35)
 d.ellipse(x,y,6,8,iron,'#ede7c9',2)
 line([[x-5,y+2],[x+5,y-2]],ivory,.9)
 line([[x,y-7],[x,y+7]],ivory,.9)
 if(!chimney)return
 box(-31,-12,12,11,h+rise-6,22,'#ae5237',true)
 box(-32,-13,14,13,h+rise+15,4,'#e8ceaa',true)
 d.plane(-30,-11,10,9,h+rise+19.2,'#463634')
}

function house(d,roof,kind){
 const {box,wall,ellipse,drum,beam,local,orb,face,line}=d
 const green=kind==='greenhouse',hall=kind==='concert hall',piano=kind==='piano pavilion'
 const w=hall?58:52,b=green?40:42,h=green?48:piano?54:84
 box(-w-4,-b-4,2*w+8,2*b+8,0,6,stone,true)
 box(-w,-b,2*w,2*b,5,h-5,green?'#74a9a0':hall?'#d09468':'#efddbe',true)
 windows(d,-w,b,1,2*w,h,5,green||piano?1:2,true,green)
 windows(d,w,-b,-1,2*b,h,4,green||piano?1:2,false,green)
 for(let i=0;i<3;i++)box(-16-i*2,b,32+4*i,12-3*i,i*2,2,stone,true)
 for(const u of [-w,w-4])box(u,b,4,2,5,h-5,'#ead2ad')
 if(hall){
  for(let i=0;i<6;i++){
   const [x,y]=iso(-w+5+i*21,b+8,6)
   drum(x,y,5,4,h-7,ivory);drum(x,y-h+9,6,6,4,stone)
  }
  box(-w-2,b,2*w+4,16,h-5,7,stone,true)
 }
 if(green){
  const L=iso(-w,b,h),R=iso(w,b,h),A=iso(-w,0,h+39),B=iso(w,0,h+39),C=iso(w,-b,h)
  face([R,C,B],'#578e87');face([L,R,B,A],d.gradient(...A,...R,'#b0e5cf','#69a7a4','#b3dac5'))
  for(let x=-w;x<=w;x+=13)line([iso(x,0,h+39),iso(x,b,h)],ivory,2)
  for(let k=0;k<=3;k++)line([iso(-w,k*b/3,h+39-k*13),iso(w,k*b/3,h+39-k*13)],'#fff3d8',2)
  line([R,B,C],ivory,3)
 }else if(piano||kind==='vinyl studio'){
  box(-w-4,-b-4,2*w+8,2*b+8,h,6,iron,true)
  if(piano){
   for(let j=0;j<13;j++){
    box(-52+8*j,-23,7.4,49,h+6,3,ivory)
    if([0,1,3,4,5].includes(j%7))box(-46+8*j,-23,4,29,h+9,4,'#222e34')
   }
  }else{
   drum(0,-h-6,45,45,4,'#20282f')
   for(let i=18;i<=42;i+=4)ellipse(0,-h-10,i,i*.4,null,'#536266',.8)
   drum(0,-h-10,16,16,1,'#d76039');ellipse(0,-h-11,3,1.5,ivory)
   beam([69,-h-27],[27,-h+6],4,brass)
  }
 }else gable(d,w+7,b+7,h,35,roof)
 if(!green&&!hall){
  for(const u of [-35,34])local(...iso(u,b+4,0),()=>{
   drum(0,0,6,8,12,cedar);orb(0,-15,10,9,'#709044')
   for(let i=-1;i<=1;i++)orb(i*4,-20+Math.abs(i)*2,2.4,2.4,i?'#ee9858':'#ffdb73')
  })
 }
}

function lighthouse(d,bell){
 const {drum,line,ellipse,orb,face,beam}=d
 drum(0,0,58,58,7,'#a69680');drum(0,-7,52,51,6,ivory)
 drum(0,-13,43,41,8,iron)
 for(let k=0;k<5;k++){
  const y=-21-23*k,r=40-3*k
  drum(0,y,r,r-3,23,bell?k%2?'#c28a54':'#dbae74':k%2?'#c64c32':'#fbedd4')
  if(k%2===0){
   const x=k===2?-13:8
   d.c.fillStyle=iron;d.c.fillRect(x-3.6,y-5,7,12)
   line([[x-4,y+7],[x+4,y+7]],'#c3b5a1',1.6)
  }
 }
 drum(0,-136,26,38,9,'#414947')
 drum(0,-145,38,38,3,'#d5b98b')
 drum(0,-148,21,21,32,bell?'#935d30':'#f0b650')
 orb(0,-164,16,16,bell?brass:'#ffe782')
 for(let i=0;i<12;i++){
  const a=tau*i/12,x=36*Math.cos(a),y=14*Math.sin(a)-148
  line([[x,y],[x,y-15]],iron,2)
  if(i<=6)line([[x*.60,y-1],[x*.60,y-32]],iron,2)
 }
 ellipse(0,-163,36,14,null,iron,2.6)
 drum(0,-180,28,28,4,iron)
 drum(0,-184,29,4,19,bell?'#517872':'#bd4631')
 line([[0,-202],[0,-220]],iron,2.5)
 orb(0,-220,4,4,brass)
 if(bell)face([[1,-218],[24,-213],[1,-207]],'#c85d3e')
}

function tower(d,wind){
 const {box,beam,line,drum,orb,ellipse}=d
 box(-32,-32,64,64,0,9,stone,true)
 const red='#b24b32'
 if(wind){
  drum(0,-8,16,7,144,'#f7e9cd');orb(0,-150,14,13,iron)
  return
 }
 for(let i=0;i<4;i++){
  const w=27-5*i,z=i*36+9,k=w-5,color=i%2?ivory:red
  for(const s of [-1,1]){
   if(i===0)box(s*w-5,-s*w-5,10,10,0,10,stone,true)
   const A=iso(s*w,-s*w,z),B=[0,2*w*slope-z],C=iso(s*k,-s*k,z+36),D=[0,2*k*slope-z-36]
   beam(A,D,3,color);beam(B,C,3,color);beam(A,C,5,color)
   beam(B,D,5,color);beam(C,D,3.5,color)
  }
 }
 drum(0,-153,13,13,5,iron)
 beam([0,-159],[0,-207],4,red)
 for(let j=0;j<3;j++)beam([-13+j*2,-163-j*10],[13-j*2,-163-j*10],3,ivory)
 orb(0,-208,5,5,'#f56d48')
}

function turret(d,x,y,h,roof){
 d.local(x,y,()=>{
  const {drum,line,ellipse,orb}=d
  drum(0,0,26,24,h,'#d9c6a7')
  for(let i=0;i<3;i++)drum(0,-h*i/3,27-i,27-i,4,'#99856a')
  for(const x of [-13,6])line([[x,-h+18],[x,-h+35]],iron,5)
  drum(0,-h,24,30,9,stone);drum(0,-h-9,32,2,46,roof)
  line([[0,-h-55],[0,-h-76]],iron,2)
  d.face([[1,-h-74],[18,-h-69],[1,-h-64]],'#d35436')
  orb(0,-h-76,2.5,2.5,brass)
 })
}
function special(d,kind,roof){
 const {box,drum,line,ellipse,face,orb,beam}=d
 if(kind==='castle'){
  turret(d,0,-38,109,roof)
  box(-42,-35,84,70,0,72,stone,true)
  windows(d,-42,35,1,84,72,3,2,true)
  for(let j=-39;j<42;j+=15)box(j,28,9,8,72,9,stone,true)
  turret(d,-62,3,88,roof);turret(d,62,3,94,roof)
 }else if(kind==='observatory'){
  drum(0,0,74,74,9,stone);drum(0,-9,66,66,61,'#e9d8b7')
  for(let j=-3;j<=3;j++){
   const x=Math.sin(j*.42)*64,y=-30+Math.cos(j*.42)*25
   line([[x,y],[x,y-26]],iron,8);line([[x-2,y],[x-2,y-26]],'#86b7b3',2)
  }
  drum(0,-70,71,71,8,iron)
  orb(0,-83,65,58,roof)
  drum(0,-80,66,66,7,roof)
  d.c.beginPath();d.c.arc(0,-86,65,Math.PI,tau);d.c.fillStyle=roof;d.c.fill()
  for(let i=0;i<6;i++){
   const t=i*.26
   ellipse(0,-87-64*Math.sin(t),65*Math.cos(t),21*Math.cos(t),null,'#334b5344',1.3)
  }
  beam([0,-98],[0,-145],18,iron)
  beam([1,-118],[48,-165],19,brass)
  ellipse(49,-166,10,10,iron,ivory,2);orb(48,-167,6,7,'#5393ad')
 }else if(kind==='amphitheater'){
  for(let j=5;j>=0;j--)drum(0,-j*9,32+j*9,32+j*9,8,j%2?stone:'#ead4ad')
  box(-35,12,70,22,0,16,cedar,true)
  for(const x of [-51,51]){beam([x,0],[x,-66],5,iron);orb(x,-65,7,7,brass)}
  line([[-51,-61],[0,-46],[51,-61]],iron,2)
  for(let j=-3;j<=3;j++)orb(j*14,-45-Math.abs(j)*4,3.5,4,'#ffd26a')
 }else{
  box(-53,-45,106,90,0,10,cedar,true)
  for(let j=-48;j<53;j+=10)line([iso(j,-45,10),iso(j,45,10)],'#603f2b',1)
  for(const u of [-42,42])for(const v of [-35,35])box(u,v,6,6,10,62,cedar,true)
  box(-32,-20,64,40,10,27,'#dd9854',true)
  gable(d,54,44,72,26,roof)
 }
}

function crate(d,x,y,s=20){
 const {box,wall,line}=d
 box(x,y,s,s,0,s,'#bc7940',true)
 for(const side of [1,-1]){
  const trim=side===1?'#edac64':'#c78b4f'
  wall(side===1?x:x+s,side===1?y+s:y,0,side,rect=>{
   rect(2,2,s-4,s-4,side===1?'#98522c':'#71391f')
   for(let i=5;i<s;i+=4)rect(i,2,.7,s-4,'#48251269')
   line([[1,1],[s-1,s-1]],trim,2.6);line([[1,s-1],[s-1,1]],trim,2.6)
   for(const a of [1,s-1])for(const b of [1,s-1])rect(a-.5,b-.5,1,1,iron)
  })
 }
 for(let i=3;i<s-1;i+=4)line([iso(x+i,y+1,s),iso(x+i,y+s-1,s)],'#8e552e',.85)
}

function catapult(d){
 const {box,beam,ellipse,line,face,orb,glow}=d
 function wheel(x,y){
  ellipse(x+4,y-3,19,24,iron)
  ellipse(x,y,19,24,'#ad6436','#433a33',4)
  ellipse(x,y,14,18,'#6f3c26','#d29155',1.7)
  for(let j=0;j<4;j++){
   const dx=13*Math.cos(j*Math.PI/4),dy=17*Math.sin(j*Math.PI/4)
   line([[x-dx,y-dy],[x+dx,y+dy]],'#d59253',3.6)
  }
  ellipse(x,y,6.5,8,iron);ellipse(x-2,y,4,4.5,brass)
 }
 for(const x of [-39,39])wheel(...iso(x,-30,24))
 for(const v of [-34,19])box(-59,v,118,14,18,15,cedar,true)
 for(let j=-48;j<=48;j+=48)box(j,-34,10,67,24,10,'#d78745',true)
 for(const v of [-27,27]){
  const a=iso(5,v,97)
  for(const x of [-40,44]){
   const b=iso(x,v,30)
   beam(b,a,11,'#ba7040')
   beam(b,[b[0]+(a[0]-b[0])*.13,b[1]+(a[1]-b[1])*.13],12,'#565550')
  }
 }
 beam([50,12],[-56,-159],12,'#b9743c')
 for(let i=0;i<5;i++)line([[-34+i*2,-110+i*3],[-22+i*2,-117+i*3]],'#f5ce86',2.6)
 line([[-55,-155],[-42,0]],'#563e26',2)
 d.drum(-55,-151,14,28,21,cedar)
 ellipse(-55,-172,23,9,'#553225','#efb565',2)
 orb(-55,-176,15,14,'#444b4d')
 beam(iso(5,31,97),iso(5,-31,97),10,iron)
 ellipse(...iso(5,32,97),5,6,brass)
 for(const x of [-39,39])wheel(...iso(x,36,24))
}

function forge(d){
 const {wall,box,line,face,beam,glow,orb,drum}=d
 box(-50,-41,100,82,0,9,stone,true)
 box(-42,-34,84,68,9,75,'#b35434',true)
 for(const side of [1,-1])wall(side===1?-42:42,side===1?34:-34,9,side,rect=>{
  const width=side===1?84:68
  for(let j=0;j<8;j++){
   const y=j*9
   rect(0,y,width,1.1,'#602f26a8')
   for(let i=9*(j%2);i<width;i+=18)rect(i,y,1,9,'#5a30268a')
  }
  if(side<0)return
  const arc=(r,h,color)=>{
   const edge=[[42-r,0],[42+r,0]]
   for(let j=0;j<=16;j++)edge.push([42+r*Math.cos(j*Math.PI/16),h+r*Math.sin(j*Math.PI/16)])
   face(edge,color)
  }
  arc(31,30,'#6f3724');arc(27,29,'#eca663');arc(22,29,'#402324')
  for(let j=0;j<9;j++){
   const a=j*Math.PI/8
   line([22,30].map(r=>[42+r*Math.cos(a),29+r*Math.sin(a)]),'#804832',1.3)
  }
  for(const x of [14,25,36,47])rect(x,0,10,6,'#e18439')
  for(const [x,h] of [[31,23],[49,29],[40,37]]){
   face([[x-8,5],[x-6,15],[x+2,h],[x+4,17],[x+10,6]],'#ff9e21')
   face([[x-5,6],[x+1,h*.67],[x+6,6]],'#fff68a')
  }
 })
 gable(d,51,41,84,35,'#774b3d',false)
 box(4,-17,23,21,109,48,'#ad5232',true)
 for(let j=0;j<4;j++)box(3,-18,25,23,121+j*11,j===3?7:1.2,j===3?'#e8b779':'#723622',true)
 d.plane(6,-15,19,17,161,'#3c2f27')
 glow(-34,-11,50,50,'#ffad307d')
 drum(-78,-1,13,13,30,'#a86a38')
 for(const h of [6,24])drum(-78,-h,13.5,13.5,3,iron,'#b27942')
 d.ellipse(-78,-30,11,4,'#643d28')
 box(36,27,21,18,0,16,'#824127',true)
 box(40,30,13,13,16,15,iron,true);box(30,27,32,18,28,8,'#55615e',true)
 face([[32,0],[52,-5],[32,8]],iron)
}

function arena(d){
 const {box,line,beam,local,face,orb}=d
 function platform(x,y,h,load){
  box(x,y,29,29,0,h,'#cba774',true)
  for(let z=0;z<h;z+=12){
   line([iso(x,y+29,z),iso(x+29,y+29,z),iso(x+29,y,z)],'#6b493469',.95)
   const seam=z%24?9:18
   for(const [u,v] of [[x+seam,y+29],[x+29,y+seam]])
    line([iso(u,v,z),iso(u,v,Math.min(h,z+12))],'#79543768',1)
  }
  box(x-1,y-1,31,31,h,6,'#98b547',true)
  for(let i=0;i<7;i++)line([iso(x+2+i*4,y+30,h+1),iso(x+2+i*4,y+30,h-1-i%3)],'#8ca143',2)
  if(load)local(...iso(x+5,y+5,h+6),()=>crate(d,0,0,19))
 }
 platform(-52,-49,60,true)
 platform(6,-47,39,false)
 platform(-51,7,33,true)
 platform(14,12,17,false)
 for(let i=0;i<6;i++)box(-22+i*6,18,5.8,17,36-i*3,3,cedar,true)
 for(let i=0;i<6;i++)box(-22+i*5,-43,4.8,20,62-i*3.5,3,cedar,true)
 for(const u of [12,27])beam(iso(u,-9,0),iso(u,-18,50),3.4,cedar)
 for(let j=0;j<5;j++)beam(iso(12,-10-j*1.8,5+j*9),iso(27,-10-j*1.8,5+j*9),2.8,'#d09950')
 for(const u of [-53,1]){
  const [x,y]=iso(u,46)
  beam([x,y],[x,y-77],3.2,cedar);orb(x,y-77,5,5,brass)
 }
 const flag=(i,j)=>iso(-53+9*i,46,71-j*9+Math.sin(i)*3)
 for(let i=0;i<6;i++)for(let j=0;j<4;j++)face([flag(i,j),flag(i+1,j),flag(i+1,j+1),flag(i,j+1)],(i+j)%2?ivory:'#373d40')
}

function frame(d,crane){
 const {box,beam,line,ellipse}=d
 for(const u of [-44,44]){
  const top=iso(u,0,145)
  for(const v of [-34,34]){
   box(u-6,v-6,12,12,0,13,iron,true)
   beam(iso(u,v,13),top,10,crane?brass:cedar)
  }
  beam(iso(u,-23,51),iso(u,23,51),6,cedar)
 }
 beam(iso(-55,0,145),iso(55,0,145),12,crane?brass:'#bc703f')
 for(const u of [-44,44])ellipse(...iso(u,0,145),6,6,iron,brass,2)
 if(crane){
  for(const u of [-12,12])line([iso(u,0,144),iso(u,0,68)],iron,2)
  container(d,-20,-12,40,24,48,'#ca6737')
  crate(d,16,13,22)
 }
}

function container(d,u,v,w,b,z,color){
 d.box(u,v,w,b,z,21,color,true)
 for(let j=4;j<w-1;j+=5)d.line([iso(u+j,v+b,z+1),iso(u+j,v+b,z+19)],tone(color,.75),2.1)
 for(let j=4;j<b-1;j+=6)d.line([iso(u+w,v+j,z+1),iso(u+w,v+j,z+19)],tone(color,.54),1.7)
 d.box(u+3,v+b,10,.5,z+12,5,ivory)
}

function yard(d,kind,roof){
 const {drum,box,beam,wall,local,line}=d
 if(kind==='database silos'){
  for(const [x,y] of [[0,-29],[-45,0],[45,0],[0,29]]){
   drum(x,y,34,34,9,iron)
   for(let j=0;j<4;j++){
    drum(x,y-9-j*26,31,31,22,j%2?'#769496':'#accaca')
    drum(x,y-31-j*26,33,33,4,iron)
    d.orb(x+7,y-j*26-9,3,3,'#9de595')
   }
   drum(x,y-113,30,10,10,roof)
  }
 }else if(kind==='server pods'){
  box(-54,-46,108,92,0,8,stone,true)
  for(const x of [-49,-15,19]){
   box(x,-32,29,60,8,85,'#425867',true)
   for(let k=0;k<5;k++){
    box(x+2,28,25,2,13+15*k,12,'#273b47',true)
    for(let j=0;j<3;j++)line([iso(x+6,30,16+j*3+k*15),iso(x+16,30,16+j*3+k*15)],'#738c93',1.25)
    d.orb(...iso(x+22,30,19+15*k),2.1,2.1,k%2?'#ffbd51':'#70d9b4')
   }
   d.ellipse(...iso(x+14,-3,93),11,6,iron,'#ced8bf',2)
   for(let j=-2;j<=2;j++)line([iso(x+9,j*2-8,94),iso(x+19,j*2+2,94)],'#8da3a4',1.1)
  }
 }else if(kind==='container dock'){
  box(-55,-42,110,84,0,8,stone,true)
  for(const v of [-39,-13,13])for(const u of [-48,2]){
   const layers=v===13?1:u===2?4:3
   for(let i=0;i<layers;i++)container(d,u,v,47,23,8+21*i,['#447778','#bd643c','#e3ac45','#778eb0'][(i+(v+39)/26+(u+48)/50)%4])
  }
 }else if(kind==='traffic bridge'){
  for(const u of [-66,49])box(u,-22,17,44,0,39,stone,true)
  box(-75,-25,150,50,38,8,iron,true)
  for(let j=-70;j<70;j+=15)d.plane(j,-1,9,2,46.1,ivory)
  for(const v of [-23,23]){
   for(const u of [-45,45]){
    beam(iso(u,v,45),iso(u,v,108),6,'#c05636')
    for(let j=-2;j<=2;j++)line([iso(u,v,101),iso(u+j*14,v,47)],ivory,1.5)
   }
  }
 }else{
  house(d,roof,kind)
  for(const u of [6,30])local(...iso(u,46,0),()=>crate(d,0,0,20))
 }
}

export function building(d,kind,tier,index){
 const roof=roofs[(tier+(index===3?1:index+3))%4]
 switch(kind){
  case 'lighthouse':case 'bell tower':return lighthouse(d,kind==='bell tower')
  case 'tower':case 'scaling turbine':case 'turbine':return tower(d,kind!=='tower')
  case 'castle':case 'observatory':case 'amphitheater':case 'pier':return special(d,kind,roof)
  case 'catapult':return catapult(d)
  case 'sprite forge':return forge(d)
  case 'obstacle arena':return arena(d)
  case 'pendulum':case 'container crane':return frame(d,kind==='container crane')
  case 'house':case 'greenhouse':case 'piano pavilion':case 'concert hall':case 'vinyl studio':return house(d,roof,kind)
  default:return yard(d,kind,roof)
 }
}
