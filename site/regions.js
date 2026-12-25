// World coordinates are relative to the islet. The two half bridges
// extend 100 units beyond its edges. These are paint bounds, not colliders.
export function ambientRegions(scene,night,wet){
 const boxes=[]
 // Snap once per scene, including the antialiasing fringe. Omit any
 // impact or glow already covered by a larger moving part.
 function box(x,y,w,h){
  const l=Math.floor(x)-2,t=Math.floor(y)-2,r=Math.ceil(x+w)+2,b=Math.ceil(y+h)+2
  for(let i=boxes.length-1;i>=0;i--){
   const a=boxes[i]
   if(a.l<=l&&a.t<=t&&a.r>=r&&a.b>=b)return
   if(l<=a.l&&t<=a.t&&r>=a.r&&b>=a.b)boxes.splice(i,1)
  }
  boxes.push({l,t,r,b})
 }
 for(const o of scene.objects){
  const {x,y,kind}=o
  if(kind==='tree'||kind==='bush'){
   // Include both extremes of the wind shear, even at the tree top.
   const sway=Math.ceil((y-o.top)*.06)+2
   box(o.left-sway,o.top,o.w+2*sway,o.height)
  }else if(o.index!==undefined){
   // Cover the full sweep of the moving machinery, smoke and roof sheen.
   const [sx,sy]=o.size
   box(x-144*sx,y-260*sy,288*sx,310*sy)
   if(kind==='lighthouse'&&night)box(x-335*sx,y-290*sy,670*sx,250*sy)
  }else if(kind==='lamp'){
   box(x-42,y-114,84,84)
  }else if(kind===scene.center){
   box(x-90,y-145,180,198)
  }
 }
 if(scene.realm){
  for(const rail of scene.rails)box(rail.x-24,245,248,215)
 }else{
  for(const p of scene.shoals)box(p.x-115,p.y-142,220,206)
  if(wet){
   for(const p of scene.drops)box(p.x-26,p.y-11,52,22)
   for(const p of scene.puddles)box(p.x-21,p.y-9,42,18)
  }
 }
 return boxes
}
