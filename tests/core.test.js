import { prepare,layout,total } from '../site/course.js'
import {journal,TRACK,RESET} from '../site/storage.js'
import {assessment} from '../site/assessment.js'
import { exercise } from '../site/exercises.js'
import { simulations } from '../site/simulators.js'
import { identify,registers,natural } from '../site/harmony.js'
import { solve } from './scenarios.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { progress,restore,finish,accessible,subnet,risk,replay,neuron,sma,attention,tokenize,backtest } from '../site/core.js'
import { security } from '../site/security.js'
import { network } from '../site/network.js'
import { trading } from '../site/trading.js'
import { ai } from '../site/ai.js'
import { escapeText } from '../site/widgets.js'
test('chords require complete tones, account for doublings, bass and reentrant strings',()=>{
  assert.equal(identify([]),null)
  assert.equal(identify([60,64,72]),null)
  assert.equal(identify([60,64,67,68]),null)
  assert.deepEqual(identify([60,64,67,72]),{symbol:'C',name:'C major'})
  assert.equal(identify([67,64,72]).symbol,'C/E')
  assert.equal(identify([67,60,64,72]).symbol,'C')
  assert.equal(identify([57,60,64,67]).symbol,'Am7')
  assert.equal(identify([60,64,67,69]).symbol,'C6')
  assert.equal(identify([62,67,69]).symbol,'Dsus4')
  assert.equal(identify([48,52,55,59]).symbol,'Cmaj7')
})
test('all 88 piano pitches are playable with 15 natural keys per window',()=>{
  const windows=registers.map(m=>Array.from({length:25},(_,i)=>m+i))
  for(const keys of windows){
    assert.equal(keys.filter(natural).length,15)
    assert.ok(natural(keys[0])&&natural(keys.at(-1)))
  }
  assert.deepEqual([...new Set(windows.flat())],Array.from({length:88},(_,i)=>i+21))
})
const data=prepare(JSON.parse(readFileSync('site/data/roadmap.json','utf8')))
const nodes=data.paths.flatMap(s=>s.nodes)
const labs={...security,...network,...trading,...ai}
test('Roadmap is fully reachable and awards each module exactly once',()=>{
  assert.deepEqual(data.paths.map(s=>s.id),['cyber','net','trade','ai','music','software','game','cloud'])
  const p=restore(data,'broken JSON')
  for(const s of data.paths){
    assert.ok(s.nodes.length)
    for(const l of data.levels)assert.ok(s.nodes.some(n=>n.level===l))
    assert.equal(finish(p,s.nodes[1],100),0)
    for(const n of s.nodes){
      assert.equal(n.route.length,3)
      assert.equal(n.quizzes.length,2)
      for(const q of n.quizzes){
        assert.equal(q.choices.length,3)
        assert.ok(q.question && q.choices[q.answer] && q.explanation)
        assert.equal(new Set(q.choices).size,3)
      }
      assert.ok(accessible(n,p.done))
      assert.equal(typeof (n.drill?exercise(n):labs[n.lab]),'function')
      assert.equal(finish(p,n,100),n.xp)
      assert.equal(finish(p,n,100),0)
    }
  }
  assert.equal(restore(data,JSON.stringify(p)).done.length,nodes.length)
  assert.equal(progress(data,p,100).xp,total(nodes))
  assert.equal(progress(data,p,101).streak,1)
  finish(p,data.paths[0].nodes[0],101)
  assert.equal(progress(data,p,101).streak,2)
  assert.equal(progress(data,p,103).streak,0)
  assert.equal(restore(data,'{"done":["cyber-2"]}').done.length,0)
})
test('IPv4 boundaries and malformed input',()=>{
  const s=subnet('192.168.10.74',26)
  assert.deepEqual(s,{network:'192.168.10.64',mask:'255.255.255.192',broadcast:'192.168.10.127',first:'192.168.10.65',last:'192.168.10.126',hosts:62,size:64})
  assert.equal(subnet('10.1.0.2',31).hosts,2)
  assert.equal(subnet('255.255.255.255',32).first,'255.255.255.255')
  assert.equal(subnet('1.2.3.4',0).hosts,4294967294)
  for(const ip of ['1.2.3','1..3.4','255.0.0.256','001.2.3.4']) assert.equal(subnet(ip,24),null)
})
test('Trading calculations and exit priority',()=>{
  assert.deepEqual(risk(98,106,10),{loss:20,gain:60,ratio:3})
  assert.equal(risk(102,107,10),null)
  assert.equal(replay(98,106,10,[99,96,108]).pnl,-20)
  assert.equal(replay(98,106,10,[107,95]).pnl,60)
  assert.deepEqual(sma([1,3,5],2),[null,2,4])
  assert.equal(backtest(3,0).pnl-backtest(3,1).pnl,backtest(3,1).count)
})
test('Activation, Unicode tokens, causal masking and safe display',()=>{
  assert.equal(neuron(0,0,0),.5)
  const tokens=tokenize('AI, AI!'),w=attention(tokens,2)
  assert.equal(w[3],0)
  assert.ok(Math.abs(w.reduce((a,b)=>a+b,0)-1)<1e-9)
  assert.equal(escapeText('<a>'),'&lt;a&gt;')
})
// Feed each controller its successful learner actions without requiring a browser.

for(const n of data.paths.flatMap(s=>s.nodes))test(n.lab+' needs interaction and can be solved',()=>{
  const setup=n.drill?exercise(n):labs[n.lab]
  let passed=false,html=''
  const els=new Map()
  const ui={html:s=>{html=s},show:()=>{},pass:()=>{passed=true},
    retry:k=>assert.fail('Unexpected retry on solution step '+k),find:k=>{
    if(!els.has(k))els.set(k,{value:'',textContent:'',focus(){},classList:{add(){},remove(){},toggle(){}}})
    return els.get(k)
  }}
  setup(ui)
  assert.ok(html)
  assert.ok(!passed)
  for(const k of solve(n))Array.isArray(k)?ui.change(...k):ui.act(String(k))
  assert.ok(passed)
})

test('Preserve original XP, never auto-complete intervening lessons or bypass them',()=>{
  for(const s of data.paths){
    if(!s.nodes.some(n=>n.legacy))continue
    for(let count=1;count<=6;count++){
      const old=s.nodes.filter(n=>n.legacy<=count)
      const ids=old.map(n=>n.id)
      const p=restore(data,JSON.stringify({done:ids,last:s.id,days:[200]}))
      assert.deepEqual(p.done,ids)
      assert.equal(progress(data,p,200).xp,old.reduce((xp,n)=>xp+n.xp,0))
      assert.equal(progress(data,p,200).streak,1)
      assert.ok(s.nodes.some(n=>!ids.includes(n.id)&&accessible(n,p.done)))
      assert.equal(finish(p,old.at(-1),200),0)
      for(const n of s.nodes)finish(p,n,200)
      assert.equal(p.done.length,s.nodes.length)
    }
  }
})
test('Quiz checkpoints survive reload, reject locked progress and clear on completion',()=>{
  const first=data.paths[0].nodes[0]
  const p=restore(data,JSON.stringify({checkpoints:{[first.id]:2,[data.paths[0].nodes[1].id]:2}}))
  assert.deepEqual(p.checkpoints,{[first.id]:2})
  finish(p,first)
  assert.deepEqual(p.checkpoints,{})
})
test('Each simulator starts unsolved and produces finite results at its bounds',()=>{
  for(const [name,[inputs,run]] of Object.entries(simulations)){
    assert.equal(run(...inputs.map(c=>c[3]))[2],false,name)
    for(let bit=0;bit<2**inputs.length;bit++){
      const view=run(...inputs.map((c,i)=>c[(bit>>i&1)+1]))
      assert.doesNotMatch(view.join(' '),/NaN|Infinity/,name)
    }
  }
})

test('Distinct feedback, new case variants and variable grid sizes',()=>{
  assert.equal(new Set(nodes.map(n=>n.id)).size,nodes.length)
  for(const n of nodes){
    for(const q of n.quizzes){
      assert.equal(q.hints[q.answer],null)
      assert.equal(new Set(q.hints.filter(Boolean)).size,q.choices.length-1,n.id)
    }
    const a=assessment(n,0,false),b=assessment(n,1,true)
    assert.notEqual(a.prompt,b.prompt,n.id)
    for(const q of [a,b]){
      assert.ok(q.choices[q.answer]&&q.hint&&q.why)
      assert.notEqual(q.choices[0],q.choices[1])
    }
  }
  for(let k=1;k<19;k++)assert.equal(new Set(layout(k).positions.map(p=>p.x+'/'+p.y)).size,k)
})
test('Independent writes, stale reset, durable reviews and checkpoints',()=>{
  const map=new Map()
  const storage={get length(){return map.size},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
  const a=journal(data,storage,()=> 'epoch2'),b=journal(data,storage)
  const x=data.paths[0].nodes[0],y=data.paths[1].nodes[0]
  const stale=b.epoch
  a.save(x,'finish',a.epoch)
  storage.setItem(TRACK,'net')
  assert.ok(b.save(y,'finish',stale))
  assert.deepEqual(a.read().done,[x.id,y.id])
  assert.equal(progress(data,b.read()).xp,x.xp+y.xp)
  a.reset()
  assert.equal(map.get(RESET),'epoch2')
  assert.equal(b.save(x,'finish',stale),false)
  assert.deepEqual(b.read().done,[])
  assert.equal(b.save(y,1,stale),false)
  assert.ok(b.save(y,1,b.epoch))
  assert.equal(a.read().checkpoints[y.id],1)
  b.save(y,0,b.epoch)
  assert.deepEqual(a.read().checkpoints,{})
})
test('Quote boundaries, negative balance, real holdout errors and variable market series',()=>{
  let markup='',output=''
  const ui={html:s=>markup=s,show:s=>output=s,find:()=>({}),pass:()=>{}}
  trading.orders(ui)
  for(let i=0;i<6;i++)ui.act('next')
  assert.match(markup,/data-act="next" disabled/)
  assert.match(markup,/Replay/)
  trading.book(ui)
  for(let i=0;i<76;i++){ui.act('0');ui.act('1')}
  ui.act('0')
  assert.match(markup,/Insufficient cash/)
  assert.match(markup,/200.00/)
  ai.fit(ui)
  ui.act('test')
  const before=output
  ui.change('w',2);ui.change('b',1);ui.act('test')
  assert.notEqual(output,before)
  assert.match(output,/Test MSE 1.00/)
  assert.match(output,/residual -1/)
  assert.notEqual(backtest(3,0,[1,2,3,4,5]).pnl,backtest(3,0,[5,4,3,2,1]).pnl)
})

test('All tiers have tagged modules and short teaching cards',()=>{
  assert.deepEqual(data.levels,['Beginner','Intermediate','Advanced','Mastery'])
  for(const s of data.paths){
    assert.ok(s.modules.length>=12&&s.modules.length<=16)
    assert.equal(new Set(s.modules.map(m=>m.id)).size,s.modules.length)
    for(const m of s.modules){
      assert.ok(m.lessons.length&&m.certifications.length&&data.levels.includes(m.level))
      for(const n of m.lessons){
        assert.deepEqual(n.certifications,m.certifications)
        for(const text of [n.summary,n.task,...n.points,n.example]){
          assert.ok(text.split(/\s+/).length<=27,n.id+' long copy')
          assert.ok((text.match(/[.?!](?: |$)/g)||[]).length<=2,n.id+' long card')
        }
      }
    }
  }
})
test('Every previous course prefix survives reordering without free new credits',()=>{
  for(const s of data.paths)for(let i=0;i<=s.previous.length;i++){
    const ids=s.previous.slice(0,i)
    const raw=JSON.stringify({done:ids,days:[100,101]})
    const p=restore(data,raw)
    assert.deepEqual([...p.done].sort(),ids.slice().sort())
    assert.equal(progress(data,p,101).streak,2)
    assert.equal(progress(data,p,101).xp,total(s.nodes.filter(n=>ids.includes(n.id))))
    assert.ok(s.nodes.some(n=>!p.done.includes(n.id)&&accessible(n,p.done)))
    const keys=new Map(ids.map(id=>['skillgrid.progress.v3.original.done.'+id,'1']))
    const j=journal(data,{get length(){return keys.size},key:i=>[...keys.keys()][i],getItem:k=>keys.get(k)??null})
    assert.deepEqual(j.read().done,p.done)
  }
})
test('Ordered ACL, overlap prevention, failover and portfolio arithmetic',()=>{
  const result=(k,...args)=>simulations[k][1](...args)
  assert.equal(result('vlsm',25,26,27,64)[2],false)
  assert.match(result('vlsm',25,26,27,64)[1],/overlap/)
  assert.equal(result('vlsm',25,26,27,128)[2],true)
  assert.equal(result('acl',1,3,2)[2],false)
  assert.equal(result('acl',2,1,3)[2],true)
  assert.equal(result('regions',150,70)[2],false)
  assert.equal(result('regions',80,80)[2],true)
  assert.equal(result('bgp',200,100,0)[2],false)
  assert.match(result('loss',.1,3000)[1],/5000.00/)
  assert.match(result('greeks',2,3)[1],/1.76/)
  assert.match(result('costs',20,.25,2)[1],/13.00/)
  for(const mode of [0,1])assert.deepEqual(Array.from({length:11},(_,i)=>i*10).filter(w=>result('ratios',w,mode)[2]),[40])
})
test('Agent cannot proceed on a timeout, a conflict or a declined draft',()=>{
  let passed=false,html=''
  const ui={html:s=>html=s,pass:()=>passed=true}
  ai.agent(ui)
  for(const [step,pattern] of [[0,/timeout/],[0,/missing evidence/],[1,/busy/],[1,/Jo is busy/],[0,/both free/],[0,/no approval/],[1,/declined/],[0,/declined/]]){
    ui.act(String(step));assert.match(html,pattern);assert.equal(passed,false)
  }
  for(const k of [1,0,1])ui.act(String(k))
  assert.equal(passed,true)
})
test('Holdout answers are distinct at every supported moving average and fee',()=>{
  const test=nodes.find(n=>n.lab==='backtest')
  for(let period=2;period<=10;period++)for(let fee=0;fee<=2;fee+=.25)for(let i=0;i<=1;i++){
    const q=assessment(test,i,false,{period,fee})
    assert.notEqual(q.choices[0],q.choices[1])
  }
})
test('Prompt grading checks missing evidence and reacts to the note',()=>{
  let html='',passed=false
  const ui={html:s=>html=s,pass:()=>passed=true}
  exercise(nodes.find(n=>n.lab==='prompts'))(ui)
  for(const k of ['0','1','2','run'])ui.act(k)
  assert.match(html,/without guessing/)
  assert.ok(!passed)
  for(const k of ['3','note','run'])ui.act(k)
  assert.match(html,/Tuesday.*09:30.*Now try/)
  assert.ok(!passed)
  ui.act('note');ui.act('run')
  assert.match(html,/weekday.*unknown.*14:15/)
  assert.ok(passed)
})

import {model,transition,objectives,achieved,dispatch,trajectory,desired,joinRows} from '../site/lab-model.js'

test('Eight paths contain 348 lessons and four playable tiers per track',()=>{
  assert.equal(nodes.length,348)
  assert.equal(total(nodes.filter(n=>n.prior)),33200)
  for(const p of data.paths){
    for(const tier of data.levels)assert.ok(p.nodes.some(n=>n.level===tier))
    for(const n of p.nodes)assert.ok(n.points.length>0&&n.points.length<=2)
  }
  for(const p of data.paths.slice(5)){
    const workshops=p.nodes.filter(n=>n.drill?.kind==='workshop')
    assert.equal(workshops.length,24)
    for(const level of data.levels)assert.equal(workshops.filter(n=>n.level===level).length,6)
    for(const {drill} of workshops){
      const goals=objectives(drill),s=model(drill.tool)
      assert.ok(goals.length>0)
      for(const k of drill.steps.slice(0,-1))transition(s,k)
      assert.ok(achieved(s,goals)<goals.length,'Completing a lab needs the final step')
      transition(s,drill.steps.at(-1))
      assert.equal(achieved(s,goals),goals.length)
    }
  }
})
test('Balancing follows active slots, drops excess calls and bypasses drained nodes',()=>{
  const c=model('traffic').config
  assert.deepEqual(dispatch({...c,load:3}).routes,[0,1,2])
  assert.deepEqual(dispatch({...c,load:2,policy:'least'}).routes,[2,1])
  const spike=dispatch({...c,load:24,health:'off'})
  assert.ok(!spike.routes.includes(1))
  assert.equal(spike.drops,16)
  assert.equal(dispatch({...c,load:24,cache:'on'}).drops,0)
})
test('SQL lookup cost and left, inner and full row preservation',()=>{
  const c=model('tables').config,scan=joinRows(c),index=joinRows({...c,index:'on'})
  assert.deepEqual(scan.rows,index.rows)
  assert.ok(index.reads<scan.reads)
  assert.equal(scan.rows.length,2)
  assert.equal(joinRows({...c,join:'left'}).rows.length,4)
  assert.equal(joinRows({...c,join:'full'}).rows.length,5)
  assert.equal(joinRows({...c,key:'region'}).rows.length,4)
})
test('Git, pipeline, port and enemy states reject non-working solutions',()=>{
  const run=(tool,commands)=>{
    const s=model(tool)
    for(const k of commands.split(' '))transition(s,k)
    return s
  }
  assert.equal(run('history','fork commit advance merge').conflict,'merge')
  assert.equal(run('history','fork commit advance merge resolve').head,'m')
  assert.equal(run('history','fork commit advance rebase resolve merge').head,'f')
  assert.equal(run('pipeline','build deploy run').stop,1)
  assert.equal(run('pipeline','build test scan deploy fault=scan run').stop,2)
  assert.match(run('ports','busy=on probe').report,/Bind failed/)
  assert.match(run('ports','app=3000 probe').report,/No listener/)
  assert.equal(run('enemy','player=85 test').state,'patrol')
  assert.equal(run('enemy','patrol chase chase attack player=85 test').state,'attack')
  assert.equal(run('frames','grace=3 frame=4 jump').jumped,false)
  assert.equal(run('frames','grace=3 frame=3 jump').jumped,true)
})
test('Launch trajectories and replica bounds track the sliders',()=>{
  const c=model('flight').config
  assert.ok(trajectory({...c,power:10}).path.every(([x])=>x<15.5))
  assert.equal(trajectory({...c,power:15}).wall,true)
  assert.equal(trajectory({...c,power:23,gravity:9}).wall,false)
  const high=trajectory({...c,gravity:8,power:30})
  assert.ok(high.path.flat().every(Number.isFinite))
  const scale=model('scale').config
  assert.equal(desired({...scale,users:161}),5)
  assert.equal(desired({...scale,min:3,users:0}),3)
  assert.equal(desired({...scale,max:4,users:400}),4)
})

import {raceTarget,raceLink,budget,raceResult} from '../site/arcade.js'
test('shared races use a known lab and valid time without inheriting the sender query or fragment',()=>{
  for(const path of data.paths)for(const n of path.nodes){
    const link=new URL(raceLink('https://example.org/sub/?source=a#other',path.id,n.id,1234))
    assert.equal(link.search,'')
    assert.equal(link.pathname,'/sub/')
    assert.deepEqual(raceTarget(link.hash,path),{n,ms:1234})
    for(const ms of [0,-1,1.5,budget(n)*1000,'01','1/2']){
      assert.equal(raceTarget(link.hash.replace('/1234','/'+ms),path),undefined)
    }
    assert.equal(raceTarget(link.hash.replace('/'+n.id+'/', '/missing/'),path),undefined)
  }
  assert.match(raceResult(401,400),/0.001 s behind/)
  assert.match(raceResult(400,401),/ahead/)
  assert.match(raceResult(400,400),/tie/)
})
