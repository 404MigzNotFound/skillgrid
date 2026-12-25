import {appendFileSync} from 'node:fs'
import {profiles,launch,host,open,cycle} from './harness.mjs'
import {distribution} from './probe.mjs'
const {PROFILES,DPRS='1,2,3',TRIALS=3,TRACE='0',LABEL='candidate',LOG='benchmark.jsonl',ROOT='dist'}=process.env
const server=await host(ROOT)
const browsers=await Promise.all(Array.from({length:Number(process.env.LANES||1)},()=>launch()))
try{
 for(let first=1;first<=Number(TRIALS);first+=browsers.length){
  for(const dpr of DPRS.split(',').map(Number)){
   for(const profile of profiles.filter(p=>!PROFILES||PROFILES.split(',').includes(p.name))){
    await Promise.all(browsers.map(async(browser,index)=>{
    const trial=first+index
    if(trial>Number(TRIALS))return
    const {context,page,send,start,stats,trace,stopTrace,errors}=await open(browser,server,profile,dpr)
    try{
     if(TRACE==='1')await trace()
     const initial=await stats()
     await start()
     const swaps=await cycle(page,send)
     const last=await stats(),gc=await stopTrace()
     const body=await page.evaluate(()=>{const {results,metrics,load,long}=bench;return {results,metrics,load,long}})
     const frames=body.results.flatMap(s=>s.frames)
     const diff=k=>last[k]-initial[k]
     const record={label:LABEL,browser:browser.version(),profile,dpr,trial,swaps,...body,
      ...distribution(frames),gc,scriptMs:diff('ScriptDuration')*1000,layoutMs:diff('LayoutDuration')*1000,
      layout:diff('LayoutCount'),style:diff('RecalcStyleCount'),styleMs:diff('RecalcStyleDuration')*1000,
      heap:last.JSHeapUsedSize,taskMs:diff('TaskDuration')*1000,errors}
     if(errors.length||!frames.length)throw Error(JSON.stringify(errors))
     appendFileSync(LOG,JSON.stringify(record)+'\n')
     console.log(LABEL,profile.name,dpr,trial,record.averageFPS.toFixed(1),Math.round(record.load),Math.round(record.taskMs))
    }catch(e){
     console.error(profile.name,dpr,trial,errors,await page.evaluate(()=>[location.hash,document.querySelector('dialog[open]')?.innerText.slice(0,130),document.querySelector('.map-window')?.dataset.region,bench.results.map(r=>r.name)]).catch(()=>null))
     throw e
    }finally{await context.close()}
    }))
   }
  }
 }
}finally{await Promise.all(browsers.map(b=>b.close()));server.close()}
