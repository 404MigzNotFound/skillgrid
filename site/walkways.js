import {layout,grid} from './layout.js'
// All distances are in a shared 100 x 80 drawing, expressed as percentages
// of the islet box. Each shore is 20 paving units across.
export const spacing=120
export const project=(u,v,h=0)=>[50+2.3*(u-v),50.5+1.625*(u+v)-h/8]
export const quay=8.8
export const east=project(quay,-10),west=project(-10,quay)
export const bend=[50+spacing/2,east[1]-(50+spacing/2-east[0])*13/23/.8]
export const distance=([x,y],[u,v])=>Math.hypot(x-u,(y-v)*.8*23/13)

// Join local networks at the two fixed tier gates. Each new vertex keeps
// its arrival edge for the guide's short idle stroll.
export function streets(id,tier,count=1){
 const points=[],edges=[],entries=[]
 let previous
 for(let i=0;i<count;i++){
  const {nodes,edges:links,doors,exit}=layout(id,count===1?tier:i).roads
  const offset=points.length
  function add([x,y],parent){
   const point=[x+spacing*i,y]
   const n=points.push(point)-1
   if(parent!==undefined){point.push(parent);edges.push([parent,n])}
   return n
  }
  for(const [j,p] of nodes.entries())add(project(...grid(p)),j===0?previous:undefined)
  for(const [a,b] of links){
   edges.push([offset+a,offset+b])
   if(points[offset+b].length===2&&b!==0)points[offset+b].push(offset+a)
  }
  entries.push(doors.map(d=>d+offset))
  if(i<count-1)previous=add(bend,offset+exit)
 }
 return {points,edges,entries,stops:entries[count===1?0:tier]}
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
