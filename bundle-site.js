import {readFileSync,writeFileSync} from 'node:fs'
import {basename} from 'node:path'
import {layout} from './site/layout.js'
import {markers} from './site/markers.js'

// Encode just the result of the coastline search. Restore the original
// scan order before computing exposed edges and the stable depth sort.
function islands(course){
  const cells={},labels={}
  for(const path of course.paths)for(const [tier,level] of course.levels.entries()){
    const key=path.id+tier,plan=layout(path.id,tier)
    const counts=path.modules.filter(m=>m.level===level).map(m=>Math.max(1,m.lessons.length-1))
    cells[key]=plan.tiles.slice().sort(([i,j],[a,b])=>i-a||j-b)
      .map(([i,j])=>String.fromCharCode(65+i,65+j)).join('')
    labels[key]={counts:counts.join(),pins:markers(plan,counts)}
  }
  return {__SG_CELLS__:JSON.stringify(cells),__SG_LABELS__:JSON.stringify(labels)}
}

// Only the stable progress graph, labels and map metadata are needed at boot.
// Indices compact prerequisite edges in transit. The runtime restores IDs
// before it reads either the local journal or a Save Code.
function splitCourse(course){
  const paths=course.paths.map(({nodes,modules,...track})=>{
    const ids=new Map(nodes.map((n,i)=>[n.id,i]))
    const cards=[]
    const groups=modules.map(({lessons,...m})=>({
      ...m,
      lessons:lessons.map(lesson=>{
        const n=nodes[ids.get(lesson.id)]
        const {id,lab,icon,title,xp,minutes,legacy,prior,summary,requires,shipped,drill}=n
        const {points,task,quizzes,route,example,transfer,objective}=n
        cards.push({id,points,task,drill,quizzes,route,example,transfer,objective})
        const index=key=>{
          if(!ids.has(key))throw Error('Unknown prerequisite '+key)
          return ids.get(key)
        }
        const deps=requires.map(index)
        return {id,lab,icon,title,xp,minutes,legacy,prior,summary,requires:deps,shipped:shipped?.map(index),
          drill:drill&&{kind:drill.kind,tool:drill.tool}}
      })
    }))
    writeFileSync('dist/data/track-'+track.id+'.json',JSON.stringify(cards))
    return {...track,modules:groups}
  })
  writeFileSync('dist/data/catalog.json',JSON.stringify({...course,paths}))
}

// Leave the native modules usable by the local server. For Pages, share
// code across the app, terrain worker and on-demand lesson controllers.
export function bundleSite(buildSync,course){
  splitCourse(course)
  const entries=[
    'app','island-worker','garden','game','climate','world','living','course',
    'free','island','missions','security','network','trading','ai','bench',
    'drills','simulators','studio','workshop-task','applied-ai-labs'
  ]
  const {metafile}=buildSync({
    entryPoints:entries.map(name=>'site/'+name+'.js'),
    define:{...islands(course),__SG_SPLIT__:'true'},
    external:['./config.js','./supabase-sdk.js'],
    bundle:true,splitting:true,outdir:'dist',format:'esm',platform:'browser',
    target:'es2022',charset:'utf8',minify:true,metafile:true,legalComments:'eof'
  })
  // Follow static edges only. Keep the studio, labs, and auth off the
  // critical path, including their retryable public entry URLs.
  const initial=new Set()
  function preload(file){
    if(initial.has(file))return
    initial.add(file)
    for(const ref of metafile.outputs[file].imports){
      if(!ref.external&&ref.kind==='import-statement')preload(ref.path)
    }
  }
  preload('dist/app.js')
  const links=[...initial].map(path=>'<link rel="modulepreload" href="./'+basename(path)+'">')
  const outputs=new Set(Object.keys(metafile.outputs).map(path=>basename(path)))
  const bundled=new Set(Object.keys(metafile.inputs).map(path=>basename(path)).filter(name=>!outputs.has(name)))
  // Preserve the cascade and relative asset URLs exactly, including the
  // imports in style.css and world.css, without a second CSS request chain.
  function css(name){
    bundled.add(name)
    return readFileSync('dist/'+name,'utf8').replace(/@import\s+['"]\.\/([\w-]+\.css)['"];/g,(_,file)=>css(file))
  }
  const sheets=[]
  const html=readFileSync('dist/index.html','utf8')
    .replace('./data/roadmap.json','./data/catalog.json')
    .replace('<link rel="modulepreload" href="./app.js">',links.join('\n  '))
    .replace(/<link rel="stylesheet" href="\.\/([\w-]+\.css)">/g,(_,name)=>{
      sheets.push(css(name))
      return sheets.length===1?'<link rel="stylesheet" href="./skillgrid.css">':''
    })
  if(!sheets.length)throw Error('Missing stylesheet entries')
  writeFileSync('dist/skillgrid.css',sheets.join('\n'))
  writeFileSync('dist/index.html',html)
  // The individual source URLs remain available for release probes.
  // Avoid downloading a second copy of every bundled input for offline use.
  return bundled
}
