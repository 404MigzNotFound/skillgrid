// The HUD and milestones are projections of the journal, never another save file.
import {icon} from './art.js'

export const colors={cyber:'#10B981',net:'#3B82F6',trade:'#F59E0B',ai:'#F97316'}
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
  return `<svg class="crest" viewBox="0 0 54 54" aria-hidden="true">
    <path fill="#20262c" stroke="#657079" d="M27 1 48 12v26L27 53 6 38V12Z"/>
    <path fill="#0d1519" stroke="var(--accent)" d="M27 5 45 15v21L27 49 9 36V15Z"/>
    <path fill="var(--accent)" d="m1 16 10 5v5l-8-5zm52 0-10 5v5l8-5zM3 25l8 5v4l-6-4zm48 0-8 5v4l6-4zM17 35l10 4 10-4-10 9z"/>
    <path fill="var(--bright)" d="m19 14 8-5 8 5-8-2zM17 35l10 4 10-4-10 6z"/>
    <text x="27" y="32" text-anchor="middle" fill="white" font-size="19" font-weight="700">${level}</text>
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
export const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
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
