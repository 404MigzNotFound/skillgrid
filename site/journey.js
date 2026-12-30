import {dayNumber} from './core.js'
const group=k=>/^(skill|place|pass|step|fail|confidence)\./.test(k)?'mastery':
 /^(mission|boss|stage|daily|week|time|plan|record|award)\./.test(k)?'challenges':'world'
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x)
const num=(v,max=1e13)=>Number.isInteger(v)&&v>=0&&v<=max
const key=/^(name|isle|sprig|weather|career|shield|layout|plan|skill|place|pass|step|fail|confidence|mission|boss|stage|daily|week|time|record|award|item|cert|choice|date|active|welcome|season|decor|streak|speed)(\.[a-zA-Z0-9_-]{1,72}){0,4}$/
function validKey(k){
 if(/^(name|isle|weather|sprig|layout|career|shield)$/.test(k))return true
 if(/^(plan|week|active)\.\d{1,6}$/.test(k))return true
 if(/^daily\.\d{1,6}\.[012]$/.test(k)||/^stage\.[0-7]\.[0-5]$/.test(k))return true
 if(/^(mission|boss|season|item)\.\d{1,2}$/.test(k))return true
 if(/^skill\.[\w-]+\.[\w-]+$/.test(k))return true
 if(/^(date|cert)\.(?:(?:track|career|boss)\.)?[\w-]+$/.test(k))return true
 return /^(place|pass|step|fail|record|confidence|speed)\.[\w-]+$/.test(k)
}
export function validate(entries,domain){
 if(!plain(entries)||Object.keys(entries).length>20000)throw Error('Invalid journal')
 for(const [k,r] of Object.entries(entries)){
  if(!key.test(k)||!validKey(k)||(domain&&group(k)!==domain)||!Array.isArray(r)||r.length!==2||!num(r[0]))throw Error('Unknown record')
  const v=r[1]
  if(k==='layout'){
   if(!Array.isArray(v)||v.length>49||v.some(p=>!Array.isArray(p)||p.length!==4||!num(p[0],20)||!num(p[1],6)||!num(p[2],6)||!num(p[3],1))||new Set(v.map(p=>p[1]*7+p[2])).size!==v.length||v.filter(p=>p[0]===0).length!==1)throw Error('Invalid layout')
  }else if(k.startsWith('skill.')){
   if(!Array.isArray(v)||v.length!==5||v.some(i=>!num(i,1000000))||v[1]>1||v[4]>1)throw Error('Unknown attempt')
  }else if(['name','isle','sprig','weather','career'].includes(k)||k.startsWith('plan.')||k.startsWith('cert.')){
   if(typeof v!=='string'||v.length>160||/[<>\u0000-\u001f]/.test(v))throw Error('Invalid text')
   if(k.startsWith('plan.')&&!/^[\w-]+\|(?:[0-9]|[12][0-9]|3[01])\|[\w-]+$/.test(v))throw Error('Invalid plan')
  }else if(!num(v)||(/^(place|pass|step|fail|mission|boss|stage|confidence)\./.test(k)&&v>3)||
    k.startsWith('date.')&&v>dayNumber()+1||k.startsWith('daily.')&&![10,15].includes(v)||
    k.startsWith('speed.')&&![5,10,15].includes(v))throw Error('Invalid value')
 }
 return entries
}
export function winner(k,a,b){
 if(!a||!b)return a||b
 if(/^(pass|place|speed|mission|boss|daily|week|record|stage|award|item|streak|season)\./.test(k)&&a[1]!==b[1])return a[1]>b[1]?a:b
 if(/^(cert|date|time|plan)\./.test(k)&&a[0]!==b[0])return a[0]<b[0]?a:b
 return a[0]!==b[0]?a[0]>b[0]?a:b:JSON.stringify(a)>JSON.stringify(b)?a:b
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export function combine(a,b){
 const out={...a}
 for(const [k,r] of Object.entries(b))out[k]=winner(k,a[k],r)
 return out
}
export function resetNumber(epoch){
 const m=/^reset-(\d+)$/.exec(epoch)
 return m?Number(m[1]):0
}
// Preserve the existing SG4 visibility field for the non-character quest
// marker. Older journals also recorded the tour under a different date key.
export const markerPreference='sprig'
export const hasOnboarded=j=>!!(j.get('date.onboarding')||j.get('date.sprig-intro'))
const preferences=records=>Object.fromEntries(Object.entries(records).filter(([k])=>['name','isle','weather',markerPreference,'shield'].includes(k)))
export function journal4(storage,changed=()=>{}){
 let generation=0,refreshBase,projects='',projectEpoch
 let prefix='',entries={},owner,client,version=0,timer,busy=false,again=false,available=true,pending=false
 const get=(k,fallback)=>entries[k]?.[1]??fallback
 const keys=start=>Object.keys(entries).filter(k=>k.startsWith(start))
 function ingest(records){
  validate(records)
  let diff=false
  for(const [k,r] of Object.entries(records)){
   const best=winner(k,entries[k],r)
   if(!same(entries[k],best)){entries[k]=best;diff=true}
   try{
    const raw=storage.getItem(prefix+k)
    const old=raw?validate({[k]:JSON.parse(raw)})[k]:null
    const next=winner(k,old,best)
    if(!same(old,next))storage.setItem(prefix+k,JSON.stringify(next))
    if(!same(next,best)){entries[k]=next;diff=true}
   }catch{available=false}
  }
  return diff
 }
 function read(){
  try{
   for(let i=0;i<storage.length;i++){
    const k=storage.key(i)
    if(k?.startsWith(prefix))try{
     const id=k.slice(prefix.length)
     const r=validate({[id]:JSON.parse(storage.getItem(k))})[id]
     entries[id]=winner(id,entries[id],r)
    }catch{available=false}
   }
  }catch{available=false}
 }
 function schedule(){
  if(!owner||!client)return
  pending=true
  clearTimeout(timer);timer=setTimeout(refresh,850)
 }
 async function refresh(){
  if(!owner||!client)return
  clearTimeout(timer)
  if(busy){again=true;return}
  const stamp=version,uid=owner
  busy=pending=true
  let diff=false
  try{
   for(const domain of ['mastery','challenges','world']){
    const db=client('user_'+domain)
    for(let n=0;n<5;n++){
     const row=await db.read(uid)
     if(stamp!==version)return
     if(row&&(row.progress?.v!==4||!Number.isSafeInteger(row.revision)||row.revision<1))throw Error('Future version')
     if(row&&!plain(row.progress.entries))throw Error('Invalid cloud records')
     const records=row?row.progress.entries:{}
     const {__reset=0,...facts}=records
     if(!Number.isSafeInteger(__reset)||__reset<0)throw Error('Invalid reset marker')
     if(__reset>generation){refreshBase?.();throw Error('Refresh the account first')}
     // The progress row commits a reset once. Stale domains cannot restore old rewards.
     const stale=__reset<generation
     const remote=validate(stale?preferences(facts):facts,domain)
     diff=ingest(remote)||diff
     const merged=Object.fromEntries(keys('').filter(k=>group(k)===domain).map(k=>[k,entries[k]]))
     if(!stale&&Object.keys(remote).length===Object.keys(merged).length&&Object.keys(merged).every(k=>same(remote[k],merged[k])))break
     const next=generation?{...merged,__reset:generation}:merged
     if(await db.write(uid,{v:4,entries:next},row?.revision))break
     if(stamp!==version)return
     if(n===4)throw Error('Retry later')
    }
    if(stamp!==version)return
   }
   pending=false
  }catch{if(stamp===version)pending=true}
  finally{if(stamp===version){busy=false;if(again){again=false;schedule()}changed(diff)}}
 }
 function switchTo(id,epoch,project='',restarting=false){
  const keep=restarting?preferences(entries):{}
  const guest=!owner&&id&&prefix?{...entries}:null,old=prefix
  clearTimeout(timer);version++;owner=id;pending=busy=again=false;entries={};available=true
  const root='skillgrid.journey.v4.'+(id?project+'.'+id:'guest')+'.'
  prefix=root+epoch+':'
  generation=id?resetNumber(epoch):0
  // An explicit learning reset keeps the same private experiment folder.
  const alias='skillgrid.experiments.'+epoch
  if(id)projectEpoch='original'
  else try{
   if(restarting&&projectEpoch)storage.setItem(alias,projectEpoch)
   const previous=storage.getItem(alias)
   projectEpoch=previous&&/^(original|[a-f0-9-]{36})$/.test(previous)?previous:epoch
  }catch{projectEpoch=epoch}
  projects=root+projectEpoch+':'
  read()
  if(restarting)ingest(keep)
  if(guest){
   ingest(guest)
   if(available)try{for(const [k,r] of Object.entries(guest))if(storage.getItem(old+k)===JSON.stringify(r))storage.removeItem(old+k)}catch{available=false}
  }
  if(id)refresh()
 }
 function set(k,value){
  if(same(get(k),value))return
  ingest({[k]:[Math.max(Date.now(),(entries[k]?.[0]||0)+1),value]});schedule()
 }
 function storageEvent(e){
  if(e.key?.startsWith(prefix)&&e.newValue)try{
   if(ingest({[e.key.slice(prefix.length)]:JSON.parse(e.newValue)})){schedule();changed(true)}
  }catch{available=false}
 }
 return {get,set,keys,switchTo,refresh,storageEvent,connect:(f,refresh)=>{client=f;refreshBase=refresh},get projects(){return projects},export:()=>({...entries}),
  import:x=>{ingest(x);schedule()},get scope(){return prefix},get pending(){return pending},get available(){return available}}
}
// Review intervals in local calendar days. Only independent retrieval lengthens the gap.
export function mastery(j,id,today=dayNumber()){
 const rows=j.keys('skill.'+id+'.').sort().map(k=>j.get(k)).sort((a,b)=>a[0]-b[0])
 let right=0,miss=0,hints=0,practice=0,chain=0,due=0,days=0,last=-1
 for(const [day,first,errors,help,lab] of rows){
  right+=first;miss+=errors;hints+=help;practice+=lab
  if(!first||help||errors){chain=0;due=day+1}
  else if(last!==day||!chain){chain++;due=day+[1,3,7,14,30,60][Math.min(5,chain-1)]}
  if(last!==day)days++
  last=day
 }
 const count=rows.length,accuracy=count?Math.round(right*100/count):0
 const score=count?Math.min(100,10+Math.round(accuracy*.3)+Math.min(40,chain*12)+Math.min(practice*5,15)+Math.min(days,5)):0
 const state=!count?'Unfamiliar':due<=today?'Review recommended':chain>=4&&practice&&days>=3?'Mastered':chain>=2&&practice?'Proficient':chain?'Developing':'Learning'
 return {score,state,due,count,accuracy,miss,hints,practice,chain}
}
export function study(j,id,first,errors=0,hints=0,practical=true){
 const day=dayNumber()
 j.set('skill.'+id+'.'+Date.now()+'-'+crypto.randomUUID().slice(0,6),[day,+first,errors,hints,+practical])
 j.set('active.'+day,1)
 return mastery(j,id)
}
export function project(data,p,j){
 const done=[...p.done],scores={...p.scores},checkpoints={...p.checkpoints},misses={...p.misses},speed={...p.speed}
 for(const path of data.paths)for(const n of path.nodes){
  const score=j.get('pass.'+n.id)
  if(score&&j.get('speed.'+n.id))speed[n.id]=Math.max(speed[n.id]||0,j.get('speed.'+n.id))
  if(score){if(!done.includes(n.id))done.push(n.id);scores[n.id]=Math.max(scores[n.id]??0,score-1)}
  else if(!done.includes(n.id)&&j.get('step.'+n.id)){checkpoints[n.id]=1;misses[n.id]=j.get('fail.'+n.id,0)}
 }
 const extra=j.keys('daily.').reduce((v,k)=>v+Math.min(30,j.get(k)),0)
 const days=[...new Set([...p.days,...j.keys('active.').map(k=>Number(k.split('.')[1])).filter(d=>d&&d<=dayNumber()+1)])].sort((a,b)=>a-b)
 return {...p,done,speed,scores,checkpoints,misses,extra,days,shield:j.get('shield',0)}
}
export function admitted(path,n,p,j,levels){
 const tier=j.get('place.'+path.id,0)
 const passed=id=>p.done.includes(id)||!!j.get('pass.'+id)
 return passed(n.id)||n.requires.every(id=>passed(id)||tier>0&&path.nodes.some(x=>x.id===id&&levels.indexOf(x.level)>=0&&levels.indexOf(x.level)<tier))
}

// Roadmaps are views of real lessons. A shared foundation can count toward
// several careers without issuing another pass or another XP award.
export const careers=[
 ['Security Engineer','cyber','net','Protect a service and keep its network available.'],
 ['Cloud Architect','cloud','net','Design a resilient deployment from the network up.'],
 ['Full-Stack Dev','software','cloud','Build a working application and ship it.'],
 ['AI Engineer','ai','software','Train, evaluate and integrate a model.'],
 ['AI Automation Engineer','ai','cloud','Automate workflows with language models, retrieval and guarded agents.'],
 ['Quant Trader','trade','ai','Test a simulated strategy and measure its risk.'],
 ['Game Dev','game','software','Program a playable world and tune how it responds.'],
 ['Audio Producer','music',null,'Build a musical arrangement from rhythm to harmony.']
]
export function careerMap(data,done,name){
 const goal=careers.find(([title])=>title===name)
 if(!goal)return
 const [,main,support,description]=goal
 const path=data.paths.find(s=>s.id===main)
 const foundation=data.paths.find(s=>s.id===support)
 const lessons=[...path.nodes,...(foundation?.nodes.filter(n=>n.level===data.levels[0])||[])]
 const remaining=lessons.filter(n=>!done(n))
 const count=lessons.length-remaining.length
 return {name,description,path,foundation,lessons,count,remaining,percent:Math.floor(100*count/lessons.length)}
}
export function nextQuest(data,j,done,fallback,today=dayNumber()){
 const goal=careerMap(data,done,j.get('career'))
 const paths=goal?[goal.path,goal.foundation].filter(Boolean):[fallback]
 const pool=goal?.lessons||fallback.nodes
 const byId=new Map(pool.map(n=>[n.id,n]))
 const recommend=(n,reason)=>({n,path:paths.find(s=>s.nodes.includes(n)),reason})
 for(const key of j.keys('step.repair-')){
  const n=byId.get(key.slice('step.repair-'.length))
  if(n&&j.get(key))return recommend(n,'Finish your practice loop.')
 }
 // Only inspect recorded concepts, even on the first visit to a long path.
 const studied=new Set(j.keys('skill.').map(k=>k.split('.')[1]))
 const due=[]
 for(const id of studied){
  const n=byId.get(id)
  if(!n||!done(n))continue
  const m=mastery(j,id,today)
  if(m.due&&m.due<=today)due.push({n,priority:m.score+5*j.get('confidence.'+id,1)-2*(today-m.due)})
 }
 if(due.length){
  due.sort((a,b)=>a.priority-b.priority)
  return recommend(due[0].n,'Scheduled knowledge review')
 }
 const available=paths.map(s=>{
  const level=j.get('place.'+s.id,0)
  const inScope=n=>byId.has(n.id)&&!done(n)
  return s.nodes.find(n=>inScope(n)&&data.levels.indexOf(n.level)>=level)||s.nodes.find(inScope)
 }).filter(Boolean)
 if(!available.length)return
 const weak=available.find(n=>j.get('fail.'+n.id)||studied.has(n.id)&&mastery(j,n.id,today).miss)
 return recommend(weak||available[0],weak?'Practice a concept you missed.':goal?'Next step toward '+goal.name:'Continue your learning path.')
}

// Quiz checkpoints belong to SG1. A separate SG4 step keeps a failed
// mastery check from becoming a shortcut on reload. Values 1 and 2 select
// a transfer case, 3 requires a fresh practical, 0 clears the detour.
export function repairStep(j,id,value){
 const key='step.repair-'+id
 if(value!==undefined&&(value||j.get(key)))j.set(key,value)
 return j.get(key,0)
}
export const reviewDate=day=>new Date(day*86400000).toLocaleDateString(undefined,{month:'short',day:'numeric',timeZone:'UTC'})
