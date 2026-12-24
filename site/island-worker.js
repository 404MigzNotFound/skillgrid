// Only the immutable, resolution-dependent scenery is baked here. Animation,
// depth order and interaction stay on the live canvas in the main thread.
import {model} from './archipelago.js'

self.onmessage=({data:{source,tier,id,scale}})=>{
 const scene=model(source,tier,id,scale)
 const transfer=[]
 function bitmap(canvas){
  const image=canvas.transferToImageBitmap()
  transfer.push(image)
  return image
 }
 scene.floor=bitmap(scene.floor)
 for(const o of scene.objects){
  o.bitmap=bitmap(o.bitmap)
  transfer.push(o.silhouette.data.buffer)
 }
 self.postMessage({tier,scale,scene},transfer)
}
