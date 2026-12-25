import {paintSky,finishPlanet} from './sky-paint.js'

function element(parent,className){
 const el=document.createElement('div')
 el.className=className;parent.append(el)
 return el
}
let pending,serial=0
function clear(layer){
 if(!layer)return
 layer.remove()
 for(const el of layer.querySelectorAll('canvas'))el.width=el.height=1
}
// Queue only the newest request. The island scheduler sends one job at a
// time, so even a two-core device never runs two scenery workers at once.
export function horizon(id){
 const sea=document.querySelector('.sea'),old=sea.querySelector('.horizon')
 if(id!=='game'&&id!=='cloud'){
  pending=null
  clear(old)
  return
 }
 const scale=Math.min(window.devicePixelRatio||1,2)
 if(old?.dataset.track===id&&old.dataset.density===String(scale)){pending=null;return}
 if(pending?.id===id&&pending.scale===scale)return
 pending={kind:'sky',token:++serial,id,scale,width:innerWidth,height:innerHeight}
}
export function nextSky(){return pending}

function install(job,images){
 const sea=document.querySelector('.sea'),old=sea.querySelector('.horizon')
 const space=job.id==='game',layer=document.createElement('div')
 layer.className='horizon '+(space?'cosmos':'stratus')
 layer.dataset.track=job.id
 layer.dataset.density=job.scale
 element(layer,'dusk')
 const add=(name,w,h)=>{
  const canvas=document.createElement('canvas')
  canvas.className=name;canvas.width=w;canvas.height=h
  layer.append(canvas)
  return canvas
 }
 try{
  if(!images)paintSky(job,add)
  else for(const {name,bitmap} of images){
   const canvas=add(name,bitmap.width,bitmap.height)
   const display=name!=='giant'&&canvas.getContext('bitmaprenderer')
   if(display)display.transferFromImageBitmap(bitmap)
   else canvas.getContext('2d').drawImage(bitmap,0,0)
   if(name==='giant')finishPlanet(canvas,job.scale)
  }
  if(space){
   element(layer,'ion-veil')
   for(let i=0;i<6;i++)element(layer,'shooting-star meteor-'+i)
  }else{
   element(layer,'cloud-shade')
   element(layer,'sheet-light').innerHTML=`<svg viewBox="0 0 200 100" fill="none" stroke="#f9fcff" stroke-width="2">
    <path d="M3 51L45 41 37 50 89 28 79 46 128 20 148 24 193 13M79 46L70 61 109 48 98 59 136 59" /></svg>`
   element(layer,'high-wind')
  }
  if(old)old.replaceWith(layer)
  else sea.append(layer)
  clear(old)
  delete sea.dataset.coast
 }catch(error){clear(layer);throw error}
}
export function finishSky(job,images){
 try{
  if(job?.token!==pending?.token||!pending)return
  if(images){
   try{install(job,images);pending=null;return}catch{/* Unsupported bitmap presentation. */}
  }
  // Fallback uses ordinary canvases and the same seeds. Let the current
  // input and the first terrain paint finish before doing any CPU work.
  setTimeout(()=>{
   if(job!==pending)return
   pending=null
   install(job)
  },0)
 }finally{for(const image of images||[])image.bitmap.close()}
}
const balloon=`<svg viewBox="0 0 92 132" aria-hidden="true">
 <path d="M25 77L38 109H54L68 77M35 85L43 112M58 85L50 112" fill="none" stroke="#4a4652" stroke-width="2"/>
 <path d="M45 4C-8 4-8 61 34 91H58C99 61 99 4 45 4" fill="#ea6543" stroke="#b65337" stroke-width="2"/>
 <path d="M46 4Q-4 19 37 91H55Q96 19 46 4" fill="#fff0c8"/>
 <path d="M46 4Q25 18 42 91H50Q67 18 46 4" fill="#ff9846"/>
 <path d="M85 31C82 75 34 78 13 57Q20 76 34 91H58Q91 64 85 31" fill="#9a3f563d"/>
 <path d="M10 48Q46 61 83 48L81 55Q46 68 12 55" fill="#e79e39"/>
 <path d="M32 88H60L57 96H35" fill="#24445a"/>
 <rect x="34" y="106" width="24" height="17" rx="4" fill="#324c62" stroke="#ffe1ad" stroke-width="2"/>
 <path d="M39 113H52" stroke="#83ffed" stroke-width="4"/>
 <path d="M17 34Q21 19 32 17" stroke="#fff" opacity=".7" stroke-width="5" stroke-linecap="round" fill="none"/>
</svg>`
const probe=`<svg viewBox="0 0 126 92" aria-hidden="true">
 <g transform="rotate(-24 63 46)">
 <path d="M20 51H106" stroke="#d3bee6" stroke-width="6"/>
 <path d="M5 35H39V65H5ZM87 35H121V65H87Z" fill="#4857ab" stroke="#bbc9ff" stroke-width="2"/>
 <path d="M16 35V65M28 35V65M98 35V65M110 35V65M5 50H39M87 50H121" stroke="#88d7ff"/>
 <path d="M47 31L65 24 81 32V63L65 73 47 64" fill="#f9cf6d"/>
 <path d="M65 40L81 32V63L65 73" fill="#e28465"/>
 <path d="M48 31L65 40 81 32" stroke="#fff7cc" fill="#ffe6a8" stroke-width="2"/>
 <path d="M50 47L61 52M50 53L61 58" stroke="#2e3366" stroke-width="3"/>
 <path d="M43 6Q61 44 86 23Z" fill="#fff8d8"/><path d="M64 28L70 6" stroke="#c2c6e9" stroke-width="3"/>
 <circle cx="70" cy="6" r="4" fill="#ff76b5"/></g></svg>`
const drone=`<svg viewBox="0 0 64 58" aria-hidden="true">
 <path d="M20 40L24 53 28 40M38 40L42 53 46 40" fill="#58fafe"/>
 <path d="M32 7V20" stroke="#30426a" stroke-width="3"/><circle cx="32" cy="7" r="4" fill="#ff8366"/>
 <rect x="5" y="23" width="54" height="14" rx="6" fill="#ff9d49" stroke="#353155" stroke-width="2"/>
 <rect x="12" y="15" width="40" height="29" rx="12" fill="#fff8dd" stroke="#353155" stroke-width="2"/>
 <rect x="16" y="20" width="32" height="18" rx="8" fill="#27335d"/>
 <path d="M25 26V32M39 26V32" stroke="#8afffe" stroke-width="4" stroke-linecap="round"/></svg>`
const rock=`<svg viewBox="0 0 81 70" aria-hidden="true">
 <path d="M4 28L19 8 49 4 73 17 77 39 49 63 18 55" fill="#62588d"/>
 <path d="M4 28L19 8 49 4 73 17 38 29" fill="#bab3d5"/>
 <path d="M4 28L38 29 49 63 18 55" fill="#9184ae"/>
 <path d="M49 63L66 33 77 39" fill="#403466"/>
 <ellipse cx="24" cy="39" rx="7" ry="6" fill="#685c92"/><ellipse cx="41" cy="15" rx="10" ry="4" fill="#8a7ca3"/></svg>`
export function airborne(id,tier,x,y){
 const space=id==='game'
 const extra=space?[0,1,2,3].map(i=>`<i aria-hidden="true" class="pebble rock-${i}" style="animation-delay:-${i*4+tier*2}s">${rock}</i>`).join('')
  :`<i class="sonde" aria-hidden="true">${balloon}</i>`
 return `${extra}
 <button type="button" data-prop="boat" class="aerostat" aria-label="${space?'Ping the satellite':'Signal the weather balloon'}" style="animation-delay:-${tier*2}s">${space?probe:balloon}<span aria-hidden="true"></span></button>
 <button type="button" data-prop="gull" class="dock-drone" style="left:${x-7}%;top:${y-.6}%" aria-label="Greet the dock robot">${drone}</button>`
}
