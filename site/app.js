import { exercise } from './exercises.js'
import { accessible,progress } from './core.js'
import {profilePanel} from './profile.js'
import {SUPABASE_URL} from './config.js'
import {journal,moveGuest,ROOT,RESET,TRACK} from './storage.js'
import {prepare,layout,total} from './course.js'
import {assessment} from './assessment.js'
import {escapeText} from './widgets.js'
import { icon,badge,avatar,skyline } from './art.js'
import { mount } from './widgets.js'
import { security } from './security.js'
import { network } from './network.js'
import { trading } from './trading.js'
import { ai } from './ai.js'
const labs={...security,...network,...trading,...ai}
const header=document.querySelector('#header'),app=document.querySelector('#app'),dialog=document.querySelector('dialog')
let panel,storage,activeUser=null,misses=0
let data,p,path,node,screen='map',list=false,store,attempt,stage='',labPassed=false,casePassed=false,trial,practiceOnly=false
const all=()=>data.paths.flatMap(s=>s.nodes)
const done=n=>p.done.includes(n.id)
const current=s=>s.nodes.find(n=>!done(n))||s.nodes.at(-1)
const locked=n=>!accessible(n,p.done)
const group=n=>path.modules.find(m=>m.id===n.module)
const members=m=>path.nodes.filter(n=>n.module===m.id)
const complete=m=>m.lessons.every(done)
const tags=n=>n.certifications?.length?`<div class="certs" aria-label="Certification topics">${n.certifications.map(x=>`<span>${x}${data.retired?.includes(x)?' · retired':''}</span>`).join('')}</div>`:''
const levels=()=>data.levels.filter(l=>path.modules.some(m=>m.level===l))
const pick=ns=>ns.find(n=>!done(n))||ns[0]
const number=n=>String(n).padStart(2,'0')
const theme=s=>`--accent:${s.color};--ink:${s.ink}`
const meter=(a,b)=>`<div class="meter" role="progressbar" aria-label="Progress" aria-valuenow="${a}" aria-valuemin="0" aria-valuemax="${b}"><i style="width:${100*a/b}%"></i></div>`
const level=n=>`<span class="pill ${n.level}">${n.level}</span>`
const meta=n=>`<div class="meta flex items-center gap-4"><span>${icon('clock',16)} ${n.minutes} min</span><span class="xp">${icon('bolt',16,true)} +${n.xp} XP</span></div>`
function select(s,n=current(s)){
  path=s;node=n;p.last=s.id
  try{localStorage.setItem(TRACK,s.id)}catch{}
  document.documentElement.style.cssText=theme(s)
}
function render(){
  const {xp,streak,level:l,remaining}=progress(data,p)
  const tabs=[['map','Roadmaps'],['flask','Labs'],['trophy','Achievements']]
  header.innerHTML=`<div class="wrap top flex items-center justify-between">
    <button class="brand" data-page="map"><img src="./mark.svg" alt="" width="35" height="35">Skillgrid</button>
    <nav aria-label="Main">${tabs.map(([id,t])=>`<button data-page="${id}" ${screen===id?'aria-current="page"':''}>${icon(id,19)}${t}</button>`).join('')}</nav>
    <div class="stats flex items-center gap-4"><span title="Complete a challenge each day to keep your streak">${icon('flame',20,true)}${streak} <em>day${streak===1?'':'s'}</em></span>
    <span class="xp">${icon('bolt',18,true)}${xp} XP</span>
    <button data-action="profile" class="profile" aria-label="Profile / Sync">${avatar()}${icon('down',16)}</button></div></div>`
  panel.status()
  const [title,sub]={
    map:['Learning paths','Choose a path and complete challenges to unlock new skills.'],
    flask:['Practice labs','Try any lab. Complete the prerequisites to earn XP.'],
    trophy:['Achievements','Earn badges by completing lessons and building a daily streak.']
  }[screen]
  document.title=`${title} • Skillgrid`
  app.innerHTML=`<div class="intro flex items-center justify-between"><div><h1>${title}</h1><p>${sub}</p></div>
    <button class="level" data-action="profile"><span class="hex">${l}</span>
    <span class="lv-track"><span>Level ${l}<small>${remaining} / ${data.xpPerLevel} XP</small></span>${meter(remaining,data.xpPerLevel)}</span></button></div>
    ${store.available?'':'<p role="status">Storage unavailable. Progress lasts until this tab reloads.</p>'}
    ${screen==='trophy'?awards():cards()+stages()+(screen==='map'?roadmap():directory())}`
}
function cards(){
  return `<section class="paths" aria-label="Learning paths">${data.paths.map(s=>{
    const count=s.modules.filter(complete).length
    return `<button style="${theme(s)}" class="path" data-path="${s.id}" aria-pressed="${s===path}">
      <strong>${s.title}</strong><small>${count} / ${s.modules.length} modules</small>${meter(count,s.modules.length)}${badge(s.id)}</button>`
  }).join('')}</section>`
}
function treeNode(m,pos){
  const n=pick(members(m)),state=complete(m)?'done':locked(n)?'locked':'ready'
  return `<button class="node ${state}" data-node="${m.id}" style="--col:${pos.col};--row:${pos.row}" aria-pressed="${m.id===node.module}" aria-label="${m.title}, ${state}">
    ${!list && state==='ready'?`<span class="start">${m!==path.modules[0]?'Up next':'Start here'}</span>`:''}
    <span class="orb">${icon(m.icon,list?21:30)}${state==='ready'?'':`<i>${icon(state==='done'?'check':'lock',13)}</i>`}</span>
    <span class="node-name">${m.title}</span>${list?level(m)+icon('arrow',17):''}</button>`
}
function stages(){
  return `<section class="stages" style="--tiers:${levels().length}" aria-label="Lesson levels">${levels().map((l,i)=>{
    const ns=path.modules.filter(m=>m.level===l),count=ns.filter(complete).length
    return `<button data-tier="${i}" aria-pressed="${node.level===l}"><span>${count===ns.length?icon('check',17):number(i+1)}</span>
      <strong>${l}</strong><small>${count} / ${ns.length}</small></button>`
  }).join('')}</section>`
}
function roadmap(){
  const active=path.modules.filter(m=>m.level===node.level)
  const {rows,cols,positions}=layout(active.length)
  return `<div class="workspace"><section class="panel tree">
    <div class="tree-head flex items-center justify-between"><h2>${icon('network',22)} Skill tree</h2>
    <div class="switch" aria-label="View">${[['map','Map'],['list','List']].map(([id,l],i)=>`<button data-view="${id}" aria-pressed="${list===!!i}">${icon(id,16)} ${l}</button>`).join('')}</div></div>
    <div class="${list?'listing':'canvas'}" style="--rows:${rows};--cols:${cols}">
    ${list?'':`<svg viewBox="0 0 600 320" preserveAspectRatio="none" aria-hidden="true" class="route">
      ${positions.slice(1).map(({x,y},i)=>{
        const a=positions[i]
        const d=a.y===y?`M${a.x} ${a.y}H${x}`:`M${a.x} ${a.y}H${x>300?596:4}V${y}H${x}`
        return `<path d="${d}" class="${complete(active[i])?'passed':''}" vector-effect="non-scaling-stroke"/>`
      }).join('')}</svg>`}
    ${active.map((m,i)=>treeNode(m,positions[i])).join('')}</div>
    <div class="legend">${[['ready','Available'],['done','Completed'],['locked','Locked']].map(([c,t])=>`<span><i class="${c}"></i>${t}</span>`).join('')}</div></section>
    <aside class="panel detail" aria-live="polite">${detail()}</aside></div>`
}
function detail(){
  const m=group(node),ns=members(m),i=path.modules.indexOf(m)
  return `${skyline(path.id)}<div class="details"><div class="eyeline"><span>Module ${number(i+1)} / ${path.modules.length}</span>${level(node)}</div>
    <h2>${m.topic||m.title}</h2>${tags(node)}
    ${ns.length>1?`<div class="parts">${ns.map(n=>`<button data-part="${n.id}" aria-pressed="${node===n}">${icon(done(n)?'check':locked(n)?'lock':'right',14)} ${n.title}</button>`).join('')}</div>`:''}<p>${node.summary}</p>${meta(node)}
    ${locked(node)?`<small class="prereq">${icon('lock',14)} Next required lesson · ${current(path).title}</small>`:''}
    <button class="primary" data-open="${node.id}">${done(node)?'Review lesson':locked(node)?'Practice only':p.checkpoints[node.id]?'Resume quiz':'Start lesson'} ${icon('right',19)}</button></div>`
}
function directory(){
  return `<section class="directory" aria-label="${path.title} labs">${path.nodes.filter(n=>n.level===node.level).map(n=>`<button class="panel labcard" data-open="${n.id}">
    <span class="eyeline">${icon(n.icon,25)}${level(n)}</span><strong>${n.title}</strong><small>${group(n).title}</small><p>${n.task}</p>
    <span class="go">${locked(n)?'Practice only':done(n)?'Review lab':'Open lab'} ${icon('right',17)}</span></button>`).join('')}</section>`
}
function awards(){
  const rows=[
    ['First steps','Complete your first lesson.',p.done.length>0,'bolt'],
    ['On a roll','Practice on three consecutive days.',p.days.some(d=>p.days.includes(d-1)&&p.days.includes(d-2)),'flame'],
    ['Explorer','Finish a lesson in every path.',data.paths.every(s=>s.nodes.some(done)),'map'],
    ...data.paths.map(s=>[s.title,`Complete all ${s.modules.length} modules · ${total(s.nodes)} XP.`,s.nodes.every(done),s.icon]),
    ['Grid master',`Finish all ${all().length} lessons · ${total(all())} XP.`,all().every(done),'trophy']]
  return `<section class="directory" aria-label="Badges">${rows.map(([title,sub,yes,id])=>`<article class="panel award ${yes?'earned':''}">${icon(id,30)}<h2>${title}</h2><p>${sub}</p><small>${icon(yes?'check':'lock',14)} ${yes?'Earned':'Locked'}</small></article>`).join('')}</section>`
}
function modal(title,inner){
  dialog.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${title}</h2><button data-action="close" aria-label="Close">${icon('x',22)}</button></div>${inner}`
  if(!dialog.open)dialog.showModal()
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
function switchUser(id){
  const previous=store,guest=!activeUser
  activeUser=id||null
  store=journal(data,storage,undefined,id?SUPABASE_URL+'.'+id:'')
  p=guest&&id?moveGuest(previous,store):store.read()
  if(dialog.open)dialog.close()
  stage='';labPassed=casePassed=false
  // Preserve direct lesson links on session restoration, but recheck access.
  if(location.hash.split('/').length===3)loadRoute()
  else{select(path);render();route()}
}
function phase(active){
  return `<div class="phase">${['Predict','Practice','Apply'].map((l,i)=>`<span class="${active===i?'here':i<active?'past':''}">${active>i?icon('check',15):i+1} ${l}</span>`).join('')}</div>`
}
const url=()=>`#/${path.id}${stage?'/'+node.id:screen==='flask'?'/labs':screen==='trophy'?'/badges':''}`
function route(push=false){
  window.history[push?'pushState':'replaceState']({stage,screen,list,selected:node.id},'',url())
}
function loadRoute(){
  if(dialog.open)dialog.close()
  const [,id,part,extra]=window.location.hash.split('/')
  let last
  try{last=localStorage.getItem(TRACK)}catch{}
  const s=data.paths.find(x=>x.id===(id||last))||data.paths[0]
  const found=!extra&&s.id===id&&(s.nodes.find(x=>x.id===part)||pick(s.nodes.filter(x=>x.module===part)))
  const history=window.history.state||{}
  const selected=s.nodes.find(x=>x.id===history.selected)
  select(s,found||selected||current(s))
  screen=part==='labs'||(found&&history.screen==='flask')?'flask':part==='badges'?'trophy':'map'
  list=!!history.list;stage=''
  render()
  if(found)start(found,false,history.stage)
  else route()
}
function leave(home=false){
  if(home){screen='map';node=current(path)}
  stage='';labPassed=casePassed=false
  dialog.close();render();route()
  ;(app.querySelector(`[data-open="${node.id}"]`)||app.querySelector(`[data-node="${node.module}"]`))?.focus({preventScroll:true})
}
function sync(){
  const previous=store.epoch
  p=store.read()
  p.last=path.id
  if(previous!==store.epoch){leave(true);return}
  if(!dialog.open && done(node))node=current(path)
  render();panel.update()
}
function restart(){
  misses=0
  labPassed=casePassed=false
  if(!practiceOnly&&!locked(node)&&!store.save(node,0,attempt)){sync();return}
  p=store.read()
  p.last=path.id
  const next=dialog.querySelector('#continue')
  if(next)next.innerHTML='<button class="primary" disabled>Complete the lab to continue</button>'
}
function start(n,push=true,restoreStage){
  node=n
  attempt=store.epoch
  misses=p.misses[n.id]||0
  practiceOnly=locked(n)
  labPassed=casePassed=false
  stage='predict'
  route(push)
  if(!practiceOnly&&p.checkpoints[n.id]){
    labPassed=casePassed=true
    quiz()
  }else if(['practice','case','quiz'].includes(restoreStage))practice()
  else predict()
}
function options(q,key){
  return `<div class="stack answers">${q.choices.map((choice,i)=>`<button class="chip" data-${key}="${i}">${String.fromCharCode(65+i)} · ${escapeText(choice)}</button>`).join('')}</div><p role="status"></p>`
}
function predict(){
  const n=node,q=n.quizzes[0]
  stage='predict';route()
  modal(n.title,`<div class="modal-body">${phase(0)}
    <div class="walk"><svg viewBox="0 0 300 10" preserveAspectRatio="none" aria-hidden="true"><path d="M50 5H250" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 4"/></svg>
      ${n.route.map((label,i)=>`<button data-step="${i}" aria-pressed="false"><span>${icon([n.icon,path.icon,'book'][i],23)}</span>${label}</button>`).join('')}
    </div>
    <p class="note" aria-live="polite">Explore the three stops or predict now.</p>
    <h3>${q.question}</h3>${options(q,'predict')}
    <div id="continue"></div>${tags(n)}</div>`)
}
function practice(){
  const n=node
  stage='practice';route()
  labPassed=casePassed=false
  modal(n.title,`<div class="modal-body">${phase(1)}
    <section class="task"><h3>${icon('flask',18)} ${practiceOnly?'Practice only':'Lab challenge'}</h3><p>${n.task}</p>
    ${path.id==='trade'?'<small>Simulated prices. No real orders.</small>':''}
    <details class="hint"><summary>Worked example</summary><p>${n.example}</p></details>
    <div id="lab"></div></section>
    <div id="continue" aria-live="polite"><button class="primary" disabled>Complete the lab to continue</button></div>
    <button class="text-link" data-action="restart">Restart exercise</button></div>`)
  const next=dialog.querySelector('#continue')
  mount(dialog.querySelector('#lab'),n.drill?exercise(n):labs[n.lab],()=>{
    if(labPassed)return
    labPassed=true
    next.innerHTML=practiceOnly||locked(n)?`<p>Practice complete. Finish ${current(path).title} to earn XP in order.</p><button class="primary" data-action="resume">Next required lesson</button>`:
      '<button class="primary" data-action="case">Try an unseen case →</button>'
  },restart)
}
function challenge(){
  if(!labPassed||practiceOnly||locked(node)||stage!=='practice')return
  const settings=Object.fromEntries([...dialog.querySelectorAll('input[type=range]')].map(el=>[el.dataset.field,+el.value]))
  let variant=Math.floor(Math.random()*node.transfer.cases.length)
  try{
    const key='skillgrid.variant.'+node.id,old=sessionStorage.getItem(key)
    if(old!==null)variant=(Number(old)+1)%node.transfer.cases.length
    sessionStorage.setItem(key,String(variant))
  }catch{}
  trial=assessment(node,variant,Math.random()<.5,settings)
  stage='case';route()
  modal(node.title,`<div class="modal-body">${phase(2)}<small>New case</small><div class="scenario">${escapeText(trial.prompt)}</div><h3>${trial.task}</h3>${options(trial,'case')}<div id="continue"></div><button class="text-link" data-action="retry">Start over</button></div>`)
}
function quiz(){
  if(!casePassed||!labPassed||practiceOnly||locked(node))return
  const q=node.quizzes[1]
  stage='quiz';route()
  modal(node.title,`<div class="modal-body">${phase(2)}<small>Knowledge check</small><h3>${q.question}</h3>${options(q,'answer')}
    <details class="hint"><summary>Lesson notes</summary><ul>${node.points.map(t=>`<li>${t}</li>`).join('')}</ul></details>
    <button class="text-link" data-action="retry">Start over</button></div>`)
}
function respond(el,key){
  const prediction=key==='predict',applied=key==='case'
  if((prediction?'predict':applied?'case':'quiz')!==stage)return
  if(!prediction&&(!labPassed||practiceOnly||locked(node)||(!applied&&!casePassed)))return
  const q=applied?trial:node.quizzes[prediction?0:1]
  const i=+el.dataset[key],status=dialog.querySelector('[role=status]')
  if(i!==q.answer){
    if(prediction)misses|=1
    if(key==='answer'){
      misses|=2
      if(!store.save(node,1,attempt,misses)){sync();return}
      p=store.read();p.last=path.id;panel.pending()
    }
    el.disabled=true
    status.textContent=applied?q.hint:q.hints[i]
    dialog.querySelector('.answers button:enabled')?.focus()
    return
  }
  if(prediction||applied){
    if(applied){
      if(!store.save(node,1,attempt,misses)){sync();return}
      p=store.read();p.last=path.id;panel.pending()
      casePassed=true
    }
    dialog.querySelectorAll('.answers button').forEach(b=>b.disabled=true)
    el.classList.add('correct')
    status.textContent=applied?q.why:q.explanation
    dialog.querySelector('#continue').innerHTML=prediction?'<button class="primary" data-action="practice">Start exercise →</button>':'<button class="primary" data-action="quiz">Take quiz →</button>'
    dialog.querySelector('#continue button').focus()
    return
  }
  const review=done(node)
  if(!store.save(node,'finish',attempt,misses)){sync();return}
  p=store.read();p.last=path.id;panel.pending()
  const last=path.nodes.every(done)
  stage='';labPassed=casePassed=false;route();render()
  modal(review?'Review complete':'Lesson complete',`<div class="modal-body result">${badge(path.id)}
    <h2>${review?'Correct!':'+'+node.xp+' XP'}</h2><p>${q.explanation}</p>
    <small>Best quiz score · ${p.scores[node.id]} / 2</small>
    <p>${last?path.title+' path complete!':'Up next · '+current(path).title}</p>
    ${last?'':'<button class="primary" data-action="resume">Next lesson →</button>'}
    <button class="chip" data-action="home">Back to roadmap</button></div>`)
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el||!data||el.disabled||!el.isConnected)return
  const d=el.dataset
  if(d.page){screen=d.page;render();route(true);window.scrollTo(0,0)}
  for(const k of ['path','view','tier','node','part']){
    if(d[k]===undefined)continue
    if(k==='path')select(data.paths.find(s=>s.id===d.path))
    if(k==='view')list=d.view==='list'
    if(k==='tier')node=pick(path.nodes.filter(n=>n.level===levels()[+d.tier]))
    if(k==='node')node=pick(path.nodes.filter(n=>n.module===d.node))
    if(k==='part')node=path.nodes.find(n=>n.id===d.part)
    render();route(k==='path')
    app.querySelector(`[data-${k}="${d[k]}"]`)?.focus({preventScroll:true})
    if(k==='node'&&matchMedia('(max-width: 850px)').matches)app.querySelector('aside').scrollIntoView({block:'nearest'})
  }
  if(d.step!==undefined){
    dialog.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(el===b)))
    dialog.querySelector('.note').textContent=[...node.points,node.example][+d.step]
  }
  if(d.open)start(path.nodes.find(n=>n.id===d.open))
  for(const key of ['predict','case','answer'])if(d[key]!==undefined)respond(el,key)
  switch(d.action){
    case 'profile':panel.show();break
    case 'reset':panel.show(true);break
    case 'erase':if(panel.signedIn())break;p=store.reset();select(data.paths[0]);leave(true);break
    case 'close':leave();break
    case 'home':leave(true);break
    case 'practice':practice();break
    case 'case':challenge();break
    case 'quiz':quiz();break
    case 'retry':restart();if(stage)predict();break
    case 'restart':restart();if(stage)practice();break
    case 'resume':screen='map';node=current(path);render();start(node);break
  }
})
dialog.addEventListener('cancel',e=>{e.preventDefault();leave()})
async function boot(){
  const response=await fetch('./data/roadmap.json')
  if(!response.ok)throw new Error('Missing roadmap')
  data=prepare(await response.json())
  try{storage=localStorage}catch{}
  store=journal(data,storage)
  p=store.read()
  panel=profilePanel({dialog,modal,data,read:()=>p,apply,switchUser,hasStorage:()=>store.available})
  panel.start()
  loadRoute()
  window.addEventListener('hashchange',loadRoute)
  window.addEventListener('storage',e=>{if(e.key===null||e.key===RESET||e.key?.startsWith(ROOT))sync()})
  window.addEventListener('pageshow',e=>{if(e.persisted)sync()})
}
boot().catch(err=>{console.error(err);app.innerHTML='<h1>Could not load learning paths</h1><p>Serve the site over HTTP and check that data/roadmap.json is available.</p>'})
