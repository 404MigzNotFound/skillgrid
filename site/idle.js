import {iso,tau} from './drawing.js'
import {container} from './landmarks.js'

const {sin,cos,PI}=Math
const iron='#384748',brass='#db9e45',cream='#fff2ce'
const pulse=a=>(1+sin(a))*.5

// The long gust crosses the whole waterfront. Smaller eddies keep
// neighboring treetops and pennants slightly out of phase.
export function wind(t,x,y,phase){
 const w=t-x*.0045-y*.002
 return .56*sin(w*1.8)+.26*sin(w*2.95+phase*.28)+.18*sin(w*4.6+phase)
}
function fade(c,k,paint){
 const alpha=c.globalAlpha
 c.globalAlpha=alpha*k
 paint()
 c.globalAlpha=alpha
}
function smoke(d,x,y,t,breeze,hot){
 for(let i=0;i<5;i++){
  const p=(t*.24+i*.2)%1
  const r=3+p*9,dx=(34+13*breeze)*p+sin(p*8+t)*4
  fade(d.c,.55*sin(PI*p),()=>d.ellipse(x+dx,y-63*p,r,r*.78,hot?'#ebdbc2':'#fff7e2'))
 }
}
function flag(d,x,y,t,breeze){
 const pt=(k,h)=>[x+k*(5.8+breeze*.45),y+h*(1-.25*k)+k*.92*sin(t*4.25-k*1.1)+k]
 for(let i=0;i<4;i++)d.face([pt(i,0),pt(i+1,0),pt(i+1,10),pt(i,10)],i%2?'#ca4a30':'#e16343')
}
function light(d,x,y,r,bright,color='#ffcb5ec4'){
 fade(d.c,bright,()=>{
  d.glow(x,y,r,r,color)
  d.ellipse(x,y,r*.145,r*.145,cream)
 })
}
function hearth(d,t,hall){
 const w=hall?58:52,spacing=2*w/5
 for(let i=0;i<2;i++){
  const k=i?3:0,x=k*spacing+(spacing-11.6)/2
  const brightness=.12+.82*pulse(.89*t+3*i)**2
  fade(d.c,brightness,()=>d.wall(-w,42,0,1,rect=>{
   for(const dx of [0,6.5]){
    rect(x+dx,53,4.5,11.5,'#ffcc72')
    rect(x+dx,66,4.5,5.5,cream)
   }
  }))
 }
}
function mechanism(d,kind,t,breeze,pace){
 const {c,face,line,beam,box,orb,ellipse,local}=d
 switch(kind){
  case 'castle':
   for(const [x,y] of [[-62,-159],[0,-221],[62,-165]])flag(d,x,y,t+x*.012,breeze)
   break
  case 'bell tower':flag(d,0,-218,t,breeze);break
  case 'catapult':{
   const bow=4*sin(t*2.8)+2*breeze
   const rope=[]
   for(let i=0;i<=8;i++){
    const p=i/8
    rope.push([-55+13*p+bow*sin(PI*p),-151*(1-p)])
   }
   line(rope,'#563e26',2)
   flag(d,-49.5+bow,-87,t,breeze)
   break
  }
  case 'obstacle arena':{
   const at=(i,j)=>iso(-53+9*i,46,71-j*9+sin(i*1.27-t*3.9)*sin(PI*i/6)*(4+breeze))
   for(let i=0;i<6;i++)for(let j=0;j<4;j++)
    face([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],(i+j)%2?cream:iron,(i+j)%2?cream:iron,.6)
   break
  }
  case 'pendulum':{
   const a=.44*sin(2.04*t),x=sin(a)*107,y=cos(a)*107-145
   ellipse(x,7,15,6,'#372d2852')
   beam([0,-145],[x,y],3.2,'#65432e')
   orb(0,-145,4,4,brass);orb(x,y,17,17,'#efae49')
   ellipse(x-5,y-6,3,2.5,'#fff7be')
   break
  }
  case 'turbine':case 'scaling turbine':
   local(0,-150,()=>{
    c.scale(.92,1)
    c.rotate(t*.86*pace+.08*sin(t*.9))
    for(let i=0;i<3;i++){
     c.rotate(tau/3)
     face([[-2,1],[-7,-21],[-2,-74],[1,-74],[4,-19],[2,1]],cream,'#92785a',1)
     face([[-3,-60],[-2,-73],[1,-73],[2,-60]],'#c36040')
     line([[1,-5],[3,-25],[1,-59]],'#b4ae98',1.2)
    }
   })
   orb(0,-150,9,10,'#e6ae5a')
   break
  case 'container crane':{
   const sway=3*sin(t*1.72),z=51+17*pulse(.92*t)
   for(const x of [-12,12])line([iso(x,0,144),iso(x+sway,0,z+21)],iron,2)
   container(d,-20+sway,-12,40,24,z,'#ca6737')
   break
  }
  case 'traffic bridge':{
   for(const v of [-11,11]){
    const p=(t*.14*pace+(v<0?0:.5))%1
    const u=v>0?128*p-71:56-128*p
    fade(c,Math.min(1,p*9,(1-p)*9),()=>{
     box(u,v-5,16,10,46,6,v<0?'#bd5533':'#f8e4bb',true)
     box(u+4,v-4,8,8,52,4,'#82a8b3')
     ellipse(...iso(u+15,v+4,49),1.6,1.2,cream)
    })
   }
   // Redraw the nearest cables above the traffic.
   for(const u of [-45,45]){
    beam(iso(u,23,45),iso(u,23,108),6,'#c05636')
    for(let j=-2;j<=2;j++)line([iso(u,23,101),iso(u+j*14,23,47)],cream,1.5)
   }
   break
  }
  case 'pier':
   for(const x of [-39,27]){
    const offset=3*sin(t*1.8+x)+2*breeze
    line([[x,-56],[x+offset,-36]],iron,1.5)
    orb(x+offset,-33,6,9,'#ed833a')
    light(d,x+offset,-34,17,.65+.23*sin(t*3+x))
   }
   break
 }
}

export function monument(d,kind){
 const {box,beam,ellipse,face,drum,orb,line}=d
 drum(0,0,28,28,5,'#9d8c71')
 drum(0,-5,27,25,5,'#e6d4ac')
 if(kind==='sundial'){
  drum(0,-10,11,9,13,iron);drum(0,-23,24,24,5,brass)
  for(let j=0;j<12;j++)ellipse(20*cos(tau*j/12),-28+8*sin(tau*j/12),1.4,1,cream)
  face([[-3,-28],[0,-58],[10,-26]],iron)
 }else if(kind==='cup'){
  drum(0,-10,15,12,10,iron)
  for(const x of [-13,13])ellipse(x,-46,11,10,null,brass,4)
  drum(0,-20,11,5,8,brass);drum(0,-28,5,5,7,brass)
  drum(0,-35,6,18,22,brass);ellipse(0,-57,15,5,'#ae642e',cream,2)
 }else if(kind==='prism'){
  drum(0,-10,21,21,6,iron)
  ellipse(0,-16,16,6,'#6bc1b2')
 }else if(kind==='windsock'){
  beam([0,-9],[0,-77],3,iron);orb(0,-77,3,3,brass)
 }else if(kind==='gramophone'){
  box(-11,-11,22,22,10,19,'#ae6440',true)
  drum(0,-30,13,13,3,iron);beam([-9,-31],[0,-49],6,brass)
  face([[0,-42],[-21,-64],[14,-67],[5,-45]],brass)
  ellipse(-4,-67,18,10,'#ae6a2f',cream,2);ellipse(-2,-65,9,5,'#78462e')
 }else{
  drum(0,-10,13,6,29,iron)
  if(kind==='dish'){
   beam([0,-38],[0,-52],7,brass)
   line([[-17,-60],[9,-76],[13,-53]],iron,1.8)
   d.local(0,-47,()=>{d.c.rotate(.43);drum(0,0,7,25,12,'#dbceac');ellipse(0,-12,22,7,'#988e75',cream,2)})
   orb(9,-76,4,4,brass)
  }
 }
}

// A null clock draws the mechanical parts in their resting positions for
// reduced motion and for the silhouette used by depth and pointer tests.
export function details(d,o,clock,pace=1){
 const {kind,phase}=o,{c,line,face,ellipse,glow,box,local}=d
 const still=clock===null,t=still?0:clock+phase,breeze=still?0:wind(clock,o.x,o.y,phase)
 mechanism(d,kind,t,breeze,pace)
 switch(kind){
  case 'gear':
   local(0,-42,()=>{
    c.rotate(t*.48)
    for(let j=0;j<10;j++){c.rotate(tau/10);c.fillStyle=brass;c.fillRect(-3,-24,6,8)}
    ellipse(0,0,16,16,null,brass,7);ellipse(0,0,7,7,iron,cream,2)
   })
   break
  case 'prism':{
   const y=-46+3.6*sin(2*t)
   glow(0,y,39,36,'#99ffe1a5')
   for(const side of [-1,1]){
    face([[0,y-22],[side*15,y],[0,y+2]],side===1?'#3e9898':'#b1fce3')
    face([[0,y+2],[side*15,y],[0,y+21]],side===1?'#296477':'#54bdb4')
   }
   break
  }
  case 'windsock':{
   const pt=(j,h)=>[j*7,-71+j*2+sin(t*3-j*.72)*j*.8+2*breeze*j+h*(8-j)]
   for(let i=0;i<5;i++)face([pt(i,-1),pt(i+1,-1),pt(i+1,1),pt(i,1)],i%2?cream:'#c85d3e')
   break
  }
 }
 if(still)return
 switch(kind){
  case 'house':case 'warehouse':case 'dispatch':case 'cache warehouse':case 'API booth':
  case 'concert hall':
   smoke(d,-19,-160,t,breeze,false)
   hearth(d,t,kind==='concert hall')
   break
  case 'sprite forge':
   smoke(d,22,-162,t,breeze,true)
   fade(c,.64+.17*sin(9*t)+.12*sin(14.3*t),()=>glow(-34,-16,51,49,'#ffb324cb'))
   for(let i=0;i<5;i++){
    const p=(t*.76+i*.2)%1,x=-41+13*sin(i*7.2+p)
    fade(c,1-p,()=>ellipse(x+p*7,-22-34*p,1.6,2.4,cream))
   }
   break
  case 'lighthouse':light(d,0,-164,41,.3+.62*pulse(t*1.86));break
  case 'tower':case 'dish':{
   const [x,y]=kind==='dish'?[9,-76]:[0,-208]
   const beat=pulse(3*t)**5
   light(d,x,y,23,beat,'#ff8848ef')
   if(kind==='dish'){
    const p=(t*.42)%1
    fade(c,1-p,()=>ellipse(x,y,3+p*16,2+p*8,null,cream,1.4))
   }
   break
  }
  case 'observatory':{
   const a=4*sin(t*1.1)
   light(d,48+a,-168,18,.28+.7*pulse(t*1.9),'#b4fff6df')
   break
  }
  case 'greenhouse':{
   const p=t*.18%1
   fade(c,.58*sin(PI*p),()=>{
    for(const offset of [0,5]){
     const u=-51+97*p+offset
     line([iso(u,0,88),iso(u,40,49)],cream,offset?1:4)
    }
   })
   break
  }
  case 'vinyl studio':
   for(const a of [t*2,t*2+PI]){
    const p=a%tau,points=[]
    for(let j=0;j<8;j++)points.push([34*cos(p+j*.07),-94+13.6*sin(p+j*.07)])
    line(points,'#fffcda9f',2)
   }
   ellipse(10*cos(2*t),-94+4*sin(2*t),2.2,1.3,cream)
   break
  case 'piano pavilion':{
   const tune=[0,4,7,9,7,4,2,5],beat=t*1.62
   const k=tune[Math.floor(beat)%tune.length]
   fade(c,.78*sin(PI*(beat%1)),()=>d.plane(-52+k*8,7,7.4,19,63.1,'#f3b554'))
   break
  }
  case 'gramophone':case 'amphitheater':{
   if(kind==='amphitheater'){
    for(let j=-3;j<=3;j++)light(d,j*14,-45-Math.abs(j)*4,11,.22+.66*pulse(t*2+j*.72))
   }else{
    const p=t*.43%1,x=11*sin(t*1.2)-6,y=-71-p*26
    fade(c,sin(p*PI),()=>{
     ellipse(x,y,4,3,iron)
     line([[x+3,y],[x+3,y-11],[x+8,y-9]],iron,2.2)
    })
   }
   break
  }
  case 'server pods':
   for(let j=0;j<3;j++)for(let k=0;k<5;k++){
    light(d,...iso(-27+34*j,30,19+15*k),10,pulse(3*t+j*9+k*5)**3,'#9bffe5da')
   }
   break
  case 'database silos':
   for(const [x,y] of [[-45,0],[45,0],[0,29]])for(let k=0;k<4;k++)
    light(d,x+7,y-9-26*k,12,.12+.88*pulse(2.5*t+x*.21-k*1.48)**3,'#aaffcfee')
   break
  case 'container dock':{
   const p=t*.12*pace%1
   fade(c,Math.min(1,p*8,(1-p)*8),()=>{
    box(-48+p*81,37,12,8,8,8,'#edaf48',true)
    box(-47+p*81,38,8,6,16,4,iron)
   })
   break
  }
  case 'lamp':light(d,0,-72,18,.26+.34*pulse(1.6*t));break
  case 'fountain':
   for(let k=0;k<6;k++){
    const p=(t*1.36+k/6)%1
    const x=(k%2?1:-1)*(16+5*p)
    ellipse(x,-41+25*p*p,1.5,2.2,'#f2fff7')
    fade(c,1-p,()=>ellipse(x,-15,p*10,p*4,null,cream,1.2))
   }
   break
  case 'sundial':case 'cup':{
   const a=t*1.32,r=kind==='cup'?16:22
   light(d,r*cos(a),(kind==='cup'?-57:-28)+r*.4*sin(a),13,pulse(a)**2)
   break
  }
 }
}
