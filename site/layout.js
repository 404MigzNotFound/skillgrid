// Streets, coast, objects and hit testing all use the same island plan.
// Each row moves the square and cuts inlets on selected approaches:
// 1 pier, 2 west, 4 north, 8 east. The last two numbers trim headlands.
const plans={
 cyber:[[0,0,0,2,1],[-2,1,2,4,0],[1,-2,9,1,4],[-1,-1,5,3,3]],
 net:[[-2,1,10,0,3],[1,1,6,4,2],[2,-1,8,2,2],[-1,-2,11,3,0]],
 trade:[[1,-2,1,4,0],[2,0,3,1,3],[0,1,5,0,4],[-2,2,7,3,1]],
 ai:[[-1,-1,4,4,4],[2,-2,12,1,1],[0,2,10,4,0],[1,0,14,2,3]],
 music:[[2,1,0,4,2],[0,-2,4,2,4],[-2,0,1,4,3],[1,-1,9,0,2]],
 software:[[0,2,8,1,0],[-1,-2,5,0,1],[2,0,2,3,3],[0,1,13,0,0]],
 game:[[0,0,9,3,0],[1,2,1,2,1],[-2,1,12,1,2],[2,-1,5,4,1]],
 cloud:[[1,0,11,0,0],[-1,2,8,0,3],[1,-1,3,2,0],[-2,0,14,0,1]]
}
const features={cyber:'fountain',net:'dish',trade:'sundial',ai:'prism',music:'gramophone',
 software:'gear',game:'cup',cloud:'windsock'}
export const tracks=Object.keys(plans)
const cache=new Map()
export function layout(id,tier){
 const key=id+tier
 if(cache.has(key))return cache.get(key)
 const [u,v,channels,south,north]=(plans[id]||plans.cyber)[tier]
 const detached=(channels&9)===9
 const blocks=[[-1,1],[-1,-1],[1,-1],[1,1]].map(([a,b],i)=>{
  const x=5*a+u/2,y=5*b+v/2
  if(i===3&&detached)return {x:x+1.25,y:y+1.25,rx:2.75-u/2,ry:2.75-v/2}
  const cut=i===3?south:i===1?north:0
  const shift=cut===4?.35:0
  return {x:x-a*shift,y:y-b*shift,rx:3-a*u/2-shift,ry:3-b*v/2-shift}
 })
 // A canal occupies the two central rows between beds. A timber bridge
 // carries the perimeter walk over its mouth.
 const cuts=i=>!!(channels&(1<<i))
 const pier=cuts(0)?Math.min(-2.4,u-2.35):0
 const sites=blocks.map(b=>[b.x,b.y])
 function channel(x,y){
  const a=x-u,b=y-v
  if(Math.abs(a)<1&&Math.abs(b)>=3&&cuts(b>0?0:2))return true
  if(Math.abs(b)<1&&Math.abs(a)>=3&&cuts(a<0?1:3))return true
  return false
 }
 // Coordinates at tile centers. Small stepped extensions form planted
 // overlooks and cargo quays, leaving the tier bridge sockets fixed.
 const cape=detached?1+(tier%2):(tracks.indexOf(id)+tier*3)%4
 function land(x,y){
  if(detached&&x>=u&&y>=v&&Math.max(x-u,y-v)>=2){
   return x>=u+3&&y>=v+3&&x<11&&y<11&&x+y<23-south
  }
  if(Math.abs(x)>10||Math.abs(y)>10){
   if(Math.abs(x)>12||Math.abs(y)>12)return false
   const a=[y,-x,-y,x][cape],b=[x,y,x,y][cape]
   return a>10&&b>=2&&b<=(a>11?5:6)&&!channel(x,y)
  }
  return x+y<21-south&&x+y>north-21&&!channel(x,y)
 }
 const bridges=[]
 for(let i=0;i<4;i++)if(cuts(i)){
  const along=i%2===0,edge=(i===0||i===3?1:-1)*8.8
  const length=detached&&(i===0||i===3)?4.4:2.4
  bridges.push({along,edge,length,mid:along?u:v})
 }
 const tiles=[],coast=[]
 for(let i=-12;i<12;i++)for(let j=-12;j<12;j++){
  if(!land(i+.5,j+.5))continue
  tiles.push([i,j])
  if(!land(i+1.5,j+.5))coast.push([i+1,j,0,1])
  if(!land(i+.5,j+1.5))coast.push([i,j+1,1,0])
 }
 tiles.sort(([a,b],[x,y])=>a+b-x-y)
 const plan={id,tier,detached,u,v,south,north,cuts,pier,sites,blocks,land,bridges,tiles,coast,cape,center:features[id]}
 cache.set(key,plan)
 return plan
}
export function onLand(plan,x,y){
 const u=((x-50)/2.3+(y-50.5)/1.625)/2
 return plan.land(u,u-(x-50)/2.3)
}

// Fit the same hand-drawn structures to narrower terraces.
export function footprint(plan,i,kind){
 const {rx,ry}=plan.blocks[i]
 const f=Math.min(1,Math.min(rx,ry)/2.45)
 if(kind==='obstacle arena')return [1.08*f,1.04*f]
 return i===3?[.89*f,.78*f]:[f,f]
}
export function waterline(plan,height){
 return plan.coast.map(([u,v,a,b])=>{
  if(v===10&&a&&Math.abs(u+.5-plan.pier)<1.25)return ''
  const x=500+23*(u-v),y=404+13*(u+v)
  return 'M'+x+' '+(y+height)+'l'+(a-b)*23+' 13'
 }).join('')
}
