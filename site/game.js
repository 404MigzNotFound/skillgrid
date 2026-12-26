// The HUD and milestones are projections of the journal, never another save file.
import {icon} from './art.js'

export const colors={software:'#24688D',game:'#C44928',cloud:'#20704f',music:'#20704f',cyber:'#C44928',net:'#24688D',trade:'#975813',ai:'#735289'}
const featured={
  software:['API Plaza','Repository Row','Data District','Architecture Summit'],
  game:['Launch Meadow','Collision Yard','Behavior Forge','Replay Arena'],
  cloud:['Build Bay','Service Port','Elastic Isles','Release Harbor'],
  music:['Melody Harbor','Harmony Gardens','Symphony Heights','Maestro Summit'],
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
// The same five-level boundaries drive the HUD title and Sprig's equipment.
const gear=['Trail scarf','Scout satchel','Field goggles','Ranger cape','Brass headlamp','Sky compass','Summit crown']
export function equipment(level,j){
  const earned=Math.min(gear.length-1,Math.floor((level-1)/5))
  const choice=j.get('step.sprig-kit',0)
  const tier=choice?Math.min(earned,choice-1):earned
  return {tier,earned,label:gear[tier],next:gear[earned+1],nextLevel:(earned+1)*5+1}
}
export function outfit(level,j){
  const {tier,label}=equipment(level,j)
  const fabric=['#bf522a','#277c65','#277799','#a9463a','#365d8c','#674d87','#26735c'][tier]
  return `<svg class="sprig-kit" aria-hidden="true" viewBox="0 0 84 98" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">
   <title>${label}</title>
   ${tier>=3?'<path d="M35 38Q25 54 24 66L33 62L39 44" fill="'+fabric+'" stroke="#503624"/>':''}
   <path d="M33 36Q42 41 51 36L49 41L43 44L38 42L32 48L30 44L36 40Z" fill="${fabric}" stroke="#54372a" stroke-width=".9"/>
   ${tier>=1?'<path d="M49 42L36 57" stroke="#88522c" stroke-width="2.2"/><rect x="31" y="54" width="9" height="8" rx="2" fill="#b87539" stroke="#623525"/><path d="M32 56L36 58L40 56" fill="none" stroke="#f5c579"/>':''}
   ${tier>=2?'<g fill="#7cc9c7" stroke="#664329" stroke-width="1.6"><circle cx="38" cy="20" r="3.7"/><circle cx="46" cy="20" r="3.7"/></g>':''}
   ${tier>=4?'<circle cx="42" cy="16" r="3.5" fill="#fff8c6" stroke="#c27a27" stroke-width="2"/>':''}
   ${tier>=5?'<path d="M49 40l4 5-4 5-4-5Z" fill="#ffce64" stroke="#815125"/>':''}
   ${tier===6?'<path d="M33 16L31 6L38 10L42 3L46 10L53 6L51 16Z" fill="#ffd568" stroke="#90541c"/>':''}
  </svg>`
}
export function particles(count){
  const quality=document.documentElement.dataset.quality
  return Math.max(1,Math.round(count*(quality==='low'?.25:quality==='balanced'?.65:1)))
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
// Short two-reed harbour horn, routed through the same mute bus as all feedback.
let lastHorn=-Infinity
export function boatHorn(){
  const now=performance.now()
  if(!enabled||now-lastHorn<450)return
  lastHorn=now
  play([208],.069,.67,1.016)
  play([211],.038,.59,.988)
  play([415],.014,.5,.993)
}
document.addEventListener('pointerover',e=>{
  const b=e.target.closest('button:enabled')
  if(!b||b.closest('.studio,[data-prop]')||e.pointerType!=='mouse'||b.contains(e.relatedTarget)||performance.now()-lastTick<75||!audio)return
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
    for(const toggle of document.querySelectorAll('[data-sound]')){
      toggle.setAttribute('aria-pressed',String(enabled))
      toggle.title=(enabled?'Mute':'Enable')+' sound effects'
      toggle.innerHTML=icon(enabled?'sound':'mute',20)
    }
  }
  if(b.closest('.studio,[data-prop],.zen-slot,.plant-portrait,.zen-drop'))return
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
  clearCombo()
  const meter=document.querySelector('.countdown .combo')
  if(meter)meter.textContent='1× combo'
  target.classList.add('try-again')
  setTimeout(()=>target.classList.remove('try-again'),660)
  const now=performance.now()
  if(enabled&&now-lastRetry>200){
    play([172],.063,.106,.34)
    lastRetry=now
  }
  if(reduced()||!target.animate)return
  nudge=target.animate([0,-4,3,-2,1,0].map(x=>({
    translate:x+'px',easing:'ease-in-out'
  })),{id:'retry-shake',duration:270})
  nudge.onfinish=e=>{if(nudge===e.target)nudge=null}
}

// Each solved step lights up the card. Only the journal can award XP.
export function correct(target){
  if(!target?.isConnected||target.querySelector('.check-stamp'))return
  stopNudge()
  instrument([60,64,67],'keys',.36,.023)
  cheer(target)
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
  const count=particles(10)
  for(let i=0;i<count;i++){
    const ray=document.createElement('i')
    ray.style.setProperty('--angle',i*360/count+12+'deg')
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
  const count=particles(boss?46:24)
  for(let i=0;i<count;i++){
    const bit=document.createElement('i'),theta=Math.PI*2*i/count,r=65+Math.random()*145
    burst.append(bit)
    const x=Math.cos(theta)*r,y=Math.sin(theta)*r*.64
    bit.animate([{transform:'scale(0)'},{opacity:1,transform:`translate(${x}px,${y}px) rotate(${theta}rad)`,offset:.45},
      {opacity:0,transform:`translate(${x*1.28}px,${y+97}px) rotate(${theta+4}rad)`}],
      {duration:700+Math.random()*500,easing:'ease-out',fill:'forwards'})
  }
  setTimeout(()=>burst.remove(),1500)
}

// Each drum strike needs a fresh source, but the two noise samples are
// immutable. Generate each once, on the first audible hit in this context.
let percussion
function noiseSample(mode){
  percussion??=new Map()
  if(!percussion.has(mode)){
    const length=mode==='hat'?.105:.21
    const buffer=audio.createBuffer(1,Math.round(audio.sampleRate*length),audio.sampleRate)
    const wave=buffer.getChannelData(0)
    for(let i=0;i<wave.length;i++)wave[i]=(Math.random()-.5)*.4*Math.exp(-6*i/wave.length)
    percussion.set(mode,buffer)
  }
  return percussion.get(mode)
}
export const soundEnabled=()=>enabled
// User-triggered, isolated notes, simultaneities and percussion only.
// Each voice has a finite release, including on navigation or a lost keyup.
export function instrument(pitches,mode='keys',duration=1,strum=0,volume=1){
  if(!enabled||!window.AudioContext)return
  play([])
  if(!audio||!bus)return
  const t=audio.currentTime
  const voice=(f,at,amp,len,type='sine',end=f)=>{
    const osc=audio.createOscillator(),env=audio.createGain()
    osc.type=type
    osc.frequency.setValueAtTime(f,at)
    osc.frequency.exponentialRampToValueAtTime(end,at+len*.75)
    env.gain.setValueAtTime(.0001,at)
    env.gain.exponentialRampToValueAtTime(amp,at+.006)
    env.gain.exponentialRampToValueAtTime(.0001,at+len)
    osc.connect(env).connect(bus);osc.start(at);osc.stop(at+len+.01)
  }
  if(!pitches.length){
    if(mode==='kick'||mode==='tom')voice(mode==='kick'?150:245,t,.24,.45,'sine',mode==='kick'?42:110)
    if(mode==='hat'||mode==='snare'){
      const noise=audio.createBufferSource(),buffer=noiseSample(mode)
      const filter=audio.createBiquadFilter()
      filter.type='highpass';filter.frequency.value=mode==='hat'?7400:1900
      noise.buffer=buffer;noise.connect(filter).connect(bus);noise.start(t)
      if(mode==='snare')voice(190,t,.13,.15,'triangle',134)
    }
    return
  }
  const gain=.134*volume/Math.sqrt(pitches.length)
  pitches.forEach((m,i)=>{
    const start=t+i*strum,hz=440*2**((m-69)/12),len=duration*(mode==='uke'?.78:mode==='guitar'?1.26:1.54)
    voice(hz,start,gain,len,mode==='keys'?'sine':'triangle')
    voice(hz*2.001,start,gain*.38,len*.59)
    voice(hz*3.004,start,gain*(mode==='keys'?.14:.32),len*.28)
  })
}

let chain=0
export function clearCombo(){chain=0}
export function nextCombo(){
  chain++
  const x=Math.min(3,chain)
  const meter=document.querySelector('.countdown .combo')
  if(meter)meter.textContent=x===3?'3× hot streak':x+'× combo'
  return x
}
function cheer(target){
  const combo=nextCombo()
  const section=target.closest('.modal-body,.stage')||target
  if(reduced())return
  section.animate([{boxShadow:'inset 0 0 0 0 transparent'},{boxShadow:'inset 0 0 26px #35976152',offset:.23},{boxShadow:'inset 0 0 0 0 transparent'}],{duration:560})
  const wrap=target.closest('dialog')||document.body
  wrap.querySelector('.cheer')?.remove()
  const tag=document.createElement('div')
  tag.className='cheer'
  tag.setAttribute('aria-hidden','true')
  tag.textContent=['','Spot on!','On a roll! 2×','Unstoppable! 3×'][combo]
  const r=target.getBoundingClientRect()
  tag.style.left=Math.max(100,Math.min(innerWidth-100,r.left+r.width*.5))+'px'
  tag.style.top=Math.max(48,Math.min(innerHeight-50,r.top-10))+'px'
  wrap.append(tag)
  for(let i=0;i<15;i++){
    const dot=document.createElement('i')
    tag.append(dot)
    const a=Math.PI*2*i/15,d=45+Math.random()*66
    dot.animate([{transform:'scale(.3)'},{opacity:1,offset:.35},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+18}px) rotate(320deg)`,opacity:0}],{duration:740,easing:'ease-out',fill:'forwards'})
  }
  setTimeout(()=>tag.remove(),1050)
}

// Care uses idempotent, world-scoped SG4 date records. A second tab or
// an imported save can replay a reward, but cannot mint another copy.
export const canSize=4,bugXP=5
export function wateringCan(j,day){
  const used=j.keys('date.zen-water-'+day+'-').length
  const refill=j.keys('date.zen-refill-'+day+'-').reduce((last,k)=>Math.max(last,Number(k.split('-').at(-1))||0),0)
  return {used,left:Math.max(0,canSize-used+Math.min(used,refill))}
}
export function reviewRefill(j,day){
  const {used,left}=wateringCan(j,day)
  if(left===canSize)return false
  j.set('date.zen-refill-'+day+'-'+used,day)
  return true
}
export const gardenXP=j=>j.keys('date.zen-bug-').length*bugXP
export function gardenEarnings(j){
  const bugs=j.keys('date.zen-bug-').length
  const credit=j.keys('date.zen-coin-').length*2+bugs*4
  const spent=j.keys('date.zen-feed-').length*4
  return {credit,spent}
}
export function gardenSound(action){
  if(action==='poke'){
    play([784],.023,.32)
    play([1175],.014,.37,1,.048)
  }else if(action==='water'){
    play([720,925,1180],.036,.128,1.58)
    play([496,675],.023,.17,1.4,.18)
  }else if(action==='feed')play([415,624,1050,1248],.029,.31)
  else if(action==='bug')play([265,524,790],.042,.125,1.6)
  else if(action==='coin')play([1430,1910],.027,.225)
}
// An original, quiet two-voice music box. Schedule against the audio clock
// with a short lookahead and release the whole group on pause or navigation.
export function windMusicBox(){
  if(!enabled||!window.AudioContext)return
  play([])
  if(!audio||!bus)return
  const ctx=audio,output=ctx.createGain()
  output.connect(bus)
  const phrase=[76,79,83,0,81,76,0,74,72,79,0,76,74,71,0,0,
                72,76,81,79,0,76,74,0,71,74,79,0,78,74,0,0]
  const bass=[48,53,52,55,45,50,55,47]
  const chime=(pitch,time,amp)=>{
    const hz=440*2**((pitch-69)/12)
    for(const overtone of [1,2.002]){
      const tone=ctx.createOscillator(),env=ctx.createGain()
      tone.frequency.value=hz*overtone
      env.gain.setValueAtTime(.0001,time)
      env.gain.exponentialRampToValueAtTime(amp/(overtone**3),time+.016)
      env.gain.exponentialRampToValueAtTime(.0001,time+1.38/overtone)
      tone.connect(env).connect(output)
      tone.start(time);tone.stop(time+1.4)
    }
  }
  let step=0,at=ctx.currentTime+.03
  function fill(){
    at=Math.max(at,ctx.currentTime)
    while(at<ctx.currentTime+.26){
      if(step%4===0)chime(bass[step/4],at,.045)
      if(phrase[step])chime(phrase[step],at,.029)
      step=(step+1)%phrase.length
      at+=.39
    }
  }
  fill()
  const timer=setInterval(fill,145)
  return ()=>{
    clearInterval(timer)
    output.gain.setTargetAtTime(0,ctx.currentTime,.012)
    setTimeout(()=>output.disconnect(),90)
  }
}
