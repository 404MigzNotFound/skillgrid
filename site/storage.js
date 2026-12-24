import { STORE, dayNumber, restore, accessible, finish } from './core.js'

export const ROOT = 'skillgrid.progress.v3.'
export const RESET = ROOT+'epoch'
export const TRACK = 'skillgrid.track'

// Independent keys make parallel completions commutative. Only an explicit reset
// changes the epoch. A delayed write can only land in its old, invisible namespace.
export function journal(data, storage, uuid=()=>crypto.randomUUID()) {
  const nodes=data.paths.flatMap(s=>s.nodes)
  let epoch, state=restore(data,null), available=true
  const prefix=()=>ROOT+epoch+'.'
  const get=k=>storage.getItem(k)
  function read(){
    if(!available)return state
    try{
      epoch=get(RESET)||'original'
      const saved=epoch==='original'?restore(data,get(STORE)):restore(data,null)
      const earned=nodes.filter(n=>get(prefix()+'done.'+n.id)).map(n=>n.id)
      const base=restore(data,JSON.stringify({...saved,done:[...saved.done,...earned]}))
      base.checkpoints={}
      const days=new Set(base.days), today=dayNumber(), scope=prefix()
      for(let i=0;i<storage.length;i++){
        const key=storage.key(i)
        if(key?.startsWith(scope+'day.')){
          const date=Number(key.slice((scope+'day.').length))
          if(Number.isInteger(date)&&date>0&&date<=today)days.add(date)
        }
      }
      for(const n of nodes){
        if(!accessible(n,base.done)||base.done.includes(n.id))continue
        if(get(scope+'quiz.'+n.id)==='1')base.checkpoints[n.id]=1
      }
      base.days=[...days]
      state=base
    }catch{available=false}
    return state
  }
  read()
  function save(n,step,attempt){
    if(attempt!==epoch)return false
    try{
      if(available&&(get(RESET)||'original')!==attempt)return false
      if(!accessible(n,state.done))return false
      const scope=prefix(), key=scope+'quiz.'+n.id
      if(step==='finish'){
        finish(state,n)
        if(available){
          storage.setItem(scope+'day.'+dayNumber(),'1')
          storage.setItem(scope+'done.'+n.id,'1')
          storage.removeItem(key)
        }
      }else if(!state.done.includes(n.id)){
        if(!step)delete state.checkpoints[n.id]
        else state.checkpoints[n.id]=step
        if(available){
          if(step)storage.setItem(key,String(step))
          else storage.removeItem(key)
        }
      }
      return !available||(get(RESET)||'original')===attempt
    }catch{available=false;return true}
  }
  return {read,save,get epoch(){return epoch},get available(){return available},
    reset(){
      const previous=prefix()
      epoch=uuid()
      state=restore(data,null)
      if(available)try{
        storage.setItem(RESET,epoch)
        storage.removeItem(STORE)
        for(let i=storage.length-1;i>=0;i--){
          const key=storage.key(i)
          if(key?.startsWith(previous))storage.removeItem(key)
        }
      }catch{available=false}
      return state
    }
  }
}
