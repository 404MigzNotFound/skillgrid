import {extend} from './syllabus.js'
import {expansion} from './expansion.js'
import {musicCourse} from './music-course.js'
// Keep lesson IDs stable across regrouping. Modules own tier, order and exam tags.
export function prepare(data) {
  // Keep the published four-track JSON usable by earlier clients.
  if(data.paths.length===4&&!data.paths.some(s=>s.id==='music'))data.paths.push(musicCourse())
  if(data.paths.some(p=>p.id==='music'))for(const p of expansion())if(!data.paths.some(s=>s.id===p.id))data.paths.push(p)
  for (const s of data.paths) {
    s.modules = s.nodes.map(n=>n.lessons?n:{
      id:n.id, title:n.title, level:n.level, icon:n.icon, lessons:[n]
    })
    if(data.paths.length===8)extend(s,data)
    s.nodes=s.modules.flatMap(m=>m.lessons.map(n=>{
      // Preserve lazy assessment getters when projecting the flat course.
      const copy=n.drill?.kind==='experiment'?Object.defineProperties({},Object.getOwnPropertyDescriptors(n)):{...n}
      return Object.assign(copy,{level:m.level,module:m.id,certifications:m.certifications||[]})
    }))
  }
  return data
}
export function layout(count) {
  const cols=count===4?2:Math.min(3,count)
  const rows=Math.ceil(count/cols)
  return {cols,rows,positions:Array.from({length:count},(_,i)=>{
    const row=Math.floor(i/cols), col=row%2?cols-1-i%cols:i%cols
    return {row:row+1,col:col+1,x:(col+.5)*600/cols,y:(row+.5)*320/rows}
  })}
}
export const total=nodes=>nodes.reduce((sum,n)=>sum+n.xp,0)
