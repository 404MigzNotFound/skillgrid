// One example solution for each challenge. Shared by the Node and Chrome suites.
export const solutions={
  journey:[0,1,2,3],shell:[1,2],vault:['01','11','21'],query:[1,'fill','run'],scope:[0,2,'submit'],soc:[0,2,4,'submit'],
  osi:[0,1,2,3,4,5,6],handshake:[2,1,0],subnet:[['bits',26]],routing:[1],firewall:['0TCP','1443','2Deny','test'],webflow:[0,1,2,3,4,'dns',0,'tls',0,1,2,'http',0,1,2,3,4],
  book:[0,1],candles:[7],average:[0,2],risk:[['stop',98],'place'],orders:[1,'tape',...Array(5).fill('next'),'tape','next','next','next','next'],backtest:['test',['fee',1],'test'],
  dot:[['a',2],['b',1]],python:[1,'run'],fit:[['w',2],['b',1],'test'],neural:[['input',-1],['input',1],['w1',3]],attention:['sample',4],agent:[0,1,0,1,1,0,1]
}

import {simulate} from '../site/experiments.js'
const settings={
  loss:[.1,3000],dynamic:[0,1],acl:[1,2,3],bgp:[200,100,1],overlay:[45,60,0],regions:[80,80],
  volume:[5],gap:[93,10],greeks:[2,3],markets:[50],costs:[20,.25,2],ratios:[40,1],
  clean:[1,1,1],transform:[10,2],
  backup:[30,45],signals:[70],vlsm:[25,26,27,128],latency:[80,100],cache:[300],
  returns:[22,2],depth:[8],volatility:[8],size:[3,16,5000],drawdown:[20,25],leverage:[3,10],portfolio:[50,10],expectancy:[50,1],
  stats:[20],probability:[7,13],gradient:[.5],metrics:[80],overfit:[5],embeddings:[60]
}
function solve(n){
  const d=n.drill
  if(!d)return solutions[n.lab]
  if(d.kind==='experiment'){
    // Black-box search over legal controls. Do not use a stored answer script.
    const combos=d.fields.slice(1).reduce((xs,f)=>xs.flatMap(x=>f.values.map(v=>[...x,v])),[[]])
    return d.rounds.flatMap(r=>{
      const answer=combos.find(x=>simulate(n.id,[r.context,...x]).value===r.value)
      return [...answer.map((v,i)=>i===0&&d.editor?['source',v]:'set-'+(i+1)+'-'+d.fields[i+1].values.indexOf(v)),'check']
    })
  }
  if(d.kind==='workshop')return [...d.steps.map(k=>'do:'+k),'verify']
  if(d.policy)return [...d.items.flatMap((item,i)=>item.answer?[i]:[]),'verify']
  if(d.kind==='music'){
    const bar={'music-5':[0,2,3],'music-12':[0,3],'music-18':[1,3,5,7]}[n.id]
    const hits=d.targets.flatMap(t=>[...[t].flat().map(v=>'play:'+v),'check'])
    return bar?[...hits,...bar.map(i=>'slot-'+i),'check']:hits
  }
  if(d.kind==='prompt')return [0,1,2,3,'run']
  if(d.kind==='tune')return [...settings[n.lab].map((v,i)=>['v'+i,v]),'confirm']
  if(d.kind==='order')return d.steps.length===4?[1,3,0,2]:[3,2,0,4,1]
  if(d.kind==='select')return [...d.correct,'submit']
  const rounds=d.items||d.rounds
  return rounds.flatMap((r,i)=>i?['next',r.answer]:[r.answer])
}
export { solve }
