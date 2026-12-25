// Orthographic miniature. Vertices are rebuilt from the pose, never from a sprite.
// The small local depth buffer keeps crossing arms, straps and shoes correctly occluded.
const {sin,cos,sqrt,min,max,PI,abs,hypot}=Math
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>mul(a,1/(hypot(...a)||1))
const mix=(a,b,w)=>a+(b-a)*w
const rot=([x,y,z],a)=>[cos(a)*x+sin(a)*z,y,cos(a)*z-sin(a)*x]
const clip=(a,b,x)=>min(b,max(a,x))
const rings=new Map()
function circle(n){
 if(!rings.has(n))rings.set(n,Array.from({length:n},(_,i)=>[cos(i*2*PI/n),sin(i*2*PI/n)]))
 return rings.get(n)
}
export function miniature(canvas,portrait=false){
 const ctx=canvas.getContext('2d',{alpha:true})
 const W=canvas.width,H=canvas.height,scale=W/2.14,floor=H*.842
 const bitmap=ctx.createImageData(W,H),colors=new Uint32Array(bitmap.data.buffer)
 const depth=new Float32Array(W*H),elevation=portrait?.17:.46,s=sin(elevation),c=cos(elevation)
 // Keep just the two rows shared by adjacent strips. Projections retain
 // double precision so edge coverage and depth ties stay deterministic.
 let si=0,co=1
 const rowsA=[],rowsB=[]
 function vertex(out,px,y,pz){
  const x=co*px+si*pz,z=co*pz-si*px
  out[0]=W*.5+x*scale
  out[1]=floor+(s*z-c*y)*scale
  out[2]=(c*z+s*y)*scale
  out[3]=W*.5+(x+y*.362)*scale
  out[4]=floor+(z-y*.29)*s*scale
  return out
 }
 function raster(a,b,d,tint,shade=false){
  const k=shade?3:0,x=a[k],y=a[k+1],u=b[k]-x,v=b[k+1]-y,h=d[k]-x,j=d[k+1]-y
  const area=u*j-v*h
  if(abs(area)<.008)return
  const left=max(0,Math.ceil(min(x,b[k],d[k]))),right=min(W-1,Math.floor(max(x,b[k],d[k])))
  const top=max(0,Math.ceil(min(y,b[k+1],d[k+1]))),bottom=min(H-1,Math.floor(max(y,b[k+1],d[k+1])))
  if(top>bottom||left>right)return
  const du=b[2]-a[2],dv=d[2]-a[2]
  let rgba=0x34303234
  if(!shade){
   const nx=v*dv-du*j,ny=du*h-u*dv
   const lambert=(-.53*nx-.697*ny+.487*area)*(area<0?-1:1)/sqrt(nx*nx+ny*ny+area*area)
   const lum=.70+.39*max(0,lambert)+.095*lambert
   const r=min(255,(tint>>16)*lum+6),g=min(255,((tint>>8)&255)*lum+4),bl=min(255,(tint&255)*(.08+lum*.91)+3)
   rgba=(255<<24)|(bl<<16)|(g<<8)|r
  }
  const ux=j/area,vx=-v/area
  for(let row=top;row<=bottom;row++){
   let q=((left-x)*j-(row-y)*h)/area,r=((row-y)*u-(left-x)*v)/area
   let i=row*W+left
   for(let col=left;col<=right;col++,i++,q+=ux,r+=vx){
    if(q<-.0001||r<-.0001||q+r>1.0001)continue
    if(shade){if(!colors[i])colors[i]=rgba;continue}
    const z=a[2]+q*du+r*dv
    if(z>depth[i]){depth[i]=z;colors[i]=rgba}
   }
  }
 }
 function triangle(a,b,d,tint){
  raster(a,b,d,tint)
  if(!portrait)raster(a,b,d,tint,true)
 }
 function mesh(rows,n,tint,point){
  let prior=rowsA,pts=rowsB
  const ring=circle(n)
  while(pts.length<n){
   pts.push([0,0,0,0,0])
   prior.push([0,0,0,0,0])
  }
  for(let l=0;l<rows.length;l++){
   for(let i=0;i<n;i++)point(pts[i],rows[l],ring[i][0],ring[i][1])
   if(l)for(let i=0;i<n;i++){
    const j=(i+1)%n
    // All lofts end at poles. The duplicate triangle at each tip has zero area.
    if(l<rows.length-1)triangle(prior[i],pts[i],pts[j],tint)
    if(l>1)triangle(prior[i],pts[j],prior[j],tint)
   }
   const swap=prior;prior=pts;pts=swap
  }
 }
 // Ellipsoids and tapered lofts are attached to local bone frames.
 const lat=[[-1,0],[-.823,.568],[-.44,.898],[0,1],[.44,.898],[.823,.568],[1,0]]
 function oval(p,rx,ry,rz,tint,turn=0,tilt=0,n=10){
  const a=cos(tilt),b=sin(tilt),co=cos(turn),si=sin(turn)
  mesh(lat,n,tint,(out,row,x,z)=>{
   const y=row[0],r=row[1]
   const xx=rx*r*x*a-ry*y*b,zz=rz*r*z
   vertex(out,p[0]+xx*co+zz*si,p[1]+ry*y*a+rx*r*x*b,p[2]+zz*co-xx*si)
  })
 }
 function segment(a,b,w,w2,tint,n=9){
  const line=sub(b,a),axis=unit(line)
  const side=unit(cross(axis,abs(axis[2])<.8?[0,0,1]:[1,0,0])),front=cross(side,axis)
  mesh([[-.04,0],[0,w],[.9,w2],[1,w2*.92],[1.035,0]],n,tint,(out,row,x,z)=>{
   const u=row[0],r=row[1]
   vertex(out,a[0]+u*line[0]+r*(side[0]*x+front[0]*z),
    a[1]+u*line[1]+r*(side[1]*x+front[1]*z),
    a[2]+u*line[2]+r*(side[2]*x+front[2]*z))
  })
 }
 function contact(p,r){
  const [x,y]=vertex([],p[0],0,p[2])
  const radius=r*scale
  for(let k=max(0,Math.floor(y-radius));k<min(H,y+radius);k++)for(let i=max(0,Math.floor(x-radius));i<min(W,x+radius);i++){
   const d=((k-y)**2*4+(i-x)**2)/(radius*radius),index=k*W+i
   if(d<1&&depth[index]<-1e5)colors[index]=(max(colors[index]>>>24,(1-d)*107)<<24)|0x1c2b30
  }
 }
 const skin=0xe3a275,hair=0x30251f,linen=0xfff0cf,trim=0xe8d9b7,slate=0x313d3d,leather=0x663e28,sage=0x496d59,rust=0xc5542d
 return function pose({key,time:t=0,heading=-.45,phase=0,walk=0,mood='idle',gesture=0}={}){
  depth.fill(-1e6);colors.fill(0);si=sin(heading);co=cos(heading)
  const cycle=2*PI*phase,pace=sin(cycle),rest=1-walk
  const cheer=mood==='cheer'?gesture:0,think=mood==='think'?gesture:0,point=mood==='point'?gesture:0
  const wave=mood==='wave'?gesture:0
  const lean=sin(t*1.52)*.017*rest
  const bounce=walk*(.027*cos(2*cycle)-.048)+cheer*.06*abs(sin(6*t))
  const hip=[lean+.025*pace*walk,.893+bounce,0]
  const torsion=-.16*walk*cos(cycle)+.056*sin(t*1.7)*rest
  const inhale=.009*sin(t*2.7)
  const chest=add(hip,[.009*sin(t*1.2),.423+inhale,.068*walk+.023*think])
  const local=(x,y,z)=>add(chest,rot([x,y,z],torsion))
  // Stance moves the foot backwards at the exact speed of the moving pelvis.
  // Swing advances the free foot. A two-link knee solves the remaining reach.
  for(const side of [-1,1]){
   const f=(phase+(side===1?.5:0))%1,swing=max(0,2*f-1)
   const stride=f<.5?.316-1.264*f:-.316*cos(PI*swing)
   const foot=[side*mix(.151,.082,walk),.085+walk*.178*sin(PI*swing),mix(.035*side,stride,walk)]
   const upper=add(hip,[side*.093,-.015,0])
   const line=sub(foot,upper),normal=unit(cross([1,0,0],line))
   const knee=add(mul(add(upper,foot),.5),mul(normal,-sqrt(max(.0006,(.4+.019*walk)**2-.25*line.reduce((sum,v)=>sum+v*v,0)))))
   segment(upper,knee,.102,.083,slate)
   oval(knee,.084,.089,.082,slate)
   segment(knee,foot,.082,.065,0x293535)
   segment(add(foot,[0,.035,0]),add(foot,[0,.094,0]),.071,.075,slate)
   const toe=add(foot,[side*.012,-.018,.039])
   oval(add(toe,[0,-.036,.008]),.073,.031,.139,0x2a2723,side*.14)
   oval(toe,.072,.063,.136,0x77432a,side*.14)
   segment(foot,add(foot,[0,.075,0]),.068,.061,leather)
   contact(toe,.16)
  }
  oval(hip,.195,.117,.127,slate,torsion)
  const trunk=[[-.415,0,0],[-.41,.177,.124],[-.33,.169,.123],[-.27,.181,.136],[-.1,.214,.156],[.046,.228,.136],[.103,.132,.103],[.11,0,0]]
  mesh(trunk,14,linen,(out,[y,w,d],x,z)=>{
   const p=local(w*x,y,d*z+y*walk*.15)
   vertex(out,p[0],p[1],p[2])
  })
  segment(local(0,-.405,0),local(0,-.355,0),.166,.17,leather,12)
  segment(local(0,-.384,.148),local(0,-.349,.148),.032,.03,0xe7b455,6)
  segment(local(0,.031,0),local(0,.214,0),.096,.081,skin)
  const space=key==='game'
  if(space){
   oval(local(0,-.12,-.185),.225,.24,.124,0x45578b,torsion)
   for(const side of [-1,1]){
    const x=.195*side
    segment(local(x,-.27,-.2),local(x,.064,-.2),.082,.079,0xd7eaff)
    segment(local(x,-.32,-.2),local(x,-.23,-.2),.089,.064,0x4e6187)
    segment(local(x,-.155,-.2),local(x,-.09,-.2),.085,.085,0xff7a4d)
    if(walk)segment(local(x,-.31,-.2),local(x,-.32-walk*(.28+.065*sin(t*35)),-.27),.071,.008,0x51ffff)
   }
  }else{
   // Waxed canvas pack, flap, rolled trail map and leather straps.
   oval(local(0,-.11,-.175),.207,.237,.119,0x96512f,torsion)
   oval(local(0,-.158,-.232),.171,.139,.073,0xb86734,torsion)
   oval(local(0,-.032,-.236),.198,.123,.067,0xbe7138,torsion)
   segment(local(-.197,.065,-.21),local(.197,.065,-.21),.055,.055,sage)
   for(const side of [-1,1]){
    segment(local(.122*side,.065,-.21),local(.147*side,.065,-.21),.06,.06,leather)
    segment(local(.088*side,-.174,-.296),local(.088*side,-.04,-.297),.015,.017,leather,6)
    segment(local(.088*side,-.115,-.3),local(.088*side,-.088,-.3),.018,.018,0xdab366,6)
    const path=[[.152,.03,-.171],[.173,.079,-.048],[.166,.047,.087],[.147,-.124,.113],[.166,-.264,.065],[.177,-.285,-.098]]
    const strap=path.map(([x,y,z])=>local(side*x,y,z))
    strap.slice(1).forEach((q,i)=>segment(strap[i],q,.022,.022,leather,6))
    segment(local(side*.15,-.105,.115),local(side*.15,-.077,.117),.024,.023,0xd7a24d,6)
   }
  }
  // Scarf and short sleeves.
  oval(local(0,.103,.013),.143,.055,.135,rust,torsion)
  segment(local(-.044,.103,.12),local(.007,-.048,.16),.049,.009,rust,7)
  for(const side of [-1,1]){
   const shoulder=local(side*.219,.014,0)
   const swing=side*walk*cos(cycle),a=swing*.76-.11
   let elbow=add(shoulder,[side*(.066+.012*sin(t*1.4)),-.276*cos(a),.276*sin(a)])
   let hand=add(elbow,[side*.004,-.266*cos(a+.23+.36*walk),.266*sin(a+.23+.36*walk)])
   const blend=(k,arm,tip)=>{
    elbow=add(mul(elbow,1-k),mul(local(side*arm[0],arm[1],arm[2]),k))
    hand=add(mul(hand,1-k),mul(local(side*tip[0],tip[1],tip[2]),k))
   }
   if(side===1){
    blend(wave,[.424,-.077,.133],[.495+.098*sin(t*13),.172,.16])
    blend(point,[.431,-.084,.15],[.65,-.089,.293])
    blend(think,[.183,-.225,.171],[.068,.097,.229])
   }
   blend(cheer,[.431,.162,.018],[.505,.423,.099])
   const cuff=add(mul(shoulder,.395),mul(elbow,.605))
   oval(shoulder,.092,.091,.087,linen)
   segment(shoulder,cuff,.091,.08,linen)
   segment(cuff,add(mul(cuff,.74),mul(elbow,.26)),.085,.081,trim)
   segment(cuff,elbow,.062,.056,skin)
   oval(elbow,.055,.057,.056,skin)
   segment(elbow,hand,.058,.043,skin)
   if(side<0)segment(add(mul(elbow,.25),mul(hand,.75)),add(mul(elbow,.14),mul(hand,.86)),.054,.052,leather)
   oval(hand,.049,.071,.051,skin,torsion)
  }
  // The head turns on its own joint. Layered locks sit on a fitted hair cap.
  const face=local(0,.284-.032*think,.014+.054*think)
  const glance=.24*sin(t*1.07)*rest+.09*sin(t*2.1+.34)+.3*point
  const look=torsion+glance
  const head=(x,y,z)=>add(face,rot([x,y,z],look))
  if(space){
   oval(head(0,.037,0),.299,.31,.286,0xe6f2ff,look,0,16)
   oval(head(0,.048,.125),.278,.24,.211,0x334a87,look,0,16)
   oval(head(0,.051,.172),.251,.212,.184,0x182254,look,0,16)
   for(const side of [-1,1]){
    oval(head(side*.284,.018,-.003),.058,.12,.109,0x687ccc,look)
    oval(head(side*.324,.021,0),.033,.084,.08,0x6affff,look)
    oval(head(side*.084,.057,.346),.021,t%4.75>4.61?.006:.05,.016,0x87ffff,look)
   }
   oval(head(-.119,.193,.278),.065,.021,.018,0xe2ffff,look,.48)
   segment(head(.221,.137,-.074),head(.245,.352,-.096),.014,.014,0x8695dc,6)
   oval(head(.245,.352,-.096),.041,.041,.041,0xff7298,look)
   ctx.putImageData(bitmap,0,0)
   return
  }
  oval(face,.177,.205,.175,skin,look,0,14)
  oval(head(0,-.058,.027),.159,.141,.144,0xeab389,look,0,12)
  oval(head(0,-.052,.167),.023,.024,.021,skin,look)
  const blink=t%4.75>4.61&&t%4.75<4.73
  for(const side of [-1,1]){
   oval(head(side*.173,-.034,-.003),.037,.055,.036,skin,look)
   oval(head(side*.073,-.02,.158),.015,blink?.004:.023,.013,0x28241e,look)
   oval(head(side*.073,.025,.158),.036,.009,.013,hair,look,side*.12)
  }
  oval(head(0,-.106,.162),.032,.006,.009,0x9c4934,look)
  oval(head(0,.088,-.024),.205,.177,.206,hair,look,0,14)
  oval(head(0,.018,-.111),.186,.161,.108,0x291f1e,look)
  for(const side of [-1,1])oval(head(side*.157,.046,.018),.046,.104,.119,hair,look,side*.18)
  oval(head(-.08,.142,.108),.144,.085,.106,0x392921,look,.43)
  oval(head(.096,.133,.096),.117,.083,.099,hair,look,-.4)
  oval(head(-.038,.195,.041),.162,.085,.129,0x3b2b24,look,.22)
  oval(head(-.123,.096,.138),.045,.074,.046,hair,look,-.56)
  oval(head(.127,.082,.124),.04,.069,.057,hair,look,.41)
  ctx.putImageData(bitmap,0,0)
 }
}
