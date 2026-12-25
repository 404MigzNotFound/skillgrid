import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {prepare,total} from '../site/course.js'
import {restore,progress,accessible,finish} from '../site/core.js'
import {validated,snapshot,encodeCode,decodeCode,merge} from '../site/progress.js'
import {simulate,catalog} from '../site/experiments.js'
import {exercise} from '../site/exercises.js'
import {arithmetic,query} from '../site/expressions.js'
import {objectives} from '../objectives.js'
import {solve} from './scenarios.js'

const data=prepare(JSON.parse(readFileSync('site/data/roadmap.json')))
const all=data.paths.flatMap(p=>p.nodes)
const expanded=all.filter(n=>n.drill?.kind==='experiment')
test('the 196-lesson release keeps every score, speed credit and in-flight checkpoint',async()=>{
  const ids=data.paths.flatMap(s=>s.baseline)
  assert.equal(ids.length,196)
  const old={v:1,done:ids,days:[100],scores:Object.fromEntries(ids.map((id,i)=>[id,i%3])),speed:{[ids.at(-1)]:15},checkpoints:{},misses:{}}
  const saved=validated(data,old)
  assert.deepEqual(snapshot(data,saved),old)
  assert.equal(progress(data,saved).xp,33215)
  for(const s of data.paths){
    for(let i=0;i<s.baseline.length;i++){
      const id=s.baseline[i]
      const row={v:1,done:s.baseline.slice(0,i),days:[],scores:{},checkpoints:{[id]:2},misses:{[id]:3}}
      assert.deepEqual(snapshot(data,validated(data,row)),row)
    }
  }
  const merged=merge(data,saved,restore(data,null))
  for(const n of all)finish(merged,n,100)
  assert.equal(merged.done.length,340)
  assert.equal(progress(data,merged).xp,total(all)+15)
  assert.deepEqual(await decodeCode(data,await encodeCode(data,merged)),{...merged,done:all.map(n=>n.id)})
})
test('every island has an independent branch, a practical and a gated finale',()=>{
  assert.equal(objectives(data).length,32)
  assert.equal(expanded.length,144)
  for(const p of data.paths){
    const prior=[]
    for(const level of data.levels){
      const group=p.modules.filter(m=>m.level===level)
      const tier=p.nodes.filter(n=>n.level===level)
      const roots=group[0].lessons.map(n=>n.id)
      const base=[...prior,...roots]
      assert.ok(tier.some(n=>n.drill?.project&&n.drill.rounds.length===3))
      assert.ok(group.slice(1).filter(m=>accessible(m.lessons[0],base)).length>=2)
      assert.equal(accessible(tier.at(-1),base),false)
      assert.deepEqual(tier.at(-1).requires,[...prior,...tier.slice(0,-1).map(n=>n.id)])
      prior.push(...tier.map(n=>n.id))
    }
    assert.equal(new Set(p.nodes.map(n=>n.id)).size,p.nodes.length)
    assert.ok(p.nodes.every(n=>!n.certifications.some(label=>data.retired.includes(label))))
  }
})
test('all experiments reject blank work, respond to changed inputs and require every scenario',()=>{
  for(const n of expanded){
    let passed=0,retries=0
    const ui={html(){},show(){},retry:()=>retries++,pass:()=>passed++}
    exercise(n)(ui)
    const d=n.drill
    const steps=solve(n)
    const targets=catalog[n.id.split('-')[0]].find(r=>n.id===n.id.split('-')[0]+'-'+r[1])?.[8]?.goals
    const context=d.rounds.map(r=>r.context)
    assert.equal(new Set(context).size,d.rounds.length)
    assert.equal(d.rounds.length,d.project?3:2,n.id)
    for(const [i,r] of d.rounds.entries()){
      if(targets)assert.equal(r.value,targets[i])
      const initial=simulate(n.id,[r.context,...d.fields.slice(1).map(f=>f.values[0])])
      assert.notEqual(initial.value,r.value,n.id)
      ui.act('check')
      assert.equal(passed,0)
      assert.equal(retries,i+1)
      while(steps[0]!=='check'){
        const step=steps.shift()
        if(Array.isArray(step))ui.change(...step)
        else ui.act(step)
      }
      ui.act(steps.shift())
      assert.equal(passed,Number(i===d.rounds.length-1),n.id)
    }
    ui.act('check')
    assert.equal(passed,1)
    assert.equal(steps.length,0)
  }
})
test('bounded interpreters and model outputs agree with independent checks',()=>{
  assert.equal(arithmetic(' 2*(x + 3) / 2 ',5),8)
  for(const s of ['x +','1/0','x()','x + 3 4','globalThis.test','(x','Infinity','<b>'])assert.ok(Number.isNaN(arithmetic(s,1)))
  assert.equal(query(6,'SELECT SUM(amount) FROM orders WHERE amount >= :min')[0],32)
  assert.equal(query(6,'DROP TABLE orders')[0],'Check SQL')
  const samples=[
    ['cyber-modes',['edit','read','none'],'640'],
    ['net-ospf',[0,0,30,'same'],'Hello mismatch'],
    ['net-switch-cli',[20,'switchport access vlan 20',10],'Trunk drop'],
    ['trade-payoff',[85,'put',5],'10'],
    ['trade-tails',[1,2,'ES'],'20'],
    ['ai-train',[4,0.5,1],'4'],
    ['ai-rag-eval',['sick leave','handbook',1,1],'Supported'],
    ['music-counterpoint',[2,2],'Parallel fifths'],
    ['software-events',[15,4,3,2],'20'],
    ['game-runner',[4,5,5,10],'Landed'],
    ['cloud-terraform',[4,'replicas = 9'],'5'],
    ['cloud-rollout',[140,'stable',8080,3],'Saturated']
  ]
  for(const [id,args,value] of samples)assert.equal(simulate(id,args).value,value,id)
})
