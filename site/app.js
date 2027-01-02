import {guides} from './guides.js'
import {studioShortcut,labKey,warm,usePart,setupLab} from './parts.js'
import {portrait} from './avatars.js'
import {wireClimate} from './climate.js'
import {atmosphere,focusSurface,mapBusy,pixelRatio} from './world.js'
import {prepareTabs} from './tabs.js'
import {board,labCard,records,budget,seconds,stopwatch,raceLink,raceTarget,raceResult} from './arcade.js'
import {trophies,vault,inspect,trackSeed,speedSeed} from './vault.js'
import { accessible,progress } from './core.js'
import {profilePanel} from './profile.js'
import {SUPABASE_URL} from './config.js'
import {watchUpdates} from './updates.js'
import {journal,moveGuest,ROOT,RESET,TRACK} from './storage.js'
import {loadCourse,loadContent,needsContent,withContent} from './catalog.js'
import {assessment} from './assessment.js'
import {escapeText as esc,mount} from './widgets.js'
import {icon} from './art.js'
import {clearCombo,nextCombo,colors,milestones,soundButton,rank,crest,ring,celebrate,correct,retry,reduced,gardenXP,reviewRefill} from './game.js'
import {mapView,wireMap,selectPin} from './map.js'
import {mountFigure as mountPreview} from './figures.js'
import {journal4,project,admitted,study,resetNumber,careers,careerMap,nextQuest,repairStep,reviewDate,mastery,hasOnboarded,markerPreference} from './journey.js'
import {dayNumber} from './core.js'
import {construct,newLandmark,raiseBuilding} from './scenery.js'
let world,help=0,wrong=0
const view=()=>{
  const v=project(data,p,world)
  v.extra=(v.extra||0)+gardenXP(world)
  return v
}
const header=document.querySelector('#header'),app=document.querySelector('#app'),dialog=document.querySelector('dialog')
let panel,storage,activeUser=null,misses=0
let data,p,path,node,screen='map',list=false,store,attempt,stage='',labPassed=false,casePassed=false,trial,practiceOnly=false
let solo,returnTarget,variant,settings,adaptive=false,building
const goalActive=()=>careers.some(([name])=>world.get('career')===name)
const times=()=>records(activeUser,store.epoch)
const collection=()=>trophies(data,view(),done)
function stopRun(){
  solo?.clock?.cancel()
  solo=null
}
const done=n=>p.done.includes(n.id)||!!world.get('pass.'+n.id)
const current=s=>s.nodes.find(n=>!done(n)&&data.levels.indexOf(n.level)>=world.get('place.'+s.id,0))||s.nodes.find(n=>!done(n))||s.nodes.at(-1)
const locked=n=>!admitted(path,n,p,world,data.levels)
function saveStep(n,step,epoch,errors=0){
  if(accessible(n,p.done))return store.save(n,step,epoch,errors)
  if(store.epoch!==epoch||locked(n))return false
  if(step==='finish'){
    world.set('pass.'+n.id,3-(errors&1)-((errors>>1)&1))
    world.set('active.'+dayNumber(),1)
  }else{world.set('step.'+n.id,step);world.set('fail.'+n.id,errors)}
  return true
}
const group=n=>path.modules.find(m=>m.id===n.module)
const members=m=>path.nodes.filter(n=>n.module===m.id)
const complete=m=>m.lessons.every(done)
const tags=n=>n.certifications?.length?`<div class="certs" aria-label="Certification topics">${n.certifications.map(x=>`<span>${x}${data.retired?.includes(x)?' · retired':''}</span>`).join('')}</div>`:''
const levels=()=>data.levels.filter(l=>path.modules.some(m=>m.level===l))
const pick=ns=>ns.find(n=>!done(n))||ns[0]
const number=n=>String(n).padStart(2,'0')
const theme=s=>`--accent:${s.color};--ink:${s.ink}`
const meta=n=>`<div class="meta flex items-center gap-4"><span>${icon('clock',16)} ${n.minutes} min</span><span class="xp">${icon('bolt',16,true)} +${n.xp} XP</span></div>`
function mountFigure(shell,n,after){
  return withContent(n,shell.querySelector('.figure'),()=>mountPreview(shell,n,after))
}
function awaitLesson(n,show){
  modal(esc(n.title),'<div class="modal-body" role="status"></div>')
  return withContent(n,dialog.querySelector('.modal-body'),show)
}
function select(s,n=current(s)){
  path=s;node=n;p.last=s.id
  try{localStorage.setItem(TRACK,s.id)}catch{}
}
function soundAndStats(){
  const {xp,streak,level,remaining}=progress(data,view())
  const badges=milestones(data,done).filter(b=>b.earned)
  const recent=badges.at(-1)
  return `<div class="stats">
    <button class="rank" aria-label="Level ${level}, ${rank(level)}, ${xp} XP. Profile and sync" data-action="profile" title="Level ${level} · ${xp} total XP">
      ${crest(level)}<span><strong>${rank(level)}</strong>
      <span class="xp-row"><span class="xp-bar" role="progressbar" aria-label="XP this level" aria-valuenow="${remaining}" aria-valuemin="0" aria-valuemax="${data.xpPerLevel}"><i style="width:${remaining/data.xpPerLevel*100}%"></i></span>
      <span class="xp">${xp} XP</span></span></span></button>
    <span class="streak" title="Daily streak · ${streak} days">${icon('flame',20,true)}${streak}</span>
    <button class="medals" data-page="trophy" title="${recent?'Latest study badge · '+recent.name:'Study badges'}" aria-label="${badges.length} study badges">${icon('medal',21)}${badges.length}${recent?`<span class="latest">${recent.name}</span>`:''}</button>
    ${soundButton()}
    <button data-action="profile" class="profile" aria-label="Profile / Sync">${portrait(p.avatar?.id)}</button>
  </div>`
}
// Only explicit selection events can use the fast path. Progress, settings,
// navigation and sync changes still reconcile the entire screen.
function updateSelection(action,focus){
  if(app.dataset.view!==screen||app.dataset.track!==path.id)return false
  if(screen==='map'&&['node','part','side'].includes(action)){
    if(!selectPin(app,node,focus))return false
    positionMarker(true)
    app.querySelector('.detail').innerHTML=detail()
  }else if(screen==='flask'&&action==='lab'){
    const book=app.querySelector('.lab-book')
    const choices=[...book.querySelectorAll('.lab-choice')]
    const index=choices.findIndex(b=>b.dataset.lab===node.id)
    if(index<0)return false
    const chapter=number(index+1),v=view()
    book.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false')
    choices[index].setAttribute('aria-pressed','true')
    book.querySelector('summary span').textContent=chapter+' of '+choices.length
    book.open=!compactLabs.matches
    app.querySelector('.labcard').outerHTML=labCard(path,node,chapter,levels().indexOf(node.level)+1,
      v,times(),locked,figure(),progress(data,v).streak)
  }else return false
  mountFigure(app.querySelector('.stage'),node)
  return true
}
let previousStats,disposeGarden
let gardenState={}
const leafIcon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path d="M12 21v-7C4 15 3 10 3 7c6 0 9 2 9 7Zm0-2C12 11 11 4 21 3c0 7-2 10-9 10M5 21h14"/></svg>'
function showGarden(){
  const host=app.querySelector('.conservatory')
  if(gardenState.scope!==world.scope)gardenState={scope:world.scope}
  import('./garden.js').then(({mountGarden})=>{
    if(!host.isConnected)return
    disposeGarden=mountGarden({data,j:world,p:view,done,collection,dialog,updateXP(){
      previousStats=soundAndStats()
      header.querySelector('.stats').outerHTML=previousStats
      panel.status()
    }},host,gardenState)
  }).catch(error=>{
    console.error(error)
    if(host.isConnected)host.innerHTML='<button class="chip" data-page="garden">Retry loading Garden</button>'
  })
}
function render(focus=false,action){
  const animateTabs=prepareTabs(app,screen,path.id,action)
  // Measure the outgoing tab before changing inherited colors. Applying the
  // theme earlier forces the outgoing island through a full restyle.
  const changeTheme=app.dataset.track!==path.id
  if(changeTheme)atmosphere(path.id)
  app.querySelector('.expanded [data-expand]')?.click()
  if(updateSelection(action,focus)){animateTabs?.();return}
  const tabs=[['map','map','Map'],['flask','flask','Labs'],['trophy','trophy','Vault'],['garden',null,'Garden']]
  const oldBar=header.querySelector('.xp-bar i')?.style.width
  const stats=soundAndStats()
  if(!header.querySelector('.top'))header.innerHTML=`<div class="top">
    <button aria-label="Skillgrid home" class="brand" data-page="map"><img src="./mark.svg" alt="" width="32" height="34">Skillgrid</button>
    <nav aria-label="Main">${tabs.map(([id,g,t])=>`<button data-page="${id}" ${screen===id?'aria-current="page"':''}>${g?icon(g,18):leafIcon}${t}</button>`).join('')}</nav>
    <div class="sky-tools">
      <button type="button" data-weather-pill></button>
      <button type="button" data-lighting></button>
    </div>
    ${stats}</div>`
  else{
    const nav=header.querySelector('nav')
    nav.querySelector('.tab-ink')?.remove()
    const before=nav.querySelector('[aria-current]'),after=nav.querySelector('[data-page="'+screen+'"]')
    if(before!==after){
      before?.removeAttribute('aria-current')
      after.setAttribute('aria-current','page')
    }
    if(stats!==previousStats)header.querySelector('.stats').outerHTML=stats
  }
  previousStats=stats
  wireClimate(world.get('weather','auto'))
  const bar=header.querySelector('.xp-bar i')
  if(oldBar!==undefined&&oldBar!==bar.style.width&&!reduced()){
    const target=bar.style.width
    bar.animate(parseFloat(oldBar)>parseFloat(target)?[{width:oldBar},{width:'100%'},{width:'0%',offset:.55},{width:target}]:[{width:oldBar},{width:target}],{duration:700,easing:'ease-out'})
  }
  panel.status()
  document.title=tabs.find(t=>t[0]===screen)[2]+' · Skillgrid'
  disposeGarden?.()
  disposeGarden=null
  if(screen!=='garden')gardenState={}
  app.dataset.view=screen
  app.dataset.track=path.id
  app.innerHTML=`${store.available?'':'<p role="status">Storage unavailable. Progress lasts until this tab reloads.</p>'}
    ${screen==='garden'?'<section class="conservatory" aria-label="Garden"></section>':screen==='trophy'?awards():screen==='map'?roadmap():paths()+directory()}`
  // Apply inherited properties only after the old map has detached.
  if(changeTheme)document.documentElement.style.cssText=theme(path)
  const pill=centerTrack()
  if(action==='path'&&pill){
    // Read the destination marker and restore keyboard focus while layout
    // is current, before camera writes and animation start styles.
    animateTabs?.measurePath(pill)
    pill.focus({preventScroll:true})
  }
  wireMap(app,path.id,focus,world)
  if(screen==='map'&&!list)positionMarker(false)
  if(screen==='flask'&&compactLabs.matches)app.querySelector('.lab-book').open=false
  if(screen==='garden')showGarden()
  else if(screen!=='trophy')mountFigure(app.querySelector('.stage'),node)
  animateTabs?.()
}
function centerTrack(){
  const strip=app.querySelector('.paths'),pill=strip?.querySelector('[aria-pressed=true]')
  if(pill)strip.scrollLeft=pill.offsetLeft-(strip.clientWidth-pill.offsetWidth)/2
  return pill
}
window.addEventListener('resize',centerTrack)
function paths(){
  return `<div class="disciplines"><section class="paths" aria-label="Disciplines">${data.paths.map(s=>
    `<button style="${theme(s)}" class="path" data-path="${s.id}" aria-pressed="${s===path}">
      ${icon(s.id==='ai'?'cpu':s.id==='trade'?'candles':s.icon,19)}<span>${s.id==='ai'?'AI':s.short||s.title}</span></button>`
  ).join('')}</section>
  </div>`
}
const bosses=()=>milestones(data,done).filter(b=>b.path===path)
function tiers(){
  return `<details class="tier"><summary><span>Tier ${number(levels().indexOf(node.level)+1)}</span>${node.level}${icon('down',17)}</summary>
    <div class="tier-menu">${bosses().map((b,i)=>
      `<button data-tier="${i}" aria-pressed="${node.level===b.level}">${b.earned?icon('check',16):locked(pick(members(b.path.modules.find(m=>m.level===b.level))))?icon('lock',15):icon('flag',15)}
        ${b.level}<small>${b.count}/${b.total}</small></button>`).join('')}</div></details>`
}
// A user-controlled waypoint replaces the character. Nothing runs while idle.
function waypoint(region){
  const pin=document.createElement('div'),ring=document.createElement('canvas')
  pin.className='path-guide'
  pin.setAttribute('aria-hidden','true')
  // Keep the existing responsive surface's stylesheet hook. Only a compass
  // needle and its bezel are drawn here, with no avatar assets or idle loop.
  const face=document.createElement('canvas')
  face.className='quest-compass sprig'
  pin.append(face)
  ring.className='walk-ring'
  ring.setAttribute('aria-hidden','true')
  ring.hidden=true
  ring.width=264;ring.height=156
  const target=ring.getContext('2d')
  if(target){
    target.scale(2,2)
    target.lineWidth=7
    target.strokeStyle='#327060'
    target.beginPath();target.ellipse(66,39,55,28,0,0,Math.PI*2);target.stroke()
    target.lineWidth=3;target.strokeStyle='#fff2c1';target.stroke()
    target.fillStyle='#fff2c1';target.beginPath();target.ellipse(66,39,10,6,0,0,Math.PI*2);target.fill()
  }
  region.append(ring,pin)
  const ctx=face.getContext('2d')
  const rim=new Path2D('M16 39Q2 23 2 15a14 14 0 1 1 28 0q0 8-14 24Z')
  const needle=new Path2D('M0-11L4 0 0 10-4 0Z')
  let frame=0
  function draw(angle){
    if(!ctx)return
    ctx.resetTransform()
    ctx.clearRect(0,0,face.width,face.height)
    const s=face.width/82
    ctx.setTransform(s,0,0,s,face.width/2-s*16,face.height*.84-s*40)
    ctx.fillStyle='#ffe198';ctx.strokeStyle='#443525';ctx.lineWidth=1.8
    ctx.fill(rim);ctx.stroke(rim)
    ctx.translate(16,15);ctx.rotate(angle)
    ctx.fillStyle='#225f56';ctx.fill(needle)
    ctx.fillStyle='#ce522e';ctx.fillRect(-1.8,-2,3.6,4)
  }
  function move(x,y,mark){
    cancelAnimationFrame(frame)
    const a=parseFloat(pin.style.left),b=parseFloat(pin.style.top)
    const dx=x-a,dy=y-b
    const duration=reduced()||!Number.isFinite(a)?0:Math.min(1500,440+Math.hypot(dx,dy)*21)
    ring.hidden=!mark||!duration
    if(!ring.hidden)ring.animate([{scale:'.65',opacity:.4},{scale:'1.12',opacity:1},{scale:'1',opacity:.8}],{duration,easing:'ease-out'})
    ring.style.left=x+'%';ring.style.top=y+'%'
    const start=performance.now()
    function slide(now){
      if(!pin.isConnected)return
      const t=duration?Math.min(1,(now-start)/duration):1
      const rest=1-t*t*(3-2*t)
      pin.style.left=(t===1?x:x-rest*dx)+'%'
      pin.style.top=(t===1?y:y-rest*dy)+'%'
      draw(t===1?.55:Math.atan2(dy,dx)+Math.PI/2+Math.sin(t*Math.PI*6)*.45)
      if(t<1)frame=requestAnimationFrame(slide)
      else ring.hidden=true
    }
    slide(start)
  }
  const view=region.closest('.map-window')
  // Match the island's backing scale after zoom settles. Reading the backing
  // width avoids a layout measurement or reallocating on every pinch event.
  const island=region.closest('.district').querySelector('canvas.island,.island canvas')
  function fit(){
    const unit=island?.width?Math.max(13,Math.min(24,Math.round(island.width/66))):Math.round(13*pixelRatio())
    if(face.width===6*unit)return
    face.width=6*unit
    face.height=7*unit
    draw(.55)
  }
  if(island)new MutationObserver(fit).observe(island,{attributes:true,attributeFilter:['width']})
  fit()
  view.addEventListener('click',e=>{
    if(e.defaultPrevented||!e.target.matches('.map-window,.canvas,.islet'))return
    // Measure only after a tap. The camera suppresses clicks following a drag.
    const rect=region.getBoundingClientRect()
    const x=(e.clientX-rect.left)*100/rect.width,y=(e.clientY-rect.top)*100/rect.height
    if(Math.abs(x-50)+Math.abs(y-50)>48)return
    delete pin.dataset.post
    move(x,y,true)
  })
  pin.place=move
  return pin
}
function positionMarker(moved){
  const mode=world.get(markerPreference,'always')
  if(mode==='hidden'||mode==='hints'&&!moved)return
  const region=app.querySelector('.district.active .islet')
  const sites=Array.from(region?.querySelectorAll('[data-site]')||[])
  const index=sites.findIndex(el=>el.dataset.site===node.module)
  if(index<0)return
  const site=sites[index],pin=region.querySelector('.path-guide')||waypoint(region)
  if(pin.dataset.post===String(index))return
  pin.dataset.post=String(index)
  const x=parseFloat(site.style.left)
  pin.place(x+(x>50?-6:6),parseFloat(site.style.top)+5,false)
}
function roadmap(){
  // Disable the retired overlay even for imported saves with visibility on.
  const mapState={get:(key,fallback)=>key===markerPreference?'hidden':world.get(key,fallback)}
  const map=mapView({world:mapState,level:progress(data,view()).level,tiers:bosses(),selected:node,done,
    number,status:m=>complete(m)?'done':locked(pick(members(m)))?'locked':'ready',
    list})
  return `<div class="workspace"><section class="tree" aria-label="Quest map">${paths()}
    <div class="tree-head">${tiers()}<span class="path-progress">${ring(path.nodes.filter(done).length,path.nodes.length)}${path.nodes.filter(done).length}/${path.nodes.length}</span>
    <div class="switch" aria-label="View">${[['map','Map'],['list','List']].map(([id,l],i)=>`<button data-view="${id}" title="${l}" aria-label="${l}" aria-pressed="${list===!!i}">${icon(id,17)}</button>`).join('')}</div></div>
    ${map}</section><aside class="detail">${detail()}</aside></div>`
}
function figure(){
  return `<div class="stage">
    <div class="stage-tools"><span>${icon('move',16)} Sandbox</span><div>
      <button class="tool" data-reset-figure aria-label="Reset sandbox" title="Reset sandbox">${icon('restart',17)}</button>
      <button class="tool" data-expand aria-label="Expand sandbox" title="Expand sandbox">${icon('fullscreen',17)}</button>
    </div></div>
    <div class="figure"></div><div class="caption" aria-live="polite">${icon('cursor',17)}<span></span></div>
  </div>`
}
const watch=()=>`<button class="watch" data-brief aria-expanded="false">${icon('watch',19)}<span>Watch Visual Briefing</span></button>`
function tour(){
  const goal=careerMap(data,done,world.get('career'))
  if(goal)return `<div class="garden-bar"><button data-g="goals">${goal.name} · ${goal.percent}% · ${goal.remaining.length} remaining</button></div>`
  if(hasOnboarded(world)||world.get('career')||p.done.length||world.keys('pass.').length||world.keys('skill.').length||Object.keys(p.checkpoints).length)return ''
  return `<div class="garden-bar" data-tour>
    <button data-g="goals">${icon('flag',16)} Choose a career goal</button>
    <button data-action="skip-tour" style="flex:0 0 auto">Skip</button></div>`
}
function detail(){
  const m=group(node),ns=members(m),i=path.modules.indexOf(m)
  const boss=bosses().find(b=>b.boss===m)
  return `<div class="quest">
    ${tour()}
    <div class="eyeline"><span>${icon(boss?'crown':'flag',17)}${boss?'Boss':'Quest'} ${number(i+1)} <span class="slash">/</span> ${number(path.modules.length)}</span>
    ${meta(node)}</div>
    <h1>${esc(m.topic||m.title)}</h1>
    <p class="summary">${esc(node.summary)}</p>
    ${ns.length>1?`<div class="parts" aria-label="Quest lessons">${ns.map((n,j)=>`<button data-part="${n.id}" aria-pressed="${node===n}">${done(n)?icon('check',16):locked(n)?icon('lock',14):`<b>${number(j+1)}</b>`} ${esc(n.title)}</button>`).join('')}</div>`:
      `<div class="single">${icon(boss?'medal':'book',16)}${esc(node.title)}${boss?' · '+boss.name+' milestone':''}</div>`}
    ${figure()}
    ${locked(node)?`<small class="prereq">${icon('lock',14)} Complete ${esc(current(path).title)} next to earn XP.</small>`:''}
    <div class="actions">
      <button class="primary" data-open="${node.id}">${locked(node)?'Practice only':repairStep(world,node.id)?'Resume practice':done(node)?'Review quest':view().checkpoints[node.id]?'Resume quiz':'Start quest'} ${icon('right',20)}</button>${watch()}
    </div>
    <div class="garden-bar" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr))">
      <button data-g="next">Recommended next</button><button data-g="daily">Daily challenges</button>
      <button data-g="phoenix">Project Phoenix</button><button data-g="radar">Knowledge Radar</button>
    </div>
  </div>`
}
function directory(){
  return board(path,node,tiers(),levels(),view(),times(),locked,figure(),progress(data,view()).streak)
}
function awards(){
  return vault(data,view(),collection())
}
function modal(title,inner,after){
  if(!dialog.open)returnTarget=document.activeElement
  const lesson=stage==='predict'||stage==='practice'
  dialog.classList.toggle('mission',lesson)
  dialog.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${title}</h2><button data-action="close" aria-label="Close">${icon('x',22)}</button></div>
    ${lesson?`<div class="mission-layout ${solo?'arcade-run':''}"><aside>${figure()}${watch()}</aside>${inner}</div>`:inner}`
  if(!dialog.open)dialog.showModal()
  if(lesson)mountFigure(dialog.querySelector('.stage'),node,after)
  dialog.scrollTop=0
  dialog.querySelector('[data-action="close"]').focus()
}
function apply(next,fromImport=false){
  const fresh=!p.done.length
  p=store.adopt(next)
  if(fromImport&&fresh)select(data.paths.find(s=>s.id===next.last)||path)
  else if(!stage&&done(node))node=current(path)
  p.last=path.id
  render();panel.update()
  if(!stage)route()
  if(fromImport)panel.pending()
}
let incomingGuest=null
function generation(){return activeUser?resetNumber(store.epoch):0}
function advance(g,requested){
  if(activeUser&&(!g||g<=generation()))return
  const transferred=requested?null:incomingGuest
  incomingGuest=null
  clearCombo()
  p=store.reset(activeUser?'reset-'+g:undefined)
  world.switchTo(activeUser,store.epoch,SUPABASE_URL,true)
  if(transferred){
    p=store.adopt(transferred.progress)
    world.import(transferred.world)
  }
  select(data.paths[0]);leave(true)
}
function switchUser(id){
  stopRun()
  const previous=store,guest=!activeUser
  incomingGuest=guest&&id?{progress:previous.read(),world:world.export()}:null
  activeUser=id||null
  store=journal(data,storage,undefined,id?SUPABASE_URL+'.'+id:'')
  p=guest&&id?moveGuest(previous,store):store.current
  world.switchTo(id,store.epoch,SUPABASE_URL)
  if(dialog.open)dialog.close()
  dialog.replaceChildren()
  stage='';labPassed=casePassed=false
  // Preserve direct lesson links on session restoration, but recheck access.
  if(location.hash.split('/').length===3||location.hash.includes('/labs/race/'))loadRoute()
  else{select(path);render();route()}
}
function phase(active){
  return `<div class="phase">${['Predict','Practice','Apply'].map((l,i)=>`<span class="${active===i?'here':i<active?'past':''}">${active>i?icon('check',15):i+1} ${l}</span>`).join('')}</div>`
}
const url=()=>screen==='garden'?'#/garden':`#/${path.id}${stage?'/'+node.id:screen==='flask'?'/labs':screen==='trophy'?'/badges':''}`
function route(push=false){
  window.history[push?'pushState':'replaceState']({stage,screen,list,solo:solo?.mode,selected:node.id},'',url())
}
function loadRoute(){
  stopRun()
  if(dialog.open)dialog.close()
  dialog.replaceChildren()
  const [,id,part,extra]=window.location.hash.split('/')
  let last
  try{last=localStorage.getItem(TRACK)}catch{}
  const garden=location.hash==='#/garden'
  const s=data.paths.find(x=>x.id===(garden?last:id||last))||data.paths[0]
  const found=!extra&&s.id===id&&(s.nodes.find(x=>x.id===part)||pick(s.nodes.filter(x=>x.module===part)))
  const history=window.history.state||{}
  const selected=s.nodes.find(x=>x.id===history.selected)
  const race=raceTarget(location.hash,s)
  select(s,race?.n||found||selected||current(s))
  screen=garden?'garden':part==='labs'||(found&&history.screen==='flask')?'flask':part==='badges'?'trophy':'map'
  list=!!history.list;stage=''
  render()
  if(race){
    modal('Friendly challenge',`<div class="modal-body result">
      <h2>${esc(node.title)}</h2>
      <p>Beat the shared time of <strong>${(race.ms/1000).toFixed(3)} s</strong>. The clock starts when the lab is ready.</p>
      <p>Times are self-reported. Opening this link leaves your scores and progress unchanged.</p>
      <button class="primary" data-timed="${node.id}" data-target="${race.ms}">Start challenge</button>
      <button class="chip" data-action="close">Browse labs</button></div>`)
    return
  }
  if(found&&history.solo)training(found,history.solo,false)
  else if(found)start(found,false,history.stage)
  else route()
}
function leave(home=false){
  const source=returnTarget
  const unlock=dialog.querySelector('.result')&&building?.scope===world.scope&&building.lesson===node.id?building:null
  building=null
  const reveal=dialog.querySelector('.result')&&screen==='map'&&!list&&!solo&&done(node)
  if(reveal)node=current(path)
  stopRun()
  if(home){screen='map';node=current(path)}
  stage='';labPassed=casePassed=false
  dialog.close();dialog.replaceChildren();render(home?'tier':!!reveal);route()
  if(unlock)construct(app,unlock.module)
  const prior=source?.closest('[data-inspect]')?.dataset.inspect
  if(prior!=null&&screen==='trophy'){
    app.querySelector(`[data-inspect="${prior}"]`)?.focus({preventScroll:true})
    return
  }
  ;(app.querySelector(`[data-open="${node.id}"]`)||app.querySelector(`[data-node="${node.module}"]`))?.focus({preventScroll:true})
}
function sync(){
  const previous=store.epoch
  p=store.read()
  p.last=path.id
  if(previous!==store.epoch){world.switchTo(activeUser,store.epoch,SUPABASE_URL);incomingGuest=null;clearCombo();leave(true);panel.pending();return}
  if(!dialog.open && done(node))node=current(path)
  render();panel.update()
}
function restart(){
  misses=0
  labPassed=casePassed=false
  if(!practiceOnly&&!locked(node)&&!saveStep(node,0,attempt)){sync();return}
  p=store.read()
  p.last=path.id
  const next=dialog.querySelector('#continue')
  if(next)next.innerHTML='<button class="primary" disabled>Complete the lab to continue</button>'
}
function start(n,push=true,restoreStage,guided=false){
  if(needsContent(n))return awaitLesson(n,()=>start(n,push,restoreStage,guided))
  clearCombo()
  stopRun()
  app.querySelector('.briefing')?.remove()
  node=n
  attempt=store.epoch
  help=0;wrong=world.get('fail.'+n.id,0)
  misses=view().misses[n.id]||0
  practiceOnly=locked(n)
  const repair=practiceOnly?0:repairStep(world,n.id)
  adaptive=!practiceOnly&&(guided||goalActive()||!!repair||hasOnboarded(world))
  settings={};variant=undefined
  labPassed=casePassed=false
  stage='predict'
  route(push)
  if(repair===3)return practice()
  if(repair)return alternative()
  if(!practiceOnly&&view().checkpoints[n.id]){
    labPassed=casePassed=true
    quiz()
  }else if(['practice','case','quiz'].includes(restoreStage))practice()
  else predict()
}
function options(q,key){
  return `<div class="stack answers">${q.choices.map((choice,i)=>`<button class="chip" data-tilt data-${key}="${i}">${String.fromCharCode(65+i)} · ${esc(choice)}</button>`).join('')}</div><p role="status"></p><button class="help-step" data-clue="0">Need a clue?</button><p class="clue-text" aria-live="polite"></p>`
}
function lessonCard(g){
  return `<section class="guide"><h3>Learn</h3>${g.idea.map(t=>`<p>${esc(t)}</p>`).join('')}
    <h4>Words to know</h4><dl>${g.words.map(([term,meaning])=>`<div><dt>${esc(term)}</dt><dd>${esc(meaning)}</dd></div>`).join('')}</dl>
    <h4>Worked example</h4><ol>${g.steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>
    <p><b>Common mistake:</b> ${esc(g.mistake)}</p>
    <button class="primary" data-learned>Got it, test me ${icon('right',20)}</button></section>`
}
function predict(){
  warm(labKey(path.id,node))
  const n=node,q=n.quizzes[0]
  stage='predict';route()
  // Teach first. Finished lessons open straight on the question, with the notes folded away.
  const guide=guides[n.id],teach=guide&&!done(n)
  modal(n.title,`<div class="modal-body">${phase(0)}
    ${teach?lessonCard(guide):guide?`<details class="hint"><summary>Read the lesson again</summary>${lessonCard(guide)}</details>`:''}
    <div class="challenge" ${teach?'hidden':''}>
    <div class="walk"><svg viewBox="0 0 300 10" preserveAspectRatio="none" aria-hidden="true"><path d="M50 5H250" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 4"/></svg>
      ${n.route.map((label,i)=>`<button data-step="${i}" aria-pressed="false"><span>${icon([n.icon,path.icon,'book'][i],23)}</span>${label}</button>`).join('')}
    </div>
    <p class="note" aria-live="polite">${adaptive?'Interactive lesson · Explore the three stops, then test your prediction.':'Explore the three stops or predict now.'}</p>
    <h3>${esc(q.question)}</h3>${options(q,'predict')}
    <div id="continue"></div>${tags(n)}</div></div>`)
}
// Practice leaves quiz checkpoints alone. Only a first qualifying timed clear
// of a previously completed lesson can add a capped bonus.
function training(n,mode,push=true,target=0){
  if(needsContent(n))return awaitLesson(n,()=>training(n,mode,push,target))
  stopRun()
  node=n
  stage='practice'
  practiceOnly=true
  clearCombo()
  solo={mode,target,epoch:store.epoch,eligible:done(n)}
  route(push)
  practice()
}
function finishRun(expired=false){
  if(!solo)return
  const {clock,mode,target}=solo
  const ms=expired?null:clock?.elapsed()
  if(clock&&!expired&&ms==null)return
  const combo=expired?0:nextCombo()
  let bonus=0
  const firstSpeed=ms&&solo.eligible&&!Object.values(view().speed).some(v=>v>0)
  if(ms&&solo.eligible&&store.epoch===solo.epoch){
    const snapshot=store.read()
    if(store.epoch===solo.epoch&&done(node)&&!view().speed[node.id]){
      const fraction=ms/(1000*budget(node))
      bonus=5*Math.min(combo,fraction<=.6?3:fraction<=.85?2:1)
      if(!snapshot.done.includes(node.id))world.set('speed.'+node.id,bonus)
      else p=store.adopt({...snapshot,speed:{...snapshot.speed,[node.id]:bonus}})
      p.last=path.id
      panel.pending()
    }
  }
  if(!expired&&ms)world.set('record.'+node.id,Math.max(1,10000000-Math.round(ms)))
  const message=expired?'Try the same mission again or practice without the clock.':
    clock?times().save(node.id,ms):'Free practice complete. Your quest progress is unchanged.'
  stopRun()
  stage='';route();render()
  const next=expired?null:nextQuest(data,world,done,path)
  modal(expired?'Time’s up':'Mission clear',`<div class="modal-body result">
    <div class="prize">${icon(expired?'timer':'check',38)}</div>
    <h2>${ms?seconds(ms):esc(node.title)}</h2><p>${message}</p>
    ${ms?'<strong class="prize-text">'+combo+'× combo · '+(bonus?'+'+bonus+' XP speed bonus':p.speed[node.id]?'Bonus already earned':'Finish the quest to earn speed XP')+'</strong>':''}
    ${bonus&&firstSpeed?'<button class="chip" data-page="garden" data-seed="'+speedSeed().id+'">New seed · '+speedSeed().name+'</button>':''}
    ${ms&&target?'<p role="status">'+raceResult(ms,target)+'</p>':''}
    <button class="primary" data-${mode}="${node.id}" data-target="${target}">Play again</button>
    ${ms?`<button class="chip" data-share-time="${ms}">Challenge a friend</button>
      <input aria-label="Challenge link" readonly hidden>`:''}
    ${next?`<button class="chip" data-action="next-quest">${esc(next.reason)} · ${esc(next.n.title)} →</button>`:''}
    ${mode==='timed'?`<button class="chip" data-quick="${node.id}">Practice without a timer</button>`:''}
    <button class="chip" data-action="close">Back to ${screen==='map'?'skill tree':'arcade'}</button></div>`)
  if(!expired)celebrate(dialog.querySelector('.result'),bonus,false,'Mission clear')
}
function practice(){
  const n=node
  stage='practice';route()
  labPassed=casePassed=false
  const timed=solo?.mode==='timed',run=solo,key=labKey(path.id,n)
  if(timed)solo.clock?.cancel()
  const banner=timed?'':solo?'<div class="free">Quick play · No XP</div>':phase(1)
  modal(n.title,`<div class="modal-body">${banner}
    <section class="task"><h3>${icon('flask',18)} ${practiceOnly?'Practice only':'Lab challenge'}</h3><p>${esc(n.task)}</p>
    ${path.id==='trade'?'<small>Simulated prices. No real orders.</small>':''}
    <details class="hint"><summary>Worked example</summary><p>${n.example}</p></details>
    <div id="lab"></div></section>
    <div id="continue" aria-live="polite"><button class="primary" disabled>Complete the lab to continue</button></div>
    <button class="text-link" data-action="restart">Restart exercise</button></div>`,()=>{
    if(stage!=='practice'||n!==node||solo!==run||!dialog.open)return
    const host=dialog.querySelector('#lab')
    usePart(key,host,part=>{
      if(stage!=='practice'||n!==node||solo!==run||!dialog.open)return
      mountPractice(n,timed,host,setupLab(key,n,part))
    })
  })
}
function mountPractice(n,timed,host,setup){
  const next=dialog.querySelector('#continue')
  if(timed){
    clearCombo()
    dialog.querySelector('.modal-head').insertAdjacentHTML('beforeend',
      `<div class="countdown" role="timer"><span>${icon('timer',17)} Timed challenge</span><strong class="combo">1× combo</strong><b>${budget(n)}s</b></div>`)
    solo.clock=stopwatch(dialog.querySelector('.countdown'),n,()=>finishRun(true))
  }
  if(solo)next.innerHTML=''
  mount(host,setup,()=>{
    if(labPassed)return
    if(solo){finishRun();return}
    labPassed=true
    next.innerHTML=practiceOnly||locked(n)?`<p>Practice complete. Finish ${current(path).title} to earn XP in order.</p><button class="primary" data-action="resume">Next required lesson</button>`:
      '<button class="primary" data-action="case">Try an unseen case →</button>'
    const card=dialog.querySelector('#lab .correct')
    correct(card||next.querySelector('button'))
  },()=>{if(!solo)restart()},{correct,retry:target=>{
    retry(target)
    if(!adaptive||solo||labPassed||stage!=='practice')return
    queueMicrotask(()=>{
      if(!host.isConnected||stage!=='practice'||labPassed)return
      const feedback=Array.from(host.querySelectorAll('.readout,[role=status],.feedback,.incorrect,[aria-live]'))
        .map(el=>el.textContent.trim()).find(Boolean)
      const context=host.querySelector('.scenario')?.textContent.trim()
      const choice=target?.closest('button')?.textContent.trim()
      wrong++
      world.set('fail.'+n.id,Math.min(3,wrong))
      repairLesson([context,choice&&'Your choice was “'+choice+'”.',feedback||n.task].filter(Boolean).join(' '),n.example)
    })
  }})
}
function challenge(){
  if(!labPassed||practiceOnly||locked(node)||stage!=='practice')return
  settings=Object.fromEntries([...dialog.querySelectorAll('#lab input[type=range]')].map(el=>[el.dataset.field,+el.value]))
  const prior=variant
  variant=prior===undefined?Math.floor(Math.random()*node.transfer.cases.length):(prior+1)%node.transfer.cases.length
  try{
    const key='skillgrid.variant.'+node.id,old=sessionStorage.getItem(key)
    if(prior===undefined&&old!==null&&Number.isInteger(+old)&&+old>=0)variant=(Number(old)+1)%node.transfer.cases.length
    sessionStorage.setItem(key,String(variant))
  }catch{}
  trial=assessment(node,variant,Math.random()<.5,settings)
  stage='case';route()
  modal(node.title,`<div class="modal-body">${phase(2)}<small>New case</small><div class="scenario">${esc(trial.prompt)}</div><h3>${trial.task}</h3>${options(trial,'case')}<div id="continue"></div><button class="text-link" data-action="retry">Start over</button></div>`)
}
// A failed practical or knowledge check must pass a different transfer
// case and the hands-on lab again. Neither detour can award a pass.
function repairLesson(error,reason){
  if(store.epoch!==attempt||practiceOnly||locked(node))return
  repairStep(world,node.id,variant===0?2:1)
  labPassed=casePassed=false
  stage='explain';route()
  modal('Needs practice',`<div class="modal-body">${phase(1)}
    <h3>${esc(node.title)}</h3><p role="status" class="encourage">${esc(error)}</p>
    <div class="garden-card"><b>Why this matters</b><p>${esc(reason)}</p></div>
    <p>Try a different example, then repeat the practical to show you can apply it.</p>
    <button class="primary" data-action="alternative">Try alternative practice</button></div>`)
}
function alternative(){
  const step=repairStep(world,node.id)
  if(locked(node)||practiceOnly||!step||step>2||store.epoch!==attempt)return
  variant=step-1
  trial=assessment(node,variant,Math.random()<.5,settings)
  stage='alternative';route()
  modal('Alternative practice',`<div class="modal-body">${phase(1)}
    <div class="scenario">${esc(trial.prompt)}</div><h3>${esc(trial.task)}</h3>
    ${options(trial,'alternative')}<div id="continue"></div></div>`)
}
function quiz(){
  if(!casePassed||!labPassed||practiceOnly||locked(node))return
  const q=node.quizzes[1]
  stage='quiz';route()
  modal(node.title,`<div class="modal-body">${phase(2)}<small>Knowledge check</small><h3>${esc(q.question)}</h3>${options(q,'answer')}
    <details class="hint"><summary>Lesson notes</summary><ul>${node.points.map(t=>`<li>${t}</li>`).join('')}</ul></details>
    <button class="text-link" data-action="retry">Start over</button></div>`)
}
function respond(el,key){
  const prediction=key==='predict',applied=key==='case',remedial=key==='alternative'
  if((key==='answer'?'quiz':key)!==stage||store.epoch!==attempt)return
  if(!prediction&&(practiceOnly||locked(node)||!remedial&&(!labPassed||!applied&&!casePassed)))return
  const q=applied||remedial?trial:node.quizzes[prediction?0:1]
  const i=+el.dataset[key],status=dialog.querySelector('[role=status]')
  if(i!==q.answer){
    wrong++
    if(!practiceOnly)world.set('fail.'+node.id,Math.min(3,wrong))
    if(adaptive&&!prediction){
      if(key==='answer'){
        misses|=2
        if(!saveStep(node,1,attempt,misses)){sync();return}
        p=store.read();p.last=path.id;panel.pending()
      }
      const feedback=applied||remedial?q.hint:q.hints[i]
      repairLesson('You chose “'+q.choices[i]+'”. '+feedback,q.why&&feedback?.includes(q.why)?node.example:q.why||q.explanation||node.example)
      return
    }
    if(prediction)misses|=1
    if(key==='answer'){
      misses|=2
      if(!saveStep(node,1,attempt,misses)){sync();return}
      p=store.read();p.last=path.id;panel.pending()
    }
    el.disabled=true
    retry(el)
    status.classList.add('encourage')
    status.textContent=applied?q.hint:q.hints[i]
    dialog.querySelector('.answers button:enabled')?.focus()
    return
  }
  if(remedial){
    repairStep(world,node.id,3)
    dialog.querySelectorAll('.answers button').forEach(b=>b.disabled=true)
    correct(el)
    status.textContent=trial.why
    dialog.querySelector('#continue').innerHTML='<button class="primary" data-action="practice">Repeat practical challenge →</button>'
    dialog.querySelector('#continue button').focus()
    return
  }
  if(prediction||applied){
    if(applied){
      if(!saveStep(node,1,attempt,misses)){sync();return}
      p=store.read();p.last=path.id;panel.pending()
      repairStep(world,node.id,0)
      casePassed=true
    }
    dialog.querySelectorAll('.answers button').forEach(b=>b.disabled=true)
    el.classList.add('correct')
    correct(el)
    status.classList.remove('encourage')
    status.textContent=applied?q.why:q.explanation
    dialog.querySelector('#continue').innerHTML=prediction?'<button class="primary" data-action="practice">Start exercise →</button>':'<button class="primary" data-action="quiz">Take quiz →</button>'
    dialog.querySelector('#continue button').focus()
    return
  }
  const review=done(node)
  const before=collection()
  if(!saveStep(node,'finish',attempt,misses)){sync();return}
  p=store.read();p.last=path.id;panel.pending()
  const due=review&&mastery(world,node.id).due
  const refilled=due&&due<=dayNumber()&&reviewRefill(world,dayNumber())
  const knowledge=study(world,node.id,!wrong&&!misses&&!help,wrong||Number(!!misses),help)
  world.set('fail.'+node.id,0)
  if(!review)world.set('date.'+node.id,dayNumber())
  building=null
  if(!review){
    const m=group(node),i=path.modules.indexOf(m)
    const opened=complete(m)&&path.modules[i+1]?.level===m.level?path.modules[i+1]:m
    building={module:opened.id,scope:world.scope,lesson:node.id}
  }
  const upcoming=adaptive?nextQuest(data,world,done,path):null
  const last=path.nodes.every(done)
  stage='';labPassed=casePassed=false;route();render()
  const won=collection().filter((b,i)=>b.earned&&!before[i].earned)
  const newSeeds=won.map(b=>b.seed)
  if(!review&&path.nodes.filter(done).length===1)newSeeds.unshift(trackSeed(path))
  const milestone=won.find(b=>b.boss)
  const nextTier=levels()[levels().indexOf(node.level)+1]
  const unlock=nextTier&&current(path).level===nextTier
  modal(review?'Review complete':milestone?'Boss cleared':'Quest complete',`<div class="modal-body result ${milestone?'victory':''}">
    <div class="prize">${review||milestone?icon(milestone?'crown':'check',42):newLandmark(path.id)}</div>
    ${milestone?`<strong>${milestone.name} study badge earned</strong>${unlock?'<span>'+nextTier+' unlocked</span>':''}`:''}
    ${won.filter(b=>!b.boss).map(b=>`<strong class="new-trophy">${icon('trophy',20)} ${b.name} unlocked</strong>`).join('')}
    <h2>${review?'Correct!':'+'+node.xp+' XP'}</h2><p>${q.explanation}</p>
    <strong>${review?'Review recorded':'Mastery demonstrated · +3 Skill Coins'}</strong>
    ${refilled?'<small>Garden · Watering can refilled</small>':''}
    ${newSeeds.length?'<button class="chip" data-page="garden" data-seed="'+newSeeds[0].id+'">New seed · '+esc(newSeeds[0].name)+(newSeeds.length>1?' +'+(newSeeds.length-1):'')+'</button>':''}
    <small>Knowledge review · ${reviewDate(knowledge.due)}</small>
    <small>Best quiz score · ${view().scores[node.id]} / 2 · Recall · ${knowledge.state}</small>
    <div class="garden-controls"><small>How did it feel?</small>${['Hard','Steady','Easy'].map((x,i)=>'<button data-feel="'+i+'">'+x+'</button>').join('')}</div>
    <p>${upcoming?esc(upcoming.reason)+' · '+esc(upcoming.n.title):last?path.title+' path complete!':'Up next · '+current(path).title}</p>
    ${upcoming?'<button class="primary" data-action="next-quest">Next personalized quest →</button>':last?'':'<button class="primary" data-action="resume">Next lesson →</button>'}
    <button class="chip" data-action="home">Back to skill tree</button></div>`)
  raiseBuilding(dialog)
  celebrate(dialog.querySelector('.result'),review?0:node.xp,milestone,won.length?'Trophy unlocked':'',complete(group(node)))
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el||!data||el.disabled||!el.isConnected)return
  const d=el.dataset
  if(d.clue!==undefined){
    const i=Number(d.clue),q=(stage==='case'||stage==='alternative')?trial:node.quizzes[stage==='predict'?0:1]
    help++
    const notes=[node.points[0],(stage==='case'||stage==='alternative')?trial.prompt:node.points.at(-1),node.example,q.explanation||q.why]
    dialog.querySelector('.clue-text').textContent=notes[i]
    if(i===1)dialog.querySelector('.scenario,.walk,h3')?.classList.add('focus-clue')
    el.dataset.clue=i+1;el.textContent=['Show me where','Worked example','Walk me through it','All clues shown'][i];el.disabled=i===3
    return
  }
  if(d.feel!==undefined){
    world.set('confidence.'+node.id,Number(d.feel));el.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));return
  }
  // Accept links from older profile and reward panels as well as the HUD.
  if(d.page==='garden'||d.g==='hq'||d.g==='island'){
    const push=screen!=='garden'||!!stage
    stopRun()
    dialog.close()
    dialog.replaceChildren()
    stage='';building=null;labPassed=casePassed=false
    if(push||d.seed)gardenState={scope:world.scope,seed:d.seed,inspect:d.seed?'plant':null}
    screen='garden'
    render();route(push);window.scrollTo(0,0)
    header.querySelector('nav [aria-current]').focus({preventScroll:true})
    return
  }
  if(d.g||d.weatherPill!==undefined){
    const scope=world.scope
    import('./garden.js').then(({open})=>{
      if(scope!==world.scope)return
      open(d.g||'settings',{data,j:world,p:view,path,node,modal,dialog,done,current,collection,go:(s,n,quick=false,guided=false)=>{
        dialog.close();dialog.replaceChildren();screen='map';select(s,n);render('tier');route(true)
        if(n){if(quick)training(n,'quick');else start(n,true,undefined,guided)}
      }})
    })
    return
  }
  if(d.inspect!==undefined){
    const b=collection()[Number(d.inspect)]
    modal(b.name,inspect(b,tags))
    return
  }
  if(d.visit){
    const next=data.paths.find(s=>s.id===d.visit)
    const tier=d.level?pick(next.nodes.filter(n=>n.level===d.level)):current(next)
    dialog.close();dialog.replaceChildren();screen='map'
    select(next,tier);render('tier');route(true);window.scrollTo(0,0);return
  }
  if(d.lab){
    node=path.nodes.find(n=>n.id===d.lab)
    render(false,'lab');route()
    const book=app.querySelector('.lab-book')
    const focus=book.open?app.querySelector('.lab-choice[aria-pressed=true]'):book.querySelector('summary')
    focus.focus({preventScroll:true})
    if(!book.open)book.scrollIntoView({block:'nearest'})
    return
  }
  if(d.shareTime){
    const link=raceLink(location.href,path.id,node.id,d.shareTime)
    const field=el.nextElementSibling
    field.value=link
    field.hidden=false
    field.select()
    el.textContent='Copy the selected link'
    navigator.clipboard?.writeText(link).then(()=>{
      el.textContent='Challenge link copied'
    }).catch(()=>{})
    return
  }
  if(d.quick||d.timed){
    training(path.nodes.find(n=>n.id===(d.quick||d.timed)),d.timed?'timed':'quick',!dialog.open,Number(d.target)||0)
    return
  }
  if(d.page){
    screen=d.page;render(screen==='map'?'tier':false);route(true);window.scrollTo(0,0)
    if(el.classList.contains('medals'))document.querySelector('#study-badges').scrollIntoView()
    else header.querySelector('nav [aria-current]').focus({preventScroll:true})
  }
  for(const k of ['path','view','tier','node','part','side','fly']){
    if(d[k]===undefined)continue
    if(k==='path')select(data.paths.find(s=>s.id===d.path))
    if(k==='view')list=d.view==='list'
    if(k==='tier'||k==='fly')node=pick(path.nodes.filter(n=>n.level===levels()[+d[k]]))
    if(k==='node')node=pick(path.nodes.filter(n=>n.module===d.node))
    if(k==='part'||k==='side')node=path.nodes.find(n=>n.id===d[k])
    render(['path','tier','fly'].includes(k)?'tier':k==='node'||k==='side',k);route(k==='path')
    const nextControl=k==='tier'?'.tier summary':`[data-${k}="${d[k]}"]`
    if(k!=='path')app.querySelector(nextControl)?.focus({preventScroll:true})
    if(k==='node'&&list&&matchMedia('(max-width: 860px)').matches)app.querySelector('aside').scrollIntoView({block:'start'})
  }
  if('learned' in d){
    const card=el.closest('.guide'),fold=card.closest('details')
    if(fold)fold.open=false
    else{
      card.hidden=true
      const next=dialog.querySelector('.challenge')
      next.hidden=false
      next.querySelector('[data-predict]').focus()
    }
  }
  if('brief' in d)briefing(el)
  if('expand' in d){
    const stagePanel=el.closest('.stage')
    const expanded=stagePanel.classList.toggle('expanded')
    focusSurface(expanded?stagePanel:null)
    // Keep keyboard focus in the enlarged figure without remounting its controls.
    const scope=dialog.open?dialog:document.body
    let child=stagePanel
    while(child!==scope){
      for(const sibling of child.parentElement.children){
        if(sibling!==child)sibling.inert=expanded
      }
      child=child.parentElement
    }
    el.title=expanded?'Exit expanded view':'Expand sandbox'
    el.setAttribute('aria-label',el.title)
    el.innerHTML=icon(expanded?'x':'fullscreen',17)
    el.focus({preventScroll:true})
  }
  if(d.step!==undefined){
    dialog.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(el===b)))
    dialog.querySelector('.note').textContent=[...node.points,node.example][+d.step]
  }
  if(d.open){
    start(path.nodes.find(n=>n.id===d.open))
  }
  for(const key of ['predict','case','answer','alternative'])if(d[key]!==undefined)respond(el,key)
  switch(d.action){
    case 'skip-tour':
      world.set('date.onboarding',dayNumber())
      el.closest('[data-tour]')?.remove()
      app.querySelector('[data-open]')?.focus({preventScroll:true})
      break
    case 'alternative':if(stage==='explain')alternative();break
    case 'next-quest':{
      const next=nextQuest(data,world,done,path)
      if(!next)return leave(true)
      dialog.close();dialog.replaceChildren()
      screen='map'
      select(next.path,next.n)
      render('tier');route()
      start(next.n,true,undefined,true)
      break
    }
    case 'profile':panel.show();break
    case 'reset':panel.show(true);break
    case 'erase':if(!panel.signedIn())advance(0,true);break
    case 'close':leave();break
    case 'home':leave(true);break
    case 'practice':practice();break
    case 'case':challenge();break
    case 'quiz':quiz();break
    case 'retry':restart();if(stage)predict();break
    case 'restart':if(!solo)restart();if(stage)practice();break
    case 'resume':screen='map';node=current(path);render();start(node);break
  }
})
async function briefing(button){
  if(needsContent(node)){
    const lesson=node,label=button.querySelector('span')
    button.disabled=true
    label.textContent='Loading briefing…'
    try{await loadContent(lesson)}
    catch{label.textContent='Retry briefing';return}
    finally{button.disabled=false}
    if(!button.isConnected||lesson!==node)return
  }
  const parent=button.closest('.quest,.mission-layout aside')
  const old=parent.querySelector('.briefing')
  button.setAttribute('aria-expanded',String(!old))
  button.querySelector('span').textContent=old?'Watch Visual Briefing':'Close briefing'
  if(old){old.remove();button.focus({preventScroll:true});return}
  const drawer=document.createElement('section')
  drawer.className='briefing'
  drawer.innerHTML=`<div><strong>${esc(node.title)}</strong><button class="tool" aria-label="Close briefing">${icon('x',18)}</button></div>
    ${['music','workshop','experiment','applied'].includes(node.drill?.kind)?
      '<div class="score-guide">'+[...node.points,node.example].map((t,i)=>'<p><b>'+node.route[i]+'</b> '+esc(t)+'</p>').join('')+'</div>':
      `<video src="./briefings/${node.id}.webm" muted controls playsinline loop ${reduced()?'':'autoplay'} aria-label="${esc(node.title)} visual briefing"></video>`}
    <details><summary>Read briefing</summary>${[...node.points,node.example].map(t=>`<p>${esc(t)}</p>`).join('')}</details>`
  drawer.querySelector('button').onclick=()=>briefing(button)
  parent.querySelector('.stage').after(drawer)
  drawer.querySelector('button').focus({preventScroll:true})
  drawer.scrollIntoView({block:'nearest',behavior:reduced()?'instant':'smooth'})
}
function dismiss(){
  const scope=dialog.open?dialog:app
  const close=scope.querySelector('.expanded [data-expand]')||scope.querySelector('.briefing button')
  if(close)close.click()
  else if(dialog.open)leave()
  else if(app.querySelector('.tier[open]'))app.querySelector('.tier').open=false
  else if(compactLabs.matches&&app.querySelector('.lab-book[open]'))app.querySelector('.lab-book').open=false
}
dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
document.addEventListener('click',e=>{
  if(!e.target.closest('.tier'))app.querySelector('.tier[open]')?.removeAttribute('open')
})
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||mapBusy())return
  if(e.key==='Escape'&&!dialog.open){
    if(screen==='garden')app.querySelector('.plant-card:not([hidden]) [data-zen=close]')?.click()
    else dismiss()
    return
  }
  if(e.target.closest('.grove'))return
  if(!data||e.target.matches('input,textarea,select,video,[contenteditable]')||studioShortcut(e)||app.querySelector('.expanded,.tier[open]'))return
  const direction={w:'up',a:'left',s:'down',d:'right',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right'}[e.key.toLowerCase()]
  if(dialog.open||screen!=='map'){
    if(!direction)return
    const region=dialog.open?dialog:app
    const buttons=[...region.querySelectorAll('button:enabled,summary,input')].filter(el=>el.getClientRects().length&&!el.closest('[inert]'))
    if(!buttons.length)return
    e.preventDefault()
    const active=buttons.indexOf(e.target)
    const backward=['up','left'].includes(direction)
    let next=buttons[active<0?0:(active+(backward?-1:1)+buttons.length)%buttons.length]
    const item=e.target.closest('.lab-choice,.collectible')
    if(item&&['up','down'].includes(direction)){
      const siblings=[...item.parentNode.children]
      const columns=getComputedStyle(item.parentNode).gridTemplateColumns.split(' ').length
      const other=siblings[siblings.indexOf(item)+(backward?-columns:columns)]
      if(other)next=other.matches('button')?other:other.querySelector('button')
    }
    next.focus();return
  }
  if(e.key==='Enter'&&(e.target===document.body||e.target.matches('.node'))){
    e.preventDefault()
    if(e.target.matches('.node')&&e.target.dataset.node!==node.module){
      node=pick(path.nodes.filter(n=>n.module===e.target.dataset.node))
      render(true,'node')
    }
    start(node);return
  }
  if(!direction)return
  e.preventDefault()
  const index=path.modules.indexOf(group(node))
  const next=path.modules[index+(['down','right'].includes(direction)?1:-1)]
  if(!next)return
  node=pick(members(next));render(true,'node');route()
  app.querySelector('.node[aria-pressed=true]')?.focus({preventScroll:true})
})
const compactLabs=matchMedia('(width < 768px), (pointer: coarse) and (max-width: 1280px)')
// Dismiss an open sheet before a tap can activate the controls behind it.
document.addEventListener('click',e=>{
  if(!compactLabs.matches||dialog.open||!e.detail)return
  const sheet=app.querySelector('.tier[open],.lab-book[open]')
  if(!sheet||sheet.contains(e.target))return
  sheet.open=false
  sheet.querySelector('summary').focus({preventScroll:true})
  e.preventDefault()
  e.stopPropagation()
},true)
compactLabs.addEventListener('change',e=>{
  const book=app.querySelector('.lab-book')
  if(book)book.open=!e.matches
})

async function boot(){
  const splash=document.getElementById('boot')
  splash.dataset.stage='course'
  data=await loadCourse()
  splash.dataset.stage='map'
  splash.querySelector('span').textContent='Preparing your journey…'
  for(const s of data.paths)s.color=s.ink=colors[s.id]
  try{storage=localStorage}catch{}
  store=journal(data,storage)
  p=store.current
  world=journal4(storage,diff=>{if(diff&&!dialog.open)render();panel?.status()})
  world.switchTo(null,store.epoch)
  window.addEventListener('storage',e=>world.storageEvent(e))
  window.addEventListener('online',world.refresh)
  window.addEventListener('focus',world.refresh)
  panel=profilePanel({generation,advance,settled:()=>{incomingGuest=null},world,view,dialog,modal,data,read:()=>p,apply,switchUser,hasStorage:()=>store.available})
  panel.start()
  loadRoute()
  window.addEventListener('hashchange',loadRoute)
  window.addEventListener('storage',e=>{if(e.key===null||e.key===RESET||e.key?.startsWith(ROOT))sync()})
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
  await app.querySelector('.map-window')?.mapReady
  // Wait for the first usable map. Unsupported browsers, private storage
  // limits and interrupted downloads must never hold up the boot screen.
  watchUpdates(()=>store.available&&!dialog.open&&!stage&&!solo)
  splash.dataset.stage='ready'
  splash.style.pointerEvents='none'
  if(reduced()||!splash.animate)splash.remove()
  else{
    // Do not hold up input or impose a minimum loading time.
    const fade=splash.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-in',fill:'forwards'})
    fade.onfinish=fade.oncancel=()=>splash.remove()
  }
}
boot().catch(err=>{
  console.error(err)
  document.getElementById('boot').dataset.stage='error'
})
