import { exercise } from './exercises.js'
import { STORE,restore,accessible,finish,progress } from './core.js'
import { icon,badge,avatar,skyline } from './art.js'
import { mount } from './widgets.js'
import { security } from './security.js'
import { network } from './network.js'
import { trading } from './trading.js'
import { ai } from './ai.js'
const labs={...security,...network,...trading,...ai}
const header=document.querySelector('#header'),app=document.querySelector('#app'),dialog=document.querySelector('dialog')
let data,p,path,node,screen='map',list=false,local=true,origin
const all=()=>data.paths.flatMap(s=>s.nodes)
const done=n=>p.done.includes(n.id)
const current=s=>s.nodes.find(n=>!done(n))||s.nodes.at(-1)
const locked=n=>!accessible(n,p.done)
const number=n=>String(n).padStart(2,'0')
const theme=s=>`--accent:${s.color};--ink:${s.ink}`
const meter=(a,b)=>`<div class="meter" role="progressbar" aria-label="Progress" aria-valuenow="${a}" aria-valuemin="0" aria-valuemax="${b}"><i style="width:${100*a/b}%"></i></div>`
const level=n=>`<span class="pill ${n.level}">${n.level}</span>`
const meta=n=>`<div class="meta flex items-center gap-4"><span>${icon('clock',16)} ${n.minutes} min</span><span class="xp">${icon('bolt',16,true)} +${n.xp} XP</span></div>`
function persist(){
  try {localStorage.setItem(STORE,JSON.stringify(p));local=true} catch {local=false}
}
function select(s,n=current(s)){
  path=s;node=n;p.last=s.id
  persist()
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
    <button data-action="profile" class="profile" aria-label="Progress and settings">${avatar()}${icon('down',16)}</button></div></div>`
  const [title,sub]={
    map:['Learning paths','Choose a path and complete challenges to unlock new skills.'],
    flask:['Practice labs','Try any lab. Complete the prerequisites to earn XP.'],
    trophy:['Achievements','Earn badges by completing lessons and building a daily streak.']
  }[screen]
  document.title=`${title} • Skillgrid`
  app.innerHTML=`<div class="intro flex items-center justify-between"><div><h1>${title}</h1><p>${sub}</p></div>
    <button class="level" data-action="profile"><span class="hex">${l}</span>
    <span class="lv-track"><span>Level ${l}<small>${remaining} / ${data.xpPerLevel} XP</small></span>${meter(remaining,data.xpPerLevel)}</span></button></div>
    ${local?'':'<p role="status">Storage unavailable. Progress lasts until this tab reloads.</p>'}
    ${screen==='trophy'?awards():cards()+stages()+(screen==='map'?roadmap():directory())}`
}
function cards(){
  return `<section class="paths" aria-label="Learning paths">${data.paths.map(s=>{
    const count=s.nodes.filter(done).length
    return `<button style="${theme(s)}" class="path" data-path="${s.id}" aria-pressed="${s===path}">
      <strong>${s.title}</strong><small>${count} / ${s.nodes.length} lessons</small>${meter(count,s.nodes.length)}${badge(s.id)}</button>`
  }).join('')}</section>`
}
function treeNode(n,i){
  const state=done(n)?'done':locked(n)?'locked':'ready'
  return `<button class="node ${state}" data-node="${n.id}" style="--col:${i<3?i+1:6-i};--row:${i<3?1:2}" aria-pressed="${n===node}" aria-label="${n.title}, ${state}">
    ${!list && state==='ready'?`<span class="start">${n!==path.nodes[0]?'Up next':'Start here'}</span>`:''}
    <span class="orb">${icon(n.icon,list?21:30)}${state==='ready'?'':`<i>${icon(done(n)?'check':'lock',13)}</i>`}</span>
    <span class="node-name">${n.title}</span>${list?level(n)+icon('arrow',17):''}</button>`
}
const chapter=(s,level)=>s.nodes.filter(n=>n.level===level)
function stages(){
  return `<section class="stages" aria-label="Lesson levels">${data.levels.map((l,i)=>{
    const ns=chapter(path,l),count=ns.filter(done).length
    return `<button data-tier="${i}" aria-pressed="${node.level===l}"><span>${count===ns.length?icon('check',17):number(i+1)}</span>
      <strong>${l}</strong><small>${count} / ${ns.length}</small></button>`
  }).join('')}</section>`
}
function roadmap(){
  const active=chapter(path,node.level)
  return `<div class="workspace"><section class="panel tree">
    <div class="tree-head flex items-center justify-between"><h2>${icon('network',22)} Skill tree</h2>
    <div class="switch" aria-label="View">${[['map','Map'],['list','List']].map(([id,l],i)=>`<button data-view="${id}" aria-pressed="${list===!!i}">${icon(id,16)} ${l}</button>`).join('')}</div></div>
    <div class="${list?'listing':'canvas'}">
    ${list?'':`<svg viewBox="0 0 600 320" preserveAspectRatio="none" aria-hidden="true" class="route">
      ${['M100 80H300','M300 80H500','M500 80H546Q575 80 575 110V210Q575 240 546 240H500','M500 240H300','M300 240H100'].map((d,i)=>`<path d="${d}" class="${active.slice(0,i+1).every(done)?'passed':''}" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`}
    ${active.map(treeNode).join('')}</div>
    <div class="legend">${[['ready','Available'],['done','Completed'],['locked','Locked']].map(([c,t])=>`<span><i class="${c}"></i>${t}</span>`).join('')}</div></section>
    <aside class="panel detail" aria-live="polite">${detail()}</aside></div>`
}
function detail(){
  const i=path.nodes.indexOf(node)
  return `${skyline(path.id)}<div class="details"><div class="eyeline"><span>Lesson ${number(i+1)} / ${path.nodes.length}</span>${level(node)}</div>
    <h2>${node.title}</h2><p>${node.summary}</p>${meta(node)}
    ${locked(node)?`<small class="prereq">${icon('lock',14)} Next required lesson · ${current(path).title}</small>`:''}
    <button class="primary" data-open="${node.id}">${done(node)?'Review lesson':locked(node)?'Practice only':p.checkpoints[node.id]?'Resume quiz':'Start lesson'} ${icon('right',19)}</button></div>`
}
function directory(){
  return `<section class="directory" aria-label="${path.title} labs">${chapter(path,node.level).map(n=>`<button class="panel labcard" data-open="${n.id}">
    <span class="eyeline">${icon(n.icon,25)}${level(n)}</span><strong>${n.title}</strong><p>${n.task}</p>
    <span class="go">${locked(n)?'Practice only':done(n)?'Review lab':'Open lab'} ${icon('right',17)}</span></button>`).join('')}</section>`
}
function awards(){
  const rows=[
    ['First steps','Complete your first lesson.',p.done.length>0,'bolt'],
    ['On a roll','Practice on three consecutive days.',p.days.some(d=>p.days.includes(d-1)&&p.days.includes(d-2)),'flame'],
    ['Explorer','Finish a lesson in every path.',data.paths.every(s=>s.nodes.some(done)),'map'],
    ...data.paths.map(s=>[s.title,'Complete all 18 lessons.',s.nodes.every(done),s.icon]),
    ['Grid master','Complete all 72 lessons.',all().every(done),'trophy']]
  return `<section class="directory" aria-label="Badges">${rows.map(([title,sub,yes,id])=>`<article class="panel award ${yes?'earned':''}">${icon(id,30)}<h2>${title}</h2><p>${sub}</p><small>${icon(yes?'check':'lock',14)} ${yes?'Earned':'Locked'}</small></article>`).join('')}</section>`
}
function modal(title,inner){
  dialog.innerHTML=`<div class="modal-head"><h2 id="dialog-title">${title}</h2><button data-action="close" aria-label="Close">${icon('x',22)}</button></div>${inner}`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  dialog.querySelector('[data-action="close"]').focus()
}
function profile(confirm=false){
  const {xp,streak}=progress(data,p)
  modal('Your progress',`<div class="modal-body"><p>${p.done.length} / ${all().length} lessons · ${xp} XP · ${streak} day streak</p>
    ${data.paths.map(s=>`<div class="summary" style="${theme(s)}">${s.title} · ${s.nodes.filter(done).length}/${s.nodes.length}${meter(s.nodes.filter(done).length,s.nodes.length)}</div>`).join('')}
    <p>Progress is saved in this browser when storage is available. Complete a lab and its quiz on consecutive local dates to keep your streak. Reviews count toward streaks.</p>
    ${confirm?'<p>This will erase all your local XP, badges and progress.</p><button class="chip danger" data-action="erase">Erase progress</button> <button class="chip" data-action="profile">Cancel</button>':'<button class="chip" data-action="reset">Reset progress</button>'}</div>`)
}
let questionIndex=0,labPassed=false
function phase(active){
  return `<div class="phase">${['Learn','Practice','Quiz'].map((l,i)=>`<span class="${active===i?'here':i<active?'past':''}">${active>i?icon('check',15):i+1} ${l}</span>`).join('')}</div>`
}
function start(n,shortcut=false){
  node=n;labPassed=false;questionIndex=0
  if(!shortcut && p.checkpoints[n.id]){
    labPassed=true
    questionIndex=p.checkpoints[n.id]-1
    quiz()
  }else if(shortcut)practice()
  else guide(0)
}
function guide(i){
  const n=node,stepText=[...n.points,n.example]
  const glyphs=[n.icon,path.icon,'book']
  modal(n.title,`<div class="modal-body">${phase(0)}
    <div class="eyeline">${level(n)}${meta(n)}</div>
    <div class="walk">
      <svg viewBox="0 0 300 10" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 5H250" stroke="#515269" stroke-width="2" stroke-dasharray="4 4"/>
        <path d="M50 5H${50+i*100}" stroke="var(--accent)" stroke-width="2"/>
      </svg>
      ${n.route.map((label,k)=>`<button data-step="${k}" aria-pressed="${i===k}"><span>${icon(glyphs[k],23)}</span>${label}</button>`).join('')}
    </div>
    <div class="explain" aria-live="polite"><small>${['01 · Concept','02 · How it works','03 · Worked example'][i]}</small><p>${stepText[i]}</p></div>
    <div class="next-step">${i?`<button class="chip" data-step="${i-1}" aria-label="Previous step">${icon('back')}</button>`:''}
      ${i===2?`<button class="primary" data-action="practice">Start exercise ${icon('flask')}</button>`:`<button class="primary" data-step="${i+1}">${i?'See example':'Next step'} ${icon('right')}</button>`}
    </div>
    ${i<2?'<button class="text-link" data-action="practice">Jump to exercise</button>':''}
  </div>`)
}
function practice(){
  const n=node
  modal(n.title,`<div class="modal-body">${phase(1)}
    <section class="task"><h3>${icon('flask',18)} ${n.drill?.kind==='case'?'Final scenario':'Lab challenge'}</h3><p>${n.task}</p>
    ${path.id==='trade'?'<small>Fictional prices for practice. No real orders.</small>':''}
    <details class="hint"><summary>Review the example</summary><p>${n.example}</p></details>
    <div id="lab"></div></section>
    <div id="continue" aria-live="polite"><button class="primary" disabled>Complete the lab to continue ${icon('lock',17)}</button></div></div>`)
  const next=dialog.querySelector('#continue')
  mount(dialog.querySelector('#lab'),n.drill?exercise(n):labs[n.lab],()=>{
    if(next.dataset.passed)return
    next.dataset.passed='yes';labPassed=true
    if(!locked(n)&&!done(n)){p.checkpoints[n.id]=Math.max(1,p.checkpoints[n.id]||0);persist()}
    next.innerHTML=locked(n)?`<p>Practice complete. Start with ${current(path).title} to earn XP in order.</p><button class="primary" data-action="resume">Next required lesson ${icon('right')}</button>
      <button class="text-link" data-action="quiz">Try the quiz without XP</button>`:
      `<button class="primary" data-action="quiz">${icon('check')} Lab complete · Take quiz ${icon('right')}</button>`
  })
}
function quiz(){
  const q=node.quizzes[questionIndex]
  modal(node.title,`<div class="modal-body">${phase(2)}
    <div class="eyeline"><span>Question ${questionIndex+1} / ${node.quizzes.length}</span><small>${locked(node)?'Practice only':done(node)?'Review':'Knowledge check'}</small></div>
    <h3>${q.question}</h3><div class="stack answers">${q.choices.map((s,i)=>`<button class="chip" data-answer="${i}">${String.fromCharCode(65+i)} · ${s}</button>`).join('')}</div>
    <p role="status">Choose one answer.</p>
    <details class="hint"><summary>Lesson notes</summary><ul>${node.points.map(t=>`<li>${t}</li>`).join('')}</ul></details>
    <div class="quiz-next"></div><button class="text-link" data-action="retry">Review from the beginning</button></div>`)
}
function answer(el){
  const q=node.quizzes[questionIndex]
  const status=dialog.querySelector('[role=status]')
  if(+el.dataset.answer!==q.answer){
    el.disabled=true
    status.textContent='Try again. '+q.explanation
    return
  }
  if(questionIndex+1<node.quizzes.length){
    dialog.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true)
    el.classList.add('correct')
    status.textContent='Correct. '+q.explanation
    questionIndex++
    if(!locked(node)&&!done(node)){p.checkpoints[node.id]=questionIndex+1;persist()}
    dialog.querySelector('.quiz-next').innerHTML=`<button class="primary" data-action="next-question">Next question ${icon('right')}</button>`
    dialog.querySelector('[data-action="next-question"]').focus()
    return
  }
  const unscored=locked(node)
  const reward=unscored?0:finish(p,node),last=path.nodes.every(done)
  labPassed=false
  persist()
  render()
  modal(unscored?'Practice complete':reward?'Lesson complete':'Review complete',`<div class="modal-body result">${badge(path.id)}
    <h2>${reward?'+'+reward+' XP':'Correct!'}</h2><p>${q.explanation}</p>
    <p>${last?path.title+' path complete!':(unscored?'To earn XP, continue with ':'Up next · ')+current(path).title}</p>
    ${last?'':'<button class="primary" data-action="resume">Next lesson '+icon('right')+'</button>'}
    <button class="chip" data-action="home">Back to roadmap</button></div>`)
}
function focusNode(){
  app.querySelector(`[data-node="${node.id}"]`)?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button')
  if(!el || !data)return
  const d=el.dataset
  if(d.page){screen=d.page;render();window.scrollTo(0,0)}
  if(d.path){select(data.paths.find(s=>s.id===d.path));render();app.querySelector('[data-path="'+d.path+'"]').focus({preventScroll:true})}
  if(d.view){list=d.view==='list';render();app.querySelector('[data-view="'+d.view+'"]').focus({preventScroll:true})}
  if(d.tier!==undefined){
    const ns=chapter(path,data.levels[+d.tier])
    node=ns.find(n=>!done(n))||ns[0]
    render();app.querySelector('[data-tier="'+d.tier+'"]').focus({preventScroll:true})
  }
  if(d.step!==undefined)guide(+d.step)
  if(d.node){
    node=path.nodes.find(n=>n.id===d.node)
    render();focusNode()
    if(matchMedia('(max-width: 850px)').matches)app.querySelector('aside').scrollIntoView({block:'nearest'})
  }
  if(d.open){origin=d.open;start(path.nodes.find(n=>n.id===d.open),screen==='flask')}
  if(d.answer!==undefined)answer(el)
  switch(d.action){
    case 'profile': profile();break
    case 'reset': profile(true);break
    case 'erase': p=restore(data,null);select(data.paths[0]);screen='map';dialog.close();render();break
    case 'close': dialog.close();if(origin){render();(app.querySelector(`[data-open="${node.id}"]`)||app.querySelector(`[data-node="${node.id}"]`))?.focus({preventScroll:true});origin=null}break
    case 'home': screen='map';node=current(path);dialog.close();origin=null;render();focusNode();break
    case 'practice': practice();break
    case 'quiz': case 'next-question': if(labPassed)quiz();break
    case 'retry': questionIndex=0;labPassed=false;guide(0);break
    case 'resume': screen='map';start(current(path));break
  }
})
dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.querySelector('[data-action="close"]')?.click()})
async function boot(){
  const response=await fetch('./data/roadmap.json')
  if(!response.ok)throw new Error('Missing roadmap')
  data=await response.json()
  let raw
  try{raw=localStorage.getItem(STORE)}catch{local=false}
  p=restore(data,raw)
  select(data.paths.find(s=>s.id===p.last))
  render()
}
boot().catch(err=>{console.error(err);app.innerHTML='<h1>Could not load learning paths</h1><p>Serve the site over HTTP and check that data/roadmap.json is available.</p>'})
