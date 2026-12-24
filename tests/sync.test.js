import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {STORE,dayNumber,restore,progress,finish} from '../site/core.js'
import {merge,snapshot,validated,recordQuiz,encodeCode,decodeCode} from '../site/progress.js'
import {reconcile,configStatus,syncQueue,tableFor,authActions} from '../site/cloud.js'
import {prepare} from '../site/course.js'
import {journal,moveGuest} from '../site/storage.js'
const data=prepare(JSON.parse(readFileSync('site/data/roadmap.json','utf8')))
const today=dayNumber(),nodes=data.paths.map(s=>s.nodes[0])
const blank=()=>restore(data,null)
function earned(index,day=today,mask=0){
  const p=blank()
  finish(p,nodes[index],day)
  recordQuiz(p,nodes[index],mask)
  return p
}
function database(){
  const rows=new Map()
  return {rows,async read(id){return rows.get(id)},
    async write(id,value,revision){
      if(rows.get(id)?.revision!==revision)return false
      rows.set(id,{progress:value,revision:(revision||0)+1})
      return true
    }}
}
test('old saves retain XP without inventing score history',()=>{
  const ids=data.paths[0].nodes.slice(0,2).map(n=>n.id)
  const p=restore(data,JSON.stringify({done:ids,days:[today],last:'trade'}))
  assert.deepEqual(p.scores,{})
  assert.equal(progress(data,p).xp,ids.reduce((s,id)=>s+data.paths[0].nodes.find(n=>n.id===id).xp,0))
  assert.equal(p.last,'trade')
})
test('merge unites history, keeps best first-try score and never duplicates XP',()=>{
  const a=earned(0,today-1,3),b=earned(1)
  assert.equal(a.scores[nodes[0].id],0)
  const combined=merge(data,a,merge(data,b,earned(0,today,1)))
  assert.equal(progress(data,combined).streak,2)
  assert.equal(progress(data,combined).xp,nodes[0].xp+nodes[1].xp)
  assert.equal(combined.scores[nodes[0].id],1)
  assert.deepEqual(merge(data,combined,combined),combined)
  assert.deepEqual(snapshot(data,merge(data,a,b)),snapshot(data,merge(data,b,a)))
  assert.equal(recordQuiz(combined,nodes[0],0),2)
  recordQuiz(combined,nodes[0],3)
  assert.equal(combined.scores[nodes[0].id],2)
})
test('merge takes latest checkpoint and carries first-attempt mistakes until completion',()=>{
  const id=nodes[0].id,a=blank(),b=blank()
  a.checkpoints[id]=1
  b.checkpoints[id]=2
  a.misses[id]=1
  b.misses[id]=2
  const c=merge(data,a,b)
  assert.deepEqual(c.checkpoints,{[id]:2})
  assert.deepEqual(c.misses,{[id]:3})
  const completed=merge(data,c,earned(0))
  assert.deepEqual(completed.checkpoints,{})
  assert.deepEqual(completed.misses,{})
})
test('short codes and full-course gzip codes survive clipboard wrapping and exclude unrelated fields',async()=>{
  const full=blank()
  for(const path of data.paths)for(const n of path.nodes){finish(full,n);recordQuiz(full,n,1)}
  full.last='ai'
  const halfway=earned(0)
  halfway.checkpoints[nodes[2].id]=2
  halfway.misses[nodes[2].id]=1
  for(const p of [blank(),halfway,full]){
    const code=await encodeCode(data,{...p,email:'never transferred',session:{token:'never transferred'},xp:888888})
    assert.ok(code.length<2300)
    assert.deepEqual(await decodeCode(data,code.slice(0,13)+'\n '+code.slice(13)),p)
    if(p===full)assert.ok(code.startsWith('SG1Z.'))
    await assert.rejects(decodeCode(data,code+'x'))
    await assert.rejects(decodeCode(data,code.slice(0,-2)))
  }
  for(const code of ['','SG1..a','SG3.a.b','invalid','a'.repeat(99000)])await assert.rejects(decodeCode(data,code))
})
test('unknown schema, unknown lessons, invalid score and future dates cannot overwrite progress',()=>{
  const s=snapshot(data,earned(0))
  for(const change of [{v:9},{done:['unknown']},{days:[today+10]},{scores:{[nodes[0].id]:3}},{done:[data.paths[0].nodes[8].id]},{scores:null},{xp:1000},{checkpoints:{[nodes[0].id]:1}}]){
    assert.throws(()=>validated(data,{...s,...change}))
  }
})
function memory(){
  const map=new Map()
  return {get length(){return map.size},key:i=>[...map.keys()][i],getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
}
test('guest adoption preserves earlier progress and isolates accounts and resets',()=>{
  const disk=memory()
  disk.setItem(STORE,JSON.stringify(earned(0)))
  const cache=id=>journal(data,disk,()=> 'next',id)
  const a=cache('a')
  a.adopt(earned(1))
  const merged=moveGuest(cache(),a)
  assert.deepEqual(merged,merge(data,earned(0),earned(1)))
  assert.deepEqual(cache('a').read(),merged)
  assert.deepEqual(cache('b').read(),blank())
  assert.deepEqual(cache().read(),blank())
  cache().adopt(earned(2))
  cache().reset()
  assert.deepEqual(cache('a').read(),merged)
  assert.equal(disk.getItem(STORE),null)
})
test('a reset keeps the avatar, a guest transfer leaves it only on the intended account',()=>{
  const disk=memory(),guest=journal(data,disk),account=journal(data,disk,undefined,'a')
  const avatar={id:3,at:12}
  guest.adopt({...earned(0),avatar})
  assert.deepEqual(guest.reset().avatar,avatar)
  assert.deepEqual(moveGuest(guest,account).avatar,avatar)
  assert.equal(guest.read().avatar,null)
  assert.equal(moveGuest(guest,journal(data,disk,undefined,'b')).avatar,null)
})
test('failed account writes keep the guest copy and the in-memory merge',()=>{
  const disk=memory()
  const guest=journal(data,disk)
  guest.adopt(earned(2))
  const a=journal(data,disk,undefined,'a')
  disk.setItem=()=>{throw Error('quota')}
  assert.deepEqual(moveGuest(guest,a),earned(2))
  assert.equal(a.available,false)
  assert.deepEqual(journal(data,disk).read(),earned(2))
})
test('a checkpoint survives reload and a stale tab cannot lower a review score',()=>{
  const disk=memory(),n=nodes[1]
  const a=journal(data,disk),b=journal(data,disk)
  a.save(n,1,a.epoch,3)
  assert.equal(b.read().misses[n.id],3)
  assert.equal(b.read().checkpoints[n.id],1)
  a.save(n,'finish',a.epoch,0)
  b.save(n,'finish',b.epoch,3)
  assert.deepEqual(journal(data,disk).read(),earned(1))
  b.adopt(earned(1,today-1,3))
  assert.equal(progress(data,a.read()).streak,2)
  assert.equal(a.read().scores[n.id],2)
})
test('read/insert races and stale writes converge across devices without write loops',async()=>{
  const db=database(),a=earned(0),b=earned(1)
  const sync=p=>reconcile(data,db,'one',p)
  await Promise.all([sync(a),sync(b)])
  assert.equal(db.rows.get('one').progress.done.length,2)
  await Promise.all([sync(earned(2)),sync(earned(3))])
  assert.equal(db.rows.get('one').progress.done.length,4)
  assert.equal(db.rows.get('one').revision,4)
  for(let i=4;i<nodes.length;i++)await sync(earned(i))
  assert.deepEqual((await sync(a)).done,nodes.map(n=>n.id))
  assert.equal(db.rows.get('one').revision,nodes.length)
  await reconcile(data,db,'two',b)
  assert.deepEqual(db.rows.get('two').progress.done,b.done)
})
test('adapter scopes reads and conditional updates to the owner, retrying duplicate inserts and conflicting writes',async()=>{
  const calls=[]
  let response={}
  const q=new Proxy({maybeSingle:async()=>response},{get:(o,k)=>o[k]||((...args)=>{calls.push([k,...args]);return q})})
  const db=tableFor(q)
  const s=snapshot(data,earned(0))
  response={data:{progress:s,revision:4}}
  assert.deepEqual((await db.read('a')).progress,s)
  response={data:null,error:{code:'23505'}}
  assert.equal(await db.write('a',s),false)
  response={data:null}
  assert.equal(await db.write('a',s,4),false)
  assert.deepEqual(calls.slice(-5),[['from','user_progress'],['update',{progress:s,revision:5}],['eq','user_id','a'],['eq','revision',4],['select','revision']])
  response={error:{code:'42501'}}
  await assert.rejects(db.read('a'))
  await assert.rejects(db.write('a',s,5))
})
test('remote incompatibility and conflict exhaustion never replace cloud data',async()=>{
  const db=database()
  db.rows.set('a',{progress:{v:2},revision:2})
  await assert.rejects(reconcile(data,db,'a',blank()))
  assert.equal(db.rows.get('a').revision,2)
  db.write=async()=>false
  await assert.rejects(reconcile(data,db,'b',blank()),/Concurrent/)
})
test('disconnect invalidates pending requests, and deferred offline work retries',async()=>{
  const db=database(),read=db.read
  let state,user,p=earned(0),release
  db.read=()=>new Promise(resolve=>{release=resolve})
  const queue=syncQueue({data,db,read:()=>p,apply:v=>p=v,change:u=>user=u,notify:s=>state=s})
  queue.account({id:'a'})
  queue.account(null)
  release(null)
  await new Promise(resolve=>setTimeout(resolve,0))
  assert.equal(state,'local')
  assert.equal(user,null)
  assert.ok(!db.rows.size)
  db.read=async()=>{throw Error('offline')}
  queue.account({id:'b'})
  await new Promise(resolve=>setTimeout(resolve,0))
  assert.equal(state,'pending')
  db.read=read
  await queue.refresh()
  assert.equal(state,'synced')
  assert.deepEqual(db.rows.get('b').progress.done,p.done)
})
test('local work completed during a slow read is included in a follow-up save',async()=>{
  const db=database(),read=db.read
  let p=earned(1),release,done
  const saved=new Promise(resolve=>done=resolve)
  db.read=()=>new Promise(resolve=>{release=resolve})
  const queue=syncQueue({data,db,delay:0,read:()=>p,apply:v=>p=v,change(){},notify:s=>{if(s==='synced')done()}})
  queue.account({id:'active'})
  p=merge(data,p,earned(2))
  queue.pending()
  db.read=read
  release(null)
  await saved
  assert.deepEqual(db.rows.get('active').progress.done,p.done)
})
test('only browser-safe key types enable cloud, redirects stay in the Pages subdirectory',async()=>{
  const url='https://project.supabase.co'
  assert.equal(configStatus('',''),'off')
  assert.equal(configStatus(url,'sb_publishable_publicTest'),'ready')
  assert.equal(configStatus(url,'sb_secret_test'),'invalid')
  assert.equal(configStatus(url,'test.'+btoa('{"role":"service_role"}')+'.test'),'invalid')
  assert.equal(configStatus(url,'test.'+btoa('{"role":"anon"}')+'.test'),'ready')
  assert.equal(configStatus('http://project.supabase.co','sb_publishable_test'),'invalid')
  const redirectTo='https://404migznotfound.github.io/skillgrid/'
  let calls=[]
  const auth=new Proxy({},{get:(_,name)=>args=>{calls.push([name,args]);return {data:{}}}})
  const actions=authActions(auth,redirectTo)
  await actions.signup('demo@example.invalid','dummy-value')
  await actions.login('demo@example.invalid','dummy-value')
  await actions.github()
  await actions.logout()
  assert.equal(calls[0][1].options.emailRedirectTo,redirectTo)
  assert.equal(calls[1][0],'signInWithPassword')
  assert.deepEqual(calls[2],['signInWithOAuth',{provider:'github',options:{redirectTo}}])
  assert.deepEqual(calls[3],['signOut',{scope:'local'}])
})

test('profile choices and one-time speed rewards survive codes and cloud merges',async()=>{
  const id=nodes[4].id,older=earned(4),newer=earned(4)
  older.avatar={id:3,at:10}
  newer.avatar={id:9,at:11}
  older.speed[id]=15
  newer.speed[id]=10
  const combined=merge(data,older,newer)
  assert.deepEqual(combined.avatar,newer.avatar)
  assert.deepEqual(merge(data,newer,older),combined)
  assert.equal(progress(data,combined).xp,nodes[4].xp+15)
  assert.deepEqual(await decodeCode(data,await encodeCode(data,combined)),combined)
  const disk=memory()
  journal(data,disk).adopt(older)
  journal(data,disk).adopt(newer)
  assert.deepEqual(journal(data,disk).read(),combined)
  assert.equal(journal(data,disk,undefined,'other').read().avatar,null)
  const row=snapshot(data,combined)
  assert.throws(()=>validated(data,{...row,avatar:{id:10,at:11}}))
  assert.throws(()=>validated(data,{...row,speed:{[id]:9999}}))
  assert.throws(()=>validated(data,{...row,speed:{[nodes[1].id]:5}}))
})

test('a completed reset prevents a stale device from re-uploading earlier progress',async()=>{
 let row={revision:7,progress:snapshot(data,earned(0))},active=0,writes=0
 const db={read:async()=>row,write:async()=>{
   // A reset commits while an older tab is writing. Its revision check fails.
   writes++;row={revision:8,progress:{...snapshot(data,blank()),reset:1}}
   return false
 }}
 const result=await reconcile(data,db,'A',earned(1),()=>true,0,n=>active=n)
 assert.equal(result,undefined);assert.equal(writes,1);assert.equal(active,1)
 assert.deepEqual(row.progress.done,[])
 db.write=async(id,progress,revision)=>{assert.equal(revision,row.revision);row={progress,revision:revision+1};return true}
 await reconcile(data,db,'A',earned(2),()=>true,1)
 assert.deepEqual(row.progress.done,[nodes[2].id]);assert.equal(row.progress.reset,1)
 await assert.rejects(reconcile(data,db,'A',earned(0),()=>true,2,()=>{}))
})
test('a rejected or offline reset keeps the signed-in journal unchanged',async()=>{
 let p=earned(0),advances=0,offline=false
 const db={read:async()=>{if(offline)throw Error('Offline');return {revision:1,progress:snapshot(data,p)}},write:async()=>false}
 let done
 const ready=new Promise(r=>{done=r})
 const q=syncQueue({data,db,read:()=>p,apply:v=>p=v,change(){},notify:s=>{if(s==='synced')done()},advance:()=>advances++})
 q.account({id:'A'});await ready
 await assert.rejects(q.resetProgress())
 offline=true
 await assert.rejects(q.resetProgress())
 q.account(null)
 assert.equal(advances,0);assert.deepEqual(p.done,[nodes[0].id])
})
