import {sims,casesFor,VARIANTS} from './applied-ai-model.js'
import {escapeText as esc,button,slider,output} from './widgets.js'

// One SVG and one set of controls serve both the map preview and the graded lab.
// Until a check runs, stages stay unmarked so the learner has to predict them.
function diagram(result,shown){
  const stages=shown?result.stages:result.stages.map(([label],i)=>
    [['Answer','Block'].includes(label)?'Result':label,null])
  const w=420/stages.length
  return '<svg viewBox="0 0 420 74" role="img" style="width:100%;height:auto" aria-label="'+
    esc(stages.map(([l,ok])=>l+(ok==null?' not checked':ok?' passes':' needs work')).join(', '))+'">'+
    stages.map(([label,ok],i)=>{
      const x=i*w+w/2
      return (i?'<path d="M'+(x-w+w*.42)+' 30H'+(x-w*.42)+'" stroke="currentColor" opacity=".5"/>':'')+
        '<rect x="'+(x-w*.42)+'" y="8" width="'+w*.84+'" height="44" rx="10" fill="none" stroke="'+(ok?'var(--accent)':'currentColor')+
        '" stroke-width="'+(ok?3:1.5)+'"'+(ok===false?' stroke-dasharray="4 4"':'')+'/>'+
        '<text x="'+x+'" y="35" text-anchor="middle" font-size="14" fill="currentColor">'+(ok==null?'?':ok?'✓':'!')+'</text>'+
        '<text x="'+x+'" y="68" text-anchor="middle" font-size="11" fill="currentColor">'+esc(label)+'</text>'
    }).join('')+'</svg>'
}
function controls(sim,values){
  return sim.fields.map(f=>f.options?
    '<div><small>'+esc(f.label)+'</small><div class="choices">'+f.options.map((o,i)=>
      button('set-'+f.key+'-'+i,esc(o),values[f.key]===i)).join('')+'</div></div>':
    slider(f.key,esc(f.label),f.min,f.max,values[f.key],f.step)).join('')
}
function choose(sim,values,key){
  const [verb,name,index]=key.split('-')
  const f=sim.fields.find(f=>f.key===name)
  if(verb!=='set'||!f?.options?.[index])return false
  values[name]=+index
  return true
}
const brief=scene=>scene.facts?scene.name+' '+scene.facts:scene.name
export function appliedPreview(root,tell,n){
  const sim=sims[n.lab],values={...sim.start}
  const scene=sim.cases[0]
  function draw(shown=false){
    const r=sim.run(values,scene)
    root.querySelector('.plot').innerHTML=diagram(r,shown)
    const met=r.checks.filter(c=>c[0]).length
    tell(shown?r.note+' — '+met+' of '+r.checks.length+' checks met':'Predict which stages pass, then run the check.')
  }
  function render(){
    root.innerHTML='<div class="instrument stack"><small>'+esc(brief(scene))+'</small><div class="plot"></div>'+
      controls(sim,values)+button('reveal','Run check')+'</div>'
    draw()
  }
  root.onclick=e=>{
    const key=e.target.closest('[data-act]')?.dataset.act
    if(key==='reveal')draw(true)
    else if(key&&choose(sim,values,key)){
      render()
      root.querySelector('[data-act="'+key+'"]')?.focus({preventScroll:true})
    }
  }
  root.oninput=e=>{
    const name=e.target.dataset.field
    if(!name)return
    values[name]=+e.target.value
    e.target.nextElementSibling.textContent=e.target.value
    draw()
  }
  render()
}
export function practiceApplied(ui,n){
  const sim=sims[n.lab]
  // Tests pin a variant. Learners get one at random each time the lab opens.
  const cases=casesFor(n.lab,globalThis.SKILLGRID_VARIANT??Math.floor(Math.random()*VARIANTS))
  let round=0,values,edited=false
  const run=()=>sim.run(values,cases[round])
  const readout=(r,hint='')=>esc(r.note)+(hint?'<br>'+esc(hint):'')
  const waiting='Predict which stages pass, then run the check.'
  function draw(){
    const r=run()
    ui.html('<div class="scenario">Case '+(round+1)+' / '+cases.length+' · '+esc(brief(cases[round]))+'</div>'+
      '<div class="applied-view">'+diagram(r,false)+'</div>'+controls(sim,values)+output(waiting)+
      '<button type="button" class="primary" data-act="check">Run check</button>')
  }
  function begin(){values={...sim.start};edited=false;draw()}
  ui.change=(key,value)=>{
    if(round>=cases.length)return
    values[key]=value;edited=true
    ui.find('.applied-view').innerHTML=diagram(run(),false)
    ui.show(waiting)
  }
  ui.act=key=>{
    if(round>=cases.length)return
    if(choose(sim,values,key)){edited=true;draw();return}
    if(key!=='check')return
    const r=run(),failed=r.checks.filter(c=>!c[0])
    if(!edited||failed.length){
      const hint=failed.length?failed.length+' to fix. '+failed[0][2]:'Change a control first.'
      ui.find('.applied-view').innerHTML=diagram(r,true)
      ui.show(readout(r,hint))
      ui.retry?.(key)
      return
    }
    if(++round<cases.length){begin();ui.reward?.('.scenario',round);return}
    ui.html('<div class="readout correct">'+diagram(r,true)+readout(r,'Both cases pass.')+'</div>')
    ui.pass()
  }
  begin()
}
