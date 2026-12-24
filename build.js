import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {configStatus} from './site/cloud.js'
import {SUPABASE_URL, SUPABASE_ANON_KEY} from './site/config.js'
import {cpSync,copyFileSync,writeFileSync,readFileSync,rmSync} from 'node:fs'

const requireSDK=createRequire(new URL('./sdk/package.json',import.meta.url))
const {buildSync}=requireSDK('esbuild')
if(configStatus(SUPABASE_URL,SUPABASE_ANON_KEY)==='invalid'){
  throw Error('Set both public Supabase fields correctly in site/config.js or leave both empty.')
}
rmSync('dist',{recursive:true,force:true})
cpSync('site','dist',{recursive:true})
for(const [id,name] of [['inter','Inter'],['figtree','Figtree'],['bricolage-grotesque','Bricolage-Grotesque'],['jetbrains-mono','JetBrains-Mono']]){
  const font='node_modules/@fontsource-variable/'+id
  copyFileSync(font+'/files/'+id+'-latin-wght-normal.woff2','dist/'+id+'.woff2')
  copyFileSync(font+'/LICENSE','dist/'+name+'-LICENSE.txt')
}
writeFileSync('dist/tailwind.css',readFileSync('utilities.css','utf8')+readFileSync('site/tailwind.css','utf8'))
writeFileSync('dist/version.json',JSON.stringify({commit:process.env.GITHUB_SHA || 'local'}))

buildSync({
  stdin:{contents:"export { createClient } from '@supabase/supabase-js'",resolveDir:resolve('sdk')},
  bundle:true,platform:'browser',format:'esm',target:'es2022',minify:true,
  outfile:'dist/supabase-sdk.js',legalComments:'eof'
})
