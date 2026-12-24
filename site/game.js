// The HUD and milestones are projections of the journal, never another save file.
import {icon} from './art.js'

export const colors={cyber:'#C44928',net:'#24688D',trade:'#975813',ai:'#735289'}
const featured={
  cyber:['Security+','CySA+','OSCP+','CISSP'],
  net:['Network+','CCNA','CCNP','CCIE'],
  trade:['SIE','CMT I & II','CMT III','FRM & CQF'],
  ai:['AI Practitioner','ML Engineer','Professional ML','GenAI & LLMs']
}
export function milestones(data,done){
  return data.paths.flatMap(path=>data.levels.map((level,i)=>{
    const modules=path.modules.filter(m=>m.level===level)
    const lessons=modules.flatMap(m=>m.lessons)
    return {path,level,name:featured[path.id][i],boss:modules.at(-1),earned:lessons.every(done),
      count:lessons.filter(done).length,total:lessons.length,
      tags:[...new Set(modules.flatMap(m=>m.certifications))]}
  }))
}
export function rank(level){
  const titles=['Novice Analyst','Field Analyst','Specialist','Senior Specialist','Lead Engineer','Systems Architect','Principal Architect']
  return titles[Math.min(titles.length-1,Math.floor((level-1)/5))]
}
export function crest(level){
  return `<svg class="crest" viewBox="0 0 48 50" aria-hidden="true">
    <path fill="#b3782b" d="m4 7 20-4 20 4v22q-1 10-20 19Q5 39 4 29Z"/>
    <path fill="#ffc258" stroke="#cf8926" stroke-width="2" d="m4 5 20-4 20 4v21q-1 10-20 19Q5 36 4 26Z"/>
    <path fill="none" stroke="#ffebaf" stroke-width="2" d="m8 9 16-3 16 3v16q-1 8-16 15Q9 33 8 25Z"/>
    <text x="24" y="30" text-anchor="middle" fill="#502f19" font-weight="850" font-size="23">${level}</text>
  </svg>`
}
export function ring(count,max){
  return `<svg class="ring" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13"/>
    <circle cx="16" cy="16" r="13" pathLength="100" style="stroke-dashoffset:${100-100*count/max}"/></svg>`
}

let enabled=false,audio,lastTick=0,bus
const soundKey='skillgrid.fx'
try{enabled=localStorage.getItem(soundKey)==='on'}catch{}
export const soundButton=()=>`<button class="tool" data-sound aria-pressed="${enabled}" title="${enabled?'Mute':'Enable'} sound effects" aria-label="Sound effects">${icon(enabled?'sound':'mute',20)}</button>`
function play(notes,volume=.035,length=.15,sweep=1,delay=0){
  if(!enabled||!window.AudioContext)return
  try{
    if(!audio){
      audio=new AudioContext()
      bus=audio.createGain()
      bus.connect(audio.destination)
    }
    if(audio.state!=='running')audio.resume().catch(()=>{})
    notes.forEach((frequency,i)=>{
      const t=audio.currentTime+i*.081+delay
      const tone=audio.createOscillator(),env=audio.createGain()
      tone.type=sweep>1?'triangle':'sine'
      tone.frequency.setValueAtTime(frequency,t)
      tone.frequency.exponentialRampToValueAtTime(frequency*(sweep!==1?sweep:length < .1 ? .68:1.004),t+length)
      env.gain.setValueAtTime(.0001,t)
      env.gain.exponentialRampToValueAtTime(volume,t+.006)
      env.gain.exponentialRampToValueAtTime(.0001,t+length)
      tone.connect(env).connect(bus)
      tone.start(t);tone.stop(t+length+.01)
    })
  }catch{} // The workbench also works when audio is unavailable.
}
document.addEventListener('pointerover',e=>{
  const b=e.target.closest('button:enabled')
  if(!b||e.pointerType!=='mouse'||b.contains(e.relatedTarget)||performance.now()-lastTick<75||!audio)return
  lastTick=performance.now()
  play([1050],.012,.043)
})
document.addEventListener('click',e=>{
  const b=e.target.closest('button:enabled')
  if(!b)return
  if(b.hasAttribute('data-sound')){
    enabled=!enabled
    if(bus)bus.gain.setTargetAtTime(enabled?1:0,audio.currentTime,.008)
    try{localStorage.setItem(soundKey,enabled?'on':'off')}catch{}
    b.setAttribute('aria-pressed',String(enabled))
    b.title=(enabled?'Mute':'Enable')+' sound effects'
    b.innerHTML=icon(enabled?'sound':'mute',20)
  }
  play([172],.063,.106,.34)
  play([826],.016,.042,.45)
},true)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
export const reduced=()=>motion.matches

// One short, damped nudge. Keep the control clickable throughout the retry.
let nudge,lastRetry=-Infinity
function stopNudge(){
  nudge?.cancel()
  nudge=null
}
motion.addEventListener('change',stopNudge)
export function retry(target){
  if(!target?.isConnected)return
  stopNudge()
  const now=performance.now()
  if(enabled&&now-lastRetry>200){
    play([392,329.63],.026,.21,1,.025)
    lastRetry=now
  }
  if(reduced()||!target.animate)return
  nudge=target.animate([0,-4,3,-2,1,0].map(x=>({
    translate:x+'px',easing:'ease-in-out'
  })),{id:'retry-shake',duration:270})
  nudge.onfinish=e=>{if(nudge===e.target)nudge=null}
}

// A short ascending interval for each solved step. The final quest keeps its
// own longer fanfare, and only the journal can award XP.
export function correct(target,step=0){
  if(!target?.isConnected||target.querySelector('.check-stamp'))return
  stopNudge()
  const scale=[523.25,587.33,659.25,783.99,880,1046.5,1174.66]
  const note=scale[Math.max(0,Math.min(step,scale.length-1))]
  play([note,note*1.5],.037,.26,1,.025)
  target.classList.add('rewarded')
  const mark=document.createElement('span')
  mark.className='check-stamp'
  mark.setAttribute('aria-hidden','true')
  mark.innerHTML=icon('check',17)
  target.append(mark)
  if(reduced())return
  // All rays originate at the check, with no viewport measurements.
  const rays=document.createElement('span')
  rays.className='sparks'
  for(let i=0;i<10;i++){
    const ray=document.createElement('i')
    ray.style.setProperty('--angle',i*36+12+'deg')
    ray.style.setProperty('--reach',(i%2?37:52)+'px')
    rays.append(ray)
  }
  mark.append(rays)
  rays.addEventListener('animationend',()=>rays.remove(),{once:true})
}

export function celebrate(result,xp,boss,award='',beam=false){
  if(beam||boss)play([155],.039,.28,5)
  play(boss||award==='Trophy unlocked'?[392,523,659,784,1047,1319,1568]:[392,493.88,587.33,784],.045,.55,1,beam ? .13 : 0)
  if(boss&&!reduced()){
    const flash=document.createElement('i')
    flash.className='edge-flash'
    result.closest('dialog').append(flash)
    setTimeout(()=>flash.remove(),1500)
  }
  if(reduced())return
  const burst=document.createElement('div')
  burst.setAttribute('aria-hidden','true')
  burst.className='burst'
  burst.innerHTML=`<b>${xp?'+'+xp+' XP':award}</b>`
  result.append(burst)
  for(let i=0;i<(boss?46:24);i++){
    const bit=document.createElement('i'),theta=Math.PI*2*i/24,r=65+Math.random()*145
    burst.append(bit)
    const x=Math.cos(theta)*r,y=Math.sin(theta)*r*.64
    bit.animate([{transform:'scale(0)'},{opacity:1,transform:`translate(${x}px,${y}px) rotate(${theta}rad)`,offset:.45},
      {opacity:0,transform:`translate(${x*1.28}px,${y+97}px) rotate(${theta+4}rad)`}],
      {duration:700+Math.random()*500,easing:'ease-out',fill:'forwards'})
  }
  setTimeout(()=>burst.remove(),1500)
}
