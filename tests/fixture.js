import {resolve,sep} from 'node:path'
import {existsSync} from 'node:fs'
// Isolate the test app from real auth. Also usable in a network-disabled workspace.
export async function fixture(page,folder='dist'){
 const root=resolve(folder)
 await page.route('http://127.0.0.1:4173/**',route=>{
   const path=new URL(route.request().url()).pathname.slice(1)||'index.html'
   if(path==='config.js')return route.fulfill({contentType:'text/javascript',body:"export const SUPABASE_URL='',SUPABASE_ANON_KEY=''"})
   const file=resolve(root,path)
   if(!file.startsWith(root+sep)||!existsSync(file))return route.fulfill({status:404,body:'Missing'})
   return route.fulfill({path:file})
 })
}
