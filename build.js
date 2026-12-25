import {objectives} from './objectives.js'
import {buildOffline} from './offline-build.js'
import {prepare} from './site/course.js'
import {cases} from './site/cases.js'
import {createRequire} from 'node:module'
import {bundleSite} from './bundle-site.js'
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
const course=prepare(JSON.parse(readFileSync('site/data/roadmap.json','utf8')))
const lessons=course.paths.flatMap(p=>p.nodes)
const manifest={commit:process.env.GITHUB_SHA||'local',tracks:course.paths.length,
  modules:course.paths.flatMap(p=>p.modules).length,lessons:lessons.length,
  quizzes:lessons.flatMap(n=>n.quizzes).length,scenarios:cases.length}
if(manifest.tracks!==8||manifest.lessons!==340||manifest.modules!==114||manifest.quizzes!==680||manifest.scenarios!==32)
  throw Error('Incomplete Skillgrid release')
writeFileSync('dist/version.json',JSON.stringify(manifest))
writeFileSync('dist/data/objectives.json',JSON.stringify(objectives(course),null,2))

buildSync({
  stdin:{contents:"export { createClient } from '@supabase/supabase-js'",resolveDir:resolve('sdk')},
  bundle:true,platform:'browser',format:'esm',target:'es2022',minify:true,
  outfile:'dist/supabase-sdk.js',legalComments:'eof'
})

const bundled=bundleSite(buildSync,course)
buildOffline('dist',bundled)
