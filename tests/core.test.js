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
    assert.equal(s.nodes.length,6)
    assert.equal(finish(p,s.nodes[1],100),0)
    for(const n of s.nodes){
      assert.ok(n.quiz.choices[n.quiz.answer])
      assert.ok(accessible(n,p.done))
      assert.equal(typeof labs[n.lab],'function')
      assert.equal(finish(p,n,100),n.xp)
      assert.equal(finish(p,n,100),0)
    }
  }
  assert.equal(restore(data,JSON.stringify(p)).done.length,24)
  assert.equal(progress(data,p,100).xp,3600)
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
const solutions={
  journey:[0,1,2,3],shell:[1,2],vault:['01','11','21'],query:[1,'fill','run'],scope:[0,2,'submit'],soc:[0,2,4,'submit'],
  osi:[0,1,2,3,4,5,6],handshake:[2,1,0],subnet:[['bits',26]],routing:[1],firewall:['0TCP','1443','2Deny','test'],webflow:[0,1,2,3,4],
  book:[0,1],candles:[7],average:[0,2],risk:[['stop',98],'place'],orders:[1,'next','next','next','next'],backtest:['test',['fee',1],'test'],
  dot:[['a',2],['b',1]],python:[1,'run'],fit:[['w',2],['b',1],'test'],neural:[['w1',3]],attention:['sample',4],agent:[2,0,1,3]
}
for(const [name,setup] of Object.entries(labs))test(name+' needs interaction and can be solved',()=>{
  let passed=false,html=''
  const els=new Map()
  const ui={html:s=>{html=s},show:()=>{},pass:()=>{passed=true},find:k=>{
    if(!els.has(k))els.set(k,{value:'',textContent:'',focus(){},classList:{add(){},remove(){},toggle(){}}})
    return els.get(k)
  }}
  setup(ui)
  assert.ok(html)
  assert.ok(!passed)
  for(const k of solutions[name])Array.isArray(k)?ui.change(...k):ui.act(String(k))
  assert.ok(passed)
})
