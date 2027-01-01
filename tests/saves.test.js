// Codes produced by earlier releases' own encoders. Append a release; never regenerate one.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {prepare} from '../site/course.js'
import {decodeCode,decodeWorld,encodeWorld} from '../site/progress.js'

const json=path=>JSON.parse(readFileSync(path,'utf8'))
const data=prepare(json('site/data/roadmap.json'))
for(const release of json('tests/fixtures/save-codes.json')){
  for(const format of ['SG1','SG4'].filter(f=>release[f])){
    test(`${format} code from ${release.release} keeps all ${release.lessons} completions`,async()=>{
      const [saved]=format==='SG4'?await decodeWorld(data,release[format]):[await decodeCode(data,release[format])]
      assert.deepEqual(new Set(saved.done),new Set(release.done))
      assert.equal(Object.keys(saved.scores).length,release.lessons)
      const [again]=await decodeWorld(data,await encodeWorld(data,saved,{note:'x'}))
      assert.deepEqual(again.done,saved.done)
    })
  }
}
test('experiment labs follow their module ID when modules move',()=>{
  const raw=json('site/data/roadmap.json')
  for(const id of ['ai','trade'])raw.paths.find(p=>p.id===id).nodes.reverse()
  const moved=prepare(raw)
  for(const id of ['ai','trade']){
    const owner=d=>Object.fromEntries(d.paths.find(p=>p.id===id).modules.flatMap(m=>m.lessons.map(n=>[n.id,m.id])))
    assert.deepEqual(owner(moved),owner(data))
  }
})
