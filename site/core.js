// Progress is a set of unique IDs. XP and levels are derived, never incremented.
import { newest } from './avatars.js'
const STORE = 'skillgrid.progress.v1'
function dayNumber(d = new Date()) {
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000
}
function restore(data, raw) {
  let p
  try { p = JSON.parse(raw) } catch {}
  const done = [], checkpoints = {}, scores = {}, misses = {}
  // Validate earlier course orders independently. Regrouping never grants
  // credit for intervening new labs, even when an old completion is retained.
  const saved=new Set(Array.isArray(p?.done)?p.done:[])
  for (const path of data.paths) {
    const inherited=new Set()
    const original=path.nodes.filter(n=>n.legacy).sort((a,b)=>a.legacy-b.legacy).map(n=>n.id)
    for(const order of [original,path.previous||[],path.baseline||[]]){
      for(const id of order){
        if(!saved.has(id))break
        inherited.add(id)
      }
    }
    for (const n of path.nodes) {
      if (saved.has(n.id) && (inherited.has(n.id)||accessible(n,done)||shipped(n,done))) done.push(n.id)
      else if (!saved.has(n.id) && canRestoreQuiz(n,done) && [1,2].includes(p?.checkpoints?.[n.id])) checkpoints[n.id]=p.checkpoints[n.id]
    }
  }
  // Older releases recorded completions but did not record quiz accuracy.
  for(const id of done){
    const score=p?.scores?.[id]
    if([0,1,2].includes(score))scores[id]=score
  }
  for(const id of Object.keys(checkpoints)){
    const mask=p?.misses?.[id]
    if([1,2,3].includes(mask))misses[id]=mask
  }
  // A second device just across midnight can be one calendar day ahead.
  const days = Array.isArray(p?.days) ? [...new Set(p.days.filter(x=>Number.isInteger(x) && x<=dayNumber()+1 && x>0))].sort((a,b)=>a-b) : []
  const speed={}
  for(const id of done)if([5,10,15].includes(p?.speed?.[id]))speed[id]=p.speed[id]
  return {done, days, checkpoints, scores, misses, speed, avatar:newest(p?.avatar,null), last: data.paths.find(s=>s.id===p?.last)?.id || data.paths[0].id}
}
export function canRestoreQuiz(n,done){
  return accessible(n,done)||shipped(n,done)||n.prior?.every(id=>done.includes(id))
}
function shipped(n,done){ return !!n.shipped?.every(id=>done.includes(id)) }
function accessible(n, done) { return done.includes(n.id) || n.requires.every(id=>done.includes(id)) }
function finish(p,n,today=dayNumber()) {
  if (!accessible(n,p.done)) return 0
  if (!p.days.includes(today)) p.days.push(today)
  if (p.done.includes(n.id)) return 0
  delete p.checkpoints[n.id]
  delete p.misses[n.id]
  p.done.push(n.id)
  return n.xp
}
function progress(data,p,today=dayNumber()) {
  const xp=data.paths.flatMap(s=>s.nodes).reduce((a,n)=>a+(p.done.includes(n.id)?n.xp+(p.speed?.[n.id]||0):0),p.extra||0)
  let streak=0, day=today-Number(!p.days.includes(today))
  const dates = new Set(p.days)
  let grace=!!p.shield
  while(dates.has(day)||(grace&&dates.has(day-1))){if(!dates.has(day))grace=false;else streak++;day--}
  return {xp,level:1+Math.floor(xp/data.xpPerLevel),remaining:xp%data.xpPerLevel,streak}
}
function ipNum(s) {
  const fields = s.trim().split('.')
  if(fields.length!==4 || fields.some(x=>!/^(0|[1-9]\d{0,2})$/.test(x) || +x>255)) return null
  return fields.reduce((a,v)=>a*256+Number(v),0)
}
function dotted(n) { return [24,16,8,0].map(k=>(n>>>k)&255).join('.') }
function subnet(ip,bits) {
  const val=ipNum(ip)
  if(val===null || !Number.isInteger(bits) || bits<0 || bits>32) return null
  const size=2**(32-bits), start=Math.floor(val/size)*size, end=start+size-1, reserve=Number(bits<31)
  return {network:dotted(start),mask:dotted(2**32-size),broadcast:reserve?dotted(end):'None',
    first:dotted(start+reserve),last:dotted(end-reserve),hosts:size-2*reserve,size}
}
const closes=[92,94,93,97,98,95,97,100,102,99,96,98,97,101,104,102,105,103,99,100]
function candles(values=closes) {
  return values.map((c,i)=>{const o=values[i-1]??94
    return {o,c,h:Math.max(o,c)+1+i%2,l:Math.min(o,c)-1-(i%3===0?1:0)}
  })
}
function sma(prices,window) {
  return prices.map((_,i)=>i+1<window?null:prices.slice(i+1-window,i+1).reduce((s,v)=>s+v,0)/window)
}
function risk(stop,target,qty,entry=100) {
  if (![stop,target,qty,entry].every(Number.isFinite) || stop>=entry || target<=entry || qty<=0 || stop<=0) return null
  return {loss:(entry-stop)*qty,gain:(target-entry)*qty,ratio:(target-entry)/(entry-stop)}
}
function replay(stop,target,qty,quotes) {
  const hit=quotes.findIndex(p=>p<=stop || p>=target)
  const exit=hit<0?quotes.at(-1):quotes[hit]<=stop?stop:target
  return {hit,exit,pnl:(exit-100)*qty,reason:hit<0?'Time exit':exit===stop?'Stop-loss':'Take-profit'}
}
function backtest(window,fee,series=closes) {
  const line=sma(series,window)
  const trades=candles(series).filter((bar,i)=>i>=window && bar.o>line[i-1])
  return {count:trades.length,pnl:trades.reduce((s,b)=>s+b.c-b.o-fee,0)}
}
function neuron(w1,w2,b) { return 1/(1+Math.exp(-(w1+0.5*w2+b))) }
function tokenize(s) { return s.match(/[\p{L}\p{N}]+|[^\s]/gu) || [] }
function attention(tokens,i) {
  // One causal, illustrative head. Recent and repeated tokens score higher.
  const weights=tokens.map((t,j)=>j>i?0:Math.exp((t.toLowerCase()===tokens[i].toLowerCase()?1.5:0)-(i-j)*0.18))
  const sum=weights.reduce((s,v)=>s+v,0)
  return weights.map(x=>x/sum)
}
export { STORE,dayNumber,restore,accessible,finish,progress,subnet,candles,closes,sma,risk,replay,backtest,neuron,tokenize,attention }
