// Compare like-for-like trials. Aggregate frame distributions from the raw
// timestamps, not from percentiles of percentiles.
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {distribution} from './probe.mjs'
import {profiles,tracks} from './harness.mjs'

const [base,head,out='comparison.json']=process.argv.slice(2)
assert(base&&head,'Usage: npm run perf:compare -- before.jsonl after.jsonl [report.json]')
const key=r=>[r.profile.name,r.dpr,r.trial].join('/')
const read=path=>{
 const rows=readFileSync(path,'utf8').trim().split(/\r?\n/).map(JSON.parse)
 const unique=new Map()
 for(const r of rows){
  assert(!unique.has(key(r)),'Duplicate trial '+key(r))
  assert.deepEqual(r.errors,[])
  assert.deepEqual(r.swaps.map(s=>s.id),tracks)
  assert(r.n>0&&r.load>0)
  unique.set(key(r),r)
 }
 return unique
}
const a=read(base),b=read(head)
assert.deepEqual([...a.keys()].sort(),[...b.keys()].sort(),'Unpaired trials')
for(const [id,r] of a){
 const t=b.get(id)
 assert.deepEqual(r.profile,t.profile)
 assert.equal(r.browser,t.browser)
 assert.deepEqual(r.results.map(s=>s.name),t.results.map(s=>s.name))
}
const avg=(rows,fn)=>rows.reduce((n,r)=>n+fn(r),0)/rows.length
const mib=bytes=>bytes/1048576
function stats(rows){
 const chunks=rows.flatMap(r=>r.results)
 const swaps=rows.flatMap(r=>r.swaps)
 const frameStats=parts=>distribution(parts.flatMap(s=>s.frames))
 const scenarios=Object.fromEntries([...new Set(chunks.map(s=>s.name))].map(name=>{
  const parts=chunks.filter(s=>s.name===name)
  return [name,{...frameStats(parts),meanMsPerTrial:parts.reduce((n,s)=>n+s.ms,0)/rows.length}]
 }))
 const switches=Object.fromEntries(tracks.map(id=>{
  const seq=swaps.filter(s=>s.id===id)
  return [id,{input:avg(seq,x=>x.input),terrain:avg(seq,x=>x.terrain),complete:avg(seq,x=>x.complete)}]
 }))
 const counters=['radial','linear','draws','allocations','gradientReuses','bitmapTransfers','workerStarts','workerStops','islandJobs','skyJobs','skyReplies']
 const performance=['load','scriptMs','layoutMs','layout','styleMs','style','taskMs']
 return {runs:rows.length,...frameStats(chunks),
  ...Object.fromEntries(performance.map(k=>[k,avg(rows,r=>r[k])])),
  ...Object.fromEntries(counters.map(k=>[k,avg(rows,r=>r.metrics[k])])),
  longTasks:avg(rows,r=>r.long.length),
  longTaskMs:avg(rows,r=>r.long.reduce((n,[,ms])=>n+ms,0)),
  gcMs:rows.every(r=>r.gc)?avg(rows,r=>r.gc.totalMs):null,
  heapMiB:avg(rows,r=>mib(r.heap)),textureMiB:avg(rows,r=>mib(r.metrics.texturePeak)),
  switchMs:avg(swaps,r=>r.complete),inputMs:avg(swaps,r=>r.input),switches,scenarios}
}
const warnings=[]
const threshold=Number(process.env.REGRESSION_PERCENT??10)
assert(Number.isFinite(threshold)&&threshold>=0)
function pair(name,rows,check){
 const before=stats(rows),after=stats(rows.map(r=>b.get(key(r))))
 if(check){
  for(const k of ['averageFPS','p95','p99','load','switchMs','scriptMs','heapMiB','textureMiB']){
   const loss=(after[k]/before[k]-1)*(k==='averageFPS'?-100:100)
   if(loss>threshold)warnings.push({name,metric:k,loss})
  }
 }
 return {before,after}
}
const all=[...a.values()],byProfile={},byDPR={}
for(const profile of profiles){
 const rows=all.filter(r=>r.profile.name===profile.name)
 if(!rows.length&&process.env.PARTIAL==='1')continue
 assert(rows.length,'Missing '+profile.name)
 byProfile[profile.name]=pair(profile.name,rows,true)
 for(const dpr of [1,2,3]){
  const part=rows.filter(r=>r.dpr===dpr)
  if(!part.length&&process.env.PARTIAL==='1')continue
  assert(part.length>=3,'Need at least three trials of '+profile.name+' DPR '+dpr)
  byDPR[profile.name+'/'+dpr]=pair(profile.name+'/'+dpr,part,false)
 }
}
const overall=pair('all',all,true)
writeFileSync(out,JSON.stringify({overall,byProfile,byDPR,threshold,warnings},null,2))
const print=v=>Number(v.toFixed(1))
for(const [name,{before,after}] of Object.entries({...byProfile,overall})){
 console.log(name,...['averageFPS','p95','p99','load','switchMs','heapMiB','textureMiB'].map(k=>k+' '+print(before[k])+' -> '+print(after[k])))
}
for(const w of warnings)console.warn(w.name,w.metric,'regression',print(w.loss)+'%')
if(warnings.length)process.exitCode=1
