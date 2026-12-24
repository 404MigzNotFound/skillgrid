import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
const mime={'.webp':'image/webp','.webm':'video/webm','.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'}
const base=resolve(process.argv.includes('--dist')?'dist':'site')
const port=Number(process.env.PORT || 4173)
createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const root=path==='/supabase-sdk.js'?resolve('dist'):base
    const file=resolve(root,'.'+(path==='/'?'/index.html':path))
    if(!file.startsWith(root+sep))throw Error()
    const body=await readFile(file)
    res.setHeader('Content-Type',mime[extname(file)]||'text/plain')
    res.end(body)
  }catch{res.writeHead(404);res.end('Not found')}
}).listen(port,'127.0.0.1',()=>console.log('Skillgrid on http://127.0.0.1:'+port))
