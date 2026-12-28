import {needsContent,withContent} from './catalog.js'
import {dayNumber} from './core.js'
import {escapeText as esc} from './widgets.js'
import {mastery,study,careerMap,careers,nextQuest,reviewDate,markerPreference} from './journey.js'
import {glazes,plantArt,plantLight,botanicalStyles,outdoorGarden,renderGarden,gardenPlan,movePlant,glitchMite,toolIcon,pottingShelf,careEffect} from './island-art.js'
import {cases,tracks,phoenixProgress,restoreDistrict,defaults} from './cases.js'
import {missionList,play,bosses,career,paths} from './missions.js'
import {portfolio} from './portfolio.js'
import {sandbox} from './free.js'
import {graphics,setGraphics,careIcon,gardenWeather} from './world.js'
import {gardenSeeds,takeVaultSeed} from './vault.js'
import {campus,raiseBuilding} from './scenery.js'
import {reduced,soundEnabled,windMusicBox,
  gardenSound,gardenEarnings,wateringCan,canSize,bugXP} from './game.js'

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
 return `<div class="trail-row"><span><b>${esc(n.title)}</b><br><small>${m.count?m.state+' · Review '+reviewDate(m.due)+' · '+m.accuracy+'% independent · '+m.miss+' misses · '+m.hints+' hints · '+m.practice+' practical':done(n)?'Completed · review to measure':'Unfamiliar'}</small></span>${button('review',done(n)?'Review':'Practice',n.id)}</div>`}).join('')}</div>`,{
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
 const pick=nextQuest(c.data,j,c.done,s)
 const n=current(s),weak=recommendations(c,s)[0],path=paths.find(p=>p[0]===j.get('career'))
 const item=(label,text,act)=>`<div class="trail-row"><span><b>${esc(label)}</b><br><small>${text}</small></span>${button(act,'Open')}</div>`
 page('Recommended next',`
 ${pick?item(pick.n.title,pick.reason,'personal'):item(n.title,'Review your '+n.level+' route.','resume')}
 ${item(j.get('career','Career roadmaps'),'See remaining quests or take a short assessment.','goals')}
 ${item(weak.n.title,weak.m.due&&weak.m.due<=dayNumber()?'Due for recall.':weak.m.count?'Build independent recall here.':'Establish your first practice result.','review')}
 ${item('Short challenge','Practice a skill with no quest penalty.','short')}
 ${item(path?.[0]||'Milestone paths','Connect skills across three disciplines.','career')}
 ${button('place','Check my starting level')}`,{personal:()=>questCard(c,pick),goals:()=>roadmaps(c),resume:()=>go(s,n),review:()=>go(s,weak.n),short:()=>go(s,n,true),career:()=>career(c),place:()=>placement(c,s)})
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
 ${button('weekly',cases[event*4+w%4].title)}</div>${button('settings','Streak and display settings')}`,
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
 const {preference,quality}=graphics()
 const select=(key,title,opts,base)=>`<label>${title}<select data-setting="${key}">${Object.entries(opts).map(([v,label])=>`<option value="${v}" ${String(j.get(key,base))===v?'selected':''}>${label}</option>`).join('')}</select></label>`
 page('Settings',`<div class="eyeline">Skillgrid 5.0 · Adventure</div><label>Display name<input maxlength="32" data-setting="name" value="${esc(j.get('name','Explorer'))}"></label>
 <label>Graphics quality<select data-setting="graphics">${['auto','low','balanced','high'].map((id,i)=>`<option value="${id}" ${preference===id?'selected':''}>${['Automatic','Low','Balanced','High'][i]}</option>`).join('')}</select></label>
 <small data-quality-note>Current quality · ${quality}. This setting stays on this device.</small>
 ${select(markerPreference,'Quest marker',{always:'Show selected landmark',hints:'Show after selection',hidden:'Hidden'},'always')}
 ${location.hash==='#/garden'?'<small>Garden weather changes automatically every 2–4 minutes. Rain waters every plant.</small>':
   select('weather','Starting weather outside the Garden',{auto:'Automatic',clear:'Sunny / Clear',rain:'Rain Shower',mist:'Light Mist',leaves:'Golden Breeze',drizzle:'Drizzle',snow:'Snow',flies:'Fireflies',calm:'Lighting only',off:'Off'},'auto')+
   '<small>The Garden always follows its own automatic weather.</small>'}
 ${select('shield','Streak protection',{0:'Off',1:'Bridge one missed day'},0)}
 <p>Changes apply on return. Your display name appears on local exports.</p>${button('back','Done')}`,{back:()=>c.dialog.querySelector('[data-action=close]').click()},root=>{
  root.onchange=e=>{
   const k=e.target.dataset.setting
   if(k==='graphics'){
    setGraphics(e.target.value)
    root.querySelector('[data-quality-note]').textContent='Current quality · '+graphics().quality+'. This setting stays on this device.'
    return
   }
   if(k)j.set(k,k==='shield'?+e.target.value:e.target.value.replace(/[<>]/g,'').trim()||'Explorer')}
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
 const actions={next:()=>next(c,c.path),radar:()=>radar(c,c.path),settings:()=>settings(c),daily:()=>daily(c),missions:()=>missionList(c),bosses:()=>bosses(c),career:()=>career(c),goals:()=>roadmaps(c),phoenix:()=>city(c),portfolio:()=>portfolio(c),sandbox:()=>sandbox(c)}
 actions[id]?.()
}

function card(words,heading=''){
 return '<div class="garden-card">'+(heading?'<small class="eyeline">'+heading+'</small>':'')+'<p>'+esc(words)+'</p></div>'
}
function skipTour(c){
 c.j.set('date.onboarding',dayNumber())
 c.dialog.querySelector('[data-action=close]').click()
}
function roadmaps(c,name=c.j.get('career')){
 const {j,page,button,data,done}=c
 const routes=careers.map(([title])=>careerMap(data,done,title))
 const route=routes.find(r=>r.name===name)||routes[0]
 const primary=route.path
 page('Career roadmaps',`${card('Choose a career, then take a short assessment to find your first quest.','1 of 3 · Career goal')}
 <div class="garden-controls">${routes.map(r=>button('goal',r.name+' · '+r.percent+'%',r.name,route===r)).join('')}</div>
 <h3>${route.name}</h3><p>${route.description}</p>
 <progress value="${route.count}" max="${route.lessons.length}" aria-label="${route.name} progress"></progress>
 <p>${route.count} / ${route.lessons.length} complete · ${route.remaining.length} remaining</p>
 <div class="garden-controls">${button('assess','Take skill assessment')}${button('follow','Follow this roadmap')}${button('skip','Skip')}</div>
 ${[primary,route.foundation].filter(Boolean).map(s=>{
  const list=route.remaining.filter(n=>s.nodes.includes(n))
  return `<details><summary>${s.title}${s!==primary?' foundations':''} · ${list.length} remaining</summary><ol>${list.map(n=>'<li>'+esc(n.title)+'</li>').join('')}</ol></details>`
 }).join('')}${button('legacy','View milestone paths')}`,{
  goal:title=>roadmaps(c,title),assess:()=>assessmentTour(c,route.name),legacy:()=>career(c),skip:()=>skipTour(c),
  follow:()=>{j.set('career',route.name);questCard(c,nextQuest(data,j,done,primary))}
 })
}
function questCard(c,pick,summary=''){
 const {page,button,j}=c
 if(!pick)return page('Roadmap complete',`${card('All your quests are complete. Come back for scheduled reviews or choose another career.')}${button('goals','Choose a new goal')}`,{goals:()=>roadmaps(c)})
 const {path,n,reason}=pick
 const m=mastery(j,n.id)
 page('Personalized quest',`${card(summary||reason,summary?'3 of 3 · Your first quest':'Recommended for you')}
  <div class="garden-card"><small>${path.title} · ${n.level} · ${n.minutes} min</small><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p>
  ${m.miss?'<p>Focus on the worked example before trying the lab.</p>':''}
  ${c.done(n)&&m.due?'<small>Recall scheduled for '+reviewDate(m.due)+'</small>':''}</div>
  <p>Explore the lesson, complete the lab and apply what you learned to a new case.</p>
  <div class="garden-controls">${button('start',c.done(n)?'Start review':'Start personalized quest')}${button('skip','Skip')}</div>`,{
   start:()=>{j.set('date.onboarding',dayNumber());c.go(path,n,false,true)},skip:()=>skipTour(c)
  })
}
function assessmentTour(c,name){
 const {j,page,button,data,done}=c
 const goal=careerMap(data,done,name)
 if(!goal)return roadmaps(c)
 const main=goal.path,support=goal.foundation
 const samples=[main.nodes[0],(support||main).nodes[support?0:1],main.nodes[support?1:2]]
 let at=0,score=0
 const scope=j.scope
 function ask(){
  if(j.scope!==scope)return
  const n=samples[at]
  if(needsContent(n))return loadReview(c,n,ask)
  const q=n.quizzes[0]
  page('Skill assessment',`<small>${name} · ${at+1} of ${samples.length}</small>
   ${card('Your answers help select a starting quest. This check does not affect XP.','2 of 3 · Skill assessment')}
   <h3>${esc(q.question)}</h3><div class="stack answers">${q.choices.map((v,i)=>button('pick',v,i)).join('')}</div>
   <p role="status"></p><div class="garden-controls">${button('skip','Skip')}</div>`,{
    pick:(v,el,root)=>{
     if(j.scope!==scope||el.disabled)return
     const ok=Number(v)===q.answer
     if(ok)score++
     study(j,n.id,ok,ok?0:1,0,false)
     for(const b of root.querySelectorAll('[data-do=pick]'))b.disabled=true
     root.querySelector('[role=status]').textContent=ok?q.explanation:q.hints[+v]
     root.querySelector('.garden-controls').insertAdjacentHTML('afterbegin',button('next',at===2?'See my first quest':'Next question'))
     root.querySelector('[data-do=next]').focus()
    },skip:()=>skipTour(c),next:()=>{
     if(++at<samples.length)return ask()
     j.set('career',name)
     j.set('date.onboarding',dayNumber())
     const pick=nextQuest(data,j,done,main)
     questCard(c,pick,score+' / 3 correct. '+(score===3?'Ready for your first challenge.':pick?.reason||'Good practice.'))
    }})
 }
 ask()
}

function city(c,latest=-1){
 const {j,page,button}=c
 const {phases,active,count}=phoenixProgress(j)
 const lots=phases.map(p=>[cases[p.ids[0]].track,p.title,Number(p.complete)*2])
 lots.push(['software','Planning office',count>=3?1:0],['music','Music hall',count===6?2:0])
 page('Project Phoenix — Rebuild a Digital City',`<div class="eyeline">Global Expedition · ${count}/6 phases</div>
 ${campus(lots,'Project Phoenix, '+count+' phases restored',latest)}
 ${latest>=0?'<button class="chip" data-page="garden" data-seed="phoenix-'+latest+'">Night-Blooming seed earned · Visit Garden</button>':''}
 ${active?`<div class="garden-card"><small>Phase ${active.index+1}</small><h3>${active.title}</h3><p>${active.story}</p>
 ${button('launch','Begin · '+cases[active.remaining[0]].title)}</div>`:card('Every district is running. The dispatch office, cloud service and music hall are back online!')}
 ${phases.map(p=>`<div class="trail-row"><span>${p.index+1} · ${p.title}</span><small>${p.complete?'Restored':p===active?(p.ids.length-p.remaining.length)+' / '+p.ids.length+' missions':'Locked'}</small></div>`).join('')}
 <button data-page="garden">Garden</button>`,{
  launch:()=>mission(c)
 },raiseBuilding)
}
function mission(c){
 const {page,button,j}=c,phase=phoenixProgress(j).active
 if(!phase)return city(c)
 const id=phase.remaining[0],model=cases[id],values=defaults(model),scope=j.scope
 const controls=model.controls.map(([label,val,options,min=0],i)=>{
  const field=Array.isArray(options)?
   `<select data-input="${i}">${options.map((o,k)=>`<option value="${k}" ${k===val?'selected':''}>${esc(o)}</option>`).join('')}</select>`:
   `<input data-input="${i}" type="range" min="${min}" max="${options}" value="${val}"><output>${val}</output>`
  return '<label>'+esc(label)+field+'</label>'
 }).join('')
 page(phase.title,`<small>Project Phoenix · Phase ${phase.index+1} / 6</small><h3>${esc(model.title)}</h3><p>${esc(model.story)}</p>
 ${controls}<div role="status"></div><div class="garden-controls">${button('check','Test solution')}${button('city','Back to city')}</div>`,{
  city:()=>city(c),check:(_v,_el,root)=>{
   if(j.scope!==scope)return
   if(restoreDistrict(j,phase.index,id,values,dayNumber()))return city(c,phase.remaining.length===1?phase.index:-1)
   const feedback=model.run(values).filter(r=>!r.ok)
   root.querySelector('[role=status]').innerHTML=feedback.map(r=>'<p>'+esc(r.label)+' · '+esc(r.report)+'</p>').join('')+card(model.hint)
  }
 },root=>{
  root.oninput=e=>{
   const el=e.target
   if(!el.hasAttribute('data-input'))return
   values[+el.dataset.input]=Number(el.value)
   if(el.nextElementSibling)el.nextElementSibling.textContent=el.value
  }
 })
}


const growth=['Sprout','Bud','Bloom','Radiant Masterwork']
const toolNames={water:'Watering Can',feed:'Fertilizer',music:'Music Box',bug:'Bug Net',move:'Gloves'}
const toolTips={
 water:'Tap a thirsty plant. Refill daily or with a due review.',
 feed:'Tap a plant to grow one stage for 4 coins.',
 bug:'Tap a Glitch-Scarab or its plant.',
 move:'Tap the plant you want to move.'
}

// The layout is a local display preference, separate from progress and SG4
// records. Use stable seed IDs so new unlocks never inherit another pot's spot.
function gardenLayout(scope,seeds){
 const key='skillgrid.garden.layout.'+scope
 function readLayout(){
   try{
     const data=JSON.parse(localStorage.getItem(key))
     if(data&&typeof data==='object'&&!Array.isArray(data))return data
   }catch{}
   return {}
 }
 const saved=readLayout()
 const room=gardenPlan(seeds.length,seeds.map(seed=>saved[seed.id]))
 function saveLayout(){
   // Preserve other unlocked specimens when progress is still merging.
   const layout=readLayout()
   seeds.forEach(({id},i)=>{
     const {x,y}=room.plots[i].site
     layout[id]={x,y}
   })
   try{localStorage.setItem(key,JSON.stringify(layout));return true}
   catch{return false}
 }
 return {room,saveLayout}
}
// Cosmetics and discovery bonuses are scoped to the active profile and
// reset epoch. The SG1/SG4 progress ledger keeps its existing record types.
function gardenCollection(scope){
 const key='skillgrid.garden.collection.'+scope
 let data={}
 try{data=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const unlocked=new Set([0])
 if(Array.isArray(data.unlocked))for(const i of data.unlocked)if(Number.isInteger(i)&&glazes[i])unlocked.add(i)
 const selected=new Map(Object.entries(data.pots||{}))
 let spun=data.spun===true
 let prizes=Number.isSafeInteger(data.prizes)&&data.prizes>0?data.prizes:0
 function save(){
   try{
     localStorage.setItem(key,JSON.stringify({spun,prizes,unlocked:[...unlocked],pots:Object.fromEntries(selected)}))
     return true
   }catch{return false}
 }
 return {
   unlocked,
   glaze(id){const i=selected.get(id);return unlocked.has(i)?i:0},
   apply(id,i){unlocked.add(i);selected.set(id,i);return save()},
   balance(c){
     const cost=[...unlocked].reduce((total,i)=>total+glazes[i].cost,0)
     return Math.max(0,coinBalance(c)+prizes+(spun?2:0)-cost)
   },
   get discovered(){return spun},
   discover(){if(spun)return 0;spun=true;save();return 2},
   toss(){if(Math.random()>=.3)return 0;prizes++;save();return 1}
 }
}

function plantStatus(j,seeds,day,raining){
 const stages=new Map()
 for(const key of j.keys('date.zen-')){
   const id=key.match(/^date\.zen-water-\d+-(.+)$/)?.[1]||key.match(/^date\.zen-feed-(.+)-[012]$/)?.[1]
   if(id)stages.set(id,(stages.get(id)||0)+1)
 }
 return seeds.map(seed=>({
   seed,stage:Math.min(3,stages.get(seed.id)||0),
   watered:raining||!!j.get('date.zen-water-'+day+'-'+seed.id)
 }))
}

// Keep the SG4 ledger intact, including past purchases, without loading the editor.
function coinBalance(c){
 const {j}=c,{credit,spent}=gardenEarnings(j)
 const {done,days,speed}=c.p(),visits=new Set(days)
 const streak=days.filter(d=>visits.has(d-1)).length
 const owned=[4,12,6,18].reduce((sum,cost,i)=>sum+cost*j.get('item.'+(4+i),0),0)
 const completed=c.data.paths.filter(path=>path.nodes.every(c.done)).length
 const timed=Object.values(speed||{}).filter(Boolean).length
 return done.length*3+completed*40+timed*2+
   j.keys('daily.').length*2+j.keys('boss.').length*15+j.keys('mission.').length*8+
   streak*2+credit-spent-owned
}

// The hand lives in viewport space, outside the panned and zoomed bed.
// Never capture a pointer here: plants, camera gestures and the dock still
// receive native clicks, touch taps and keyboard activation.
function gardenHand(host,state,update,clearMove,queue){
 const events=new AbortController()
 const listen=(target,name,fn)=>target.addEventListener(name,fn,{passive:name==='pointermove',signal:events.signal})
 const dock=host.querySelector('.zen-dock')
 const slot=tool=>dock.querySelector('[data-zen="'+tool+'"]')
 let hand,point,returnTimer,pending=false
 function follow(){
   if(!pending||!state.tool||!hand)return
   hand.classList.remove('parked')
   position()
 }
 function position(){
   pending=false
   const {x,y}=point
   const flip=x>window.innerWidth-85?-1:1
   hand.style.transform=`translate3d(${x}px,${y}px,0) scaleX(${flip})`
 }
 function place(event,target){
   if(event?.detail&&event.pointerType!=='touch'){
     point={x:event.clientX,y:event.clientY}
   }else{
     const r=target.getBoundingClientRect()
     point={x:r.left+r.width/2,y:r.top+r.height/2}
   }
   hand.classList.toggle('parked',!!state.tool&&(!event?.detail||event.pointerType==='touch'))
   position()
 }
 function putBack(){
   clearTimeout(returnTimer)
   pending=false
   if(state.tool==='move')clearMove()
   state.tool=null
   delete host.dataset.carry
   if(!hand)return
   slot(hand.dataset.tool)?.removeAttribute('data-away')
   hand.remove()
   hand=null
 }
 function pick(tool,event){
   const toggle=tool===state.tool
   putBack()
   if(toggle)return
   state.tool=tool
   host.dataset.carry=tool
   const button=slot(tool)
   button.setAttribute('data-away','')
   hand=document.createElement('div')
   hand.className='tool-pickup'
   hand.dataset.tool=tool
   hand.setAttribute('aria-hidden','true')
   hand.innerHTML=toolIcon(tool,true)
   document.body.append(hand)
   place(event,button.querySelector('.care-icon'))
 }
 function apply(event,target){
   if(!hand||!state.tool)return
   state.tool=null
   delete host.dataset.carry
   if(reduced())return putBack()
   place(event,target)
   hand.classList.add('using')
   returnTimer=setTimeout(putBack,1100)
 }
 function cancel(e){
   if(!state.tool)return
   e.preventDefault()
   putBack()
   update()
 }
 listen(document,'pointermove',e=>{
   if(!state.tool||e.pointerType==='touch')return
   point.x=e.clientX
   point.y=e.clientY
   pending=true
   queue()
 })
 listen(document,'contextmenu',cancel)
 listen(document,'keydown',e=>{if(e.key==='Escape')cancel(e)})
 listen(window,'resize',()=>{
   if(state.tool&&hand.classList.contains('parked'))place(null,slot(state.tool).querySelector('.care-icon'))
 })
 putBack()
 return {pick,apply,putBack,follow,dispose(){events.abort();putBack()}}
}

// Create audio only on an unmuted user gesture. A short, inharmonic
// overtone fades before the softer fundamental, like a struck brass tube.
function windChimes(host){
 let context,last=-Infinity
 function stop(){
   context?.close().catch(()=>{})
   context=null
   last=-Infinity
 }
 function play(kind='chime'){
   if(kind==='chime'&&!reduced())host.querySelectorAll('.chime-pipe').forEach((pipe,i)=>{
     pipe.animate([{rotate:'0deg'},{rotate:'17deg'},{rotate:'-11deg'},{rotate:'6deg'},{rotate:'0deg'}],
       {duration:940+i*74,delay:i*39,easing:'ease-in-out'})
   })
   if(!soundEnabled()||document.hidden)return
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   try{
     context??=new Audio()
     if(context.state==='suspended')context.resume().catch(()=>{})
     const now=context.currentTime
     if(kind==='rustle'||kind==='splash'){
       const splash=kind==='splash'
       const length=splash?.28:.14,start=now+(splash&&!reduced()?.55:0)
       const buffer=context.createBuffer(1,Math.floor(context.sampleRate*length),context.sampleRate)
       const samples=buffer.getChannelData(0)
       for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
       const source=context.createBufferSource(),band=context.createBiquadFilter(),volume=context.createGain()
       source.buffer=buffer
       band.type='bandpass'
       band.frequency.setValueAtTime(splash?650:3300,start)
       band.frequency.exponentialRampToValueAtTime(splash?2700:1250,start+length)
       volume.gain.setValueAtTime(.0001,start)
       volume.gain.linearRampToValueAtTime(splash?.115:.05,start+.018)
       volume.gain.exponentialRampToValueAtTime(.0001,start+length)
       source.connect(band).connect(volume).connect(context.destination)
       source.start(start)
       return
     }
     if(now-last<.065)return
     last=now
     const beacon=kind==='beacon'||kind==='dim'
     const notes=beacon?[kind==='dim'?587.33:783.99]:kind==='gust'?[659.25,987.77]:[523.25,587.33,659.25,783.99,880]
     for(const [i,hz] of notes.entries()){
       const start=now+i*.098
       for(const [ratio,volume,duration] of [[1,.034,beacon?.34:1.65],[2.71,.006,beacon?.09:.43]]){
         const tone=context.createOscillator(),gain=context.createGain()
         tone.frequency.value=hz*ratio
         gain.gain.setValueAtTime(0,start)
         gain.gain.linearRampToValueAtTime(beacon?volume*.5:volume,start+(beacon?.005:.012))
         gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
         tone.connect(gain).connect(context.destination)
         tone.start(start)
         tone.stop(start+duration+.02)
       }
     }
   }catch{stop()}
 }
 return {play,stop}
}

let gardenStyle
// Keep gesture math in viewport coordinates. A burst of moves or wheel events
// changes only numbers until the next frame, including a two-finger handoff.
function landscapeCamera(viewport,bed,plan,terrain,auto,arrange){
 let drag,hover,unit=1
 const minZoom=.55,startZoom=1.2,maxZoom=2
 const limits=plan.bounds,ground={}
 const [pondX,pondY]=plan.pools[0]
 const home={x:pondX,y:pondY+82}
 const overviewY=(limits.top+limits.bottom)/2
 const frame=viewport.querySelector('.zen-frame')
 const controller=new AbortController()
 const listen=(target,name,fn,options={})=>target.addEventListener(name,fn,{passive:name.startsWith('pointer'),...options,signal:controller.signal})
 const gesture={},sample={},hoverPoint={},wheelAt={},bounds={}
 let first,second
 let travelling=false
 let area,box,fit,opening,x=0,y=0,zoom=0,raf=0,last=-Infinity,suppress=false,slow=0
 let wheelDelta=0,viewX,viewY,viewZoom,nextFrame=0
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
 const edge=(p,length)=>clamp(38-p,0,38)-clamp(p-length+38,0,38)
 function render(time){
   if(document.hidden||!viewport.isConnected){raf=0;return}
   const elapsed=time-last
   // Keep a 30 Hz deadline rather than losing a whole frame on displays
   // reporting two 16 ms ticks. Discrete zoom/fit commands need one paint.
   const interval=1000/30
   if(terrain.paced&&time>=last&&time+2<nextFrame){
     raf=requestAnimationFrame(render)
     return
   }
   nextFrame=terrain.paced&&time>=last&&Math.abs(time-nextFrame)<interval/2
     ?nextFrame+interval:time+interval
   if(auto&&!terrain.paced){
     // Ignore idle time. Only a sustained run of late frames during input
     // can reduce the budget, never a single slow tap or a theme switch.
     slow=elapsed>28&&elapsed<100?slow+1:0
     if(slow>=12)terrain.throttle()
   }
   last=time
   finishSegment()
   arrange.follow()
   if(wheelDelta){
     // Combine a trackpad burst into a single anchored scale operation.
     scaleAt(Math.exp(-wheelDelta*.002),wheelAt)
     wheelDelta=0
   }
   raf=0
   constrain()
   if(drag?.moving){
     const {point}=drag
     if(!drag.started){
       drag.started=true
       arrange.start(drag.index,drag.event)
     }
     // Pan under a held pot at the viewport edge. Reproject after moving
     // the camera so the drop and preview always use the same coordinates.
     if(!drag.done){
       const dx=edge(point.x,area.width),dy=edge(point.y,area.height)
       if(dx||dy){
         const dt=Math.min(elapsed,40)*.016
         const oldX=x,oldY=y
         x+=dx*dt
         y+=dy*dt
         constrain()
         if(x!==oldX||y!==oldY)draw()
       }
     }
     arrange.move((point.x-x)/zoom,(point.y-y)/zoom,true,drag.grab)
     if(drag.done){arrange.finish();drag=null}
   }else if(hover&&arrange.carrying()){
     arrange.move((hover.x-x)/zoom,(hover.y-y)/zoom)
   }
   if(viewX===x&&viewY===y&&viewZoom===zoom)return
   viewX=x
   viewY=y
   viewZoom=zoom
   bed.dataset.zoom=(zoom<opening?
     minZoom+(startZoom-minZoom)*Math.log(zoom/fit)/Math.log(opening/fit):zoom/unit).toFixed(2)
   bed.style.transform='translate3d('+x/unit+'px,'+y/unit+'px,0) scale('+zoom/unit+')'
   bounds.left=(-area.left-x)/zoom
   bounds.top=(-area.top-y)/zoom
   bounds.right=(area.right-x)/zoom
   bounds.bottom=(area.bottom-y)/zoom
   terrain.detail(zoom,bounds)
 }
 function draw(){
   if(!raf&&!document.hidden&&!controller.signal.aborted)raf=requestAnimationFrame(render)
 }
 function constrain(){
   const halfW=Math.min(box.width,plan.width*zoom)/2
   const halfH=Math.min(box.height,plan.height*zoom)/2
   const minX=box.x+halfW-limits.right*zoom,maxX=box.x-halfW-limits.left*zoom
   const minY=box.y+halfH-limits.bottom*zoom,maxY=box.y-halfH-limits.top*zoom
   x=clamp(x,minX,maxX)
   y=clamp(y,minY,maxY)
   // The octagonal outline also bounds the camera at the corner terraces.
   const px=(box.x-x)/zoom,py=(box.y-y)/zoom
   plan.groundAt(px,py,ground)
   const dx=ground.x-px,dy=ground.y-py
   const distance=Math.hypot(dx*zoom/halfW,dy*zoom/halfH)
   if(distance<=.5)return
   const shift=zoom*(1-.5/distance)
   x=clamp(x-dx*shift,minX,maxX)
   y=clamp(y-dy*shift,minY,maxY)
 }
 function reset(){
   nextFrame=0
   wheelDelta=0
   zoom=opening
   x=box.x-home.x*zoom
   y=box.y-home.y*zoom
   // A collection moved entirely to a distant court should still be visible.
   if(plan.plots.length&&!plan.plots.some((_,i)=>alertVisible(i)))return focus(0)
   draw()
 }
 function measure(){
   const r=viewport.getBoundingClientRect(),f=frame.getBoundingClientRect()
   if(!r.width||!r.height||!f.width||!f.height)return
   if(box&&area.width===r.width&&area.height===r.height&&area.left===r.left&&area.top===r.top&&
     box.width===f.width&&box.height===f.height&&box.x===f.left-r.left+f.width/2&&box.y===f.top-r.top+f.height/2&&
     area.right===innerWidth-r.left&&area.bottom===innerHeight-r.top&&area.dpr===window.devicePixelRatio)return
   const old=box,overview=zoom&&Math.abs(zoom-fit)<.0001
   const initial=!zoom||Math.abs(zoom-opening)<.0001&&
     Math.abs(x+home.x*zoom-old.x)<1&&Math.abs(y+home.y*zoom-old.y)<1
   area={dpr:window.devicePixelRatio,left:r.left,top:r.top,width:r.width,height:r.height,right:innerWidth-r.left,bottom:innerHeight-r.top}
   box={x:f.left-r.left+f.width/2,y:f.top-r.top+f.height/2,width:f.width,height:f.height}
   // Two fixed landmarks on the zoom dial. 0.55 fits the entire island,
   // 1.20 frames the pond. Keep the physical scale continuous in between.
   const previous=unit
   fit=Math.min(box.width/plan.width,box.height/plan.height)
   unit=Math.max(fit,Math.min(1,box.width/560,box.height/430))
   bed.style.zoom=String(unit)
   opening=startZoom*unit
   terrain.resolution(maxZoom*unit,fit,unit)
   viewZoom=null
   if(initial)return reset()
   if(overview){
     zoom=fit;x=box.x-plan.home.x*zoom;y=box.y-overviewY*zoom
     return draw()
   }
   zoom=clamp(zoom/previous*unit,fit,maxZoom*unit)
   x=box.x-(old.x-x)*unit/previous
   y=box.y-(old.y-y)*unit/previous
   draw()
 }
 function scaleAt(factor,from,to=from){
   const next=clamp(zoom*factor,fit,maxZoom*unit)
   x=to.x-(from.x-x)*next/zoom
   y=to.y-(from.y-y)*next/zoom
   zoom=next
   if(zoom===fit){x=box.x-plan.home.x*zoom;y=box.y-overviewY*zoom}
   draw()
 }
 function zoomBy(factor){
   nextFrame=0
   scaleAt(factor<1?Math.min(factor,Math.pow(fit/opening,.25)):factor,box)
 }
 function focus(i){
   nextFrame=0
   const p=plan.plots[i]
   if(!p)return
   zoom=Math.max(zoom,opening)
   x=box.x-p.x*zoom
   y=box.y-(p.y-60*p.size)*zoom
   draw()
 }
 function anchor(out){
   if(!first)return
   out.x=second?(first.x+second.x)/2:first.x
   out.y=second?(first.y+second.y)/2:first.y
   out.span=second?Math.max(1,Math.hypot(first.x-second.x,first.y-second.y)):0
 }
 // Fold the last sample into the numeric camera state before changing
 // fingers. The frame callback alone publishes the transform and bounds.
 function finishSegment(){
   if(!travelling)return
   anchor(sample)
   scaleAt(sample.span?sample.span/gesture.span:1,gesture,sample)
   gesture.x=sample.x
   gesture.y=sample.y
   gesture.span=sample.span
   travelling=false
 }
 function point(e,out={}){
   out.x=e.clientX-area.left
   out.y=e.clientY-area.top
   out.id=e.pointerId
   return out
 }
 function world(e){
   const p=point(e)
   return {x:(p.x-x)/zoom,y:(p.y-y)/zoom}
 }
 // Claim pinches before the browser starts its own zoom/fling recognizer.
 // Otherwise Chromium can swallow the first tap after a two-finger release.
 // Single taps keep native clicks and pointer moves remain passive.
 listen(viewport,'touchstart',e=>{
   if(e.touches.length>1&&e.cancelable)e.preventDefault()
 },{passive:false})
 listen(viewport,'pointerleave',()=>{hover=null})
 listen(viewport,'pointerdown',e=>{
   if(e.button!==0||!area||second)return
   hover=null
   if(!first){
     suppress=false
     const slot=e.target.closest('[data-pot]')
     if(slot&&arrange.canDrag(+slot.dataset.pot)){
       // A finger can grab the canopy well above the base. Remember that
       // point in garden coordinates so edge panning keeps the same grip.
       drag={index:+slot.dataset.pot,event:e,grab:e.pointerType==='touch'?world(e):null}
     }
   }else{
     finishSegment()
     cancelDrag()
   }
   if(first){second=point(e);suppress=true}
   else first=point(e)
   anchor(gesture)
 })
 listen(window,'pointermove',e=>{
   const p=first?.id===e.pointerId?first:second?.id===e.pointerId?second:null
   if(!p){
     if(!first&&arrange.carrying()&&e.pointerType!=='touch'&&viewport.contains(e.target)){
       hover=point(e,hoverPoint)
       draw()
     }
     return
   }
   point(e,p)
   if(!suppress){
     const threshold=e.pointerType==='touch'?8:5
     if((p.x-gesture.x)**2+(p.y-gesture.y)**2<threshold**2)return
     suppress=true
     if(drag&&!viewport.hasPointerCapture(e.pointerId))viewport.setPointerCapture(e.pointerId)
   }
   if(drag){
     drag.moving=true
     drag.point=p
   }else travelling=true
   draw()
 })
 function cancelDrag(){
   if(drag?.started)arrange.finish(true)
   drag=null
 }
 function end(e){
   if(first?.id!==e.pointerId&&second?.id!==e.pointerId)return
   finishSegment()
   if(first?.id===e.pointerId)first=second
   second=null
   if(drag?.moving&&e.type==='pointerup'){
     drag.done=true
     drag.point=point(e)
     draw()
   }else cancelDrag()
   anchor(gesture)
 }
 listen(window,'pointerup',end)
 listen(window,'pointercancel',end)
 function release(){
   travelling=false
   first=second=hover=null
   wheelDelta=0
   cancelDrag()
 }
 listen(window,'blur',release)
 listen(document,'visibilitychange',()=>{
   if(!document.hidden){last=-Infinity;nextFrame=0;draw();return}
   cancelAnimationFrame(raf)
   raf=0
   release()
 })
 listen(window,'keydown',e=>{if(e.key==='Escape')cancelDrag()})
 listen(window,'contextmenu',cancelDrag)
 listen(viewport,'click',e=>{
   if(suppress&&e.detail){e.stopPropagation();e.preventDefault()}
 },{capture:true})
 listen(viewport,'wheel',e=>{
   e.preventDefault()
   if(drag)return
   const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?area.height:1)
   wheelDelta+=clamp(dy,-240,240)
   point(e,wheelAt)
   draw()
 },{passive:false})
 // Keep keyboard navigation in the same bounded coordinate system as taps.
 listen(viewport,'focusin',e=>{
   const target=e.target.closest('.landmark')
   if(!target||!target.matches(':focus-visible')||!box)return
   const cx=parseFloat(target.style.left)*zoom,cy=parseFloat(target.style.top)*zoom
   if(Math.abs(cx+x-box.x)>box.width/2-22||Math.abs(cy+y-box.y)>box.height/2-22){
     x=box.x-cx
     y=box.y-cy
     draw()
   }
 })
 listen(viewport,'keydown',e=>{
   const delta={ArrowLeft:[64,0],ArrowRight:[-64,0],ArrowUp:[0,64],ArrowDown:[0,-64]}[e.key]
   if(delta){x+=delta[0];y+=delta[1];draw()}
   else if(e.key==='+'||e.key==='=')zoomBy(1.35)
   else if(e.key==='-')zoomBy(1/1.35)
   else if(e.key==='Home')reset()
   else return
   e.preventDefault()
 })
 const observer=new ResizeObserver(measure)
 observer.observe(viewport)
 observer.observe(frame)
 listen(window,'resize',measure)
 measure()
 // The culling overscan also includes pots behind the HUD. A new
 // infestation should start where both the specimen and signal can be seen.
 function alertVisible(i){
   const p=plan.plots[i],px=x+p.x*zoom,py=y+(p.y-100)*zoom
   return box&&Math.abs(px-box.x)<box.width/2-18&&
     py>box.y-box.height/2+30&&py<box.y+box.height/2
 }
 // Publish the final camera position before the browser's first paint,
 // including a direct visit from an achievement. No intermediate overview.
 function present(){
   if(!area||document.hidden)return
   cancelAnimationFrame(raf)
   raf=0
   render(performance.now())
 }
 return {draw,reset,focus,world,zoomBy,alertVisible,present,
   dispose(){controller.abort();observer.disconnect();cancelAnimationFrame(raf)}}
}

export function mountGarden(c,host,state){
 if(!gardenStyle){
   gardenStyle=document.createElement('style')
   gardenStyle.textContent=botanicalStyles()
   document.head.append(gardenStyle)
 }
 const {j}=c,scope=j.scope
 const phases=phoenixProgress(j).phases.filter(p=>p.complete).map(p=>({...p,kind:cases[p.ids[0]].track}))
 const seeds=gardenSeeds(c,tracks,phases)
 const fromVault=takeVaultSeed()
 if(fromVault)state.seed=fromVault
 state.selected=seeds.find(s=>s.id===state.seed)||seeds[0]
 const tools=Object.keys(toolNames)
 const {room,saveLayout}=gardenLayout(scope,seeds)
 const collection=gardenCollection(scope)
 const position=p=>`--base:${p.site.y-p.y}px;left:${p.x}px;top:${p.y}px;width:${118*p.size}px;${plantLight(room,p)}`
 const toolButton=tool=>`<button type="button" data-zen="${tool}" aria-pressed="false">
   <span class="tool-rest">${toolIcon(tool)}</span><span class="tool-label">${toolNames[tool]}<small></small></span></button>`
 host.innerHTML=`
   <div class="garden-sign"><h1>Botanical Garden</h1></div>
   <div class="zen-account">
     <span class="zen-purse" title="Skill Coins">${careIcon('coin')}<span data-funds></span></span>
     <button class="zen-guide" aria-label="Garden guide" data-zen="help" aria-expanded="false">?</button>
   </div>
   <div class="zen-viewport" role="region" aria-label="Garden beds. Drag to pan, pinch or scroll to zoom." tabindex="0">
     <div class="zen-frame"></div>
     <div class="garden-vapour" aria-hidden="true"></div>
     <div class="garden-breeze" aria-hidden="true">${Array.from({length:6},(_,i)=>
       `<i style="top:${6+i*15}%;animation-delay:-${i*5.37}s;animation-duration:${11+i%4*2}s"></i>`).join('')}</div>
     <div class="zen-rain" aria-hidden="true"></div>
     <div class="zen-bed${seeds.length>6?' crowded':''}" style="width:${room.width}px;height:${room.height}px">
       ${outdoorGarden(room)}
       ${room.plots.map((p,i)=>`<div class="zen-position" data-culled style="${position(p)}">
         <i class="zen-planter" aria-hidden="true"></i>
         <button type="button" class="zen-slot" data-pot="${i}"></button>
       </div>`).join('')}
     </div>
   </div>
   <div class="zen-camera" role="group" aria-label="Garden view">
     <button type="button" data-zen="out" aria-label="Zoom out">−</button>
     <button type="button" data-zen="fit" aria-label="Recenter garden" title="Return to the sanctuary">
       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3"/></svg>
     </button>
     <button type="button" data-zen="in" aria-label="Zoom in">+</button>
     <button type="button" data-zen="lanterns" aria-label="Toggle All Lanterns" aria-pressed="false">
       <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
         <path d="M10 5V3a2 2 0 0 1 4 0v2M4 9l4-4h8l4 4Zm2 0 1 10h10l1-10M5 21h14"/>
         <path class="beacon-glass" d="M7 10h10l-1 8H8Z" stroke="none"/>
         <path d="M12 12v4m-2-2h4"/>
       </svg><span>Lanterns: Off</span>
     </button>
   </div>
   <aside class="plant-card" aria-label="Plant inspector" hidden>
     <button data-zen="close" aria-label="Close inspector">×</button>
     <div class="zen-help" hidden>
       <h2>Garden guide</h2>
       <p>Each achievement grows a different plant. First lessons, capstones and Project Phoenix also earn seeds.</p>
       <p>Drag to pan. Pinch or scroll to zoom. Cross the four stone bridges to reach the outer lawns. Zoom out for the whole garden or use the center button to return to the pond.</p>
       <p>Spin the orrery for a discovery bonus. Tap the solar vane or turbine for a quick spin and a chime.</p>
       <p>Ring the chimes three times for a Harmonic Bloom. Tap a copper lantern to switch its light. The Lanterns button beside zoom turns every light on or off. Your choices stay on this device. Toss a coin at the fountain for a chance at a bonus. Enable sound in the top bar.</p>
       <p>Tap a plant to collect its coins and clear mites. Unlock a glaze once to use it on any pot. Glazes and landmark bonuses stay on this device.</p>
       <p>Tap a pot to inspect it. Pick up a tool and tap a plant to use it. To put it back, tap its shelf spot, right-click or press Escape.</p>
       <p>Drag a pot with a finger or mouse, or pick up the gloves and tap a plant. Set pots anywhere on the lawns and limestone paths, including inlays. Leave space for other pots, the pond, walls and landmarks. A green ring marks open ground, coral marks a blocked spot. Tap another plant to swap, or the same one to cancel. Layouts stay on this device.</p>
       <p>Your ${canSize} drops refill daily and after a scheduled review. Weather changes automatically every 2–4 minutes. Rain showers water every plant for free. Watered plants drop coins. The music box doubles the rate for all plants.</p>
       <p>Look for a bobbing exclamation mark and trembling leaves. Tap the Glitch-Scarab or use the Bug Net on its plant. Catch up to two and collect six floating coins each day.</p>
     </div>
     <div class="plant-info" aria-live="polite">
       <button class="plant-portrait" data-zen="tend" aria-label="Tend selected plant"></button>
       <div class="plant-summary">
         <span class="plant-tag"></span><h2 data-plant-name></h2>
         <small data-zen-stage></small><progress max="3" aria-label="Growth"></progress>
         <p data-lore></p><small data-zen-source></small>
       </div>
       <div class="glaze-picker" role="group" aria-label="Pot glaze">
         <span class="glaze-title"></span>
         ${glazes.map(({clay,rim},i)=>`<button type="button" data-glaze="${i}">
           <i aria-hidden="true" style="--body:#${clay.toString(16)};--lip:#${rim.toString(16)}"></i>
           ${['Terracotta','Sage','Cobalt','Ivory'][i]}<small></small></button>`).join('')}
       </div>
     </div>
   </aside>
   <div class="zen-dock">
     <div class="zen-hint" role="status"></div>
     <div class="zen-tools" role="group" aria-label="Plant care tools">
       ${pottingShelf()}
       ${tools.filter(tool=>tool!=='move').map(toolButton).join('')}
     </div>
     ${toolButton('move')}
   </div>`
 const find=selector=>host.querySelector(selector)
 const bed=find('.zen-bed'),card=find('.plant-card')
 const active=()=>host.isConnected&&scope===j.scope
 const selected=()=>seeds.indexOf(state.selected)
 const buttons=bed.querySelectorAll('[data-pot]')
 const plot=i=>buttons[i]
 const notice=message=>{find('.zen-hint').textContent=message}
 const inspectTip=()=>!collection.discovered?'Tap the brass orrery for a discovery bonus.':
   seeds.length===1?'Complete a lesson to grow your collection.':'Tap a plant to inspect it.'
 let lifted=null
 const message=()=>lifted!==null?'Choose open ground. Tap a plant to swap or cancel.':
   toolTips[state.tool]||(state.music?'Happy plants · Double coin rate'+(soundEnabled()?'':' · Sound muted'):inspectTip())
 let day=dayNumber(),plants,can,coin=null,mite=null,coinTime=0,bugTime=0,stopMusic
 let nextBug=12+Math.random()*8
 let funds=collection.balance(c)
 const {preference,quality}=graphics()
 const auto=preference==='auto'
 const terrain=renderGarden(bed,room,quality,updatePot,preference,scope)
 const hand=gardenHand(host,state,()=>{caption();notice(message())},clearMove,()=>camera.draw())
 const chimes=windChimes(host)
 let destination,highlight
 const ring=document.createElement('i')
 ring.className='zen-landing placement-ring'
 ring.setAttribute('aria-hidden','true')
 function preview(x,y,dragging=false,grab=null){
   if(lifted===null)return
   const held=room.plots[lifted]
   // Aim swaps with the finger, but test the ground under the pot's base.
   const aimX=x,aimY=y
   if(grab){
     x+=held.site.x-grab.x
     y+=held.site.y-grab.y
   }
   const drop=terrain.dropAt(lifted,x,y,aimX,aimY)
   if(drop.site){
     x=drop.site.x
     y=drop.site.y
   }
   if(dragging){
     terrain.dragPlant(lifted,x-held.site.x,y-held.site.y-10)
     plot(lifted).parentElement.style.transform='translate3d('+(x-held.site.x)+'px,'+(y-held.site.y-10)+'px,0)'
   }
   ring.style.transform='translate3d('+x+'px,'+y+'px,0)'
   const target=drop.button
   if(highlight!==target){
     highlight?.classList.remove('is-over')
     highlight=target
     highlight?.classList.add('is-over')
   }
   destination=drop.site
   ring.classList.toggle('is-over',!!destination)
 }
 const camera=landscapeCamera(find('.zen-viewport'),bed,room,terrain,auto,{
   follow:hand.follow,
   canDrag:i=>active()&&(!state.tool||
     state.tool==='move'&&(lifted===null||lifted===i)),
   start(i,e){
     if(!state.tool)hand.pick('move',e)
     if(lifted===null)lift(i)
     plot(i).parentElement.classList.add('drag-pot')
   },
   carrying:()=>lifted!==null,
   move:preview,
   finish(cancel){if(lifted!==null)place(cancel?null:destination)}
 })
 let raining=false
 function inspect(mode){
   card.hidden=!mode
   find('.zen-hint').hidden=!!mode
   find('.zen-help').hidden=mode!=='help'
   find('.plant-info').hidden=mode!=='plant'
   find('.zen-guide').setAttribute('aria-expanded',String(mode==='help'))
   state.inspect=mode
 }
 // Rain supplies hydration for as long as it falls. Only manual watering
 // writes a daily growth record or consumes a drop from the can.
 function mood(i){
   return mite?.i===i?'bug':state.music?'happy':plants[i].watered?'content':'thirsty'
 }
 function condition(i){
   const hydration=raining?'Rain-Watered':plants[i].watered?'Watered':'Thirsty'
   return hydration+({bug:' · Glitch-Scarab',happy:' · Happy',content:' · Content',thirsty:''})[mood(i)]
 }
 function label(i){
   const {seed,stage}=plants[i]
   return seed.name+' · '+seed.tag+' · '+growth[stage]+' · '+condition(i)+' · '+seed.source
 }
 const glazebuttons=Array.from(card.querySelectorAll('[data-glaze]'))
 function glazeControls(i){
   const current=collection.glaze(seeds[i].id)
   for(const [index,b] of glazebuttons.entries()){
     const {name,cost}=glazes[index],owned=collection.unlocked.has(index)
     const active=index===current
     const text=active?'Applied':owned?'Apply':cost+' coins'
     b.setAttribute('aria-pressed',String(active))
     b.setAttribute('aria-label',name+' · '+text)
     b.title=name+' · '+text
     b.querySelector('small').textContent=text
   }
   find('.glaze-title').textContent=glazes[current].name
 }
 function chooseGlaze(index){
   const i=selected(),seed=seeds[i],glaze=glazes[index]
   if(!glaze||collection.glaze(seed.id)===index)return
   const cost=collection.unlocked.has(index)?0:glaze.cost
   funds=collection.balance(c)
   if(funds<cost){
     find('.glaze-title').textContent='Need '+(cost-funds)+' more Skill Coins'
     return notice('Collect coins from plants, the orrery or fountain.')
   }
   const saved=collection.apply(seed.id,index)
   funds=collection.balance(c)
   caption()
   react(plot(i));react(find('.plant-portrait'))
   const p=room.plots[i]
   terrain.scatter([p.x,p.y-26],'gold',6)
   notice(glaze.name+(saved?' applied.':' applied for this session.'))
 }
 function reward(amount){
   if(!amount)return
   funds=collection.balance(c)
   caption()
 }
 let chimeCount=0,lastToss=-Infinity
 function playLandmark(action,button){
   if(action==='lantern'){
     const lit=terrain.beacon(+button.dataset.lamp)
     chimes.play(lit?'beacon':'dim')
     notice('Beacon '+(+button.dataset.lamp+1)+(lit?' lit':' dimmed')+' · Circuit pulse')
   }else if(action==='orrery'){
     terrain.action('orrery')
     const bonus=collection.discover()
     reward(bonus)
     notice(bonus?'First orbit · +2 Skill Coins':'Constellation traced')
   }else if(action==='turbine'||action==='vane'){
     terrain.action('gust')
     chimes.play('gust')
     notice('Wind gust · The blades spin')
   }else if(action==='chime'){
     chimes.play()
     if(++chimeCount===3){
       chimeCount=0
       terrain.action('bloom')
       const [x,y]=room.chime
       for(const b of terrain.visiblePots){
         const p=room.plots[+b.dataset.pot]
         const d=Math.hypot(p.x-x,(p.y-y)*1.5)
         if(d<650)react(b,true,Math.round(d*1.2))
       }
       notice('Harmonic Bloom · The garden is singing!')
     }else notice('Wind chimes · '+chimeCount+' / 3'+(soundEnabled()?'':' · Turn on sound to hear them.'))
   }else if(action==='fountain'){
     const now=performance.now()
     if(now-lastToss<950)return
     lastToss=now
     terrain.action('fountain')
     chimes.play('splash')
     const bonus=collection.toss()
     reward(bonus)
     if(bonus)terrain.scatter(room.spout,'coin',5,670)
     notice(bonus?'Lucky splash · +1 Skill Coin!':'Make a wish · Try another toss')
   }
 }
 let shown
 function caption(){
   const i=selected(),p=plants[i]
   glazeControls(i)
   const glaze=collection.glaze(p.seed.id)
   const key=p.seed.id+'-'+p.stage+'-'+glaze
   if(key!==shown){
     shown=key
     find('.plant-portrait').innerHTML=plantArt(p.seed,p.stage,room.plots[i].pot,false,glazes[glaze])
     find('[data-plant-name]').textContent=p.seed.name
     find('.plant-tag').textContent=p.seed.tag
     find('[data-lore]').textContent=p.seed.lore
     find('[data-zen-source]').textContent='Unlocked by '+p.seed.source
   }
   find('.plant-portrait').dataset.mood=mood(i)
   find('.plant-portrait').toggleAttribute('data-watered',p.watered)
   find('[data-zen-stage]').textContent=growth[p.stage]+' · '+condition(i)
   find('progress').value=p.stage
   find('[data-funds]').textContent=funds.toLocaleString()
   find('.zen-purse').setAttribute('aria-label',funds+' Skill Coins')
   const tags={water:raining?'Rain-Watered':can.left+' / '+canSize,feed:'4 coins',music:state.music?(soundEnabled()?'Playing':'Muted'):'Off',bug:'+'+bugXP+' XP',move:'Move plant'}
   for(const tool of tools){
     const b=find('[data-zen="'+tool+'"]')
     if(tool==='water')b.disabled=raining
     b.setAttribute('aria-pressed',String(tool==='music'?!!state.music:state.tool===tool))
     b.querySelector('small').textContent=tags[tool]
   }
   for(const b of terrain.visiblePots)updatePot(+b.dataset.pot,b)
   terrain.refreshPlants()
 }
 function updatePot(k,b){
   if(!plants)return
   const glaze=collection.glaze(seeds[k].id)
   if(b.dataset.stage!==String(plants[k].stage)||b.dataset.finish!==String(glaze))paint(k,glaze)
   b.setAttribute('aria-pressed',String(selected()===k))
   b.parentElement.style.setProperty('--glaze-rim','#'+glazes[glaze].rim.toString(16))
   const posture=mood(k)
   b.dataset.mood=posture
   b.toggleAttribute('data-watered',plants[k].watered)
   b.setAttribute('aria-label',lifted===null?label(k):k===lifted?'Cancel move of '+plants[k].seed.name:'Swap with '+plants[k].seed.name)
   b.classList.toggle('zen-happy',posture==='content'||posture==='happy')
 }

 function paint(i,glaze=collection.glaze(seeds[i].id)){
   const {seed,stage}=plants[i],b=plot(i)
   b.dataset.finish=glaze
   b.dataset.stage=stage
   b.innerHTML=plantArt(seed,stage,room.plots[i].pot,true,glazes[glaze])+'<span class="zen-thirst" aria-hidden="true"></span>'
 }
 function showBed(){
   plants=plantStatus(j,seeds,day,raining)
   can=wateringCan(j,day)
   caption()
 }
 function choose(index){
   state.selected=seeds[index]
   state.seed=state.selected.id
   caption()
   notice(message())
 }
 function clearMove(){
   if(lifted===null)return
   highlight?.classList.remove('is-over')
   destination=highlight=null
   const el=plot(lifted)
   el.removeAttribute('data-lifted')
   el.parentElement.classList.remove('drag-pot')
   el.parentElement.style.transform=''
   ring.remove()
   lifted=null
   terrain.replant()
 }
 function lift(i){
   inspect(null)
   lifted=i
   choose(i)
   plot(i).setAttribute('data-lifted','')
   bed.append(ring)
   // A tap on a tall crown can project into the pond behind the pot.
   const {x,y}=room.plots[i].site
   preview(x,y)
 }
 function place(site){
   if(lifted===null||state.tool!=='move')return
   const i=lifted,changed=movePlant(room,i,site)
   for(const k of changed)plot(k).parentElement.style.cssText=position(room.plots[k])
   hand.putBack()
   caption()
   plot(i).focus({preventScroll:true})
   if(!changed.length)return notice('Move cancelled.')
   for(const k of changed)react(plot(k))
   const moved=changed.length===2?'Plants swapped.':seeds[i].name+' moved.'
   notice(saveLayout()?moved:moved+' Storage unavailable. This layout is temporary.')
 }
 // Play on nested groups, leaving the idle joints and the tap target alone.
 function react(root,growing=false,delay=0){
   if(!root||reduced()||root.parentElement.hasAttribute('data-culled'))return
   terrain.animatePlants(delay+650)
   const spring=(selector,poses,duration)=>{
     const joint=root.querySelector(selector)
     if(!joint)return
     for(const a of joint.getAnimations())if(a.id==='garden-reaction')a.cancel()
     joint.animate(poses.map(transform=>({transform,opacity:1})),{
       duration,delay,id:'garden-reaction',fill:'backwards',easing:'ease-out'
     })
   }
   spring('.bot-spring',growing?
     ['scale(.83,.75)','scale(1.09,1.24)','scale(1.12,.91)','scale(.97,1.09)','scale(1.03,.98)','none']:
     ['none','rotate(-10deg) scale(1.11,.87)','rotate(9deg) scale(.94,1.13)','rotate(-5deg)','rotate(2deg)','none'],620)
   spring('.bot-flutter',['none','rotate(16deg)','rotate(-14deg)','rotate(9deg)','rotate(-5deg)','none'],540)
   spring('.bot-pot',['none','rotate(2deg) scaleY(.97)','rotate(-1.6deg)','none'],470)
 }
 function poke(i,event){
   inspect('plant')
   if(mite?.i===i)claim('bug',event)
   if(coin?.i===i)return claim('coin',event)
   chimes.play('rustle')
   if(state.music)burst(i,'music')
   else{
     react(plot(i))
     react(find('.plant-portrait'))
   }
 }
 function burst(i,tool,growing=false){
   const b=plot(i)
   if(tool!=='music')gardenSound(tool)
   if(!b||reduced()||b.parentElement.hasAttribute('data-culled'))return
   const p=room.plots[i]
   terrain.scatter([p.x,p.y-46],tool,growing?12:7,tool==='coin'?0:300)
   // Fade only the effect SVG, never a plant, pot or collectible.
   const parent=b.parentElement
   parent.querySelector(':scope > .care-fx')?.remove()
   parent.insertAdjacentHTML('beforeend',careEffect(tool))
   const fx=parent.querySelector(':scope > .care-fx')
   if(fx){
     const fade=fx.animate([{opacity:1,offset:.88},{opacity:0}],tool==='coin'?820:1290)
     fade.onfinish=fade.oncancel=()=>fx.remove()
   }
   const delay=growing?400:tool==='bug'?310:0
   react(b,growing,delay)
   if(!card.hidden&&i===selected())react(find('.plant-portrait'),growing,delay)
 }
 function care(i,event){
   if(state.tool==='move')return lifted===null?lift(i):place(room.plots[i].site)
   funds=collection.balance(c)
   plants=plantStatus(j,seeds,day,raining)
   can=wateringCan(j,day)
   choose(i)
   if(!state.tool)return poke(i,event)
   const tool=state.tool
   if(tool==='bug'){
     if(mite?.i===i)return claim('bug',event)
     return notice('No mites here. Look for the floating exclamation mark.')
   }
   const {seed,stage,watered}=plants[i]
   if(tool==='water'){
     if(raining)return notice('Rain-Watered · No drops needed.')
     if(watered){
       hand.putBack()
       caption()
       inspect('plant')
       return notice('Already watered. Come back tomorrow or use fertilizer.')
     }
     if(!can.left)return notice('The can is empty. Finish a scheduled knowledge review or return tomorrow.')
     j.set('date.zen-water-'+day+'-'+seed.id,day)
   }else{
     if(stage>=3)return notice('This plant is already a Radiant Masterwork.')
     if(funds<4)return notice('Fertilizer costs 4 Skill Coins. Collect a floating coin or complete a lesson.')
     j.set('date.zen-feed-'+seed.id+'-'+stage,day)
     funds=collection.balance(c)
   }
   plants=plantStatus(j,seeds,day,raining)
   can=wateringCan(j,day)
   hand.apply(event,plot(i))
   paint(i)
   caption()
   burst(i,tool,stage<3)
   notice(stage<3?seed.name+' grew into '+growth[stage+1]+'!':'Refreshed! This masterwork is happy.')
 }

 // There is at most one live coin and one live mite. Reuse their artwork.
 const drops={}
 const dropKey=kind=>'date.zen-'+kind+'-'+day+'-'
 function spawn(kind){
   const bug=kind==='bug',count=j.keys(dropKey(kind)).length
   if(count>=(bug?2:6))return
   const available=Array.from(terrain.visiblePots).filter(b=>
     bug?camera.alertVisible(+b.dataset.pot):b.classList.contains('zen-happy'))
   if(!available.length)return
   const b=available[Math.floor(Math.random()*available.length)]
   if(!drops[kind]){
     const el=drops[kind]=document.createElement('button')
     el.type='button'
     if(!bug)el.setAttribute('aria-label','Collect 2 Skill Coins')
     el.innerHTML=bug?glitchMite():careIcon('coin')
   }
   const el=drops[kind]
   el.disabled=false
   el.className='zen-drop'
   el.dataset.zen=bug?'catch':'coin'
   b.parentNode.append(el)
   const drop={i:+b.dataset.pot,key:dropKey(kind)+count,el}
   if(bug){
     mite=drop
     el.setAttribute('aria-label','Catch Glitch-Scarab on '+plants[drop.i].seed.name+' · '+bugXP+' XP and 4 Skill Coins')
     caption()
     if(!state.tool)notice('Glitch-Scarab on '+plants[drop.i].seed.name+'! Tap the bug or use the Bug Net.')
   }
   else coin=drop
 }
 function claim(kind,event){
   const bug=kind==='bug',drop=bug?mite:coin
   if(!drop)return
   if(bug&&state.tool==='bug')hand.apply(event,drop.el)
   if(bug&&!reduced()){
     // Retire the target immediately while the net carries the mite away.
     drop.el.disabled=true
     drop.el.removeAttribute('data-zen')
     drop.el.classList.add('pest-pop')
     const pop=drop.el.animate([
       {transform:'scale(1)',opacity:1},
       {transform:'scale(1.24) rotate(-16deg)',offset:.38},
       {transform:'translateY(-40%) scale(.12) rotate(32deg)',opacity:0}
     ],{delay:250,duration:280,fill:'both'})
     pop.onfinish=()=>{drop.el.remove();pop.cancel()}
   }else drop.el.remove()
   if(bug){mite=null;bugTime=0;nextBug=35+Math.random()*45}
   else{coin=null;coinTime=0}
   if(j.get(drop.key)){caption();return notice('Already collected.')}
   j.set(drop.key,day)
   funds=collection.balance(c)
   if(bug)c.updateXP()
   burst(drop.i,kind);caption()
   notice(bug?'Glitch-Scarab cleared! +'+bugXP+' XP · +4 Skill Coins':'Collected 2 Skill Coins!')
 }
 function sound(){
   if(document.hidden||!soundEnabled())chimes.stop()
   stopMusic?.()
   stopMusic=state.music&&active()&&!document.hidden?windMusicBox():null
 }
 function updateDay(){
   if(day===dayNumber())return
   day=dayNumber()
   coin?.el.remove();mite?.el.remove()
   coin=mite=null;coinTime=bugTime=0
   showBed();notice('New day! The watering can is full.')
 }
 function speaker(e){
   if(e.composedPath().some(el=>el.hasAttribute?.('data-sound'))){
     sound();caption();notice(message())
   }
 }
 host.onclick=e=>{
   const b=e.composedPath().find(el=>el instanceof HTMLButtonElement)
   if(!active())return
   if(!b){
     if(lifted!==null&&e.target.closest('.zen-viewport')){
       const {x,y}=camera.world(e)
       preview(x,y)
       if(destination)place(destination)
       else notice('Choose open lawn or limestone clear of the pond, walls, landmarks and other pots.')
       return
     }
     if(!e.target.closest('.plant-card'))inspect(null)
     return
   }
   weather.read()
   updateDay()
   if(b.dataset.pot!=null)return care(+b.dataset.pot,e)
   const action=b.dataset.zen
   if(b.dataset.glaze!=null)return chooseGlaze(+b.dataset.glaze)
   if(b.classList.contains('landmark'))return playLandmark(action,b)
   if(action==='lanterns'){
     const lit=terrain.toggleAll()
     chimes.play(lit?'beacon':'dim')
     return notice(lit?'All lanterns lit.':'All lanterns off.')
   }
   if(action==='water'&&raining)return
   if(action==='close'||action==='help'){
     const help=action==='help'&&state.inspect!=='help'
     inspect(help?'help':null)
     if(!help)plot(selected())?.focus({preventScroll:true})
     return
   }
   if(action==='tend')return care(selected(),e)
   if(action==='fit'||action==='in'||action==='out'){
     inspect(null)
     return action==='fit'?camera.reset():camera.zoomBy(action==='in'?1.35:1/1.35)
   }
   if(action==='coin'){
     // Touch hit testing can choose the floating coin over its plant.
     // A bare-handed harvest should show the same plant in either case.
     if(coin&&!state.tool){
       choose(coin.i)
       inspect('plant')
     }
     return claim('coin',e)
   }
   if(action==='catch')return claim('bug',e)
   if(action==='music'){
     hand.putBack()
     state.music=!state.music
     sound();caption()
     if(state.music)burst(selected(),'music')
     notice(state.music?message():'Music box closed. Watered plants stay happy.')
   }else if(tools.includes(action)){
     inspect(null)
     hand.pick(action,e)
     caption();notice(message())
   }
 }
 const weather=gardenWeather(host,j,(night,rain)=>{
   if(scope!==j.scope)return
   terrain.light(night)
   if(rain&&state.tool==='water')hand.putBack()
   if(plants&&raining===rain)return
   raining=rain
   if(!plants)return
   plants=plantStatus(j,seeds,day,raining)
   caption()
   notice(message())
 })
 showBed()
 if(fromVault===state.selected.id){
   camera.focus(selected())
   inspect('plant')
 }else inspect(state.inspect)
 camera.present()
 notice(message())
 let timer,disposed=false
 function tick(){
   if(!active())return dispose()
   if(document.hidden||c.dialog.open)return
   weather.read()
   updateDay()
   if(!coin&&terrain.visiblePots.size&&(state.music||bed.querySelector('.zen-position:not([data-culled]) .zen-happy'))){
     coinTime+=state.music?2:1
     if(coinTime>=16){spawn('coin');coinTime=0}
   }
   if(!mite&&++bugTime>=nextBug){spawn('bug');bugTime=0}
 }
 function visibility(){
   clearInterval(timer)
   host.toggleAttribute('data-sleep',document.hidden)
   if(!document.hidden)timer=setInterval(tick,1000)
   sound()
 }
 function route(){
   if(!active()||!location.hash.startsWith('#/garden'))dispose()
 }
 visibility()
 window.addEventListener('hashchange',route)
 document.addEventListener('visibilitychange',visibility)
 document.addEventListener('click',speaker)
 function dispose(){
   if(disposed)return
   disposed=true
   clearInterval(timer);stopMusic?.();stopMusic=null
   window.removeEventListener('hashchange',route)
   weather.dispose()
   hand.dispose()
   chimes.stop()
   terrain.dispose()
   camera.dispose()
   document.removeEventListener('visibilitychange',visibility)
   document.removeEventListener('click',speaker)
 }
 return dispose
}
