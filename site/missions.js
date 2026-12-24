import {cases,defaults,tracks} from './cases.js'
import {islandArt} from './island-art.js'
import {dayNumber} from './core.js'
import {instrument,celebrate,soundEnabled} from './game.js'
import {escapeText as esc} from './widgets.js'
import {diagram} from './mission-art.js'
import {study} from './journey.js'
import {week,reward} from './garden.js'
import {sprig} from './living.js'

export const campaigns=[
 ['Operation Midnight Outage','Restore the night shift’s portal. Verify each handoff before routing traffic to the rebuilt service.',[4,1,31,28,23,6]],
 ['Launch Day','Prepare the ticket office for a sellout. Clear the release gate, route its traffic and prove the new address works.',[21,28,22,30,6]],
 ['The Broken Arcade','Repair the movement loop, restore the shared build and score its closing theme.',[24,25,21,18,27]],
 ['The Unreliable Model','Rebuild a training sample, bound error, review the data path and publish a stable model.',[13,12,15,20,28]],
 ['Market Meltdown','Reconcile the paper ledger under stress. Check the model before accepting a recovery plan.',[10,9,15,20,11]],
 ['The Disconnected City','Reconnect two offices to a restricted service and test recovery after a lost device.',[7,2,1,29,6]],
 ['Studio Breakdown','Restore the score library, route the studio link and reconstruct the closing harmony.',[20,4,17,18,19]],
 ['Release Harbor','Recover a failed release under peak demand while preserving access for remote staff.',[6,28,31,22,30]]
]
export const paths=[
 ['Cybersecurity Analyst','Triage reports, contain incidents and validate recovery.',[0,1,7],0],
 ['Network Engineer','Plan addressing, separate traffic and restore branch service.',[1,0,7],5],
 ['Full-Stack Developer','Trace a request from a browser to a deployed service.',[5,1,7],1],
 ['AI Engineer','Build data pipelines, evaluate errors and ship models.',[3,5,7],3],
 ['Game Developer','Tune movement, manage changes and score a level.',[6,5,4],2],
 ['DevOps Engineer','Automate releases and keep a service available under load.',[7,1,5],7],
 ['Quantitative Analyst','Test fictional risk models, data quality and computation.',[2,3,5],4],
 ['Music Technology Developer','Combine synthesis, application design and predictive tools.',[4,5,3],6]
]
export function route(c,p){
 const stages=p[2].map((i,index)=>{
  const track=c.data.paths.find(t=>t.id===tracks[i])
  const lessons=c.data.levels.flatMap(l=>{const ns=track.nodes.filter(n=>n.level===l);return index===0?ns:[ns[0],ns.at(-1)]})
  const job=4*i+index+1
  return {track,lessons,job,complete:lessons.every(c.done)&&!!c.j.get('mission.'+job)}
 })
 return {stages,complete:stages.every(s=>s.complete)&&!!c.j.get('boss.'+p[3])}
}
const illustration=(id,t=0)=>`<img class="emblem" src="${islandArt(id,t)}" alt="">`
export function career(c){
 const {j,button,page,go}=c,p=paths.find(x=>x[0]===j.get('career'))||paths[0],{stages,complete}=route(c,p)
 page('Career paths',`<label>Roadmap<select id="career">${paths.map(([name])=>`<option ${name===p[0]?'selected':''}>${name}</option>`).join('')}</select></label>
 <div class="field-note">${illustration(stages[0].track.id)}<div><h3>${p[0]} ${complete?'· ★ Badge earned':''}</h3>${p[1]}</div></div>
 ${stages.map(({track,lessons,job,complete},i)=>`<details ${i===0?'open':''}><summary>${complete?'✓':i+1+' ·'} ${track.title} · ${lessons.filter(c.done).length}/${lessons.length}</summary>
 <p>Start with ${esc(lessons[0].title)}. Complete any earlier prerequisites on its map.</p>
 <progress max="${lessons.length}" value="${lessons.filter(c.done).length}"></progress>
 <div class="garden-controls">${lessons.map(n=>button('lesson',(c.done(n)?'✓ ':'')+n.title,n.id)).join('')}</div>
 <div>Practical · ${button('mission',(j.get('mission.'+job)?'✓ ':'')+cases[job].title,job)}</div>
 <small>Study references · ${[...new Set(lessons.flatMap(l=>l.certifications))].map(esc).join(' · ')}</small></details>`).join('')}
 <div class="garden-card"><b>Final project</b>${button('boss',(j.get('boss.'+p[3])?'✓ ':'')+campaigns[p[3]][0])}</div>
 <p>Earn a Skillgrid badge for the three milestones and project. Study references confer no third-party certification or employment guarantee.</p>`,
 {lesson:id=>{const s=stages.find(s=>s.lessons.some(n=>n.id===id));go(s.track,s.lessons.find(n=>n.id===id))},mission:k=>play(c,cases[k]),boss:()=>campaign(c,p[3])},
 root=>root.querySelector('select').onchange=e=>{j.set('career',e.target.value);career(c)})
}
export function missionList(c){
 const {path,j,data,page,button}=c
 page('Scenario missions',`<p>${path.title} · Change the simulation and check the consequences. Replay to improve your best rating.</p>
 <div class="garden-grid">${cases.filter(m=>m.track===path.id).map(m=>`<article class="garden-card">
 <div class="trail-row">${illustration(m.track,m.tier)}<small>${data.levels[m.tier]} ${stars(j.get('mission.'+m.id))}</small></div>
 <h3>${m.title}</h3><p>${m.story}</p>${button('start','Open simulation',m.id)}</article>`).join('')}</div>
 ${button('boss','Cross-track capstones')}`,{start:k=>play(c,cases[k]),boss:()=>bosses(c)})
}
const stars=n=>'★'.repeat(Math.min(3,n||0))
export function bosses(c){
 c.page('Cross-track capstones',`<div class="garden-grid">${campaigns.map(([name,story,ids],i)=>`<article class="garden-card">
 <div class="trail-row">${illustration(cases[ids[0]].track,3)}<b>${stars(c.j.get('boss.'+i))}</b></div>
 <h3>${name}</h3><p>${story}</p>${c.button('start',ids.length+' stages · Open',i)}</article>`).join('')}</div>`,{start:k=>campaign(c,+k)})
}
function campaign(c,b){
 const {j,button,page}=c,[title,story,ids]=campaigns[b]
 const ratings=ids.map((_,i)=>j.get('stage.'+b+'.'+i,0))
 const next=ratings.findIndex(x=>!x)
 const reserve=100-ratings.reduce((loss,r)=>loss+(r?(3-r)*4:0),0)
 page(title,`<div class="field-note">${illustration(cases[ids[Math.max(0,next)]].track,3)}<p>${story}</p></div>
 <p>${ratings.filter(Boolean).length} / ${ids.length} handoffs ready · ${reserve}% response capacity. Each assisted or repeated check uses four points. Replay a checkpoint to recover capacity.</p>
 <progress value="${ratings.filter(Boolean).length}" max="${ids.length}"></progress>
 <div>${ids.map((id,i)=>`<div class="trail-row"><span>${i+1}. ${cases[id].title} ${stars(ratings[i])}</span>${ratings[i]||i===next?button('start',ratings[i]?'Replay':'Continue',i):'Waiting'}</div>`).join('')}</div>
 ${next<0?'<div class="field-note">'+ (j.get('sprig','always')==='always'?sprig('cheer'):'') +'Project complete · '+stars(j.get('boss.'+b))+' · Your certificate is in Portfolio.</div>':'<p>Each successful stage saves a checkpoint. Failed checks leave previous stages intact.</p>'}
 ${button('list','All capstones')}`,{start:k=>play(c,cases[ids[k]],{boss:b,index:+k}),list:()=>bosses(c)})
}
export function controls(m,x){
 return m.controls.map(([label,,max,min=0],i)=>`<label>${label}
 ${Array.isArray(max)?`<select data-i="${i}">${max.map((o,j)=>`<option value="${j}" ${x[i]===j?'selected':''}>${o}</option>`).join('')}</select>`:
 `<input type="range" data-i="${i}" min="${min}" max="${max}" value="${x[i]}"><output>${x[i]}</output>`}</label>`).join('')
}
export function visual(m,x){
 const checks=m.run(x)
 const colors=['#206c52','#b75031','#c99436','#48748a']
 const bars=x.map((v,i)=>{const [, ,max,min=0]=m.controls[i],h=65*(v-min)/((Array.isArray(max)?max.length-1:max)-min)
 return `<rect fill="${colors[i]}" rx="5" x="${35+i*68}" y="${92-h}" width="43" height="${h+2}"/><text x="${56+i*68}" y="${84-h}" text-anchor="middle">${Array.isArray(max)?i+1:v}</text>`}).join('')
 const ns=m.id===18?[5,...x]:[m.id===16?60:62,...x.slice(-2)]
 const staff=Array.from({length:5},(_,i)=>`<path d="M25 ${25+i*13}H295" stroke="#92816a"/>`).join('')+ns.map((n,i)=>{
  const pitch=Math.round((n-64)*7/12),y=m.id===18?51:77-pitch*6.5
  return `<ellipse cx="${62+i*90}" cy="${y}" rx="9" ry="6" fill="#206b50"/><path d="M${70+i*90} ${y}v-30" stroke="#206b50" stroke-width="2"/><text x="${48+i*90}" y="107">${m.id===18?n+'/8':['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]}</text>`
 }).join('')
 const plot=diagram(m,x)|| (m.id===24?`<path fill="#91bda2" d="M0 101h42v15H0zM197 101h44v15h-44z"/><path stroke="#ad532e" fill="none" stroke-width="3" d="M30 100q${x[0]*x[1]*2.2} ${-(x[0]**2)*.95} ${x[0]*x[1]*4.4} 0"/>`:
 m.id===15?[0,1].map(i=>`<polyline stroke="${colors[i]}" stroke-width="3" fill="none" points="${Array.from({length:20},(_,k)=>{const t=k+1;return [10+k*15,104-130*(.9/(t+1)+x[1]*.008+i*(.004*(t-8)**2+.012*Math.abs(x[1]-3)))].join(',')}).join(' ')}"/>`).join('')+`<path d="M${10+(x[0]-1)*15} 0v105" stroke="#423831"/>`:
 ['net','cloud','cyber'].includes(m.track)?checks.map((r,i)=>`<path d="M${35+i*74} 54h64" stroke="${r.ok?colors[0]:colors[1]}" stroke-dasharray="${r.ok?'0':'4 4'}" stroke-width="4"/><circle cx="${35+i*74}" cy="54" r="20" fill="${r.ok?colors[0]:colors[1]}"/><text fill="white" text-anchor="middle" x="${35+i*74}" y="59">${i+1}</text>`).join(''):m.track==='music'?staff:bars)
 return `<svg class="canvas-paper" viewBox="0 0 320 116" aria-hidden="true">${plot}</svg>
 ${checks.map((r,i)=>`<div class="trail-row"><span>${i+1} · ${r.label}</span><b class="${r.ok?'cleared':'due'}">${r.ok?'✓':'△'} ${r.report}</b></div>`).join('')}`
}
export function sound(m,x){
 if(m.id===18){instrument([60],'keys',.3);setTimeout(()=>instrument([64],'keys',.3),1250);setTimeout(()=>instrument([67],'keys',.3),1250+x[0]*250)}
 else instrument([m.id===16?60:62,...x.slice(-2)],'keys',.55,.5)
}
const links=['phish','acl','response','recovery','journey','subnet','dns','routing','book','volatility','risk','drawdown','fit','bias','temperature','overfit','music-1','music-9','music-15','music-25','tables','history','traffic','traffic','flight','frames','enemy','frames','pipeline','ports','scale','pipeline']
export function play(c,m,opt={}){
 const {j,page,button,data}=c,stage=opt.boss!=null
 const k=stage?'stage.'+opt.boss+'.'+opt.index:'mission.'+m.id
 const previous=stage&&opt.index?j.get('stage.'+opt.boss+'.'+(opt.index-1)):3
 let x=defaults(m),tries=0,hints=0,verified=previous===3
 const label=stage?campaigns[opt.boss][0]+' · '+(opt.index+1):data.levels[m.tier]
 page(m.title,`<div class="field-note">${illustration(m.track,m.tier)}<div><b>${label}</b><p>${m.story}</p></div></div>
 ${stage?`<div class="garden-card"><b>Handoff · ${campaigns[opt.boss][0]}</b>${verified?'Inputs verified.':'The last stage needed help. Inspect the affected inputs before continuing.'}
 ${verified?'':button('inspect','Inspect handoff')}</div>`:''}
 <div class="garden-grid"><div class="garden-card" id="controls">${controls(m,x)}</div><div id="outcome" aria-live="polite">${visual(m,x)}</div></div>
 <div class="garden-controls"><button class="primary" data-do="run">Verify solution</button>${button('hint','Hint')}${button('reset','Restore setup')}${m.track==='music'?button('hear','Play notes'):''}</div>
 <p role="status"></p>`,{
  inspect:(v,b,r)=>{verified=true;b.parentElement.textContent='Inputs checked · '+m.hint},
  reset:(v,b,r)=>{x=defaults(m);r.querySelector('#controls').innerHTML=controls(m,x);r.querySelector('#outcome').innerHTML=visual(m,x)},
  hear:(v,b,r)=>{sound(m,x);if(!soundEnabled())r.querySelector('p[role]').textContent='Enable sound in the top bar to hear notes.'},
  hint:(v,b,r)=>{hints++;r.querySelector('p[role]').textContent=m.hint},
  run:(v,b,r)=>{
   if(!verified){r.querySelector('p[role]').textContent='Verify the previous handoff first.';return}
   const bad=m.run(x).filter(o=>!o.ok)
   if(bad.length){tries++;r.querySelector('p[role]').textContent='Check '+bad[0].label.toLowerCase()+' · '+bad[0].report+'. '+(tries>1?m.hint:'Adjust and retry.');return}
   const rating=Math.max(1,3-Number(!!tries)-Number(!!hints))
   j.set(k,rating);j.set('mission.'+m.id,rating)
   const candidates=data.paths.find(s=>s.id===m.track).nodes.filter(n=>n.level===data.levels[m.tier])
   const lesson=candidates.find(n=>n.id===links[m.id]||n.lab===links[m.id]||n.drill?.tool===links[m.id])||candidates[0]
   study(j,lesson.id,!tries&&!hints,tries,hints)
   if(opt.daily!=null)reward(j,opt.daily,1)
   if(opt.weekly===week(dayNumber())){j.set('week.'+opt.weekly,1);j.set('season.'+Math.floor(new Date().getMonth()/3),1)}
   if(stage){
    const ratings=campaigns[opt.boss][2].map((_,i)=>j.get('stage.'+opt.boss+'.'+i))
    if(ratings.every(Boolean)){
     j.set('boss.'+opt.boss,Math.round(ratings.reduce((a,b)=>a+b,0)/ratings.length))
     j.set('date.boss.'+opt.boss,dayNumber())
    }
   }
   page(stage?'Checkpoint secured':'Mission complete',`<div class="result"><h2>${stars(rating)}</h2><b>${m.title}</b><p>${tries} recoveries · ${hints} hints · Best ${stars(j.get(k))}</p><small>${m.hint}</small></div>${visual(m,x)}
   <div class="garden-controls">${button('next',stage?'Next checkpoint':'All scenarios')}${button('again','Replay')}</div>`,
   {next:()=>stage?campaign(c,opt.boss):missionList(c),again:()=>play(c,m,opt)})
   celebrate(c.dialog.querySelector('.result'),0,true,'Mission secured')
  }},r=>{r.oninput=e=>{const i=e.target.dataset.i;if(i==null)return;x[i]=+e.target.value
   const val=e.target.parentElement.querySelector('output');if(val)val.value=x[i]
   r.querySelector('#outcome').innerHTML=visual(m,x)}})
}
