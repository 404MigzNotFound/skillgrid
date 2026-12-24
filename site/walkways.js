import {layout} from './layout.js'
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
  const plan=layout(id,count===1?tier:i),{u,v,cuts}=plan
  const r=quay,step=cut=>Math.max(0,cut-2)
  const gate=add(point(west),previous)
  const left=add(at(-r,r),gate)
  const port=add(at(plan.sites[0][0]+(cuts(0)?1.9:0),r),left),sw=add(at(u,r),port)
  const edge=plan.detached?r+1:r
  const approach=plan.detached?add(at(u+3.38,edge),add(at(u+3.38,r),sw)):sw
  const harbor=add(at(plan.sites[3][0],edge),approach)
  const a=step(plan.south),b=step(plan.north)
  let south=add(at(edge-a,edge),harbor)
  if(a)south=add(at(edge,edge-a),south)
  if(plan.detached)south=add(at(r,v+3.38),add(at(edge,v+3.38),south))
  const se=add(at(r,v),south),eastStop=add(at(r,plan.sites[2][1]+(cuts(2)?1.45:0)),se)
  const right=add(at(r,-r),eastStop),ne=add(at(u,-r),right)
  const hill=add(at(plan.sites[1][0],-r),ne)
  let north=add(at(-r+b,-r),hill)
  if(b)north=add(at(-r,-r+b),north)
  const nw=add(at(-r,v),north)
  edges.push([nw,left])
  const standard=id==='cyber'&&(count===1?tier:i)===0
  const cross=[at(u,v+1.65),at(u-1.65,v),at(u,v-1.65),at(u+1.65,v)]
  const ends=[sw,nw,ne,se]
  const entriesByRoad=[at(u,plan.sites[0][1]+.8),at(plan.sites[1][0],v),
   at(u,plan.sites[2][1]-.8),standard?point([68,62]):at(plan.sites[2][0],v)]
  const outer=[port,hill,eastStop,harbor]
  // An inlet interrupts the radial path. Its two banks remain connected
  // by the perimeter footbridge and a shorter walk around the plaza.
  const posts=entriesByRoad.map((p,k)=>cuts(k)?null:add(p,ends[k]))
  const doors=posts.map((p,k)=>p===null||k===3?outer[k]:p)
  entries.push(doors)
  if(i===(count===1?0:tier))stops.push(...doors)
  const turns=standard?[point([45,51]),point([50,46.2]),point([55,50.5]),point([50,54.8])]:
    [[-1,1],[-1,-1],[1,-1],[1,1]].map(([x,y])=>at(u+1.32*x,v+1.32*y))
  const circle=[]
  const start=posts.findIndex(p=>p!==null)
  for(let j=0;j<4;j++){
   const k=(start+j)%4
   const n=add(cross[k],posts[k]??circle.at(-1))
   if(j&&posts[k]!==null)edges.push([circle.at(-1),n])
   circle.push(n,add(turns[k],n))
  }
  edges.push([circle.at(-1),circle[0]])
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
