// Islet coordinates, in percent. Each point after the first connects to one
// earlier point. The four stops correspond to the four quest flags.
const town={
 stops:[1,4,8,9],
 points:[[24,68],[29,64,0],[36,59,1],[40,56,2],[45,51,3],[51,49,4],[58,54,5],[68,62,6],[73,65,7],
  [35,67,2],[60,43,5],[68,38,10],[37,44,4],[33,41,12]]
}
const plaza={
 stops:[1,4,8,0],
 points:[[27,69],[31,63,0],[36,57,1],[40,48,2],[51,44,3],[60,46,4],[67,51,5],[71,58,6],[72,66,7],[52,40,4],[78,62,7]]
}
const bridge={
 stops:[1,5,7,9],
 points:[[20,68],[26,64,0],[35,58,1],[47,51,2],[57,45,3],[68,37,4],[69,54,4],[80,49,6],[36,68,2],[42,72,8]]
}
const arena={
 stops:[1,5,8,0],
 points:[[46,72],[38,67,0],[34,64,1],[31,56,2],[29,48,3],[47,42,4],[56,39,5],[71,43,6],[78,55,7],[83,60,8],[57,77,0]]
}
const port={
 stops:[0,4,7,8],
 points:[[24,51],[32,49,0],[37,42,1],[43,37,2],[53,34,3],[58,42,4],[66,53,5],[78,47,6],[37,54,1],[41,56,8]]
}
const harbor={
 stops:[0,2,5,7],
 points:[[22,52],[32,53,0],[40,49,1],[49,56,2],[60,60,3],[74,56,4],[79,54,5],[45,60,3]]
}
export function streets(id,tier){
 if(id==='cloud')return tier===3?harbor:port
 return {music:plaza,software:bridge,game:arena}[id]||town
}
// Project a tap onto a path, then trace the unique route between the two
// segments via their shared junction. A second tap can interrupt any stride.
function nearest(points,x,y){
 let best=Infinity,hit
 for(let i=1;i<points.length;i++){
  const [u,v,k]=points[i],[a,b]=points[k],dx=u-a,dy=v-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy*.64)/(dx*dx+dy*dy*.64)))
  const px=a+t*dx,py=b+t*dy,d=(x-px)**2+.64*(y-py)**2
  if(d<best){best=d;hit={edge:i,point:[px,py]}}
 }
 return hit
}
export function walkTo({points},x,y,tx,ty){
 const start=nearest(points,x,y),end=nearest(points,tx,ty)
 if(start.edge===end.edge)return [end.point]
 const parents=i=>{
  const chain=[]
  for(;i!==undefined;i=points[i][2])chain.push(i)
  return chain
 }
 const a=parents(start.edge),b=parents(end.edge)
 let common
 while(a.length&&b.length&&a.at(-1)===b.at(-1)){common=a.pop();b.pop()}
 const route=[...a.slice(1),common,...b.slice(1).reverse()].map(i=>points[i].slice(0,2))
 return [...route,end.point]
}
