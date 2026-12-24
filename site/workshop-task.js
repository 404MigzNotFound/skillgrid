import {model,transition,objectives,achieved} from './lab-model.js'
import {escapeText as esc} from './widgets.js'
const names={traffic:'Traffic router',history:'Git tree',tables:'Join explorer',flight:'Projectile range',frames:'Jump debugger',enemy:'Enemy behavior',pipeline:'Release line',ports:'Port mapping',scale:'Replica stress test'}
const title=x=>({commit:'+ Edit',fork:'Branch',advance:'Edit main',resolve:'Keep both edits',fire:'Launch',apply:'Apply load'}[x]||x[0].toUpperCase()+x.slice(1))
export function practiceWorkshop(ui,n){
  const d=n.drill,goals=objectives(d)
  let state=model(d.tool),finished=false,previous=0
  function draw(hint=''){
    const count=achieved(state,goals)
    ui.html(`<div class="readout"><strong>${names[d.tool]} · ${count} / ${goals.length}</strong>
      <div class="checks">${goals.map((g,i)=>`<span class="${i<count?'met':''}">${title(g.key)}</span>`).join('')}</div>
      ${esc(hint||state.report||'Use the sandbox to complete the steps.')}</div>
      <button class="primary" data-act="verify">Check result</button>`)
    if(count>previous&&count<goals.length)ui.reward?.('.readout')
    previous=count
  }
  ui.observe?.(s=>{if(!finished){state=s;draw()}})
  ui.act=k=>{
    if(finished)return
    if(k==='verify'){
      if(achieved(state,goals)!==goals.length){
        const goal=goals[achieved(state,goals)]
        const settings=Object.entries(goal).filter(([k])=>k in state.config).map(([k,v])=>k+' '+v)
        const signal=goal.links?goal.links.replaceAll(':',' → ').replaceAll(',',', '):goal.line?.split(',').join(' → ')
        draw('Try '+title(goal.key)+' · '+(signal?signal+' · ':'')+(settings.join(', ')||'Follow the steps from a reset sandbox.'))
        ui.retry?.('verify');return
      }
      finished=true
      ui.html('<div class="readout correct">'+esc(n.summary)+'</div>')
      ui.pass()
    }else if(k.startsWith('do:')){transition(state,k.slice(3));draw()}
  }
  draw()
}
