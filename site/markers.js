import {grid} from './layout.js'
import {project} from './walkways.js'

// The markers keep their existing dimensions. Reserve space in percentages
// for wrapped titles, a selected mobile title and multi-lesson clusters.
const cache=new WeakMap()
export function markers(plan,counts){
 const baked=typeof __SG_LABELS__==='undefined'?null:__SG_LABELS__[plan.id+plan.tier]
 if(baked?.counts===counts.join())return baked.pins
 const saved=cache.get(plan)
 if(saved?.key===counts.join())return saved.pins
 const sites=plan.sites.map(site=>project(...site))
 const roads=plan.roads
 const doors=roads.doors.map(n=>project(...grid(roads.nodes[n])))
 const [jx,jy]=project(...plan.berth)
 const obstacles=[[jx-7,jy+4,4,5],[11,77,6,6]]
 const clamp=(n,low,high)=>Math.max(low,Math.min(high,n))
 const boxes=sites.map(([x,y])=>[x,y-8,8,10])
 boxes.push([...project(plan.u,plan.v,29),4,6])
 const overlaps=([x,y,w,h],[a,b,r,s])=>Math.abs(a-x)<w+r&&Math.abs(b-y)<h+s
 function score(rect){
  const [x,y,w,h]=rect
  let loss=0
  for(const [a,b,r,s] of boxes)loss+=Math.max(0,r+w-Math.abs(x-a))*Math.max(0,s+h-Math.abs(y-b))*.21
  for(const [a,b] of doors)if(overlaps(rect,[a,b-6,2,5]))loss+=38
  for(const o of obstacles)if(overlaps(rect,o))loss+=50
  return loss
 }
 // Compare whole label arrangements so a middle lot doesn't crowd out
 // its neighbor. Keep a small set of the lowest cost partial placements.
 let group=[{cost:0,labels:[]}]
 for(let i=0;i<counts.length;i++){
  const [cx,cy]=sites[i],choices=[]
  for(const offset of [-28,-32,-23,15,20,25])for(const dx of [0,-4,4,-8,8,-12,12]){
   const x=clamp(cx+dx,18,82),y=clamp(cy+offset,9,87)
   if(choices.some(o=>o.rect[0]===x&&o.rect[1]===y))continue
   const rect=[x,y,14.8,9.4]
   const cost=score(rect)+Math.abs(x-cx)*3+Math.abs(y-cy-offset)*.5+
    Math.abs(offset-(cy<50?-28:16))*.42
   choices.push({cost,rect})
  }
  const next=[]
  for(const g of group)for(const c of choices){
   if(g.labels.some(b=>overlaps(c.rect,b)))continue
   next.push({cost:g.cost+c.cost,labels:[...g.labels,c.rect]})
  }
  group=next.sort((a,b)=>a.cost-b.cost).slice(0,36)
 }
 const used=group[0].labels.slice()
 const pins=used.map(([x,y])=>({x,y}))
 for(const [i,pin] of pins.entries()){
  const [cx,cy]=sites[i]
  // Half a 44px stop in a 360px-wide phone viewport, including a gap.
  const half=counts[i]*6.2+.25
  let best=Infinity
  for(const dy of [7,10,3,-4,14,-10,18,-17,22,-22,-29,29,-34,34])for(const dx of [-8,8,0,-13,13,-18,18,-23,23,-28,28]){
   const sx=clamp(cx+dx,half+1,99-half),sy=clamp(cy+dy,8,90)
   const rect=[sx,sy,half,7.8]
   if(used.some(b=>overlaps(rect,b)))continue
   const cost=score(rect)+2.6*Math.hypot(sx-cx,(sy-cy-6)*1.25)+Math.max(0,Math.abs(sx-cx)-14)*5
   if(cost<best){Object.assign(pin,{sx,sy});best=cost}
  }
  // A crowded branch can exhaust the preferred offsets. Pick the closest
  // unoccupied row, keeping the exact same order and lesson identities.
  if(!Number.isFinite(best)){
   for(let sy=8;sy<=92;sy+=2)for(let sx=half;sx<=100-half;sx+=2){
    const rect=[sx,sy,half,7.8]
    if(used.some(b=>overlaps(rect,b)))continue
    const cost=score(rect)+Math.hypot(sx-cx,sy-cy)
    if(cost<best){Object.assign(pin,{sx,sy});best=cost}
   }
  }
  used.push([pin.sx,pin.sy,half,7.8])
 }
 cache.set(plan,{key:counts.join(),pins})
 return pins
}
