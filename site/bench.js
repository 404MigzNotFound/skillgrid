import {simulate} from './experiments.js'
import {escapeText as esc,button,field,output} from './widgets.js'

function graph(n,input,result){
  const {fields,score}=n.drill
  const last=fields.at(-1)
  const values=last.values.map(v=>simulate(n.id,[...input.slice(0,-1),v]).value)
  const series=result.series||values.map(Number)
  const svg=body=>'<svg viewBox="0 0 420 118" aria-hidden="true">'+body+'</svg>'
    if(n.id==='game-vectors'){
    const [dx,dy]=input,x=174+dx*12,y=105-dy*12
    return svg('<path d="M174 105h84M174 105v-100" stroke="currentColor" opacity=".4"/>'+
      '<path d="M174 105L'+x+' '+y+'" stroke="var(--bright)" stroke-width="3"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="5" fill="var(--accent)"/>')
  }
  if(n.id==='game-runner'){
    const [gap,u,v,g]=input
    const range=2*u*v/g
    const x=i=>15+390*range*i/16/18
    const path=series.map((h,i)=>(i?'L':'M')+x(i)+' '+(96-h*43)).join(' ')
    const landing=15+gap*390/18
    return svg('<path d="M0 97h15 M'+landing+' 97h43" stroke="var(--bright)" stroke-width="7"/>'+
      '<path d="'+path+'" stroke="currentColor" stroke-dasharray="3 4" fill="none"/>'+
      '<circle cx="'+x(16)+'" cy="93" r="5" fill="var(--accent)"/>'+
      (matchMedia('(prefers-reduced-motion: reduce)').matches?'':'<circle r="6" fill="var(--bright)"><animateMotion dur=".85s" fill="freeze" path="'+path+'"/></circle>'))
  }
  if(score&&result.series){
    // Staff positions use diatonic steps, never a rescaled amplitude plot.
    const sharp=/[DGA]♯/.test(result.value)
    const step=[0,0,1,sharp?1:2,2,3,3,4,sharp?4:5,5,sharp?5:6,6]
    const pos=v=>(Math.floor(v/12)-5)*7+step[v%12]
    const notes=series.map(pos)
    const space=Math.min(6,78/(Math.max(10,...notes)-Math.min(-1,...notes)))
    const y=i=>18+(Math.max(10,...notes)-i)*space
    const staff=[2,4,6,8,10].map(i=>'<path d="M8 '+y(i)+'h404" stroke="currentColor" opacity=".4"/>').join('')
    return svg(staff+series.map((v,i)=>{
      const x=10+400*(i+.5)/series.length,h=notes[i],up=h<6
      const acc=([1,6].includes(v%12)||sharp&&[3,8,10].includes(v%12))?'♯':[3,8,10].includes(v%12)?'♭':''
      const ledger=[]
      for(let j=0;j>=h;j-=2)ledger.push(j)
      for(let j=12;j<=h;j+=2)ledger.push(j)
      return ledger.map(j=>'<path d="M'+(x-11)+' '+y(j)+'h22" stroke="currentColor"/>').join('')+
        '<g transform="translate('+x+' '+y(h)+')" fill="var(--bright)"><ellipse rx="7" ry="4.5" transform="rotate(-18)"/>'+
        '<path d="M'+(up?'6 0v-17':'-6 0v17')+'" stroke="currentColor" stroke-width="1.5"/>'+
        '<text x="-16" y="4">'+acc+'</text></g>'
    }).join(''))
  }
  if(series.length&&series.every(Number.isFinite)){
    const min=Math.min(...series,0),max=Math.max(...series,1)
    const y=x=>90-78*(x-min)/(max-min),w=400/series.length
    const path=series.map((v,i)=>(i?'L':'M')+(10+w*(i+.5))+' '+y(v)).join(' ')
    return svg('<path d="M8 '+y(0)+'h404" stroke="currentColor" opacity=".4"/>'+
      (result.series?'<path d="'+path+'" stroke="var(--bright)" fill="none" stroke-width="2"/>':'')+
      series.map((v,i)=>{
        const x=10+(i+.5)*w,selected=result.series||input.at(-1)===last.values[i]
        const label=result.series?i+1:last.values[i]
        const mark=result.series?'<circle cx="'+x+'" cy="'+y(v)+'" r="4"/>':
          '<rect x="'+(x-w*.28)+'" y="'+Math.min(y(v),y(0))+'" width="'+w*.56+'" height="'+Math.max(2,Math.abs(y(v)-y(0)))+'" rx="3"/>'
        return '<g fill="var(--bright)" opacity="'+(selected?1:.3)+'">'+mark+'</g>'+
          (String(label).length<w/9?'<text x="'+x+'" y="111" text-anchor="middle">'+esc(label)+'</text>':'')
      }).join(''))
  }
  // Configuration traces show the actual selected route through each component.
  const w=420/input.length
  return svg(input.map((v,i)=>{
    const f=fields[i],x=w*(i+.5)
    return (i?'<path class="signal" d="M'+(x-w)+' 54h'+w+'" stroke="var(--bright)" stroke-width="2" stroke-dasharray="5 4"/>':'')+
      '<g transform="translate('+x+' 54)"><circle r="26" fill="var(--panel)" stroke="var(--bright)" stroke-width="2"/>'+
      f.values.map((item,j)=>'<circle cx="'+((j-(f.values.length-1)/2)*9)+'" r="'+(item===v?4:2)+'" fill="var(--bright)"/>').join('')+
      '<text text-anchor="middle" y="51">'+esc(String(v).slice(0,Math.floor(w/10)))+'</text></g>'
  }).join(''))
}
const readout=(n,result)=>'<strong>'+esc(n.drill.metric)+' · '+esc(result.value)+'</strong>'+
  (result.detail?'<br>'+esc(result.detail):'')
function controls(n,input,locked=false){
  return n.drill.fields.map((f,i)=>{
    if(locked&&!i)return '<strong>'+esc(f.name)+' · '+esc(input[0])+'</strong>'
    if(i===1&&n.drill.editor)return field('source',f.name,input[i],120)
    return '<div><small>'+esc(f.name)+'</small><div class="choices">'+f.values.map((v,j)=>
      button('set-'+i+'-'+j,esc(v),input[i]===v)).join('')+'</div></div>'
  }).join('')
}
function change(n,input,key,locked){
  const m=/^set-(\d+)-(\d+)$/.exec(key)
  if(!m||locked&&+m[1]===0)return false
  const v=n.drill.fields[m[1]]?.values[m[2]]
  if(v===undefined)return false
  input[m[1]]=v
  return true
}
export function playground(root,tell,n){
  const input=n.drill.fields.map(f=>f.values[0])
  const audio=n.drill.score?button('hear','Play phrase'):''
  root.innerHTML='<div class="instrument stack"><div class="plot"></div>'+controls(n,input)+audio+'</div>'
  const paint=()=>{
    const r=simulate(n.id,input)
    root.querySelector('.plot').innerHTML=graph(n,input,r)
    tell(n.drill.metric+' · '+r.value+(r.detail?' — '+r.detail:''))
    root.querySelectorAll('[data-act^="set-"]').forEach(b=>{
      const [,i,j]=b.dataset.act.split('-'),on=input[i]===n.drill.fields[i].values[j]
      b.classList.toggle('active',on)
      b.setAttribute('aria-pressed',String(on))
    })
  }
  root.setExperiment=values=>{
    input.splice(0,input.length,...values)
    const source=root.querySelector('[data-field=source]')
    if(source&&source.value!==input[1])source.value=input[1]
    for(const b of root.querySelectorAll('[data-act^="set-0-"]'))b.disabled=true
    paint()
  }
  root.onclick=e=>{
    const key=e.target.closest('[data-act]')?.dataset.act
    if(key==='hear')playScore(root,simulate(n.id,input))
    if(change(n,input,key,!!root.onExperiment)){
      paint()
      root.onExperiment?.(key)
    }
  }
  root.oninput=e=>{if(e.target.dataset.field==='source'){input[1]=e.target.value;paint();root.onExperiment?.('source',input[1])}}
  if(root.onExperiment)root.onExperiment('reset')
  else paint()
}
async function playScore(root,r){
  const {instrument,soundEnabled}=await import('./game.js')
  if(!soundEnabled()){
    const b=root.querySelector('[data-act=hear]')
    if(b)b.textContent='Enable sound in the toolbar'
    return
  }
  const take=root.take=(root.take||0)+1
  const notes=r.series||[]
  notes.forEach((v,i)=>setTimeout(()=>{
    if(root.isConnected&&root.take===take&&v>0)instrument([v],'keys',.22,0,(r.velocity?.[i]??100)/100)
  },i*280))
}
export function practiceExperiment(ui,n){
  const d=n.drill
  let round=0,input,edited=false
  function begin(){
    input=d.fields.map(f=>f.values[0])
    input[0]=d.rounds[round].context
    edited=false
    draw()
  }
  function draw(){
    ui.reflect?.(input)
    const r=simulate(n.id,input)
    ui.html('<div class="scenario">'+(d.project?'Project':'Test')+' '+(round+1)+' / '+d.rounds.length+
      ' · Target '+esc(d.metric)+' <b>'+esc(d.rounds[round].value)+'</b></div>'+
      controls(n,input,true)+(d.score?button('hear','Play phrase'):'')+output(readout(n,r))+
      '<button class="primary" data-act="check">Check result</button>')
  }
  ui.change=(key,v)=>{
    if(key!=='source'||!d.editor||round>=d.rounds.length)return
    input[1]=v
    ui.reflect?.(input)
    edited=true
    ui.show(readout(n,simulate(n.id,input)))
  }
  ui.act=key=>{
    if(round>=d.rounds.length)return
    if(change(n,input,key,true)){edited=true;draw();return}
    const r=simulate(n.id,input)
    if(key==='hear'){playScore(ui.find('[data-act=hear]').parentNode,r);return}
    if(key!=='check')return
    if(!edited||r.value!==d.rounds[round].value){
      ui.show(readout(n,r)+'<br>'+esc(n.points[1]))
      ui.retry?.(key)
      return
    }
    if(++round<d.rounds.length){begin();ui.reward?.('.scenario',round);return}
    ui.html('<div class="readout correct">'+readout(n,r)+'<br>'+esc(n.points[1])+'</div>')
    ui.pass()
  }
  ui.connect?.((key,text)=>{
    if(round>=d.rounds.length)return
    if(key==='reset')begin()
    else if(key==='source'){
      ui.find('[data-field=source]').value=text
      ui.change('source',text)
    }else ui.act(key)
  })
  begin()
}
