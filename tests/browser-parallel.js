// Runs tests/browser.js as one process per track, plus one for the closing checks.
import {spawn} from 'node:child_process'
import {availableParallelism} from 'node:os'
import {readFileSync} from 'node:fs'

const tracks=JSON.parse(readFileSync('dist/data/objectives.json','utf8')).map(t=>t.track)
const queue=(process.env.SHARDS?.split(',')||[...new Set(tracks),'final']).map((shard,i)=>({shard,port:4200+i}))
const jobs=Number(process.env.JOBS)||Math.min(4,availableParallelism())
const failed=[]
async function worker(){
  for(let next;(next=queue.shift());){
    const {shard,port}=next,started=Date.now()
    let log=''
    const code=await new Promise(done=>{
      const child=spawn(process.execPath,['tests/browser.js'],{env:{...process.env,SHARD:shard,PORT:String(port)}})
      child.stdout.on('data',d=>log+=d)
      child.stderr.on('data',d=>log+=d)
      child.on('close',done)
    })
    console.log(`--- ${shard}: ${code===0?'passed':'FAILED'} in ${Math.round((Date.now()-started)/1000)} s\n${log.trim().split('\n').slice(-12).join('\n')}`)
    if(code!==0)failed.push(shard)
  }
}
await Promise.all(Array.from({length:jobs},worker))
if(failed.length){console.error('Failed shards: '+failed.join(', '));process.exitCode=1}
