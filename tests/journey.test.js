import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {prepare} from '../site/course.js'
import {cases,defaults,cleared,tracks} from '../site/cases.js'
import {journal4,validate,combine,mastery,study,admitted,project} from '../site/journey.js'
import {encodeWorld,decodeWorld,encodeCode} from '../site/progress.js'
import {restore,progress,dayNumber} from '../site/core.js'
import {streets,walkTo,spacing,bend,east,west,distance,project as groundPoint} from '../site/walkways.js'
import {markers} from '../site/markers.js'
import {layout,tracks as islands,closest,ground} from '../site/layout.js'
import {wind,details} from '../site/idle.js'
import {drawing} from '../site/drawing.js'
import {answers} from './answers.js'
const data=prepare(JSON.parse(readFileSync('site/data/roadmap.json','utf8')))
const local=()=>{
 const rows=new Map()
 return {get length(){return rows.size},getItem:k=>rows.get(k)??null,key:i=>[...rows.keys()][i],setItem:(k,v)=>rows.set(k,v),removeItem:k=>rows.delete(k)}
}
const fresh=(storage=local())=>{const j=journal4(storage);j.switchTo(null,'original');return j}
test('one distinct practical exercise per track and tier',()=>{
 assert.equal(cases.length,32)
 assert.equal(new Set(cases.map(m=>m.title)).size,32)
 for(const t of tracks)assert.deepEqual(cases.filter(m=>m.track===t).map(m=>m.tier),[0,1,2,3])
})
for(const m of cases)test(m.title+' has a reachable solution and an initial fault',()=>{
 assert(!cleared(m,defaults(m)))
 assert(cleared(m,answers[m.id]),m.title)
 for(const [i,[,,max,min=0]] of m.controls.entries())assert(answers[m.id][i]>=min&&answers[m.id][i]<=(Array.isArray(max)?max.length-1:max))
})
test('v4 code round trip, historical compatibility and atomic rejection',async()=>{
 const p=restore(data,null),j=fresh()
 j.set('name','River');j.set('layout',[[0,2,2,0]])
 const code=await encodeWorld(data,p,j.export())
 assert.deepEqual((await decodeWorld(data,code))[1],j.export())
 assert.deepEqual((await decodeWorld(data,await encodeCode(data,p)))[1],{})
 await assert.rejects(decodeWorld(data,code+'x'))
 assert.throws(()=>j.import({name:[1,'bad'],layout:[2,[[0,0,0,0],[1,0,0,0]]]}))
 assert.equal(j.get('name'),'River')
 assert.throws(()=>validate({unknown:[1,0]}))
})
test('placement and non-linear completions survive reload without granting skipped XP',()=>{
 const store=local(),j=fresh(store),s=data.paths[0],n=s.nodes.find(n=>n.level==='Advanced'),p=restore(data,null)
 assert(!admitted(s,n,p,j,data.levels));j.set('place.cyber',2)
 assert(admitted(s,n,p,j,data.levels));j.set('pass.'+n.id,3)
 assert.equal(progress(data,project(data,p,fresh(store))).xp,n.xp)
 assert.deepEqual(p.done,[])
})
test('calendar days deduplicate claims on merge, independent reviews expand and errors reschedule',()=>{
 const a=fresh(),b=fresh(),d=dayNumber(),p=restore(data,null)
 for(const j of [a,b])j.set('daily.'+d+'.0',10)
 a.import(combine(b.export(),a.export()))
 assert.equal(progress(data,project(data,p,a)).xp,10)
 a.set('skill.lesson.1',[d-3,1,0,0,1]);a.set('skill.lesson.2',[d-2,1,0,0,1])
 assert.equal(mastery(a,'lesson').due,d+1)
 assert.equal(mastery(a,'lesson',d+1).state,'Review recommended')
 study(a,'lesson',false,1,0,false)
 assert.equal(mastery(a,'lesson').chain,0)
})
test('guest adoption and account isolation, offline retry, version collision and newer settings',async()=>{
 const s=local(),j=fresh(s),rows={}
 let online=false,writes=0
 j.connect(t=>({read:async id=>{if(!online)throw Error();return rows[id+t]},
  write:async(id,progress,revision)=>{if(!writes++)return false;rows[id+t]={revision:(revision||0)+1,progress};return true}}))
 j.set('name','Moss');j.switchTo('A','original');await new Promise(resolve=>setTimeout(resolve,0))
 assert(j.pending);assert.equal(j.get('name'),'Moss');online=true;await j.refresh()
 assert.equal(j.pending,false);assert.equal(rows.Auser_world.progress.entries.name[1],'Moss')
 j.switchTo('B','original');assert.equal(j.get('name'),undefined)
 j.switchTo(null,'original');assert.equal(j.get('name'),undefined)
 assert.equal(combine({name:[1,'old']},{name:[2,'new']}).name[1],'new')
})

test('a cloud reset retires old mastery, rewards and layouts even after an interrupted sync',async()=>{
 const s=local(),j=journal4(s)
 const rows={
  user_world:{name:[7,'Fern'],layout:[9,[[0,2,2,0]]]},
  user_mastery:{'place.cyber':[8,2]},
  user_challenges:{'mission.1':[7,3]}
 }
 j.switchTo('A','reset-1','project')
 j.connect(domain=>({read:async()=>({revision:1,progress:{v:4,entries:rows[domain]}}),write:async(uid,p)=>{rows[domain]=p.entries;return true}}))
 await j.refresh()
 assert.equal(j.pending,false)
 assert.equal(j.get('name'),'Fern');assert.equal(j.get('layout'),undefined)
 assert.equal(j.get('place.cyber'),undefined);assert.equal(j.get('mission.1'),undefined)
 assert.deepEqual(rows.user_world,{__reset:1,name:[7,'Fern']})
 assert.deepEqual(rows.user_challenges,{__reset:1})
 const stale=journal4(local())
 stale.switchTo('A','original','project')
 stale.set('mission.1',3)
 let notified=false
 stale.connect(domain=>({read:async()=>({revision:2,progress:{v:4,entries:rows[domain]}}),write:async()=>{assert.fail('stale write')}}),()=>notified=true)
 await stale.refresh()
 assert(notified);assert(stale.pending)
})
test('guest reset preserves settings and private project folder after reload but resets rewards',()=>{
 const s=local(),j=fresh(s),folder=j.projects
 j.set('mission.0',3);j.set('weather','off')
 j.switchTo(null,'new','',true)
 const next=journal4(s);next.switchTo(null,'new')
 assert.equal(next.get('mission.0'),undefined)
 assert.equal(next.get('weather'),'off');assert.equal(next.projects,folder)
 next.switchTo('B','original','project')
 assert.notEqual(next.projects,folder)
})

test('all island stops and mid-stride turns follow connected streets',()=>{
 for(const id of ['cyber','net','trade','ai','music','software','game','cloud']){
  for(const tier of [0,1,2,3]){
   const roads=streets(id,tier),{points,stops}=roads
   assert.equal(stops.length,4)
   for(const i of stops)assert(points[i])
   for(const [x,y,parent] of points.slice(1)){
    const [px,py]=points[parent]
    for(const stop of stops){
     const [tx,ty]=points[stop]
     let a=(px+x)/2,b=(py+y)/2
     for(const [u,v] of walkTo(roads,a,b,tx,ty)){
      const mx=(u+a)/2,my=(v+b)/2
      const [nx,ny]=walkTo(roads,a,b,mx,my).at(-1)
      assert(Math.hypot(mx-nx,my-ny)<1e-6,'Shortcut off the path on '+id)
      a=u;b=v
     }
     assert(Math.hypot(a-tx,b-ty)<1e-6)
    }
   }
  }
 }
})

test('travel visits each bridge in sequence and can reverse mid-span',()=>{
 const roads=streets('game',3,4)
 const from=roads.points[roads.entries[0][0]],to=roads.points[roads.entries[3][3]]
 const path=walkTo(roads,...from.slice(0,2),...to.slice(0,2))
 assert.deepEqual(roads.stops,roads.entries[3])
 let cursor=0
 for(let i=0;i<3;i++){
  const exit=[east[0]+spacing*i,east[1]]
  const joint=[bend[0]+spacing*i,bend[1]]
  const entry=[west[0]+spacing*(i+1),west[1]]
  for(const p of [exit,joint,entry]){
   const found=path.findIndex((v,j)=>j>=cursor&&distance(v,p)<1e-5)
   assert(found>=cursor,'missing bridge waypoint '+p)
   cursor=found+1
  }
  const middle=exit.map((v,j)=>(v+joint[j])/2)
  const back=walkTo(roads,...middle,...from.slice(0,2))
  assert(distance(back[0],exit)<1e-6)
  assert(distance(back.at(-1),from)<1e-6)
 }
 assert(distance(path.at(-1),to)<1e-6)
})
test('all 32 layouts have distinct lots, streets, entrances and visible quest positions',()=>{
 const keys=Array.from({length:5},()=>new Set())
 for(const id of islands)for(let tier=0;tier<4;tier++){
  const plan=layout(id,tier)
  const path=data.paths.find(p=>p.id===id)
  const counts=path.modules.filter(m=>m.level===data.levels[tier]).map(m=>Math.max(1,m.lessons.length-1))
  const pins=markers(plan,counts),occupied=[]
  const {nodes,doors,routes}=plan.roads
  assert.equal(new Set(doors).size,4)
  for(const [i,pin] of pins.entries()){
   const {x,y,sx,sy}=pin
   const [bx,by]=groundPoint(...plan.sites[i])
   assert(Math.abs(x-bx)<=12.01&&Math.abs(y-by)<=32.01,id+' displaced title')
   for(const [u,v,w,h] of [[x,y,14.5,9],[sx,sy,counts[i]*5.1,6.8]]){
    assert(u>=w&&u+w<=100&&v>=h&&v+h<=100,id+' out of bounds')
    for(const [a,b,r,s] of occupied)assert(Math.abs(a-u)>=r+w||Math.abs(b-v)>=s+h,id+' marker collision')
    occupied.push([u,v,w,h])
   }
  }
  const geometry=[plan.tiles,plan.sites,routes.map(({a,b})=>[a,b]),doors.map(n=>nodes[n]),pins.map(p=>[p.x,p.y])]
  // Ignore ordering to catch the same lots or buttons with shuffled labels.
  geometry.forEach((points,i)=>keys[i].add(points.map(p=>JSON.stringify(p)).sort().join('|')))
 }
 for(const set of keys)assert.equal(set.size,32)
})

test('roads keep clear of every building, centerpiece and open channel',()=>{
 for(const id of islands)for(let tier=0;tier<4;tier++){
  const p=layout(id,tier),roads=streets(id,tier)
  for(const [a,b] of roads.edges){
   const [ax,ay]=roads.points[a],[bx,by]=roads.points[b]
   for(let i=0;i<=50;i++){
    const x=ax+(bx-ax)*i/50,y=ay+(by-ay)*i/50
    const u=((x-50)/2.3+(y-50.5)/1.625)/2,v=u-(x-50)/2.3
    const [h,k]=ground([u,v])
    const deck=p.bridges.some(({a,b})=>{
     const [m,n]=closest([h,k],a,b)
     return Math.hypot(h-m,k-n)<1e-6
    })
    const where=id+' '+tier+' at '+[u,v].map(x=>x.toFixed(2))
    assert(p.land(u,v)||deck,where+' in water')
    assert(Math.hypot(u-p.u,v-p.v)>1.24,where+' hits plaza')
    for(const block of p.blocks)assert(Math.abs(u-block.x)>block.rx||Math.abs(v-block.y)>block.ry,where+' inside a building plot')
   }
  }
  for(const [i,stop] of roads.stops.entries()){
   const [x,y]=roads.points[stop]
   const path=walkTo(roads,...roads.points[0].slice(0,2),x,y)
   assert(distance(path.at(-1),[x,y])<1e-6)
   const lot=groundPoint(...p.sites[i])
   const target=walkTo(roads,x,y,...lot).at(-1)
   assert(distance(target,lot)>8,'walking onto a building')
   assert(distance([x,y],lot)<24,'entrance too far from building')
  }
 }
})
test('every landmark has idle motion and a deterministic still pose',()=>{
 function frame(kind,t){
  const ops=[]
  const ctx=new Proxy({globalAlpha:1},{get(obj,k){
   if(k in obj)return obj[k]
   return (...args)=>{
    assert(args.every(a=>typeof a!=='number'||Number.isFinite(a)),kind+' non-finite '+k)
    ops.push([obj.globalAlpha,k,...args])
    if(k.endsWith('Gradient'))return {addColorStop(){}}
   }
  }})
  details(drawing(ctx),{kind,x:320,y:370,phase:.27},t)
  return ops
 }
 const kinds=['house','castle','greenhouse','tower','lighthouse','pier','observatory',
  'bell tower','concert hall','piano pavilion','amphitheater','vinyl studio','catapult','sprite forge',
  'pendulum','obstacle arena','container dock','container crane','server pods','turbine','scaling turbine',
  'dispatch','warehouse','API booth','database silos','cache warehouse','traffic bridge','lamp',
  ...islands.map(id=>layout(id,0).center)]
 for(const kind of kinds){
  assert.notDeepEqual(frame(kind,.2),frame(kind,3.8),kind+' is motionless')
  assert.deepEqual(frame(kind,null),frame(kind,null))
 }
 assert.notEqual(wind(1,100,50,1),wind(1,310,420,2))
})
