import {newest,validAvatar} from './avatars.js'
import {restore,dayNumber} from './core.js'

// XP and streaks are computed from these facts. Never add two XP totals.
const clean=(data,value)=>restore(data,JSON.stringify(value))
export function snapshot(data,progress){
  const {done,days,checkpoints,scores,misses,avatar,speed}=clean(data,progress)
  return {v:1,done,days,checkpoints,scores,misses,...(avatar?{avatar}:{}),...(Object.keys(speed).length?{speed}:{})}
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
    avatar:newest(left.avatar,right.avatar),
    speed:max(left.speed,right.speed),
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
  if(!plain(x)||x.v!==1||Object.keys(x).some(k=>!['v','done','days','scores','checkpoints','misses','avatar','speed'].includes(k))||!Array.isArray(x.done)||!Array.isArray(x.days))invalid()
  const ids=new Set(data.paths.flatMap(s=>s.nodes.map(n=>n.id)))
  if(x.done.length>ids.size || x.done.some(id=>!ids.has(id)))invalid()
  if(x.days.length>7000||x.days.some(day=>!Number.isInteger(day)||day<=0||day>dayNumber()+1))invalid()
  if('avatar' in x&&!validAvatar(x.avatar))invalid()
  const result=clean(data,x)
  if(result.done.length!==x.done.length||result.days.length!==x.days.length)invalid()
  for(const field of ['scores','misses','checkpoints',...('speed' in x?['speed']:[])]){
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
async function transform(bytes,stream,cap=limit){
  const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader()
  const buffer=new Uint8Array(cap)
  let count=0
  while(true){
    const {value,done}=await reader.read()
    if(done)return buffer.slice(0,count)
    if(count+value.length>cap){await reader.cancel();invalid()}
    buffer.set(value,count);count+=value.length
  }
}
function b64(bytes){
  let raw=''
  for(let i=0;i<bytes.length;i+=4096)raw+=String.fromCharCode(...bytes.subarray(i,i+4096))
  return btoa(raw).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export async function encodeWorld(data,p,entries){
  const base=await encodeCode(data,p)
  if(!Object.keys(entries).length)return base
  let bytes=new TextEncoder().encode(JSON.stringify([base,entries])),prefix='SG4'
  if(bytes.length>3145728)invalid()
  if(typeof CompressionStream==='function'){bytes=await transform(bytes,new CompressionStream('gzip'),3145728);prefix+='Z'}
  return [prefix,b64(bytes),checksum(bytes)].join('.')
}
export async function decodeWorld(data,code){
  const raw=code.replace(/\s/g,'')
  if(!raw.startsWith('SG4'))return [await decodeCode(data,raw),{}]
  if(raw.length>4200000||!/^SG4Z?\.[\w-]+\.[a-z0-9]{1,7}$/.test(raw))invalid()
  const [prefix,encoded,sum]=raw.split('.')
  let bytes=Uint8Array.from(atob(encoded.replaceAll('-','+').replaceAll('_','/')),ch=>ch.charCodeAt(0))
  if(b64(bytes)!==encoded||checksum(bytes)!==sum)invalid()
  if(prefix==='SG4Z')bytes=await transform(bytes,new DecompressionStream('gzip'),3145728)
  const parts=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
  if(!Array.isArray(parts)||parts.length!==2||!plain(parts[1]))invalid()
  return [await decodeCode(data,parts[0]),parts[1]]
}
export async function encodeCode(data,p){
  const {v,done,days,checkpoints,scores,misses,...extras}=snapshot(data,p)
  // Longer courses repeat hundreds of IDs in the score map. In private
  // clipboard codes only, align the digits to the embedded ID list. Cloud
  // records and short codes keep their existing shape.
  const marks=done.length>196?done.map(id=>scores[id]??'-').join(''):scores
  const fields=[done,days,checkpoints,marks,misses,p.last]
  if(Object.keys(extras).length)fields.push(extras)
  const payload=JSON.stringify(fields)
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
  if(!Array.isArray(parts)||![6,7].includes(parts.length))invalid()
  const [done,days,checkpoints,marks,misses,last,extras={}]=parts
  let scores=marks
  if(typeof marks==='string'){
    if(!Array.isArray(done)||done.length!==marks.length||!/^[012-]+$/.test(marks))invalid()
    scores=Object.fromEntries(done.flatMap((id,i)=>marks[i]==='-'?[]:[[id,+marks[i]]]))
  }
  if(!plain(extras)||Object.keys(extras).some(k=>k!=='speed'&&k!=='avatar'))invalid()
  if(!data.paths.some(s=>s.id===last))invalid()
  return {...validated(data,{v:1,done,days,checkpoints,scores,misses,...extras}),last}
}
