import {backtest} from './core.js'
// Keep prompts and grading facts together. Rotate cases on repeat visits,
// randomize option positions independently of the scenario.
export function assessment(n,variant,flip,settings={}){
  let {task,cases}=n.transfer
  const index=variant%cases.length
  let [prompt,answer,why]=cases[index]
  let [,other]=cases[(index+1)%cases.length]
  // Generate fresh values independently of the two authored evidence cards.
  const seed=Math.floor(Math.random()*10)*2+index+1
  if(n.lab==='fit'){
    const x=10+seed,y=2*x+1+(index?1:-1)*(seed%5+1)
    const {w=2,b=1}=settings
    const predicted=w*x+b
    const result=y-predicted
    task='Residual = observed minus predicted. Find this residual.'
    prompt=`Frozen line · y = ${w}x + ${b}\nNew point · x = ${x}, observed = ${y}`
    answer=String(result);other=String(-result||1)
    why=`Prediction ${predicted}. Subtract it from ${y}.`
  }
  if(n.lab==='soc'){
    // The two case variants use disjoint session IDs.
    const session='Q'+(seed+10),alt='Q'+(seed+11)
    task='Which log entry belongs in the incident handoff?'
    prompt=`Nora · ${session} · 16:05\nUnexpected session on a new device`
    answer=`Nora · ${session} · 16:06 · access change`
    other=index?`Luis · ${session} · 16:06 · backup`:`Nora · ${alt} · 16:06 · sync`
    why=index?'A matching session alone cannot resolve a different account.':'Match the session identifier along with the account.'
  }
  if(n.lab==='subnet'){
    const prefix=index?25:27
    const hosts=(index?69:15)+seed%(index?42:15)
    prompt=`New branch · ${hosts} workstations plus a gateway`
    answer='/'+prefix;other='/'+(prefix+1)
    why=`Allow ${hosts+1} usable addresses. /${prefix+1} provides only ${2**(31-prefix)-2}.`
  }
  if(n.lab==='routing'){
    const octet=20+seed*2
    prompt=`Destination 10.4.${index?octet+1:octet}.14`
    task=`A is 10.4.0.0/16. B is 10.4.${octet}.0/24. Which route wins?`
  }
  if(n.lab==='size'){
    const equity=1000*(seed+5),unitRisk=index?7:3
    const max=Math.floor(equity*.01/unitRisk)
    prompt=`$${equity} equity · $${unitRisk} planned loss per unit`
    answer=String(max);other=String(max+1)
    why=`Budget $${equity*.01}. Round the unit count down.`
  }
  if(n.lab==='loss'){
    const spend=1000*(seed+3),saving=spend+(index?-1:1)*500
    prompt=`Annual savings $${saving} · annual control cost $${spend}`
    why=`Net benefit = $${saving} less $${spend}.`
  }
  if(n.lab==='backtest'){
    const {period=3,fee=0}=settings
    const prices=index?[82,84,82,86,85,81,87,85,84,86,88,91,90,93,91,92,96,95,99,101]:
      [110,109,107,103,101,105,107,110,106,109,105,108,106,104,108,107,106,109,105,101]
    const r=backtest(period,fee,prices)
    const extra=index?1:.5
    const after=backtest(period,fee+extra,prices)
    task=`Holdout · SMA ${period}. Raise cost by $${extra.toFixed(2)} per trade. New net?`
    prompt=`New prices · ${prices.join(' › ')}\n${r.count} trades · net $${r.pnl.toFixed(2)} at $${fee.toFixed(2)} cost`
    answer='$'+after.pnl.toFixed(2)
    other='$'+r.pnl.toFixed(2)
    why=`Deduct ${r.count} × $${extra.toFixed(2)} from the first net result.`
  }
  return {task,prompt,answer:flip?1:0,choices:flip?[other,answer]:[answer,other],why,hint:'Check '+other+' again. '+why}
}
