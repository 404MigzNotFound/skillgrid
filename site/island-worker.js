import {paintSky} from './sky-paint.js'
// Only the immutable, resolution-dependent scenery is baked here. Animation,
// depth order and interaction stay on the live canvas in the main thread.
import {model} from './archipelago.js'
import {nightLayer} from './illumination.js'

function sky(job){
 const images=[]
 try{
  paintSky(job,(name,width,height)=>{
   const canvas=new OffscreenCanvas(width,height)
   images.push({name,canvas})
   return canvas
  })
  for(const image of images){
   image.bitmap=image.canvas.transferToImageBitmap()
   delete image.canvas
  }
  self.postMessage({kind:'sky',token:job.token,images},images.map(i=>i.bitmap))
 }catch{
  for(const image of images)image.bitmap?.close()
  self.postMessage({kind:'sky',token:job.token})
 }
}
self.onmessage=({data})=>{
 if(data.kind==='sky')return sky(data)
 const {source,tier,id,scale,night}=data
 const scene=model(source,tier,id,scale)
 if(night)nightLayer(scene,scale)
 const transfer=new Set(),textures=new Map()
 function bitmap(canvas){
  if(textures.has(canvas))return textures.get(canvas)
  const image=canvas.transferToImageBitmap()
  textures.set(canvas,image)
  transfer.add(image)
  return image
 }
 scene.floor=bitmap(scene.floor)
 if(scene.dark)scene.dark=bitmap(scene.dark)
 for(const o of [...scene.objects,...scene.rails]){
  o.bitmap=bitmap(o.bitmap)
  if(o.dark)o.dark=bitmap(o.dark)
  if(o.silhouette)transfer.add(o.silhouette.data.buffer)
 }
 self.postMessage({tier,scale,scene},[...transfer])
}
