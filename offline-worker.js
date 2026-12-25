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
self.addEventListener('install',event=>event.waitUntil(install()))
// Wait for old tabs to close before changing their module graph. Never
// delete an active release during an incomplete or interrupted update.
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const r=event.request
  if(r.method!=='GET'||r.headers.has('authorization')||r.headers.has('range'))return
  const url=new URL(r.url)
  if(url.search||url.origin!==self.location.origin)return
  url.hash=''
  const asset=files.get(url.href===root?root+'index.html':url.href)
  if(!asset)return
  event.respondWith(caches.match(asset.key,{cacheName:name}).catch(()=>null).then(hit=>hit||fetch(r)))
})
