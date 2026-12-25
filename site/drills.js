import { button,output,sequence,checklist,escapeText } from './widgets.js'
function rounds(ui,d){
  const cases=d.kind==='case'
  const items=cases?d.rounds:d.items
  let i=0,solved=false
  function show(){
    const stage=items[i]
    const labels=cases?stage.choices:d.options
    const progress=items.map((_,k)=>`<i class="${k<i?'passed':k!==i?'':solved?'passed scored':'now'}"></i>`).join('')
    ui.html(`<div class="rounds ${solved?'answered':i?'dealt':''}">${progress}</div>
      <small>${cases?'Decision':'Card'} ${i+1} of ${items.length}</small>
      <div class="scenario">${stage.question||stage.prompt}</div>
      <div class="${cases?'stack':'choices'}">${labels.map((label,k)=>solved?`<button class="chip ${k===stage.answer?'active correct':''}" disabled>${label}</button>`:button(k,label)).join('')}</div>
      ${output(solved?`<b>Correct.</b> ${stage.explanation||stage.why}`:'Choose the best match.')}
      ${solved&&i+1<items.length?button('next',cases?'Next decision →':'Next card →'):''}`)
  }
  ui.act=k=>{
    if(solved){
      if(k==='next' && i+1<items.length){i++;solved=false;show()}
      return
    }
    const stage=items[i]
    if(+k!==stage.answer){
      ui.show('Try again. '+(stage.explanation||stage.why))
      ui.retry?.(k)
      return
    }
    solved=true;show()
    if(i===items.length-1)ui.pass()
    else ui.reward?.('.correct',i)
  }
  show()
}
function promptLab(ui){
  const pieces=[
    ['Task','Extract meeting details','Name the extraction task.'],
    ['Context','Use only this note','Identify the source of truth.'],
    ['Format','Return weekday and time as JSON','Specify a machine-readable schema.'],
    ['Fallback','Use unknown for missing fields','Handle missing evidence without guessing.']
  ]
  const notes=['Meet Friday','Meet Tuesday at 09:30','Meet at 14:15']
  const chosen=new Set()
  let index=0
  function draw(test=false){
    const note=notes[index]
    const weekday=note.match(/Friday|Tuesday/)?.[0]
    const time=note.match(/\d{2}:\d{2}/)?.[0]
    const missing=pieces.find((_,i)=>!chosen.has(i))
    const result=JSON.stringify({weekday:weekday||'unknown',time:time||'unknown'})
    const gap=!weekday||!time
    let feedback='Choose instructions, then test your prompt.'
    if(test)feedback=missing?missing[2]:escapeText(result)+(gap?'':'<br>Now try a note with missing evidence.')
    ui.html('<div class="scenario">Note · '+note+'</div>'+button('note','Change note')+
      '<div class="stack">'+pieces.map(([,s],i)=>button(i,(chosen.has(i)?'✓ ':'')+s,chosen.has(i))).join('')+'</div>'+
      '<div class="matrix rubric">'+pieces.map(([label],i)=>'<div class="'+(chosen.has(i)?'met':'')+'">'+label+'<b>'+(chosen.has(i)?1:0)+'/1</b></div>').join('')+'</div>'+
      button('run','Test prompt')+output(feedback))
    if(test&&!missing&&gap)ui.pass()
    else if(test&&missing)ui.retry?.('run')
  }
  ui.act=k=>{
    if(k==='note')index=(index+1)%notes.length
    else if(k!=='run'){if(chosen.has(+k))chosen.delete(+k);else chosen.add(+k)}
    draw(k==='run')
  }
  draw()
}
export function drill(n){
  const d=n.drill
  if(d.policy)return ui=>policyLab(ui,d)
  switch(d.kind){
    case 'prompt': return promptLab
    case 'sort':
    case 'case': return ui=>rounds(ui,d)
    case 'select': return ui=>checklist(ui,`Choose ${d.correct.length} options.`,d.options,d.correct,'Check selection',d.reason)
    case 'order': return ui=>{
      const order=d.steps.length===4?[2,0,3,1]:[2,4,1,0,3]
      sequence(ui,order.map(i=>d.steps[i][0]),d.steps.map((_,i)=>order.indexOf(i)),d.steps.map(s=>s[1]))
    }
    default:throw Error('Missing exercise '+n.id)
  }
}

// Validate the complete effective access matrix, including denied probes.
// Fixing an exposure must not take a legitimate capability away.
function policyLab(ui,d){
  const active=new Set(d.items.map((_,i)=>i))
  function draw(){
    const checks=d.items.map((row,i)=>active.has(i)===(row.answer===0))
    const leaks=d.items.filter((row,i)=>!checks[i]&&active.has(i))
    const blocked=d.items.filter((row,i)=>!checks[i]&&!active.has(i))
    ui.html('<div class="stack">'+d.items.map((row,i)=>
      button(i,(active.has(i)?'✓ '+d.options[0]:d.options[1])+' · '+escapeText(row.prompt),active.has(i))).join('')+
      '</div>'+output('Probe results · '+leaks.length+' excess grants · '+blocked.length+' required grants missing')+
      button('verify','Test policy'))
  }
  ui.act=k=>{
    if(k==='verify'){
      const bad=d.items.findIndex((r,i)=>active.has(i)!==(r.answer===0))
      if(bad>=0){
        ui.show(escapeText(d.items[bad].why))
        ui.retry?.('verify')
      }else{
        ui.html('<div class="readout correct">All access probes match the policy.</div>')
        ui.pass()
      }
    }else if(d.items[k]){
      if(active.has(+k))active.delete(+k)
      else active.add(+k)
      draw()
    }
  }
  draw()
}
