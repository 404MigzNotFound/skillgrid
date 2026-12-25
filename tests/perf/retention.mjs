// Isolate forced collections from the timed frame and track-switch tests.
import assert from 'node:assert/strict'
import {gesture,host,launch,open,profiles} from './harness.mjs'

const {ROOT='dist',DPR=2,TRIALS=3}=process.env
const trials=Number(TRIALS)
assert(Number.isInteger(trials)&&trials>0)
const browser=await launch()
const server=await host(ROOT)
const leaks=[]
async function inspect(profile,trial){
 const {context,page,start,send,errors}=await open(browser,server,profile,Number(DPR))
 try{
  await start()
  await page.evaluate(async()=>{
   await bench.wait(()=>!document.querySelector('#boot'))
   window.retired=[]
   window.leaveMap=async(selector,expectMap)=>{
    const view=document.querySelector('.map-window')
    if(!view)throw Error('No map before '+selector)
    retired.push(new WeakRef(view))
    bench.click(selector)
    await bench.wait(()=>!view.isConnected&&(expectMap?bench.ready():!document.querySelector('.map-window')))
    await bench.frame()
   }
  })
  async function sample(stage){
   // Let pending animation callbacks finish. Only return counts across CDP.
   let held
   for(let i=0;i<3;i++){
    await page.waitForTimeout(i?400:1100)
    await send('HeapProfiler.collectGarbage')
    held=await page.evaluate(()=>retired.filter(ref=>ref.deref()).length)
    if(!held)break
   }
   const {usedSize:heap}=await send('Runtime.getHeapUsage')
   const {nodes,jsEventListeners}=await send('Memory.getDOMCounters')
   const memory=await page.evaluate(()=>bench.memory())
   const row={profile:profile.name,trial,stage,held,heap,nodes,jsEventListeners,...memory}
   console.log(JSON.stringify(row))
   if(held)leaks.push(row)
  }
  await sample('boot')
  await page.evaluate(async()=>{
   for(let i=0;i<15;i++)await leaveMap('[data-path=cyber]',true)
   for(let i=0;i<5;i++)await leaveMap('[data-fly="'+(i%2?0:1)+'"]',true)
  })
  await sample('handoff')
  // End the drag on the old canvas and navigate without another pointer move.
  await gesture(page,send)
  for(const [stage,exit,back] of [
   ['list','button[data-view=list]','button[data-view=map]'],
   ['lab','[data-page=flask]','[data-page=map]']
  ]){
   await page.evaluate(exit=>leaveMap(exit,false),exit)
   await sample(stage)
   await page.evaluate(async back=>{
    bench.click(back)
    await bench.wait(bench.ready)
    await bench.wait(()=>document.querySelector('.path-guide canvas')?.width>1&&document.querySelector('.walk-ring'))
   },back)
  }
  assert.deepEqual(errors,[])
 }finally{await context.close()}
}
try{
 for(const profile of profiles.filter(p=>p.name==='budget'||p.name==='low')){
  for(let trial=1;trial<=trials;trial++)await inspect(profile,trial)
 }
 assert.deepEqual(leaks,[],'Retired maps survived collection')
}finally{await browser.close();server.close()}
