import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

// Only public files produced by the static build are eligible. Keep large
// video responses, release probes and user requests outside this manifest.
export function buildOffline(root,bundled=new Set()){
  const index=join(root,'index.html')
  const html=readFileSync(index,'utf8')
  if(!html.includes('data-offline'))writeFileSync(index,html.replace('<html lang="en">','<html lang="en" data-offline>'))
  const files=readdirSync(root).filter(name=>/^[\w-]+\.(js|css|woff2|svg|webp)$/.test(name)&&name!=='sw.js'&&!bundled.has(name))
  for(const name of readdirSync(join(root,'islands'))){
    if(/^[\w-]+\.webp$/.test(name))files.push('islands/'+name)
  }
  files.push('index.html','data/roadmap.json')
  // The service worker installs only after first paint. Include unopened
  // tracks so existing offline playback and cross-track reviews still work.
  for(const name of readdirSync(join(root,'data'))){
    if(/^(catalog|track-[a-z]+)\.json$/.test(name))files.push('data/'+name)
  }
  const digest=bytes=>createHash('sha256').update(bytes).digest('base64')
  const manifest=Object.fromEntries(files.sort().map(file=>[file,digest(readFileSync(join(root,file)))]))
  const source=readFileSync(new URL('./offline-worker.js',import.meta.url),'utf8')
  const config='const assets='+JSON.stringify(manifest)+'\n'
  writeFileSync(join(root,'sw.js'),config+'const release="'+digest(config+source)+'"\n'+source)
}
