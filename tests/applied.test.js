import {certifications} from '../site/certifications.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {prepare} from '../site/course.js'
import {unpack} from '../site/catalog.js'
import {restore} from '../site/core.js'
import {snapshot,validated,encodeCode,decodeCode} from '../site/progress.js'
import {sims,passes,casesFor,VARIANTS} from '../site/applied-ai-model.js'
import {careers} from '../site/journey.js'
import {exercise} from '../site/exercises.js'

const data=prepare(JSON.parse(readFileSync('site/data/roadmap.json','utf8')))
const ai=data.paths.find(p=>p.id==='ai')
const added=ai.nodes.filter(n=>n.drill?.kind==='applied')
const released=ai.nodes.filter(n=>n.drill?.kind!=='applied')

test('applied labs add 8 lessons and 1400 XP without moving a released crown',()=>{
  assert.equal(released.length,40)
  assert.equal(released.reduce((s,n)=>s+n.xp,0),6700)
  assert.equal(added.length,8)
  assert.equal(added.reduce((s,n)=>s+n.xp,0),1400)
  const crowns=data.levels.map(l=>ai.nodes.filter(n=>n.level===l).at(-1).id)
  assert.deepEqual(crowns,['ai-binomial','ai-train','ai-serve','ai-rag-eval'])
  for(const id of crowns)for(const n of added.filter(n=>n.level===ai.nodes.find(x=>x.id===id).level))
    assert.ok(ai.nodes.find(x=>x.id===id).requires.includes(n.id))
  assert.ok(careers.some(c=>c[0]==='AI Automation Engineer'&&c[1]==='ai'))
})
test('a finished 40-lesson save restores, validates and round-trips in full',async()=>{
  const done=released.map(n=>n.id)
  const old={v:1,done,days:[100],scores:Object.fromEntries(done.map(id=>[id,2])),checkpoints:{},misses:{},speed:{[done.at(-1)]:15}}
  const saved=validated(data,old)
  assert.deepEqual(snapshot(data,saved),old)
  assert.deepEqual((await decodeCode(data,await encodeCode(data,{...saved,last:'ai'}))).done,done)
})
test('every partial position under the released gates survives, including open quizzes',()=>{
  // Walk the earlier graph branch by branch, last lessons first, to leave non-prefix saves.
  const done=[]
  while(done.length<40){
    const open=released.filter(n=>!done.includes(n.id)&&n.shipped.every(id=>done.includes(id)))
    const next=open.at(-1)
    const quiz=restore(data,JSON.stringify({done,checkpoints:{[next.id]:2}}))
    assert.deepEqual(quiz.checkpoints,{[next.id]:2},next.id)
    done.push(next.id)
    assert.deepEqual(new Set(restore(data,JSON.stringify({done})).done),new Set(done))
  }
})
test('the split production catalog restores the earlier gates',()=>{
  const ids=ai.nodes.map(n=>n.id),at=id=>ids.indexOf(id)
  const modules=ai.modules.map(m=>({...m,lessons:m.lessons.map(n=>{
    const x=ai.nodes.find(x=>x.id===n.id)
    return {id:x.id,requires:x.requires.map(at),shipped:x.shipped?.map(at)}
  })}))
  const [split]=unpack({paths:[{id:'ai',modules}]}).paths
  for(const n of split.nodes)assert.deepEqual(n.shipped,ai.nodes[at(n.id)].shipped)
})
test('each case starts broken and the two transfer answers differ',()=>{
  for(const n of added){
    const sim=sims[n.lab]
    for(const i of sim.cases.keys())assert.equal(passes(n.lab,sim.start,i),false,n.id)
    assert.notEqual(n.transfer.cases[0][1],n.transfer.cases[1][1])
  }
})
test('plausible unsafe settings are rejected',()=>{
  const base={data:1,clean:1,tools:0,faith:.95,latency:4,route:1}
  assert.equal(passes('ai-injection-evals',base,1),false)
  assert.equal(passes('ai-agent-gates',{gate:1,bind:1,steps:5,reject:1},0),false)
  assert.equal(passes('ai-tool-calling',{tool:1,args:1,timeout:1,fallback:1,key:0},1),false)
  assert.equal(passes('ai-hybrid-citations',{tenant:0,status:1,rank:1,floor:.7,cite:1},1),false)
})
test('stage marks stay hidden until a check runs, and hide again after an edit',()=>{
  const marks=/>[✓!]<\/text>/
  for(const n of added){
    let html='',view={innerHTML:''}
    const ui={html:s=>{html=s},show(){},retry(){},find:()=>view,pass(){}}
    exercise(n)(ui)
    assert.doesNotMatch(html,marks,n.id)
    ui.act('check')
    assert.match(view.innerHTML,marks,n.id)
    const field=sims[n.lab].fields[0]
    if(field.options)ui.act('set-'+field.key+'-1')
    else{ui.change(field.key,field.min);html=view.innerHTML}
    assert.doesNotMatch(html,marks,n.id)
  }
})
test('every scenario variant starts broken, is solvable and differs between replays',()=>{
  const values=f=>f.options?f.options.map((_,i)=>i):Array.from({length:Math.round((f.max-f.min)/f.step)+1},(_,i)=>+(f.min+i*f.step).toFixed(2))
  const solvable=(id,index,k,[field,...rest],set={})=>field?
    values(field).some(v=>solvable(id,index,k,rest,{...set,[field.key]:v})):passes(id,set,index,k)
  for(const n of added){
    const sim=sims[n.lab],seen=new Set()
    for(let k=0;k<VARIANTS;k++){
      const cases=casesFor(n.lab,k)
      seen.add(JSON.stringify(cases))
      for(const index of cases.keys()){
        assert.equal(passes(n.lab,sim.start,index,k),false,n.id+' start '+k)
        assert.ok(solvable(n.lab,index,k,sim.fields),n.id+' variant '+k+' case '+index)
      }
    }
    assert.equal(seen.size,VARIANTS,n.id)
  }
})
test('every certification tag on all eight tracks has a registry entry',()=>{
  const used=new Set(data.paths.flatMap(p=>[...p.modules,...p.nodes].flatMap(x=>x.certifications||[])))
  assert.deepEqual([...used].filter(label=>!(label in certifications)),[])
  assert.deepEqual(Object.keys(certifications).filter(label=>!used.has(label)),[])
  for(const entry of Object.values(certifications).filter(Boolean)){
    assert.match(entry.url,/^https:\/\//)
    assert.match(entry.lastVerified,/^202[67]/)
  }
})
