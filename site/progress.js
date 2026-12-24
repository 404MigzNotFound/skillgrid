import {restore,dayNumber} from './core.js'

// XP and streaks are computed from these facts. Never add two XP totals.
const clean=(data,value)=>restore(data,JSON.stringify(value))
export function snapshot(data,progress){
  const {done,days,checkpoints,scores,misses}=clean(data,progress)
  return {v:1,done,days,checkpoints,scores,misses}
}
export function merge(data,left,right){
  const max=(a,b,combine=Math.max)=>{
    const out={...a}
    for(const [id,value] of Object.entries(b||{}))out[id]=combine(out[id]??0,value)
    return out
  }
  return clean(data,{
    done:[...left.done,...right.done],
    days:[...left.days,...right.days],
    checkpoints:max(left.checkpoints,right.checkpoints),
    scores:max(left.scores,right.scores),
    misses:max(left.misses,right.misses,(a,b)=>a|b),
    last:left.last
  })
}
export function recordQuiz(p,n,misses){
  const score=2-(misses&1)-((misses>>1)&1)
  p.scores[n.id]=Math.max(score,p.scores[n.id]??0)
  return score
}
const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o)
function invalid(){throw Error('Incompatible or damaged progress data')}
// Reject future or malformed data before any cloud write or local import.
export function validated(data,x){
  if(!plain(x)||x.v!==1||Object.keys(x).length!==6||!Array.isArray(x.done)||!Array.isArray(x.days))invalid()
  const ids=new Set(data.paths.flatMap(s=>s.nodes.map(n=>n.id)))
  if(x.done.length>ids.size || x.done.some(id=>!ids.has(id)))invalid()
  if(x.days.length>7000||x.days.some(day=>!Number.isInteger(day)||day<=0||day>dayNumber()+1))invalid()
  const result=clean(data,x)
  if(result.done.length!==x.done.length||result.days.length!==x.days.length)invalid()
  for(const field of ['scores','misses','checkpoints']){
    if(!plain(x[field]))invalid()
    for(const [id,value] of Object.entries(x[field])){
      if(!ids.has(id)||result[field][id]!==value)invalid()
    }
  }
  return result
}

// The code contains only allowlisted learning fields. Gzip is optional.
// A small checksum detects copy errors. Codes are editable, private backups.
function checksum(bytes){
  let a=1,b=0
  for(const v of bytes){a=(a+v)%65521;b=(b+a)%65521}
  return (b*65536+a).toString(36)
}
const limit=65536
async function transform(bytes,stream){
  const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader()
  const buffer=new Uint8Array(limit)
  let count=0
  while(true){
    const {value,done}=await reader.read()
    if(done)return buffer.slice(0,count)
    if(count+value.length>limit){await reader.cancel();invalid()}
    buffer.set(value,count);count+=value.length
  }
}
function b64(bytes){
  let raw=''
  for(let i=0;i<bytes.length;i+=4096)raw+=String.fromCharCode(...bytes.subarray(i,i+4096))
  return btoa(raw).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export async function encodeCode(data,p){
  const {done,days,checkpoints,scores,misses}=snapshot(data,p)
  const payload=JSON.stringify([done,days,checkpoints,scores,misses,p.last])
  let bytes=new TextEncoder().encode(payload),prefix='SG1'
  if(bytes.length>limit)invalid()
  if(bytes.length>100&&typeof CompressionStream==='function'){
    const packed=await transform(bytes,new CompressionStream('gzip'))
    if(packed.length<bytes.length){bytes=packed;prefix='SG1Z'}
  }
  return [prefix,b64(bytes),checksum(bytes)].join('.')
}
export async function decodeCode(data,code){
  if(typeof code!=='string'||code.length>96000)invalid()
  const text=code.replace(/\s/g,'')
  if(!/^SG1Z?\.[\w-]+\.[a-z0-9]{1,7}$/.test(text))invalid()
  const [prefix,encoded,sum]=text.split('.')
  let bytes=Uint8Array.from(atob(encoded.replaceAll('-','+').replaceAll('_','/')),ch=>ch.charCodeAt(0))
  if(bytes.length>limit||b64(bytes)!==encoded||checksum(bytes)!==sum)invalid()
  if(prefix==='SG1Z')bytes=await transform(bytes,new DecompressionStream('gzip'))
  const parts=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
  if(!Array.isArray(parts)||parts.length!==6)invalid()
  const [done,days,checkpoints,scores,misses,last]=parts
  if(!data.paths.some(s=>s.id===last))invalid()
  return {...validated(data,{v:1,done,days,checkpoints,scores,misses}),last}
}
