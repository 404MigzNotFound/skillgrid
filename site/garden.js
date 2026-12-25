import {needsContent,withContent} from './catalog.js'
import {dayNumber} from './core.js'
import {escapeText as esc} from './widgets.js'
import {mastery,study} from './journey.js'
import {sprig} from './living.js'
import {cases,tracks} from './cases.js'
import {missionList,play,bosses,career,paths} from './missions.js'
import {island} from './island.js'
import {portfolio} from './portfolio.js'
import {sandbox} from './free.js'

const events=['Cyber Defense Week','Network Recovery Week','Market Simulation Week','AI Research Week','Music Theory Challenge','Debugging Festival','Physics Playground','Cloud Rescue Challenge']
export const week=d=>Math.floor((d-4)/7)
export function recommendations(ctx,s){
 const {j,done,current}=ctx
 return s.nodes.map(n=>({n,m:mastery(j,n.id)})).filter(({n,m})=>done(n)||m.count||n===current(s))
 .sort((a,b)=>priority(a)-priority(b))
 function priority({n,m}){
  return (m.due&&m.due<=dayNumber()?-250:m.count?0:100)+m.score+j.get('confidence.'+n.id,1)*5
 }
}
function radar(c,s){
 const {data,j,done,button,page,go}=c
 const points=data.paths.map((p,i)=>{
  const avg=Math.round(p.nodes.reduce((sum,n)=>sum+mastery(j,n.id).score,0)/p.nodes.length)
  const a=i*Math.PI/4
  return {p,avg,at:r=>[160+Math.sin(a)*r,140-Math.cos(a)*r].join(',')}
 })
 const ring=r=>points.map(pt=>pt.at(r)).join(' ')
 page('Knowledge Radar',`<div class="garden-grid"><div><svg viewBox="0 0 320 280" role="img" aria-label="Average concept mastery by track">
 ${[25,50,75,100].map(r=>`<polygon points="${ring(r)}" fill="none" stroke="#d7c9ae"/>`).join('')}
 ${points.map(pt=>`<path d="M160 140L${pt.at(100)}" stroke="#e0d5c1"/>`).join('')}
 <polygon points="${points.map(pt=>pt.at(pt.avg)).join(' ')}" fill="#26765555" stroke="#21694f" stroke-width="2"/>
 ${points.map(({p,avg,at})=>`<g data-do="track" data-val="${p.id}" style="cursor:pointer"><circle cx="${at(avg).split(',')[0]}" cy="${at(avg).split(',')[1]}" r="4" fill="#c55935"/><text x="${at(118).split(',')[0]}" y="${+at(118).split(',')[1]+4}" text-anchor="middle" font-size="12" fill="#413829">${p.id.toUpperCase()}</text></g>`).join('')}</svg></div>
 <div class="garden-controls">${points.map(({p,avg})=>button('track',(p.short||p.title)+' · '+avg+'%',p.id,p===s)).join('')}</div></div>
 <div class="garden-controls">${button('place','Check my starting level')}${button('next','Recommended next')}</div>
 <details><summary>How progress is measured</summary><p>Each lesson tracks its own concept. Independent retrieval, practical work and successful days build mastery. Mistakes or hints bring review back tomorrow. Clean recalls extend it to 3, 7, 14, 30 and 60 days. Speed has no effect. Older completions keep their XP and start without an accuracy history.</p></details>
 <h3>${s.title}</h3><div>${s.nodes.map(n=>{
 const m=mastery(j,n.id)
 return `<div class="trail-row"><span><b>${esc(n.title)}</b><br><small>${m.count?m.state+' · '+m.accuracy+'% independent · '+m.miss+' misses · '+m.hints+' hints · '+m.practice+' practical':done(n)?'Completed · review to measure':'Unfamiliar'}</small></span>${button('review',done(n)?'Review':'Practice',n.id)}</div>`}).join('')}</div>`,{
 track:id=>radar(c,data.paths.find(p=>p.id===id)),place:()=>placement(c,s),next:()=>next(c,s),review:id=>go(s,s.nodes.find(n=>n.id===id))})
}
function loadReview(c,n,show){
 c.page(n.title,'<div role="status"></div>',{},root=>withContent(n,root.querySelector('[role=status]'),show))
}
function placement(c,s){
 if(needsContent(s.nodes[0]))return loadReview(c,s.nodes[0],()=>placement(c,s))
 const {data,j,page,button,go}=c
 const samples=data.levels.flatMap(l=>{
  const ns=s.nodes.filter(n=>n.level===l)
  return [ns[0],ns[Math.floor(ns.length/2)],ns.at(-1)]
 })
 let i=0,answers=[],feedback=''
 function ask(){
  const n=samples[i],q=n.quizzes[i%2]
  page('Placement · '+s.title,`<small>${n.level} · ${i+1} / 12 · No XP at stake</small>
  <progress max="12" value="${i}"></progress><h3>${esc(q.question)}</h3>
  ${q.choices.map((x,k)=>button('choose',x,k)).join('')}<p aria-live="polite">${esc(feedback)}</p>`,{
   choose:x=>{
    if(answers.length>i)return
    const ok=+x===q.answer;answers.push(ok)
    feedback=(ok?'Correct. ': 'Review '+n.title+'. ')+(ok?q.explanation:q.hints[+x])
    study(j,n.id,ok,ok?0:1,0,false)
    if(++i<samples.length)return ask()
    let tier=0
    while(tier<3&&answers.slice(tier*3,tier*3+3).every(Boolean))tier++
    const list=ok=>samples.filter((_,k)=>answers[k]===ok).map(n=>esc(n.title)).join(' · ')||'None yet'
    page('Your starting point',`<h3>${data.levels[tier]} · ${answers.filter(Boolean).length}/12</h3>
    <p>${esc(feedback)}</p><p>Three correct answers in each earlier tier unlock this starting point. Skips give no XP, medals or completion credit. Earlier lessons stay open for review.</p>
    <div class="garden-card"><b>Strong concepts</b>${list(true)}<b>Review in this order</b>${list(false)}</div>
    ${button('use','Start at '+data.levels[tier])}${button('return','Keep current route')}`,{
     use:()=>{j.set('place.'+s.id,tier);go(s,s.nodes.find(n=>n.level===data.levels[tier]))},return:()=>radar(c,s)})
   }})
 }
 ask()
}
function next(c,s){
 const {current,button,go,page,j}=c
 const n=current(s),weak=recommendations(c,s)[0],path=paths.find(p=>p[0]===j.get('career'))
 const item=(label,text,act)=>`<div class="trail-row"><span><b>${esc(label)}</b><br><small>${text}</small></span>${button(act,'Open')}</div>`
 page('Recommended next',`${j.get('sprig','always')==='always'?'<div class="field-note">'+sprig('wave')+'Tap the island to walk with Sprig. Choose a quest flag to try its sandbox.</div>':''}
 ${item(n.title,'Continue your '+n.level+' route.','resume')}
 ${item(weak.n.title,weak.m.due&&weak.m.due<=dayNumber()?'Due for recall.':weak.m.count?'Build independent recall here.':'Establish your first practice result.','review')}
 ${item('Short challenge','Practice a skill with no quest penalty.','short')}
 ${item(path?.[0]||'Choose a career','Connect skills across three disciplines.','career')}
 ${button('place','Check my starting level')}`,{resume:()=>go(s,n),review:()=>go(s,weak.n),short:()=>go(s,n,true),career:()=>career(c),place:()=>placement(c,s)})
}
function daily(c){
 const {j,path,page,button,current,data}=c,d=dayNumber(),w=week(d),event=w%8,s=path
 const key='plan.'+d
 if(!j.get(key)){
  const weak=recommendations(c,s)[0].n
  const n=current(s)
  j.set(key,[weak.id,tracks.indexOf(s.id)*4+data.levels.indexOf(n.level),n.id].join('|'))
 }
 const [review,mission,personal]=j.get(key).split('|'),nodes=data.paths.flatMap(s=>s.nodes)
 const find=id=>nodes.find(n=>n.id===id)||current(s)
 const earned=i=>j.get('daily.'+d+'.'+i,0)
 const open=id=>{if(dayNumber()!==d)return daily(c);if(+id===1)return play(c,cases[+mission]||cases[0],{daily:d});quiz(+id)}
 function quiz(i){
  const n=find(i?personal:review)
  if(needsContent(n))return loadReview(c,n,()=>dayNumber()===d?quiz(i):daily(c))
  const q=n.quizzes[i?1:0]
  page(i?'Your challenge':'Quick review',`<h3>${esc(q.question)}</h3>${q.choices.map((x,k)=>button('pick',x,k)).join('')}<p role="status"></p>`,{
   pick:(v,el,root)=>{
    if(d!==dayNumber())return daily(c)
    const ok=+v===q.answer
    if(!ok){el.disabled=true;root.querySelector('p').textContent=q.hints[+v];study(j,n.id,false,1,0,false);return}
    study(j,n.id,!root.querySelector('button:disabled'),0,0,false)
    reward(j,d,i)
    page('Challenge complete',`<p>${esc(q.explanation)}</p>${button('back','Return to today')}`,{back:()=>daily(c)})
   }})
 }
 page('Daily challenges',`<p>About five minutes · ${new Date().toLocaleDateString()} · ${[0,6].includes(new Date().getDay())?'Weekend · 15':'10'} XP per clear. Take breaks whenever you need.</p>
 ${[find(review).title,(cases[+mission]||cases[0]).title,find(personal).title].map((name,i)=>`<div class="trail-row"><span><small>${['Recall','Hands-on','Personal'][i]}</small><br><b>${esc(name)}</b></span>${button('open',earned(i)?'✓ Replay':'Start',i)}</div>`).join('')}
 <div class="garden-card"><span class="eyeline">This week · ${j.get('week.'+w)?'Badge earned':'Seasonal decoration'}</span>
 <h3>${events[event]}</h3><p>Clear this week’s mission to keep a seasonal garden piece.</p>
 ${button('weekly',cases[event*4+w%4].title)}</div>${button('settings','Streak and companion settings')}`,
 {open,weekly:()=>week(dayNumber())===w?play(c,cases[event*4+w%4],{weekly:w}):daily(c),settings:()=>settings(c)})
}
export function reward(j,d,i){
 if(d!==dayNumber())return
 const key='daily.'+d+'.'+i
 if(!j.get(key))j.set(key,[0,6].includes(new Date().getDay())?15:10)
 j.set('active.'+d,1)
}
function settings(c){
 const {j,page,button}=c
 const select=(key,title,opts,base)=>`<label>${title}<select data-setting="${key}">${Object.entries(opts).map(([v,label])=>`<option value="${v}" ${String(j.get(key,base))===v?'selected':''}>${label}</option>`).join('')}</select></label>`
 page('Island settings',`<label>Display name<input maxlength="32" data-setting="name" value="${esc(j.get('name','Explorer'))}"></label>
 ${select('sprig','Sprig',{always:'Always visible',hints:'Hints only',hidden:'Hidden'},'always')}
 ${select('weather','Environmental effects',{auto:'Local weather or timed cycle',clear:'Clear',mist:'Mist',drizzle:'Drizzle',snow:'Snow',calm:'Lighting only',rain:'Soft rain',leaves:'Drifting leaves',flies:'Fireflies',off:'Off'},'auto')}
 <small>Auto uses your approximate location with permission. Without it, the weather changes every four minutes. Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>.</small>
 ${select('shield','Streak protection',{0:'Off',1:'Bridge one missed day'},0)}
 <p>Changes apply on return. Your display name appears on local exports.</p>${button('back','Done')}`,{back:()=>c.dialog.querySelector('[data-action=close]').click()},root=>{
  root.onchange=e=>{const k=e.target.dataset.setting;if(k)j.set(k,k==='shield'?+e.target.value:e.target.value.replace(/[<>]/g,'').trim()||'Explorer')}
 })
}
export function open(id,ctx){
 const c={...ctx,settings:()=>settings(c),button:(act,label,val='',pressed)=>`<button type="button" data-do="${act}" data-val="${esc(String(val))}" ${pressed===undefined?'':'aria-pressed="'+pressed+'"'}>${esc(String(label))}</button>`,
  page(title,body,actions={},init){
   ctx.modal(esc(title),'<section class="modal-body grove">'+body+'</section>')
   const root=ctx.dialog.querySelector('.grove')
   root.onclick=e=>{const b=e.target.closest('[data-do]');if(b&&root.contains(b))actions[b.dataset.do]?.(b.dataset.val,b,root)}
   init?.(root)
  }}
 const actions={next:()=>next(c,c.path),radar:()=>radar(c,c.path),settings:()=>settings(c),daily:()=>daily(c),missions:()=>missionList(c),bosses:()=>bosses(c),career:()=>career(c),island:()=>island(c),portfolio:()=>portfolio(c),sandbox:()=>sandbox(c)}
 actions[id]?.()
}
