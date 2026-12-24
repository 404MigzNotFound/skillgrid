// Only the immutable, resolution-dependent scenery is baked here. Animation,
// depth order and interaction stay on the live canvas in the main thread.
import {model} from './archipelago.js'
import {nightLayer} from './illumination.js'

self.onmessage=({data:{source,tier,id,scale,night}})=>{
 const scene=model(source,tier,id,scale)
 if(night)nightLayer(scene,scale)
 const transfer=[]
 function bitmap(canvas){
  const image=canvas.transferToImageBitmap()
  transfer.push(image)
  return image
 }
 scene.floor=bitmap(scene.floor)
 if(scene.dark)scene.dark=bitmap(scene.dark)
 for(const o of [...scene.objects,...scene.rails]){
  o.bitmap=bitmap(o.bitmap)
  if(o.dark)o.dark=bitmap(o.dark)
  if(o.silhouette)transfer.push(o.silhouette.data.buffer)
 }
 self.postMessage({tier,scale,scene},transfer)
}
