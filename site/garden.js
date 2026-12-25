import {needsContent,withContent} from './catalog.js'
import {dayNumber,progress} from './core.js'
import {escapeText as esc} from './widgets.js'
import {mastery,study,careerMap,careers,nextQuest,reviewDate} from './journey.js'
import {sprig} from './living.js'
import {cases,tracks,phoenixProgress,restoreDistrict,defaults} from './cases.js'
import {missionList,play,bosses,career,paths} from './missions.js'
import {island} from './island.js'
import {portfolio} from './portfolio.js'
import {sandbox} from './free.js'
import {graphics,setGraphics,terraceArt,plantArt,plotPoint,careIcon} from './world.js'
import {gardenSeeds} from './vault.js'
import {campus,raiseBuilding} from './scenery.js'
import {equipment,outfit,rank,particles,reduced,soundButton,soundEnabled,windMusicBox,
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
 page('Recommended next',`${j.get('sprig','always')==='always'?'<div class="field-note">'+sprig('wave')+'Tap the island to walk with Sprig. Choose a quest flag to try its sandbox.</div>':''}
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
 const {preference,quality}=graphics()
 const select=(key,title,opts,base)=>`<label>${title}<select data-setting="${key}">${Object.entries(opts).map(([v,label])=>`<option value="${v}" ${String(j.get(key,base))===v?'selected':''}>${label}</option>`).join('')}</select></label>`
 page('Island settings',`<div class="eyeline">Skillgrid 5.0 · Adventure</div><label>Display name<input maxlength="32" data-setting="name" value="${esc(j.get('name','Explorer'))}"></label>
 <label>Graphics quality<select data-setting="graphics">${['auto','low','balanced','high'].map((id,i)=>`<option value="${id}" ${preference===id?'selected':''}>${['Automatic','Low','Balanced','High'][i]}</option>`).join('')}</select></label>
 <small data-quality-note>Current quality · ${quality}. This setting stays on this device.</small>
 ${select('sprig','Sprig',{always:'Always visible',hints:'Hints only',hidden:'Hidden'},'always')}
 ${select('weather','Environmental effects',{auto:'Local weather or timed cycle',clear:'Clear',mist:'Mist',drizzle:'Drizzle',snow:'Snow',calm:'Lighting only',rain:'Soft rain',leaves:'Drifting leaves',flies:'Fireflies',off:'Off'},'auto')}
 <small>Auto uses your approximate location with permission. Without it, the weather changes every four minutes. Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>.</small>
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
 const actions={next:()=>next(c,c.path),radar:()=>radar(c,c.path),settings:()=>settings(c),daily:()=>daily(c),missions:()=>missionList(c),bosses:()=>bosses(c),career:()=>career(c),island:()=>headquarters(c),hq:()=>headquarters(c),goals:()=>roadmaps(c),phoenix:()=>city(c),portfolio:()=>portfolio(c),sandbox:()=>sandbox(c)}
 actions[id]?.()
}

function guideCard(c,words,pose='wave'){
 return `<div class="field-note">${c.j.get('sprig','always')==='always'?sprig(pose):''}<span>${esc(words)}</span></div>`
}
function skipTour(c){
 c.j.set('date.sprig-intro',dayNumber())
 c.dialog.querySelector('[data-action=close]').click()
}
function roadmaps(c,name=c.j.get('career')){
 const {j,page,button,data,done}=c
 const routes=careers.map(([title])=>careerMap(data,done,title))
 const route=routes.find(r=>r.name===name)||routes[0]
 const primary=route.path
 page('Career roadmaps',`${guideCard(c,'Pick a goal. I’ll find a starting quest and bring back skills when they’re due for review.')}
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
 if(!pick)return page('Roadmap complete',`${guideCard(c,'All your quests are complete. Come back for scheduled reviews or choose another career.','cheer')}${button('goals','Choose a new goal')}`,{goals:()=>roadmaps(c)})
 const {path,n,reason}=pick
 const m=mastery(j,n.id)
 page('Personalized quest',`${guideCard(c,summary||reason,'point')}
  <div class="garden-card"><small>${path.title} · ${n.level} · ${n.minutes} min</small><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p>
  ${m.miss?'<p>Focus on the worked example before trying the lab.</p>':''}
  ${c.done(n)&&m.due?'<small>Recall scheduled for '+reviewDate(m.due)+'</small>':''}</div>
  <p>Explore the lesson, complete the lab and apply what you learned to a new case.</p>
  <div class="garden-controls">${button('start',c.done(n)?'Start review':'Start personalized quest')}${button('skip','Skip')}</div>`,{
   start:()=>{j.set('date.sprig-intro',dayNumber());c.go(path,n,false,true)},skip:()=>skipTour(c)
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
   ${guideCard(c,'Try your best. This check helps me choose your first quest. Your XP stays the same.')}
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
     j.set('date.sprig-intro',dayNumber())
     const pick=nextQuest(data,j,done,main)
     questCard(c,pick,score+' / 3 correct. '+(score===3?'Let’s put your knowledge to work.':pick?.reason||'Good practice.'))
    }})
 }
 ask()
}

const wings=[
 ['net','Server Room'],['cyber','Security Operations Center (SOC)'],['music','Recording Studio'],
 ['ai','Robotics Lab'],['game','Retro Arcade'],['software','Dev Command Deck'],
 ['cloud','Dev Command Deck · Cloud'],['trade','Trading Terminal']
]
function headquarters(c){
 const {data,done,j}=c
 const lots=wings.map(([id,name])=>{
  const s=data.paths.find(path=>path.id===id)
  const count=s.nodes.filter(done).length
  const level=count===s.nodes.length?3:count>=Math.ceil(s.nodes.length/2)?2:count>=2?1:0
  return [id,name,level,count,s.nodes.length]
 })
 const {level}=progress(data,c.p())
 const completed=lots.filter(x=>x[2]).length
 const wardrobe=()=>{
  const gear=equipment(level,j)
  return `${j.get('sprig','always')==='always'?`<div class="field-note"><div style="position:relative;flex:none;width:58px;aspect-ratio:6/7">${sprig('wave')}${outfit(level,j)}</div><span>Sprig · ${gear.label}<br><small>${rank(level)}${gear.next?' · '+gear.next+' at level '+gear.nextLevel:' · Full kit earned'}</small></span></div>`:''}
   ${gear.earned?`<div class="garden-controls">${['Wear latest rank','Scarf','Satchel','Goggles'].slice(0,gear.earned+1).map((name,i)=>`<button type="button" data-gear="${i}" aria-pressed="${j.get('step.sprig-kit',0)===i}">${name}</button>`).join('')}</div>`:''}`
 }
 const phases=phoenixProgress(j).phases.filter(p=>p.complete).map(p=>({...p,kind:cases[p.ids[0]].track}))
 const seeds=gardenSeeds(c,tracks,phases)
 const garden={selected:seeds.find(s=>s.id===c.seed)||seeds[0],tool:'water',music:false}
 const summary=`<section class="zen" aria-label="Zen Garden"></section><div class="garden-card">
   <div class="eyeline">Personal Headquarters · ${completed}/8 wings · ${j.keys('date.relic-').length}/32 compasses</div>
   <details><summary>Wings and upgrades</summary>${campus(lots,'Headquarters, '+completed+' of 8 wings built')}<p>Complete two lessons in a track to open its wing. It grows at halfway and again when you finish the track.</p>
   ${lots.map(([id,name,tier,count,total])=>`<div class="trail-row"><span><b>${name}</b><br><small>${data.paths.find(s=>s.id===id).title} · ${count}/${total}</small></span>${['Planned','Open','Expanded','Complete'][tier]}</div>`).join('')}
   <p>One landmark in each tier hides a compass. Look for a glint near a building and tap it.</p></details>
   <div data-wardrobe>${wardrobe()}</div>
  </div><h3>Island grounds</h3><p>Earn 3 Skill Coins per new lesson. Choose a cosmetic from Inventory, then tap a free plot.</p>`
 // Keep the existing editor, inventory ledger, undo stack and layout encoding.
 // Only the editor's wallet reads this count. Its daily unit is worth two
 // coins. Apply the signed garden balance here without issuing daily XP,
 // changing item ownership, or writing synthetic challenges to the journal.
 const wallet={...j,keys(prefix){
   const keys=j.keys(prefix)
   if(prefix!=='daily.')return keys
   const {credit,spent}=gardenEarnings(j)
   return credit===spent?keys:{length:keys.length+(credit-spent)/2}
 }}
 island({...c,j:wallet,page(title,body,actions,init){
  c.page(title,summary+body,actions,root=>{
   init?.(root)
   mountGarden(c,root,garden,seeds,lots,level)
   const rack=root.querySelector('[data-wardrobe]')
   rack.onclick=e=>{
    const b=e.target.closest('[data-gear]')
    if(!b)return
    e.stopPropagation()
    const v=+b.dataset.gear
    if(v>equipment(level,j).earned)return
    j.set('step.sprig-kit',v)
    rack.innerHTML=wardrobe()
    const kit=root.querySelector('.zen-walker .sprig-kit')
    if(kit)kit.outerHTML=outfit(level,j)
    rack.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
   }
  })
 }})
}

function city(c,latest=-1){
 const {j,page,button}=c
 const {phases,active,count}=phoenixProgress(j)
 const lots=phases.map(p=>[cases[p.ids[0]].track,p.title,Number(p.complete)*2])
 lots.push(['software','Planning office',count>=3?1:0],['music','Music hall',count===6?2:0])
 page('Project Phoenix — Rebuild a Digital City',`<div class="eyeline">Global Expedition · ${count}/6 phases</div>
 ${campus(lots,'Project Phoenix, '+count+' phases restored',latest)}
 ${latest>=0?'<button class="chip" data-g="hq" data-seed="phoenix-'+latest+'">Night-Blooming seed earned · Visit Zen Garden</button>':''}
 ${active?`<div class="garden-card"><small>Phase ${active.index+1}</small><h3>${active.title}</h3><p>${active.story}</p>
 ${button('launch','Begin · '+cases[active.remaining[0]].title)}</div>`:guideCard(c,'Every district is running. The dispatch office, cloud service and music hall are back online!','cheer')}
 ${phases.map(p=>`<div class="trail-row"><span>${p.index+1} · ${p.title}</span><small>${p.complete?'Restored':p===active?(p.ids.length-p.remaining.length)+' / '+p.ids.length+' missions':'Locked'}</small></div>`).join('')}
 ${button('home','Personal Headquarters')}`,{
  launch:()=>mission(c),home:()=>headquarters(c)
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
   root.querySelector('[role=status]').innerHTML=feedback.map(r=>'<p>'+esc(r.label)+' · '+esc(r.report)+'</p>').join('')+guideCard(c,model.hint,'think')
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


const growth=['Sprout','Bud','Full Bloom','Radiant Masterwork']
const toolNames={water:'Water',feed:'Fertilizer',music:'Music Box',bug:'Catcher'}
const toolTips={
 water:'Water a thirsty plant once a day to grow it. The can refills daily and after a scheduled review.',
 feed:'Choose a growing plant to advance one stage for 4 Skill Coins.',
 bug:'Look for a little purple beetle. Tap it or use the net on its plant.'
}
function plantStatus(j,seeds,day){
 const stages=new Map()
 for(const key of j.keys('date.zen-')){
   const id=key.match(/^date\.zen-water-\d+-(.+)$/)?.[1]||key.match(/^date\.zen-feed-(.+)-[012]$/)?.[1]
   if(id)stages.set(id,(stages.get(id)||0)+1)
 }
 return seeds.map(seed=>({
   seed,stage:Math.min(3,stages.get(seed.id)||0),
   watered:!!j.get('date.zen-water-'+day+'-'+seed.id)
 }))
}
function mountGarden(c,root,state,seeds,lots,level){
 const {j,dialog}=c,scope=j.scope
 const host=root.querySelector('.zen'),purse=root.querySelector(':scope>.trail-row strong')
 const sprigOn=j.get('sprig','always')==='always'
 const pose=face=>sprig(face)+outfit(level,j)
 const gift=seeds.length===1?'Finish a lesson to earn more seeds.':'Choose a seed to find its plot.'
 const toolTitles={water:'Watering Can',feed:'Fertilizer · 4 Skill Coins',music:'Cozy Music Box',bug:'Glitch-Bug Catcher'}
 const tools=Object.keys(toolNames)
 host.innerHTML=`<div class="zen-line"><h3>Zen Garden</h3>
   <span class="zen-purse">${careIcon('coin')}<span data-funds></span></span></div>
   <div class="zen-choose">
     <button data-zen="prev" aria-label="Previous plant">‹</button>
     <select aria-label="My seeds">${seeds.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
     <button data-zen="next" aria-label="Next plant">›</button>${soundButton()}
   </div>
   <div class="zen-album"><small data-zen-stage></small><progress max="3" aria-label="Plant growth"></progress></div>
   <div class="zen-scene">${terraceArt(lots)}<div class="zen-bed"></div>
     ${sprigOn?`<div class="zen-walker" aria-hidden="true" style="left:35%;top:78%">${pose('wave')}</div>`:''}
   </div>
   <div class="zen-caption"><small data-zen-source></small><div class="zen-hint" role="status" aria-live="polite"></div></div>
   <div class="zen-tools" role="group" aria-label="Garden tools">
     ${tools.map(tool=>`<button type="button" title="${toolTitles[tool]}" data-zen="${tool}" aria-pressed="false">${careIcon(tool)}${toolNames[tool]}<small></small></button>`).join('')}
   </div>
   <details class="zen-help"><summary>Garden guide · ${seeds.length} ${seeds.length===1?'seed':'seeds'}</summary>
   <p>${gift} Achievements, first lessons and tier crowns plant new seeds automatically. Bosses yield golden varieties. Rebuild Project Phoenix for night blooms.</p>
   <p>Sprout → Bud → Full Bloom → Radiant Masterwork. Choose a tool, then tap a pot. Water once daily or use fertilizer to grow immediately. The can holds ${canSize} servings. A due knowledge review refills it.</p>
   <p>Watered plants are happy. The music box makes every plant happy and doubles the drop rate. Collect up to six coins and catch two harmless beetles a day. Tap the speaker to change sound effects.</p></details>`
 const find=selector=>host.querySelector(selector)
 const bed=find('.zen-bed'),scene=find('.zen-scene'),picker=find('select'),walker=find('.zen-walker')
 const hint=find('.zen-hint')
 const active=()=>dialog.open&&host.isConnected&&scope===j.scope
 const selected=()=>seeds.indexOf(state.selected)
 const pageStart=()=>Math.floor(selected()/9)*9
 const point=i=>{const [x,y]=plotPoint(i);return `left:${x/6.2}%;top:${y/4}%`}
 const plot=i=>find('[data-pot="'+i+'"]')
 const notice=message=>{hint.textContent=message}
 const message=()=>state.music?'Happy plants · Double coin rate'+(soundEnabled()?'':' · Tap the speaker to hear music.'):toolTips[state.tool]
 let day=dayNumber(),plants,can,coin=null,beetle=null,coinTime=0,bugTime=0,walkTime=0,walkAt=-1,stopMusic
 let nextBug=12+Math.random()*8
 let balance=parseInt(purse.textContent,10)||0
 const funds=()=>Math.max(0,balance)
 let prior=gardenEarnings(j)
 let income=(Number(purse.textContent.match(/(\d+) earned/)?.[1])||0)+prior.spent
 function refreshWallet(){
   const current=gardenEarnings(j)
   income+=current.credit-prior.credit
   balance+=current.credit-prior.credit-(current.spent-prior.spent)
   prior=current
   purse.textContent=funds()+' Skill Coins · '+income+' earned'
 }
 refreshWallet()
 function label(i){
   // Refresh the journal before paying in case another tab just tended this pot.
   refreshWallet()
   plants=plantStatus(j,seeds,day)
   can=wateringCan(j,day)
   caption()
   const {seed,stage,watered}=plants[i]
   return seed.name+' · '+growth[stage]+' · '+(watered?'Watered':'Thirsty')
 }
 function caption(){
   const i=selected(),p=plants[i]
   picker.value=p.seed.id
   find('[data-zen-stage]').textContent=growth[p.stage]+' · '+(p.watered?'Watered':'Thirsty')+(p.watered||state.music?' · Happy':'')
   find('progress').value=p.stage
   find('[data-zen-source]').textContent=(i+1)+' / '+seeds.length+(seeds.length===1?' seed · ':' seeds · ')+p.seed.source
   find('[data-funds]').textContent=funds()+' Skill Coins'
   const tags={water:can.left+' / '+canSize,feed:'4 coins',music:state.music?(soundEnabled()?'Playing':'Muted'):'Off',bug:'+'+bugXP+' XP'}
   for(const tool of tools){
     const b=find('[data-zen="'+tool+'"]')
     b.setAttribute('aria-pressed',String(tool==='music'?state.music:state.tool===tool))
     b.querySelector('small').textContent=tags[tool]
   }
   for(const b of bed.querySelectorAll('button')){
     const k=+b.dataset.pot
     b.setAttribute('aria-pressed',String(i===k))
     b.classList.toggle('zen-happy',state.music||plants[k].watered)
   }
 }
 function showBed(){
   plants=plantStatus(j,seeds,day)
   can=wateringCan(j,day)
   const at=pageStart()
   const visible=plants.slice(at,at+9)
   // A lone plant starts in the centre of the terrace.
   const order=[4,0,2,6,8,1,7,3,5]
   bed.innerHTML=visible.map(({seed,stage,watered},n)=>
     `<button type="button" class="zen-slot" data-pot="${at+n}" data-zen-plot="${order[n]}" style="${point(order[n])}" aria-label="${esc(label(at+n))}">
       ${plantArt(seed,stage)}${watered?'':'<span class="zen-thirst" aria-hidden="true"></span>'}</button>`).join('')
   for(const drop of [coin,beetle])if(drop&&!plot(drop.i))drop.el.remove()
   if(!coin?.el.isConnected)coin=null
   if(!beetle?.el.isConnected)beetle=null
   caption()
 }
 function choose(index){
   const was=pageStart()
   state.selected=seeds[(index+seeds.length)%seeds.length]
   if(was!==pageStart())showBed()
   else caption()
   notice(message())
 }
 function burst(i,tool){
   const b=plot(i)
   gardenSound(tool)
   if(!b||reduced())return
   const [x,y]=plotPoint(+b.dataset.zenPlot),n=particles(tool==='feed'?19:10)
   b.animate([{scale:'.8'},{scale:'1.09',offset:.55},{scale:'1'}],{duration:390,easing:'ease-out'})
   for(let k=0;k<n;k++){
     const p=document.createElement('i'),a=k*Math.PI*2/n,r=25+Math.random()*40
     p.className='zen-spark'
     p.style.left=x/6.2+'%';p.style.top=(y-28)/4+'%'
     if(tool==='water')p.style.background='#7cdeff'
     else p.style.clipPath='polygon(50% 0,65% 35%,100% 50%,65% 65%,50% 100%,35% 65%,0 50%,35% 35%)'
     scene.append(p)
     const fx=p.animate([{transform:'scale(.4)'},{opacity:1,offset:.58},{opacity:0,transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-16}px) scale(1.6)`}],{duration:540+Math.random()*350,easing:'ease-out'})
     fx.onfinish=fx.oncancel=()=>p.remove()
   }
 }
 function walk(i,cheer=false){
   const pot=plot(i)
   if(!walker||!pot||reduced())return
   const [x,y]=plotPoint(+pot.dataset.zenPlot)
   walker.style.left=(x+(x>310?-41:41))/6.2+'%'
   walker.style.top=(y+18)/4+'%'
   walker.innerHTML=pose(cheer?'cheer':'think')
   walker.classList.toggle('zen-cheer',cheer)
   walkTime=0
 }
 function care(i){
   choose(i)
   if(state.tool==='bug')return beetle?.i===i?claim('bug'):notice('No beetle here. Watch for purple wings.')
   const {seed,stage,watered}=plants[i]
   if(state.tool==='water'){
     if(watered)return notice('Already watered. Come back tomorrow or use fertilizer.')
     if(!can.left)return notice('The can is empty. Finish a scheduled knowledge review or return tomorrow.')
     j.set('date.zen-water-'+day+'-'+seed.id,day)
   }else{
     if(stage>=3)return notice('This plant is already a Radiant Masterwork.')
     if(funds()<4)return notice('Fertilizer costs 4 Skill Coins. Collect a floating coin or complete a lesson.')
     j.set('date.zen-feed-'+seed.id+'-'+stage,day)
     refreshWallet()
   }
   const keyboard=plot(i)===document.activeElement
   showBed()
   if(keyboard)plot(i).focus({preventScroll:true})
   burst(i,state.tool);walk(i,true)
   notice(stage<3?seed.name+' grew into '+growth[stage+1]+'!':'Refreshed! This masterwork is happy.')
 }

 const dropKey=kind=>'date.zen-'+kind+'-'+day+'-'
 function spawn(kind){
   const bug=kind==='bug',count=j.keys(dropKey(kind)).length
   if(count>=(bug?2:6))return
   const available=Array.from(bed.querySelectorAll('[data-pot]')).filter(b=>
     bug||state.music||plants[+b.dataset.pot].watered)
   if(!available.length)return
   const b=available[Math.floor(Math.random()*available.length)]
   const [x,y]=plotPoint(+b.dataset.zenPlot)
   const el=document.createElement('button')
   el.type='button';el.className='zen-drop';el.dataset.zen=kind==='bug'?'catch':'coin'
   el.setAttribute('aria-label',bug?'Catch glitch beetle · 5 XP and 4 Skill Coins':'Collect 2 Skill Coins')
   el.style.left=(x+(bug?-40:40))/6.2+'%';el.style.top=(y-50)/4+'%'
   el.innerHTML=careIcon(bug?'pest':'coin')
   scene.append(el)
   const drop={i:+b.dataset.pot,key:dropKey(kind)+count,el}
   if(bug)beetle=drop
   else coin=drop
 }
 function claim(kind){
   const bug=kind==='bug',drop=bug?beetle:coin
   if(!drop)return
   drop.el.remove()
   if(bug){beetle=null;bugTime=0;nextBug=35+Math.random()*45}
   else{coin=null;coinTime=0}
   if(j.get(drop.key))return notice('Already collected.')
   j.set(drop.key,day)
   refreshWallet()
   burst(drop.i,kind);walk(drop.i,true);caption()
   notice(bug?'Beetle rescued! +'+bugXP+' XP · +4 Skill Coins':'Collected 2 Skill Coins!')
 }
 function sound(){
   stopMusic?.()
   stopMusic=state.music&&active()&&!document.hidden?windMusicBox():null
 }
 function updateDay(){
   if(day===dayNumber())return
   day=dayNumber()
   coin?.el.remove();beetle?.el.remove()
   coin=beetle=null;coinTime=bugTime=0
   showBed();notice('New day! The watering can is full.')
 }
 picker.onchange=()=>{if(active())choose(picker.selectedIndex)}
 host.onclick=e=>{
   // The global mute control replaces its SVG during event capture.
   const b=e.composedPath().find(el=>el instanceof HTMLButtonElement)
   if(!active()||!b)return
   updateDay()
   if(b.dataset.pot!=null)return care(+b.dataset.pot)
   if(b.hasAttribute('data-sound')){sound();caption();notice(message());return}
   const action=b.dataset.zen
   if(action==='next'||action==='prev')return choose(selected()+(action==='next'?1:-1))
   if(action==='coin'||action==='catch')return claim(action==='coin'?'coin':'bug')
   if(action==='music'){
     state.music=!state.music
     sound();caption()
     notice(state.music?message():'Music box closed. Watered plants stay happy.')
   }else if(tools.includes(action)){
     state.tool=action;caption();notice(toolTips[action])
   }
 }
 showBed()
 notice(gift+' Tap a pot to water it.')
 sound()
 let visible=true
 const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting})
 visibility.observe(scene)
 const timer=setInterval(()=>{
   if(!active())return dispose()
   if(document.hidden||!visible)return
   updateDay()
   if(++walkTime>=5){
     const count=bed.children.length
     walkAt=(walkAt+1)%count
     walk(pageStart()+walkAt,walkAt%2===1)
     walkTime=0
   }
   if(!coin&&(state.music||bed.querySelector('.zen-happy'))){
     coinTime+=state.music?2:1
     if(coinTime>=16){spawn('coin');coinTime=0}
   }
   if(!beetle&&++bugTime>=nextBug){spawn('bug');bugTime=0}
 },1000)
 const observer=new MutationObserver(()=>{if(!active())dispose()})
 observer.observe(dialog,{childList:true,attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',sound)
 function dispose(){
   clearInterval(timer);stopMusic?.();stopMusic=null
   observer.disconnect();visibility.disconnect()
   document.removeEventListener('visibilitychange',sound)
 }
}
