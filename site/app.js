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
    trophy:['Achievements','Earn badges by completing modules and building a daily streak.']
  }[screen]
  document.title=`${title} • Skillgrid`
  app.innerHTML=`<div class="intro flex items-center justify-between"><div><h1>${title}</h1><p>${sub}</p></div>
    <button class="level" data-action="profile"><span class="hex">${l}</span>
    <span class="lv-track"><span>Level ${l}<small>${remaining} / ${data.xpPerLevel} XP</small></span>${meter(remaining,data.xpPerLevel)}</span></button></div>
    ${local?'':'<p role="status">Storage unavailable. Progress lasts until this tab reloads.</p>'}
    ${screen==='trophy'?awards():cards()+(screen==='map'?roadmap():directory())}`
}
function cards(){
  return `<section class="paths" aria-label="Learning paths">${data.paths.map(s=>{
    const count=s.nodes.filter(done).length
    return `<button style="${theme(s)}" class="path" data-path="${s.id}" aria-pressed="${s===path}">
      <strong>${s.title}</strong><small>${count} / ${s.nodes.length} modules</small>${meter(count,s.nodes.length)}${badge(s.id)}</button>`
  }).join('')}</section>`
}
function treeNode(n,i){
  const state=done(n)?'done':locked(n)?'locked':'ready'
  return `<button class="node ${state}" data-node="${n.id}" style="--col:${i<3?i+1:6-i};--row:${i<3?1:2}" aria-pressed="${n===node}" aria-label="${n.title}, ${state}">
    ${!list && state==='ready'?`<span class="start">${i?'Up next':'Start here'}</span>`:''}
    <span class="orb">${icon(n.icon,list?21:30)}${state==='ready'?'':`<i>${icon(done(n)?'check':'lock',13)}</i>`}</span>
    <span class="node-name">${n.title}</span>${list?level(n)+icon('arrow',17):''}</button>`
}
function roadmap(){
  return `<div class="workspace"><section class="panel tree">
    <div class="tree-head flex items-center justify-between"><h2>${icon('network',22)} Skill tree</h2>
    <div class="switch" aria-label="View">${[['map','Map'],['list','List']].map(([id,l],i)=>`<button data-view="${id}" aria-pressed="${list===!!i}">${icon(id,16)} ${l}</button>`).join('')}</div></div>
    <div class="${list?'listing':'canvas'}">
    ${list?'':`<svg viewBox="0 0 600 320" preserveAspectRatio="none" aria-hidden="true" class="route">
      ${['M100 80H300','M300 80H500','M500 80H546Q575 80 575 110V210Q575 240 546 240H500','M500 240H300','M300 240H100'].map((d,i)=>`<path d="${d}" class="${done(path.nodes[i])?'passed':''}" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`}
    ${path.nodes.map(treeNode).join('')}</div>
    <div class="legend">${[['ready','Available'],['done','Completed'],['locked','Locked']].map(([c,t])=>`<span><i class="${c}"></i>${t}</span>`).join('')}</div></section>
    <aside class="panel detail" aria-live="polite">${detail()}</aside></div>`
}
function detail(){
  const i=path.nodes.indexOf(node)
  return `${skyline(path.id)}<div class="details"><div class="eyeline"><span>Module ${number(i+1)}</span>${level(node)}</div>
    <h2>${node.title}</h2><p>${node.summary}</p>${meta(node)}
    ${locked(node)?`<small class="prereq">${icon('lock',14)} Complete ${path.nodes[i-1].title} to unlock.</small>`:''}
    <button class="primary" data-open="${node.id}">${done(node)?'Review module':locked(node)?'Practice only':'Start module'} ${icon('right',19)}</button></div>`
}
function directory(){
  return `<section class="directory" aria-label="${path.title} labs">${path.nodes.map(n=>`<button class="panel labcard" data-open="${n.id}">
    <span class="eyeline">${icon(n.icon,25)}${level(n)}</span><strong>${n.title}</strong><p>${n.task}</p>
    <span class="go">${locked(n)?'Practice only':done(n)?'Review lab':'Open lab'} ${icon('right',17)}</span></button>`).join('')}</section>`
}
function awards(){
  const rows=[
    ['First steps','Complete your first module.',p.done.length>0,'bolt'],
    ['On a roll','Practice on three consecutive days.',p.days.some(d=>p.days.includes(d-1)&&p.days.includes(d-2)),'flame'],
    ['Explorer','Finish a module in every path.',data.paths.every(s=>s.nodes.some(done)),'map'],
    ...data.paths.map(s=>[s.title,'Complete all six modules.',s.nodes.every(done),s.icon]),
    ['Grid master','Complete all 24 modules.',all().every(done),'trophy']]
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
  modal('Your progress',`<div class="modal-body"><p>${p.done.length} / 24 modules · ${xp} XP · ${streak} day streak</p>
    ${data.paths.map(s=>`<div class="summary" style="${theme(s)}">${s.title}${meter(s.nodes.filter(done).length,s.nodes.length)}</div>`).join('')}
    <p>Progress is saved in this browser when storage is available. Complete a lab and its quiz on consecutive local dates to keep your streak. Reviews count toward streaks.</p>
    ${confirm?'<p>This will erase all your local XP, badges and progress.</p><button class="chip danger" data-action="erase">Erase progress</button> <button class="chip" data-action="profile">Cancel</button>':'<button class="chip" data-action="reset">Reset progress</button>'}</div>`)
}
function start(n){
  node=n
  modal(n.title,`<div class="modal-body"><div class="eyeline">${level(n)}${meta(n)}</div>
    <ul>${n.points.map(s=>`<li>${s}</li>`).join('')}</ul>
    <section class="task"><h3>${icon('flask',18)} Lab challenge</h3><p>${n.task}</p>
    ${path.id==='trade'?'<small>Simulated prices for education only. No real orders.</small>':''}
    <div id="lab"></div></section>
    <div id="continue"><button class="primary" disabled>Complete the lab to continue ${icon('lock',17)}</button></div></div>`)
  const next=dialog.querySelector('#continue')
  mount(dialog.querySelector('#lab'),labs[n.lab],()=>{
    if(next.dataset.passed)return
    next.dataset.passed='yes'
    next.innerHTML=locked(n)?`<p>Practice complete. Finish ${path.nodes.find(m=>n.requires.includes(m.id)).title} to unlock this quiz.</p><button class="primary" data-action="resume">Go to next unlocked module ${icon('right')}</button>`:
      `<button class="primary" data-action="quiz">${icon('check')} Lab complete · Take quiz ${icon('right')}</button>`
  })
}
function quiz(){
  const q=node.quiz
  modal('Knowledge check',`<div class="modal-body"><p>${node.title}</p><h3>${q.question}</h3><div class="stack answers">${q.choices.map((s,i)=>`<button class="chip" data-answer="${i}">${String.fromCharCode(65+i)} · ${s}</button>`).join('')}</div><p role="status"></p><button class="chip" data-action="retry">Review lab</button></div>`)
}
function answer(el){
  if(+el.dataset.answer!==node.quiz.answer){
    el.disabled=true
    dialog.querySelector('[role=status]').textContent='Try again. '+node.points[1]
    return
  }
  const reward=finish(p,node), last=path.nodes.every(done)
  persist()
  render()
  modal(reward?'Module complete':'Review complete',`<div class="modal-body result">${badge(path.id)}<h2>${reward?'+'+reward+' XP':'Correct!'}</h2><p>${node.quiz.explanation}</p>
    <p>${last?path.title+' path complete!':'Up next · '+current(path).title}</p>
    ${last?'':'<button class="primary" data-action="resume">Next module '+icon('right')+'</button>'}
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
  if(d.node){
    node=path.nodes.find(n=>n.id===d.node)
    render();focusNode()
    if(matchMedia('(max-width: 850px)').matches)app.querySelector('aside').scrollIntoView({block:'nearest'})
  }
  if(d.open){origin=d.open;start(path.nodes.find(n=>n.id===d.open))}
  if(d.answer!==undefined)answer(el)
  switch(d.action){
    case 'profile': profile();break
    case 'reset': profile(true);break
    case 'erase': p=restore(data,null);select(data.paths[0]);screen='map';dialog.close();render();break
    case 'close': dialog.close();if(origin){render();(app.querySelector(`[data-open="${node.id}"]`)||app.querySelector(`[data-node="${node.id}"]`))?.focus({preventScroll:true});origin=null}break
    case 'home': screen='map';node=current(path);dialog.close();origin=null;render();focusNode();break
    case 'quiz': if(!locked(node)&&dialog.querySelector('#continue')?.dataset.passed)quiz();break
    case 'retry': start(node);break
    case 'resume': start(current(path));break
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
