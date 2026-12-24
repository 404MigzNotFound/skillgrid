// All distances are in a shared 100 x 80 drawing, expressed as percentages
// of the islet box. Each shore is 20 paving units across.
export const spacing=120
export const project=(u,v,h=0)=>[50+2.3*(u-v),50.5+1.625*(u+v)-h/8]
export const plots=[[-5,5],[-5,-5],[5,-5],[5,5]]
export const quay=8.8
export const east=project(quay,-10),west=project(-10,quay)
export const bend=[50+spacing/2,east[1]-(50+spacing/2-east[0])*13/23/.8]
export const distance=([x,y],[u,v])=>Math.hypot(x-u,(y-v)*.8*23/13)

// The city blocks are solid. Build a ring around the fountain and one at
// the seawall, then link the landings across the channel. Keep the street
// graph independent of quest permissions and the lifetime of the map DOM.
export function streets(id,tier,count=1){
 const points=[],edges=[],stops=[],entries=[]
 const add=(p,parent)=>{
  const n=points.length
  points.push(parent===undefined?p:[...p,parent])
  if(parent!==undefined)edges.push([parent,n])
  return n
 }
 let previous
 for(let i=0;i<count;i++){
  const point=([x,y])=>[x+spacing*i,y]
  const at=(u,v)=>point(project(u,v))
  const r=quay
  const gate=add(point(west),previous)
  const left=add(at(-r,r),gate)
  const sw=add(at(0,r),left),harbor=add(at(4.8,r),sw),south=add(at(r,r),harbor),se=add(at(r,0),south)
  const right=add(at(r,-r),se),ne=add(at(0,-r),right)
  const north=add(at(-r,-r),ne),nw=add(at(-r,0),north)
  edges.push([nw,left])
  const posts=[add(at(0,5.8),sw),add(at(-5,0),nw),add(at(0,-5.8),ne),add(point([68,62]),se)]
  const doors=[posts[0],posts[1],posts[2],harbor]
  entries.push(doors)
  if(i===(count===1?0:tier))stops.push(...doors)
  const inner=[at(0,1.65),point([45,51]),at(-1.65,0),point([50,46.2]),
   at(0,-1.65),point([55,50.5]),at(1.65,0),point([50,54.8])]
  const circle=[]
  for(let j=0;j<8;j++)circle.push(add(inner[j],j%2?circle[j-1]:posts[j/2]))
  for(let j=1;j<8;j+=2)edges.push([circle[j],circle[(j+1)%8]])
  if(i<count-1)previous=add(point(bend),add(point(east),right))
 }
 return {points,edges,stops,entries}
}
function nearest({points,edges},x,y){
 let best=Infinity,hit
 for(const edge of edges){
  const [[a,b],[u,v]]=edge.map(i=>points[i]),dx=u-a,dy=v-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy*.64)/(dx*dx+dy*dy*.64)))
  const point=[a+t*dx,b+t*dy],d=(x-point[0])**2+.64*(y-point[1])**2
  if(d<best){best=d;hit={edge,point}}
 }
 return hit
}
// Insert both projections into a temporary weighted graph. A reversal in
// the middle of a bridge is as valid as walking from doorway to doorway.
export function walkTo(roads,x,y,tx,ty){
 const start=nearest(roads,x,y),end=nearest(roads,tx,ty)
 if(start.edge===end.edge)return [end.point]
 const pts=[...roads.points,start.point,end.point],n=pts.length,adj=pts.map(()=>[])
 function connect(a,b){adj[a].push(b);adj[b].push(a)}
 for(const [a,b] of roads.edges)connect(a,b)
 for(const i of start.edge)connect(n-2,i)
 for(const i of end.edge)connect(n-1,i)
 const cost=pts.map(()=>Infinity),prev=[],open=new Set([n-2])
 cost[n-2]=0
 while(open.size){
  let a
  for(const i of open)if(a===undefined||cost[i]<cost[a])a=i
  if(a===n-1)break
  open.delete(a)
  for(const b of adj[a]){
   const d=cost[a]+distance(pts[a],pts[b])
   if(d<cost[b]){cost[b]=d;prev[b]=a;open.add(b)}
  }
 }
 const path=[]
 for(let i=n-1;i!==n-2;i=prev[i])path.unshift(pts[i].slice(0,2))
 return path
}
