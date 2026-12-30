export const total=nodes=>nodes.reduce((sum,n)=>sum+n.xp,0)

// The map, journal and Save Codes need every ID in the original order. Keep
// their small records resident and attach the selected track's content in place.
const owners=new WeakMap()
async function read(file){
  const response=await fetch('./data/'+file+'.json')
  if(!response.ok)throw Error('Unavailable course section '+file)
  return response.json()
}
export function unpack(index){
  for(const path of index.paths){
    const nodes=path.nodes=[]
    const owner={path}
    for(const m of path.modules)for(const lesson of m.lessons){
      Object.assign(lesson,{level:m.level,module:m.id,certifications:m.certifications||[]})
      owners.set(lesson,owner)
      nodes.push(lesson)
    }
    for(const node of nodes){
      node.requires=node.requires.map(i=>nodes[i].id)
      if(node.shipped)node.shipped=node.shipped.map(i=>nodes[i].id)
    }
  }
  return index
}
export async function loadCourse(){
  if(typeof __SG_SPLIT__!=='undefined'&&__SG_SPLIT__)return unpack(await read('catalog'))
  // Keep running directly from site/ without a build step.
  const [course,data]=await Promise.all([import('./course.js'),read('roadmap')])
  return course.prepare(data)
}
export function needsContent(node){return owners.has(node)}
export function loadContent(node){
  const owner=owners.get(node)
  if(!owner)return
  const {path}=owner
  return owner.pending??=read('track-'+path.id).then(rows=>{
    if(rows.length!==path.nodes.length||path.nodes.some((n,i)=>rows[i]?.id!==n.id||!rows[i].quizzes)){
      throw Error('Course version mismatch')
    }
    for(const [i,n] of path.nodes.entries()){
      Object.assign(n,rows[i])
      owners.delete(n)
    }
  }).finally(()=>{owner.pending=null})
}
export function withContent(node,host,show){
  const request=loadContent(node)
  if(!request)return show()
  host.setAttribute('aria-busy','true')
  host.textContent='Loading lesson…'
  return request.then(()=>{
    // The user may have changed tabs, dismissed the drawer or reset progress.
    if(!host.isConnected)return
    host.removeAttribute('aria-busy')
    host.replaceChildren()
    show()
  },()=>{
    if(!host.isConnected)return
    host.removeAttribute('aria-busy')
    const button=document.createElement('button')
    button.className='chip'
    button.textContent='Couldn’t load this lesson. Retry'
    button.onclick=()=>withContent(node,host,show)
    host.replaceChildren(button)
  })
}
