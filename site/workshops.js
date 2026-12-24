import {model,transition,dispatch,joinRows,trajectory,desired,stages} from './lab-model.js'
import {reduced} from './game.js'
import {escapeText as esc} from './widgets.js'

const names={traffic:'Traffic router',history:'Git tree',tables:'Join explorer',flight:'Projectile range',frames:'Jump debugger',enemy:'Enemy behavior',pipeline:'Release line',ports:'Port mapping',scale:'Replica stress test'}
const title=x=>x[0].toUpperCase()+x.slice(1)
export const action=(key,text,on=false)=>`<button type="button" data-cmd="${key}" aria-pressed="${on}">${text}</button>`
export const slider=(k,label,v,min,max,step=1)=>`<label>${label} <output>${v}</output><input type="range" data-knob="${k}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`
export const svg=(inside,h=165)=>`<svg viewBox="0 0 440 ${h}" class="scheme" aria-hidden="true">${inside}</svg>`
export const label=(x,y,t,cls='')=>`<text x="${x}" y="${y}" class="${cls}">${esc(t)}</text>`
export const box=(x,y,w,h,c='cream',r=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`
export const path=(d,c='wire')=>`<path d="${d}" class="${c}"/>`
export const dot=(x,y,r,c='green')=>`<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`
export const travel=(line,duration=1,delay=0,c='gold',r=6)=>reduced()?'':`<circle r="${r}" class="${c}"><animateMotion calcMode="linear" dur="${duration}s" begin="${delay}s" path="${line}" fill="freeze"/></circle>`
export const chips=(k,v,choices)=>choices.map(item=>{
  const [value,text]=Array.isArray(item)?item:[item,title(String(item))]
  return action(k+'='+value,text,String(v)===String(value))
}).join('')
const toggle=(k,c,name)=>action(k+'='+(c[k]==='on'?'off':'on'),name+' '+c[k],c[k]==='on')
const fields=(...list)=>'<div class="knobs">'+list.join('')+'</div>'
const panel=(drawing,controls)=>({drawing,controls})
const tiles=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
function scene(s){
  const c=s.config
  switch(s.tool){
    case 'traffic':{
      const d=dispatch(c),routes=d.routes
      const wire=i=>'M76 82 Q156 82 194 '+(i<0?158:i*54+28)+' H276'
      return panel(svg(box(8,59,70,46,'dark')+label(43,87,c.load+' calls','light')+
        tiles(3,i=>{
          const y=i*54+9,off=i===1&&c.health==='off'
          return path(wire(i),off?'wire':'wire flowing')+box(276,y,154,40,off?'muted':'cream')+
            label(293,y+25,'ABC'[i])+tiles(6,j=>box(308+j*19,y+9,15,22,off?'muted':j<d.counts[i]?'green':'paper',3))
        })+box(118,62,100,40,'dark')+label(168,87,c.policy==='least'?'Least':'Round','light')+
        (s.report?routes.map((i,j)=>travel(wire(i),.65,j*.072,i<0?'red':'gold')).join(''):'')+
        label(102,153,d.hits+' hits · '+d.drops+' lost')),
        fields(slider('load','Calls',c.load,1,24))+chips('policy',c.policy,[['round','Round robin'],['least','Least connections']])+toggle('health',c,'B')+toggle('cache',c,'Cache')+action('send','Send'))
    }
    case 'history':{
      const advanced=s.head==='c'||s.head==='m'||s.replayed,origin=s.parent==='a'?48:s.parent==='c'?236:142
      const branch=s.branch?path(`M${origin} 45 Q${origin} 119 ${origin+44} 119 H295`,'wire flowing'):''
      const point=(x,y,t,color)=>dot(x,y,17,color)+label(x,y+5,t,'light')
      return panel(svg(path('M48 45H'+(advanced?236:142))+branch+point(48,45,'A','dark')+point(142,45,'B','dark')+
        (advanced?point(236,45,'C','dark'):'')+
        (s.head==='m'?path('M236 45 H380 M295 119 Q380 119 380 45')+point(380,45,'M','green'):'')+
        (s.edits?point(295,119,s.replayed?'F′':'F','green'):'')+
        label(69,16,'main · '+s.head.toUpperCase())+label(95,149,s.branch?'feature · '+s.branch.toUpperCase():'Pick A or B')+
        (s.conflict?box(304,60,126,32,'red')+label(367,81,'Conflict','light'):'')),
        chips('base',c.base,[['a','Commit A'],['b','Commit B']])+action('fork','Branch')+action('commit','+ Edit')+
        action('advance','Edit main')+action('merge','Merge')+action('rebase','Rebase')+(s.conflict?action('resolve','Keep both edits'):''))
    }
    case 'tables':{
      const {rows,reads}=joinRows(c)
      const table=(x,title,values)=>label(x+60,15,title)+values.map((v,i)=>box(x,24+32*i,120,28,'cream')+label(x+60,43+32*i,v)).join('')
      return panel(svg(table(4,'Customers',['A · 1 · N','B · 2 · N','C · 3 · S'])+table(316,'Orders',['X · 1 · N','Y · 1 · N','Z · 4 · W'])+
        rows.map(([p,o])=>p&&o?path('M124 '+(38+32*'ABC'.indexOf(p[0]))+' L316 '+(38+32*'XYZ'.indexOf(o[0])),'wire flowing'):'').join('')+
        label(220,144,rows.map(([a,b])=>(a?.[0]||'∅')+'–'+(b?.[0]||'∅')).join('   '))+label(220,164,reads+' reads'),173),
        chips('join',c.join,['inner','left','full'])+chips('key',c.key,[['id','By ID'],['region','By region']])+toggle('index',c,'ID index')+action('run','Join'))
    }
    case 'flight':{
      const {path:points}=trajectory(c)
      const scale=5
      const height=5
      const d=points.map(([x,y],i)=>(i?'L':'M')+(10+x*scale).toFixed(1)+' '+(161-height*y).toFixed(1)).join(' ')
      return panel(svg(box(0,161,440,10,'green',2)+box(10+16*scale,161-height*6,scale,6*height,'red',1)+path(d,'wire dashed')+dot(10+2*scale,161-.55*height,6,'dark')+
        (s.report?travel(d,1.7,0,'red',7):'')+label(10+16*scale,150-6*height,'6 m')+label(355,24,'45° launch'),174),
        fields(slider('power','Speed',c.power,10,30),slider('gravity','Gravity',c.gravity,8,22),slider('bounce','Bounce %',c.bounce,0,100,5),slider('friction','Friction %',c.friction,0,100,5))+action('fire','Launch'))
    }
    case 'frames':{
      const frame=s.takeoff!=null?s.takeoff:c.frame,t=frame/c.fps
      const x=99+t*360,y=75+Math.min(61,220*t*t)
      return panel(svg(box(0,89,105,43,'green')+box(297,89,138,43,'green')+
        path('M99 75Q205 -34 315 75','wire dashed')+path(`M99 75 Q${99+180*t} 75 ${x} ${y}`)+
        (s.jumped?path(`M${x} ${y}q108 -109 216 0`,'wire flowing')+travel(`M${x} ${y}q108 -109 216 0`,1,0,'gold',11):'')+
        box(x-11,y-14,22,28,'gold',6)+dot(x+4,y-5,2,'dark')+(c.boxes==='on'?box(x-9,y-12,18,26,'hit',0)+box(0,89,105,43,'hit',0):'')+
        label(336,18,Math.round(1000*c.frame/c.fps)+' ms')+tiles(16,i=>box(12+i*26,145,22,11,i===c.frame?'dark':i<=c.grace?'green':'muted',2))),
        fields(slider('frame','Frame',c.frame,0,15),slider('grace','Grace',c.grace,0,12))+action('prev','−1')+action('next','+1')+chips('fps',c.fps,[30,60,120])+toggle('boxes',c,'Boxes')+action('inspect','Inspect')+action('jump','Jump'))
    }
    case 'enemy':{
      const states=['patrol','chase','attack'],x=k=>70+150*states.indexOf(k)
      return panel(svg(s.edges.map(edge=>{
        const [a,b]=edge.split(':'),r=x(a)<x(b)?1:-1
        return path(`M${x(a)} 44 q${75*r} ${r*56} ${150*r} 0`,'wire flowing')+label((x(a)+x(b))/2,r===1?88:16,r===1?'→':'←')
      }).join('')+states.map(k=>box(x(k)-58,24,116,40,s.source===k?'gold':s.state===k?'green':'cream')+label(x(k),49,title(k),s.source!==k&&s.state===k?'light':'')).join('')+
        box(12,112,416,34,'cream')+box(12+4.16*(88-c.range),112,4.16*(c.range+12),34,'mint')+dot(378,129,15,'red')+dot(12+c.player*4.16,129,10,'dark')+label(72,104,'Player')),
        fields(slider('player','Player',c.player,0,100),slider('range','Range',c.range,10,70,5))+states.map(k=>action(k,title(k),s.source===k)).join('')+action('test','Test'))
    }
    case 'pipeline':{
      const d='M54 60H'+(54+110*Math.max(0,(s.stop>=0?s.stop:s.steps.length-1)))
      return panel(svg(path('M54 60H386','wire dashed')+tiles(4,i=>{
        const k=s.steps[i],x=54+110*i
        const color=!k||s.stop==null?'cream':s.stop===i?'red':s.stop<0||s.stop>i?'green':'muted'
        return box(x-47,35,94,50,color)+label(x,66,k?title(k):i+1,['green','red'].includes(color)?'light':'')
      })+(s.stop!=null?travel(d,1,0,'gold'): '')+label(220,116,s.steps.length?'Build → Test → Scan → Deploy':'Tap stages to connect'),132),
        stages.map(k=>action(k,k==='scan'?'Security scan':title(k),s.steps.includes(k))).join('')+action('reset','Clear')+
        fields('<span>Fault</span>'+chips('fault',c.fault,['none','build','test','scan']))+action('run','Run'))
    }
    case 'ports':{
      const blocked=c.busy==='on'&&c.host===8080,match=c.app===c.port
      const d='M52 77H'+(blocked?159:match?381:289)
      return panel(svg(box(102,8,331,132,'cream')+box(234,30,186,92,'mint')+label(157,30,'Host')+label(325,51,'Container')+
        path(d,'wire flowing')+dot(46,77,21,'dark')+label(46,82,'In','light')+
        [c.host,c.port,c.app].map((v,i)=>box([122,248,345][i],60,66,34,i===0&&blocked||i===1&&!match?'red':'green')+label([155,281,378][i],82,v,'light')).join('')+
        label(281,112,'Port')+label(378,112,'App')+(s.report?travel(d):''),148),
        ['host','port','app'].map(k=>'<div class="rowset"><b>'+title(k)+'</b>'+chips(k,c[k],[80,3000,8080])+'</div>').join('')+toggle('busy',c,'8080 busy')+action('probe','Probe'))
    }
    case 'scale':{
      const goal=desired(c)
      return panel(svg(label(220,20,c.users+' users → '+goal+' desired pods')+tiles(8,i=>{
        const x=16+i*52
        const empty=box(x,44,43,70,'muted')
        const start=s.report?s.from:s.pods
        if(i>=Math.max(start,s.pods))return empty
        const change=i<Math.min(start,s.pods)?'':s.pods>start?'up':'down'
        return empty+`<g class="pod ${change}" style="--delay:${i*.065}s">${box(x,44,43,70,'green')}${label(x+21,85,i+1,'light')}</g>`
      })+label(220,143,'Capacity · '+s.pods*c.target),154),
        fields(slider('users','Users',c.users,0,400,10),slider('target','Per pod',c.target,10,80,10),slider('min','Min',c.min,1,3),slider('max','Max',c.max,4,8))+action('apply','Apply load'))
    }
  }
}

export function workshop(root,tell,n){
  const d=n.drill
  const state=model(d.tool)
  const guidance={history:'Pick A or B, then branch and edit.',enemy:'Tap a source, then a destination. The red enemy is at 88.',pipeline:'Tap stages to connect them in order.',tables:'Each row shows a name, customer ID and region.',traffic:'A, B and C start with 4, 1 and 0 connections. Six slots each.'}
  root.innerHTML=`<div class="bench" data-tool="${d.tool}"><strong>${names[d.tool]}</strong><div class="drawing"></div><div class="tools"></div></div>`
  const tools=root.querySelector('.tools')
  function paint(sliding=false){
    const {drawing,controls}=scene(state)
    root.querySelector('.drawing').innerHTML=drawing
    if(!sliding){
      const active=document.activeElement?.dataset.cmd
      tools.innerHTML=controls
      if(active)Array.from(tools.querySelectorAll('button')).find(b=>b.dataset.cmd===active)?.focus({preventScroll:true})
    }
    tell(state.report||guidance[d.tool]||'Adjust the controls and run the experiment.')
  }
  function command(key,drag=false){
    if(key==='prev'||key==='next')key='frame='+Math.min(15,Math.max(0,state.config.frame+(key==='next'?1:-1)))
    transition(state,key)
    if(key.startsWith('frame=')||key.startsWith('fps=')||key.startsWith('grace=')){state.jumped=false;state.takeoff=null}
    paint(drag)
    root.observeLab?.(state)
  }
  tools.onclick=e=>{
    const k=e.target.closest('[data-cmd]')?.dataset.cmd
    if(k)command(k)
  }
  tools.oninput=e=>{
    const el=e.target
    if(!el.dataset.knob)return
    el.parentNode.querySelector('output').textContent=el.value
    command(el.dataset.knob+'='+el.value,true)
  }
  root.observeLab?.(state)
  paint()
}
