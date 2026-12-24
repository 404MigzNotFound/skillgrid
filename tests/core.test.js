import { exercise } from '../site/exercises.js'
import { simulations } from '../site/simulators.js'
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
const data=JSON.parse(readFileSync('site/data/roadmap.json','utf8'))
const labs={...security,...network,...trading,...ai}
test('Roadmap is fully reachable and awards each module exactly once',()=>{
  assert.equal(data.paths.length,4)
  const p=restore(data,'broken JSON')
  for(const s of data.paths){
    assert.equal(s.nodes.length,18)
    for(const l of data.levels)assert.equal(s.nodes.filter(n=>n.level===l).length,6)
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
  assert.equal(restore(data,JSON.stringify(p)).done.length,72)
  assert.equal(progress(data,p,100).xp,10800)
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
  const ui={html:s=>{html=s},show:()=>{},pass:()=>{passed=true},find:k=>{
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
    for(let count=1;count<=6;count++){
      const old=s.nodes.filter(n=>n.legacy<=count)
      const ids=old.map(n=>n.id)
      const p=restore(data,JSON.stringify({done:ids,last:s.id,days:[200]}))
      assert.deepEqual(p.done,ids)
      assert.equal(progress(data,p,200).xp,old.reduce((xp,n)=>xp+n.xp,0))
      assert.equal(progress(data,p,200).streak,1)
      assert.equal(s.nodes.filter(n=>!ids.includes(n.id)&&accessible(n,p.done)).length,1)
      assert.equal(finish(p,old.at(-1),200),0)
      for(const n of s.nodes)finish(p,n,200)
      assert.equal(p.done.length,18)
    }
  }
})
test('Quiz checkpoints survive reload, reject locked progress and clear on completion',()=>{
  const first=data.paths[0].nodes[0]
  const p=restore(data,JSON.stringify({checkpoints:{'cyber-1':2,'cyber-2':2}}))
  assert.deepEqual(p.checkpoints,{'cyber-1':2})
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
