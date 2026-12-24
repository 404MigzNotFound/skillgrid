const defaults={
  traffic:{policy:'round',load:8,health:'on',cache:'off'},
  history:{base:'b'},tables:{join:'inner',key:'id',index:'off'},
  flight:{gravity:12,power:17,friction:20,bounce:45},
  frames:{fps:60,frame:0,grace:3,boxes:'off'},
  enemy:{player:20,range:40},
  pipeline:{fault:'none'},ports:{host:8080,port:80,app:80,busy:'off'},
  scale:{users:80,min:1,max:8,target:40}
}
export function model(tool){
  return {tool,config:{...defaults[tool]},events:[],steps:[],edges:[],state:'patrol',pods:2,branch:'',head:'b',edits:0,report:''}
}
export const links=['patrol:chase','chase:attack','attack:chase','chase:patrol']
export const stages=['build','test','scan','deploy']
export const people=[['A',1,'N'],['B',2,'N'],['C',3,'S']]
export const orders=[['X',1,'N'],['Y',1,'N'],['Z',4,'W']]
export function joinRows(c){
  const k=c.key==='id'?1:2,indexed=c.index==='on'&&k===1
  const rows=[],matched=new Set(),index=new Map()
  if(indexed)for(const row of orders)index.set(row[k],[...index.get(row[k])||[],row])
  let reads=0
  for(const p of people){
    let found=false
    const pool=indexed?index.get(p[k])||[]:orders
    for(const o of pool){
      reads++
      if(p[k]===o[k]){found=true;matched.add(o);rows.push([p,o])}
    }
    if(!found&&c.join!=='inner')rows.push([p,null])
  }
  if(c.join==='full')for(const o of orders)if(!matched.has(o))rows.push([null,o])
  return {rows,reads}
}
export function dispatch(c){
  const counts=[4,1,0],active=c.health==='on'?[0,1,2]:[0,2],routes=[]
  const hits=c.cache==='on'?Math.floor(c.load/2):0
  let next=0
  for(let i=hits;i<c.load;i++){
    const available=active.filter(k=>counts[k]<6)
    let dest=-1
    if(available.length){
      if(c.policy==='least')dest=available.reduce((a,b)=>counts[b]<counts[a]?b:a)
      else{
        while(counts[active[next%active.length]]>=6)next++
        dest=active[next++%active.length]
      }
      counts[dest]++
    }
    routes.push(dest)
  }
  return {counts,hits,routes,drops:routes.filter(x=>x<0).length}
}
// Semi-implicit integration in metres, independent of display frame rate.
export function trajectory(c){
  let x=2,y=.55,vx=.72*c.power,vy=.694*c.power,wall=false
  const path=[[x,y]],dt=1/240
  for(let i=0;i<2400;i++){
    vy-=c.gravity*dt
    const prev=x
    x+=vx*dt;y+=vy*dt
    if(prev<15.5&&x>=15.5&&y<6.5){
      wall=true;x=15.5;vx=-vx*c.bounce/100
    }else if(x>=15.5&&x<=17.5&&y<6.5&&vy<0){
      y=6.5;vy=-vy*c.bounce/100;vx*=1-c.friction/100
    }
    if(y<.5){y=.5;vy=-vy*c.bounce/100;vx*=1-c.friction/100}
    if(i%6===0)path.push([x,y])
    if(x<0||x>82||y<=.5&&Math.abs(vy)<.1&&Math.abs(vx)<.15)break
  }
  return {path,wall}
}
export const desired=c=>Math.max(c.min,Math.min(c.max,Math.ceil(c.users/c.target)))
export function transition(s,key){
  const c=s.config
  if(key.includes('=')){
    const [k,v]=key.split('=')
    if(!(k in c))return
    c[k]=typeof c[k]==='number'?Number(v):v
    s.report=''
    if(k==='base'){Object.assign(s,model(s.tool));s.config.base=v}
    return
  }
  const report=t=>s.report=t
  switch(s.tool){
    case 'traffic':{
      const d=dispatch(c)
      s.delivery=d
      report(d.hits+' cached · '+(c.load-d.hits-d.drops)+' routed · '+d.drops+' dropped')
      break
    }
    case 'tables':{
      const d=joinRows(c)
      report(d.rows.length+' result rows · '+d.reads+' order rows inspected'+(c.index==='on'&&c.key!=='id'?' · ID index skipped':''))
      break
    }
    case 'history':{
      if(s.conflict&&key!=='resolve')return report('Choose a resolution before continuing.')
      if(key==='fork'){
        s.branch=c.base;s.parent=c.base
        report('Feature branch created at '+c.base.toUpperCase())
      }else if(key==='commit'){
        if(!s.branch)return report('Select a commit and branch first.')
        s.branch='f';s.edits++;report('Feature changes the shared line.')
      }else if(key==='advance'){s.head='c';report('Main now changes that same line.')}
      else if(key==='merge'||key==='rebase'){
        if(!s.edits)return report('Make a feature commit first.')
        if(s.head==='c'&&s.parent!=='c'){
          s.conflict=key;report('Conflict · combine the two edits to continue.')
        }else if(key==='rebase'){
          s.parent=s.head;s.replayed=true;report('Replayed feature on '+s.head.toUpperCase())
        }else{
          if(s.head==='m'||s.head==='f')report('Already integrated.')
          else{s.head=s.parent===s.head?'f':'m';report(s.head==='f'?'Fast-forwarded main.':'Created a merge commit.')}
        }
      }else if(key==='resolve'){
        if(!s.conflict)return report('There is no conflict yet.')
        if(s.conflict==='merge'){s.head='m';report('Both edits retained in merge M.')}
        else{s.parent=s.head;s.replayed=true;report('Replayed the reconciled edit on main.')}
        s.conflict=''
      }
      break
    }
    case 'flight':{
      const {wall,path}=trajectory(c)
      report((wall?'Wall hit':path.some(p=>p[0]>17.5)?'Cleared':'Short')+' · peak '+Math.max(...path.map(p=>p[1])).toFixed(1)+' m')
      break
    }
    case 'frames':{
      s.jumped=key==='jump'&&c.frame<=c.grace
      s.takeoff=s.jumped?c.frame:null
      report((key==='jump'?s.jumped?'Jump accepted':'Too late':'Frame '+c.frame)+' · '+Math.round(1000*c.frame/c.fps)+' ms from edge')
      break
    }
    case 'enemy':{
      if(key!=='test'){
        if(!s.source){s.source=key;return report('Now choose the destination.')}
        const edge=s.source+':'+key;s.source=''
        if(!links.includes(edge))return report('Link neighboring states.')
        if(!s.edges.includes(edge))s.edges.push(edge)
        return report('Connected '+edge.replace(':',' → '))
      }
      const d=Math.abs(88-c.player)
      const target=d<=10?'attack':d<=c.range?'chase':'patrol'
      for(let i=0;i<2&&s.state!==target;i++){
        const to=s.state==='chase'?target:'chase'
        if(!s.edges.includes(s.state+':'+to))break
        s.state=to
      }
      report('Distance '+d+' · '+s.state+(s.state===target?'':' · missing link'))
      break
    }
    case 'pipeline':{
      if(key==='reset'){s.steps=[];s.stop=null;return report('Line cleared.')}
      if(stages.includes(key)){
        s.stop=null
        if(!s.steps.includes(key))s.steps.push(key)
        else s.steps.splice(s.steps.indexOf(key))
        return report('Click a connected stage to remove it and its successors.')
      }
      s.stop=s.steps.findIndex((k,i)=>stages[i]!==k||c.fault===k)
      report(s.stop!==-1?'Stopped at '+s.steps[s.stop]+(stages[s.stop]!==s.steps[s.stop]?' · missing dependency':' · failed gate'):
        s.steps.length===4?'Released · four gates passed':s.steps.length+' stages passed · release pending')
      break
    }
    case 'ports':
      report(c.busy==='on'&&c.host===8080?'Bind failed · 8080 occupied':c.app===c.port?'Connected · HTTP 200':'No listener on '+c.port)
      break
    case 'scale':{
      const count=desired(c)
      s.from=s.pods;s.pods=count
      report(count+' pods · '+Math.max(0,c.users-count*c.target)+' users waiting')
      break
    }
  }
  s.events.push({key,...c,links:s.edges.join(','),line:s.steps.join(','),result:s.report})
  if(s.events.length>60)s.events.shift()
}
// Match meaningful traces, including both the failure and the repaired run.
// Field order and exploratory actions between successful steps do not matter.
export function objectives(d){
  const expected=model(d.tool),keys=new Set(),goals=[]
  for(const command of d.steps){
    if(command.includes('='))keys.add(command.split('=')[0])
    const length=expected.events.length
    transition(expected,command)
    if(expected.events.length===length||command==='reset')continue
    const event=expected.events.at(-1),goal={key:event.key}
    for(const k of keys)goal[k]=event[k]
    if(d.tool==='enemy')goal.links=event.links
    if(d.tool==='pipeline')goal.line=event.line
    if(['enemy','pipeline','history','ports'].includes(d.tool))goal.result=event.result
    goals.push(goal)
  }
  return goals
}
export function achieved(s,goals){
  let i=0
  for(const event of s.events){
    const goal=goals[i]
    if(goal&&Object.keys(goal).every(k=>k==='links'?goal.links.split(',').every(v=>event.links.split(',').includes(v)):goal[k]===event[k]))i++
  }
  return i
}
