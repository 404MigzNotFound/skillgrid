import {catalog,experiment} from './experiments.js'
import {appliedModules} from './applied-ai.js'

// The pre-expansion order is needed for validating synced prefixes and saved quizzes.
// Keep historical IDs untouched even when a new prerequisite goes before a lesson.
export function extend(s,data){
  const records=catalog[s.id]
  if(!records||s.modules.some(m=>m.lessons.some(n=>n.drill?.kind==='experiment')))return
  s.baseline=s.modules.flatMap(m=>m.lessons.map(n=>n.id))
  for(const [index,m] of s.modules.entries()){
    const tier=data.levels.indexOf(m.level)
    const previous=m.lessons
    const added=records.filter(([slot])=>{
      // A slot is a stable module ID, or a module position in tracks not yet moved.
      const key=String(slot).replace('<','')
      return /^\d+$/.test(key)?+key===index:key===m.id
    })
    m.certifications=(m.certifications||[]).filter(x=>!data.retired?.includes(x))
    const build=r=>experiment(s,m,r,tier)
    m.lessons=[...added.filter(([slot])=>String(slot).endsWith('<')).map(build),
      ...previous,...added.filter(([slot])=>!String(slot).endsWith('<')).map(build)]
    for(const n of previous){
      if(['directory','boundary','guardrails'].includes(n.lab)){
        n.drill.policy=true
        n.task=n.task.replace('Keep editor and handbook access. Remove','Keep editor and handbook access and remove')+' Toggle grants to test the policy.'
      }
      if(n.drill?.instrument==='pads')n.task='Match the three sounds, then compose a bar on the subdivision grid.'
      n.prior=n.requires
      n.certifications=m.certifications
      n.objective=n.summary
    }
  }
  link(s,data)
  if(s.id!=='ai')return
  // Lessons already released keep their earlier gates as a second way to
  // restore a completion, so new prerequisites never erase saved progress.
  for(const m of s.modules)for(const n of m.lessons)n.shipped=n.requires
  // Each new module goes before the module that holds its tier crown.
  for(const added of appliedModules()){
    const crown=s.modules.findLastIndex(m=>m.level===added.level)
    s.modules.splice(crown,0,added)
  }
  link(s,data)
}
function link(s,data){
  // Each island opens with its foundations. Its other buildings can be studied
  // independently, then a final practical check brings all branches together.
  const completed=[]
  for(const level of data.levels){
    const modules=s.modules.filter(m=>m.level===level)
    if(!modules.length)continue
    const foundations=modules[0].lessons.map(n=>n.id)
    const tier=[]
    for(const [i,m] of modules.entries()){
      const branch=[]
      for(const n of m.lessons){
        n.requires=[...completed,...(i?foundations:[]),...branch]
        branch.push(n.id)
        tier.push(n)
      }
    }
    tier.at(-1).requires=[...completed,...tier.slice(0,-1).map(n=>n.id)]
    completed.push(...tier.map(n=>n.id))
  }
}
