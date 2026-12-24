import {backtest} from './core.js'
// Keep prompts and grading facts together. Rotate cases on repeat visits,
// randomize option positions independently of the scenario.
export function assessment(n,variant,flip,settings={}){
  let {task,cases}=n.transfer
  const index=variant%cases.length
  let [prompt,answer,why]=cases[index]
  let [,other,alternative]=cases[(index+1)%cases.length]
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
    alternative='This is the old result before additional costs.'
    why=`Deduct ${r.count} × $${extra.toFixed(2)} from the first net result.`
  }
  return {task,prompt,answer:flip?1:0,choices:flip?[other,answer]:[answer,other],why,hint:alternative+' '+why}
}
