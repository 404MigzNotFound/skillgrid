import {newest} from './avatars.js'
import { STORE, dayNumber, restore, canRestoreQuiz, accessible, finish } from './core.js'

import {merge,recordQuiz} from './progress.js'

export const ROOT = 'skillgrid.progress.v3.'
export const RESET = ROOT+'epoch'
export const TRACK = 'skillgrid.track'

// Independent keys make parallel completions commutative. Only an explicit reset
// changes the epoch. A delayed write can only land in its old, invisible namespace.
export function journal(data, storage, uuid=()=>crypto.randomUUID(), account='') {
  const root=account?ROOT+'account.'+account+'.':ROOT
  const resetKey=root+'epoch'
  const nodes=data.paths.flatMap(s=>s.nodes)
  let epoch, state=restore(data,null), available=true
  const prefix=()=>root+epoch+'.'
  const get=k=>storage.getItem(k)
  function read(){
    if(!available)return state
    try{
      epoch=get(resetKey)||'original'
      const saved=!account&&epoch==='original'?restore(data,get(STORE)):restore(data,null)
      // A journal can be very sparse. Index the keys while collecting days
      // instead of crossing into Web Storage for every possible lesson key.
      // Rebuild on every read so other tabs and resets are immediately visible.
      const scope=prefix(),keys=new Set(),days=new Set(saved.days),today=dayNumber()
      for(let i=0,length=storage.length;i<length;i++){
        const key=storage.key(i)
        if(!key?.startsWith(scope))continue
        keys.add(key)
        if(key.startsWith(scope+'day.')){
          const date=Number(key.slice((scope+'day.').length))
          if(Number.isInteger(date)&&date>0&&date<=today+1)days.add(date)
        }
      }
      const readKey=key=>keys.has(key)?get(key):null
      const earned=nodes.filter(n=>readKey(scope+'done.'+n.id)).map(n=>n.id)
      const base=restore(data,JSON.stringify({...saved,done:[...saved.done,...earned]}))
      base.checkpoints={}
      base.misses={}
      let face
      try{face=JSON.parse(readKey(scope+'avatar'))}catch{}
      base.avatar=newest(face,base.avatar)
      const completed=new Set(base.done)
      for(const n of nodes){
        if(completed.has(n.id)){
          const bonus=[15,10,5].find(k=>readKey(scope+'speed.'+n.id+'.'+k))
          if(bonus)base.speed[n.id]=bonus
          const best=[2,1,0].find(k=>readKey(scope+'score.'+n.id+'.'+k))
          if(best!==undefined)base.scores[n.id]=Math.max(best,base.scores[n.id]??0)
          continue
        }
        if(!keys.has(scope+'quiz.'+n.id)||!canRestoreQuiz(n,base.done))continue
        const step=Number(get(scope+'quiz.'+n.id))
        if(step===1||step===2){
          base.checkpoints[n.id]=step
          const missed=Number(readKey(scope+'miss.'+n.id))
          if([1,2,3].includes(missed))base.misses[n.id]=missed
        }
      }
      base.days=[...days].sort((a,b)=>a-b)
      state=base
    }catch{available=false}
    return state
  }
  read()
  // Only add new facts. Per-score keys preserve a better review in another tab.
  function adopt(incoming){
    const before=read(),scope=prefix()
    state=merge(data,before,incoming)
    if(available)try{
      if(state.avatar && JSON.stringify(state.avatar)!==JSON.stringify(before.avatar))
        storage.setItem(scope+'avatar',JSON.stringify(state.avatar))
      for(const day of state.days)if(!before.days.includes(day))storage.setItem(scope+'day.'+day,'1')
      for(const id of state.done){
        if(state.speed[id]!==before.speed[id])storage.setItem(scope+'speed.'+id+'.'+state.speed[id],'1')
        if(!before.done.includes(id))storage.setItem(scope+'done.'+id,'1')
        if(state.scores[id]!==before.scores[id])storage.setItem(scope+'score.'+id+'.'+state.scores[id],'1')
        if(before.checkpoints[id]){
          storage.removeItem(scope+'quiz.'+id)
          storage.removeItem(scope+'miss.'+id)
        }
      }
      for(const [id,step] of Object.entries(state.checkpoints)){
        if(step!==before.checkpoints[id])storage.setItem(scope+'quiz.'+id,String(step))
        if(state.misses[id]!==before.misses[id])storage.setItem(scope+'miss.'+id,String(state.misses[id]))
      }
    }catch{available=false}
    return state
  }
  function save(n,step,attempt,misses=0){
    if(attempt!==epoch)return false
    try{
      if(available&&(get(resetKey)||'original')!==attempt)return false
      if(!accessible(n,state.done))return false
      const scope=prefix(), key=scope+'quiz.'+n.id
      if(step==='finish'){
        finish(state,n)
        const score=recordQuiz(state,n,misses)
        if(available){
          storage.setItem(scope+'day.'+dayNumber(),'1')
          storage.setItem(scope+'done.'+n.id,'1')
          storage.setItem(scope+'score.'+n.id+'.'+score,'1')
          storage.removeItem(key)
          storage.removeItem(scope+'miss.'+n.id)
        }
      }else if(!state.done.includes(n.id)){
        if(!step)delete state.checkpoints[n.id]
        else state.checkpoints[n.id]=step
        if(step&&misses)state.misses[n.id]=misses
        else delete state.misses[n.id]
        if(available){
          if(step&&misses)storage.setItem(scope+'miss.'+n.id,String(misses))
          else storage.removeItem(scope+'miss.'+n.id)
          if(step)storage.setItem(key,String(step))
          else storage.removeItem(key)
        }
      }
      return !available||(get(resetKey)||'original')===attempt
    }catch{available=false;return true}
  }
  return {read,save,adopt,get current(){return state},get epoch(){return epoch},get available(){return available},
    reset(nextEpoch,keepAvatar=true){
      if(nextEpoch&&available&&get(resetKey)===nextEpoch)return read()
      const previous=prefix(),face=keepAvatar&&state.avatar
      epoch=nextEpoch||uuid()
      state=restore(data,null)
      if(face)state.avatar=face
      if(available)try{
        storage.setItem(resetKey,epoch)
        if(face)storage.setItem(prefix()+'avatar',JSON.stringify(face))
        if(!account)storage.removeItem(STORE)
        for(let i=storage.length-1;i>=0;i--){
          const key=storage.key(i)
          if(key?.startsWith(previous))storage.removeItem(key)
        }
      }catch{available=false}
      return state
    }
  }
}

// Only clear the guest journal after its data has been saved to this account.
export function moveGuest(guest,account){
  const result=account.adopt(guest.read())
  if(account.available&&guest.available)guest.reset(undefined,false)
  return result
}
