// The map keeps its own live preview. Heavy drill controllers load only
// when selected. Concurrent clicks share one request per module.
const sources={
  cyber:['./security.js','security'],
  net:['./network.js','network'],
  trade:['./trading.js','trading'],
  ai:['./ai.js','ai'],
  experiment:['./bench.js'],
  drill:['./drills.js'],
  tune:['./simulators.js'],
  music:['./studio.js'],
  workshop:['./workshop-task.js'],
  applied:['./applied-ai-labs.js']
}
const ready=new Map(),pending=new Map(),failures=new Map()
function load(key){
  if(ready.has(key))return
  if(pending.has(key))return pending.get(key)
  const [file,part]=sources[key]
  // Failed module fetches can be cached by URL for the entire page session.
  const tries=failures.get(key)||0
  const request=import(tries?file+'?retry='+tries:file).then(m=>{
    ready.set(key,part?m[part]:m)
    failures.delete(key)
  },err=>{
    failures.set(key,tries+1)
    throw err
  }).finally(()=>pending.delete(key))
  pending.set(key,request)
  return request
}
export function labKey(track,n){
  const kind=n.drill?.kind
  return !kind?track:['music','workshop','tune','experiment','applied'].includes(kind)?kind:'drill'
}
export function warm(key){
  load(key)?.catch(()=>{}) // Retry with visible feedback on demand.
}
export function usePart(key,host,run){
  if(!key||ready.has(key))return run(ready.get(key))
  host.setAttribute('aria-busy','true')
  host.textContent='Loading…'
  return load(key).then(()=>{
    if(!host.isConnected)return
    host.removeAttribute('aria-busy')
    host.replaceChildren()
    run(ready.get(key))
  },()=>{
    if(!host.isConnected)return
    host.removeAttribute('aria-busy')
    const retry=document.createElement('button')
    retry.className='chip'
    retry.textContent='Couldn’t load this lab. Try again'
    retry.onclick=()=>usePart(key,host,run)
    host.replaceChildren(retry)
  })
}
export function setupLab(key,n,part){
  if(key==='experiment')return ui=>part.practiceExperiment(ui,n)
  if(key==='music')return ui=>part.practiceMusic(ui,n)
  if(key==='workshop')return ui=>part.practiceWorkshop(ui,n)
  if(key==='applied')return ui=>part.practiceApplied(ui,n)
  if(key==='tune')return ui=>part.simulator(ui,n.lab)
  if(key==='drill')return part.drill(n)
  return part[n.lab]
}

// The focused instrument owns its shortcuts. Never steal typing or map navigation elsewhere.
export function studioShortcut(e){
  const scope=document.querySelector('dialog[open]')||document
  const root=scope.querySelector('.figure[data-kind="music"]')
  if(!root||root.closest('[inert]')||!root.getClientRects().length)return false
  if(!root.contains(e.target)&&!scope.querySelector('.music-task')&&!root.closest('.expanded'))return false
  const k=root.playKey?.(e)
  if(k===undefined)return false
  e.preventDefault()
  if(!e.repeat)root.strike(k)
  return true
}
