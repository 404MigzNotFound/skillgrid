import {merge,snapshot,validated} from './progress.js'

export function configStatus(url,key){
  if(!url&&!key)return 'off'
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url))return 'invalid'
  if(/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key))return 'ready'
  try{
    const parts=key.split('.')
    if(parts.length===3 && JSON.parse(atob(parts[1].replaceAll('-','+').replaceAll('_','/'))).role==='anon')return 'ready'
  }catch{/* An invalid config must never turn off local learning. */}
  return 'invalid'
}

// Compare-and-swap avoids replacing another device's newer work. Row-level
// security checks the authenticated owner independently of these filters.
export function tableFor(client,name='user_progress'){
  const table=()=>client.from(name)
  return {
    async read(id){
      const {data,error}=await table().select('progress,revision').eq('user_id',id).maybeSingle()
      if(error)throw error
      return data
    },
    async write(id,progress,revision){
      const creating=revision===undefined
      const query=creating
        ?table().insert({user_id:id,progress})
        :table().update({progress,revision:revision+1}).eq('user_id',id).eq('revision',revision)
      const {data,error}=await query.select('revision').maybeSingle()
      if(creating&&error?.code==='23505')return false
      if(error)throw error
      return !!data
    }
  }
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
// A successful revision-checked write to user_progress starts a fresh generation.
// Other devices must switch journals before they can merge any older work.
function cloudState(data,row){
  if(!row)return {generation:0,progress:null}
  if(!Number.isSafeInteger(row.revision)||row.revision<1)throw Error('Invalid revision')
  const {reset=0,...progress}=row.progress
  if(!Number.isSafeInteger(reset)||reset<0)throw Error('Invalid reset marker')
  return {generation:reset,progress:validated(data,progress)}
}
const tagged=(progress,n)=>n?{...progress,reset:n}:progress
export async function reconcile(data,db,id,local,valid=()=>true,generation=0,advance){
  for(let attempt=0;attempt<5&&valid();attempt++){
    const row=await db.read(id)
    if(!valid())return
    const {progress:remote,generation:remoteGeneration}=cloudState(data,row)
    if(remoteGeneration!==generation){
      if(remoteGeneration<generation||!advance)throw Error('Inconsistent save generation')
      advance(remoteGeneration,false)
      return
    }
    const result=snapshot(data,remote?merge(data,local,remote):local)
    validated(data,result)
    if(remote&&same(result,snapshot(data,remote)))return result
    if(await db.write(id,tagged(result,generation),row?.revision))return result
  }
  if(valid())throw Error('Concurrent update')
}

// Coalesce rapid edits. A new account invalidates old reads, writes and timers.
export function syncQueue({data,db,read,apply,change,notify,delay=650,generation=()=>0,advance,settled=()=>{}}){
  let id=null,epoch=0,running=false,queued=false,timer
  const refresh=async()=>{
    clearTimeout(timer)
    if(!id)return
    if(running){queued=true;return}
    const stamp=epoch,start=generation(),valid=()=>stamp===epoch&&generation()===start
    running=true
    queued=false
    notify('syncing')
    try{
      const result=await reconcile(data,db,id,snapshot(data,read()),valid,start,advance)
      if(!valid())return
      // New local work may have arrived while the request was in flight.
      const next=merge(data,read(),result)
      if(!same(snapshot(data,read()),snapshot(data,next)))apply(next)
      if(!same(snapshot(data,read()),result))queued=true
      if(!queued){settled();notify('synced')}
    }catch{
      if(valid())notify('pending')
    }finally{
      if(stamp===epoch){
        running=false
        if(queued||generation()!==start)pending()
      }
    }
  }
  function pending(){
    if(!id)return
    notify('syncing')
    if(running){queued=true;return}
    clearTimeout(timer)
    timer=setTimeout(refresh,delay)
  }
  function account(user){
    if((user?.id??null)===id)return
    clearTimeout(timer)
    epoch++
    running=false
    queued=false
    id=user?.id??null
    change(user)
    if(id)refresh()
    else notify('local')
  }
  async function resetProgress(){
    if(!id||running||!advance)throw Error('Sync first')
    const start=generation(),stamp=epoch,uid=id
    const current=()=>epoch===stamp&&id===uid&&generation()===start
    clearTimeout(timer)
    running=true;queued=false;notify('syncing')
    try{
      const row=await db.read(uid)
      if(!current()||!row||cloudState(data,row).generation!==start||queued)throw Error('Save changed')
      const {avatar}=read()
      const blank=snapshot(data,{done:[],days:[],avatar})
      if(!await db.write(uid,tagged(blank,start+1),row.revision))throw Error('Save changed')
      if(current())advance(start+1,true)
    }finally{
      if(epoch===stamp){running=false;pending()}
    }
  }
  return {account,refresh,pending,resetProgress}
}

export function authActions(auth,redirectTo){
  const check=async response=>{
    const {data,error}=await response
    if(error)throw error
    return data
  }
  return {
    login:(email,password)=>check(auth.signInWithPassword({email,password})),
    signup:(email,password)=>check(auth.signUp({email,password,options:{emailRedirectTo:redirectTo}})),
    github:()=>check(auth.signInWithOAuth({provider:'github',options:{redirectTo}})),
    logout:()=>check(auth.signOut({scope:'local'}))
  }
}

export async function connect(url,key,hooks){
  const location=new URL(window.location.href)
  const redirect=new URL('./',location).href
  const code=location.searchParams.get('code')
  const failed=location.searchParams.has('error')||new URLSearchParams(location.hash.slice(1)).has('error')
  if(code||failed)history.replaceState(null,'',redirect)
  const {createClient}=await import('./supabase-sdk.js')
  const client=createClient(url,key,{auth:{
    flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,
    storageKey:'skillgrid.auth.'+new URL(url).hostname
  }})
  let callbackError=failed
  if(code){
    try{callbackError=!!(await client.auth.exchangeCodeForSession(code)).error}
    catch{callbackError=true}
  }
  const queue=syncQueue({...hooks,db:tableFor(client)})
  hooks.world?.connect(name=>tableFor(client,name),queue.refresh)
  const {data:{session},error}=await client.auth.getSession()
  if(error)callbackError=true
  queue.account(session?.user??null)
  // Supabase calls must run outside the auth event callback.
  client.auth.onAuthStateChange((event,session)=>{
    const user=session?.user??null
    setTimeout(()=>{
      if(event==='TOKEN_REFRESHED')queue.refresh()
      else queue.account(user)
    },0)
  })
  let lastCheck=0
  const resume=()=>{
    if(!document.hidden&&Date.now()-lastCheck>10000){
      lastCheck=Date.now()
      queue.refresh()
    }
  }
  window.addEventListener('online',queue.refresh)
  window.addEventListener('focus',resume)
  document.addEventListener('visibilitychange',resume)
  return {...queue,...authActions(client.auth,redirect),callbackError}
}
