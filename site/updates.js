// Only the Pages build opts in. A new worker can take control immediately,
// but the page that owns a lab or unsaved input chooses when to reload.
export function watchUpdates(canReload){
  const sw=navigator.serviceWorker
  if(!sw||!document.documentElement.hasAttribute('data-offline'))return
  let registration,checking,lastCheck=0,pending=false,reloading=false,timer
  function schedule(){
    if(!pending||reloading||document.hidden)return
    clearTimeout(timer)
    timer=setTimeout(()=>{
      if(document.hidden||!navigator.onLine||reloading||!canReload())return
      if(document.querySelector('dialog[open],input:focus,textarea:focus,select:focus,[contenteditable]:focus,.expanded,.briefing'))return
      reloading=true
      location.reload()
    },1500)
  }
  function ready(){
    try{sw.controller?.postMessage('skillgrid:ready')}catch{}
  }
  sw.addEventListener('message',event=>{
    if(event.source!==sw.controller||event.data!=='skillgrid:update-ready'||pending)return
    pending=true
    for(const type of ['pointerdown','pointerup','keydown','wheel','focusout','close','click']){
      document.addEventListener(type,schedule,{capture:true,passive:true})
    }
    schedule()
  })
  sw.addEventListener('controllerchange',ready)
  ready()

  // Check on return/reconnect and during long sessions. Coalesce rapid
  // visibility and focus changes, and retry after transient network errors.
  async function check(force=false){
    if(document.hidden)return
    ready()
    schedule()
    if(checking||!navigator.onLine)return
    if(!force&&Date.now()-lastCheck<60000)return
    lastCheck=Date.now()
    checking=true
    try{
      if(!registration){
        const existing=sw.controller&&await sw.getRegistration('./')
        if(existing?.scope===new URL('./',location.href).href)registration=existing
        else{
          registration=await sw.register('./sw.js',{updateViaCache:'none'})
          return
        }
      }
      if(!registration.installing)await registration.update()
    }catch{
      // A failed update must leave the last complete release usable.
    }finally{checking=false}
  }
  const resume=()=>check()
  window.addEventListener('online',()=>check(true))
  window.addEventListener('focus',resume)
  window.addEventListener('pageshow',resume)
  document.addEventListener('visibilitychange',resume)
  setInterval(resume,5*60*1000)
  if(window.requestIdleCallback)window.requestIdleCallback(resume,{timeout:5000})
  else setTimeout(resume,1000)
}
