// The build prepends a manifest of public asset digests and a release ID.
// Each scope owns its own cache on shared origins such as GitHub Pages.
const root=self.registration.scope
const prefix='skillgrid-static:'+root+':'
const name=prefix+release
const files=new Map(Object.entries(assets).map(([path,hash])=>{
  const url=new URL(path,root).href
  return [url,{url,hash,key:url+'?sg='+encodeURIComponent(hash)}]
}))

async function install(){
  const cache=await caches.open(name)
  const queue=[...files.values()]
  let failure
  async function fill(){
    while(queue.length&&!failure){
      const {url,hash,key}=queue.shift()
      try{
        // Reuse unchanged files from the last complete release, including
        // assets used by a lab the learner has not opened in this tab.
        const response=await caches.match(key)||await fetch(url,{
          credentials:'omit',cache:'no-cache',redirect:'error',integrity:'sha256-'+hash
        })
        if(!response.ok)throw Error('Unavailable static file '+url)
        await cache.put(key,response)
      }catch(error){failure=error}
    }
  }
  await Promise.all(Array.from({length:4},fill))
  if(failure){
    await caches.delete(name)
    throw failure
  }
}
// Activate only after every asset has passed its integrity check and been stored.
self.addEventListener('install',event=>event.waitUntil(install().then(()=>self.skipWaiting())))

// A running lesson may still import modules from its original release. Pin
// existing documents, never navigations. Persist the mapping across worker
// restarts and carry it through back-to-back deployments.
const clientKey=root+'?sg=clients'
async function readPins(cacheName){
  const saved=await caches.match(clientKey,{cacheName})
  return new Map(saved?await saved.json():[])
}
let pins
const documents=async()=>(await self.clients.matchAll({type:'window',includeUncontrolled:true}))
  .filter(c=>c.url.startsWith(root))
async function savePins(map,old){
  const cache=await caches.open(name)
  await cache.put(clientKey,new Response(JSON.stringify([...map])))
  const used=new Set(map.values())
  await Promise.all(old.filter(k=>k.startsWith(prefix)&&k!==name&&!used.has(k)).map(k=>caches.delete(k)))
}
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==name)
  const previous=old.at(-1)
  const map=new Map(),tabs=previous?await documents():[]
  if(previous){
    const prior=await readPins(previous)
    for(const {id} of tabs)map.set(id,prior.get(id)||previous)
  }
  pins=Promise.resolve(map)
  await savePins(map,old)
  await self.clients.claim()
  // Chromium can fire controllerchange before the pins have been written.
  for(const tab of tabs)tab.postMessage('skillgrid:update-ready')
})()))

// The page asks again on resume, including after a missed controllerchange.
// Clean up only the retired caches known to this worker, never an install
// that might already be running in another worker.
async function ready(client){
  const map=await (pins??=readPins(name))
  if(map.has(client.id))client.postMessage('skillgrid:update-ready')
  if(!map.size)return
  const live=new Set((await documents()).map(c=>c.id)),old=new Set()
  for(const [id,cacheName] of map){
    if(live.has(id))continue
    map.delete(id)
    old.add(cacheName)
  }
  if(old.size)await savePins(map,[...old])
}
self.addEventListener('message',event=>{
  if(event.data==='skillgrid:ready'&&event.source?.url?.startsWith(root))event.waitUntil(ready(event.source))
})

self.addEventListener('fetch',event=>{
  const r=event.request
  if(r.method!=='GET'||r.headers.has('authorization')||r.headers.has('range'))return
  const url=new URL(r.url)
  if(url.search||!url.href.startsWith(root))return
  url.hash=''
  const path=url.href===root?root+'index.html':url.href
  const asset=files.get(path)
  // Retired bundles can reference chunks no longer in the current manifest.
  if(!asset&&!/^chunk-[\w-]+\.js$/.test(path.slice(root.length)))return
  event.respondWith((async()=>{
    const previous=event.clientId&&r.mode!=='navigate'&&(await (pins??=readPins(name))).get(event.clientId)
    if(previous)return caches.match(path,{cacheName:previous,ignoreSearch:true})
    if(asset)return caches.match(asset.key,{cacheName:name})
  })().catch(()=>null).then(hit=>hit||fetch(r)))
})
