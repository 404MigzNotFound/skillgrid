// One example solution for each challenge. Shared by the Node and Chrome suites.
export const solutions={
  journey:[0,1,2,3],shell:[1,2],vault:['01','11','21'],query:[1,'fill','run'],scope:[0,2,'submit'],soc:[0,2,4,'submit'],
  osi:[0,1,2,3,4,5,6],handshake:[2,1,0],subnet:[['bits',26]],routing:[1],firewall:['0TCP','1443','2Deny','test'],webflow:[0,1,2,3,4],
  book:[0,1],candles:[7],average:[0,2],risk:[['stop',98],'place'],orders:[1,'next','next','next','next'],backtest:['test',['fee',1],'test'],
  dot:[['a',2],['b',1]],python:[1,'run'],fit:[['w',2],['b',1],'test'],neural:[['w1',3]],attention:['sample',4],agent:[2,0,1,3]
}

const settings={
  backup:[30,45],signals:[70],vlsm:[25,26,27],latency:[80,100],cache:[300],
  returns:[22,2],depth:[8],volatility:[8],size:[3,16],drawdown:[20,25],leverage:[3,10],portfolio:[50,10],expectancy:[50,1],
  stats:[20],probability:[7,13],gradient:[.5],metrics:[80],overfit:[5],embeddings:[60]
}
function solve(n){
  const d=n.drill
  if(!d)return solutions[n.lab]
  if(d.kind==='tune')return [...settings[n.lab].map((v,i)=>['v'+i,v]),'confirm']
  if(d.kind==='order')return d.steps.length===4?[1,3,0,2]:[3,2,0,4,1]
  if(d.kind==='select')return [...d.correct,'submit']
  const rounds=d.items||d.rounds
  return rounds.flatMap((r,i)=>i?['next',r.answer]:[r.answer])
}
export { solve }
