import { button,output,sequence,checklist } from './widgets.js'
import { simulator } from './simulators.js'
function rounds(ui,d){
  const cases=d.kind==='case'
  const items=cases?d.rounds:d.items
  let i=0,solved=false
  function show(){
    const stage=items[i]
    const labels=cases?stage.choices:d.options
    const progress=items.map((_,k)=>`<i class="${k<i||k===i&&solved?'passed':k===i?'now':''}"></i>`).join('')
    ui.html(`<div class="rounds">${progress}</div>
      <small>${cases?'Decision':'Card'} ${i+1} of ${items.length}</small>
      <div class="scenario">${stage.question||stage.prompt}</div>
      <div class="${cases?'stack':'choices'}">${labels.map((label,k)=>button(k,label,solved&&k===stage.answer)).join('')}</div>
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
      return
    }
    solved=true;show()
    if(i===items.length-1)ui.pass()
  }
  show()
}
function exercise(n){
  const d=n.drill
  switch(d.kind){
    case 'sort':
    case 'case': return ui=>rounds(ui,d)
    case 'tune': return ui=>simulator(ui,n.lab)
    case 'select': return ui=>checklist(ui,`Choose ${d.correct.length} options.`,d.options,d.correct,'Check selection',d.reason)
    case 'order': return ui=>{
      const order=d.steps.length===4?[2,0,3,1]:[2,4,1,0,3]
      sequence(ui,order.map(i=>d.steps[i][0]),d.steps.map((_,i)=>order.indexOf(i)),d.steps.map(s=>s[1]))
    }
    default:throw Error('Missing exercise '+n.id)
  }
}
export { exercise }
