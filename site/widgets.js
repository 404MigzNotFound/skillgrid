import { icon } from './art.js'
const escapeText=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const button=(id,label,active=false)=>`<button type="button" class="chip ${active?'active':''}" data-act="${id}">${label}</button>`
const choices=(items,selected=-1)=>`<div class="choices">${items.map((v,i)=>button(i,v,selected===i)).join('')}</div>`
const slider=(name,label,min,max,value,step=1)=>`<label class="control">${label}<input data-field="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output id="${name}Val">${value}</output></label>`
const field=(name,label,value,max=60)=>`<label class="field">${label}<input type="text" autocomplete="off" spellcheck="false" maxlength="${max}" data-field="${name}" value="${escapeText(value)}"></label>`
function output(html=''){return `<div class="readout" aria-live="polite">${html}</div>`}
function flow(labels,index,visited) {
  const spacing=100/labels.length
  const dot=spacing*(index+.5)
  return `<div class="flow"><svg viewBox="0 0 100 9" aria-hidden="true">
    <path stroke="#a48f70" stroke-dasharray="1.1 1" stroke-width=".5" d="M${spacing/2} 4.5H${100-spacing/2}"/>
    ${labels.map((v,i)=>`<circle cx="${(i+.5)*spacing}" cy="4.5" r="1.7" stroke="currentColor" stroke-width=".45" fill="${visited.has(i)?'currentColor':'#fff9ed'}"/>`).join('')}
    ${index<0?'':`<circle cx="${dot}" cy="4.5" r="3.1" fill="none" stroke="currentColor" stroke-width=".55"/>`}</svg>
    <div style="grid-template-columns:repeat(${labels.length},1fr)">${labels.map((v,i)=>button(i,v,index===i)).join('')}</div></div>`
}
function explorer(ui,labels,notes,sequential=false) {
  let i=-1, hint=''
  const seen=new Set()
  const render=()=>ui.html(flow(labels,i,seen)+output(hint || notes[i] || 'Choose the first stop to begin.'))
  ui.act=k=>{
    const next=+k
    const before=seen.size
    if(sequential && next>seen.size) hint=`Try ${labels[seen.size]} first.`
    else { i=next; seen.add(i); hint='' }
    render()
    if(hint)ui.retry?.(k)
    if(seen.size===labels.length) ui.pass()
    else if(seen.size>before)ui.reward?.('.readout',before)
  }
  render()
}
function sequence(ui,steps,order,results){
  let path=[],msg='Choose the next action.'
  const render=()=>ui.html(`<div class="trail">${path.map(k=>icon('check',15)+steps[k]).join(' → ') || `0 / ${order.length} steps`}</div>`+
    choices(steps)+output(msg)+button('reset','Start over'))
  ui.act=k=>{
    const before=path.length
    if(k==='reset'){ path=[];msg='Choose the next action.' }
    else if(path.length<order.length){
      if(+k===order[path.length]){msg=results[path.length];path.push(+k)}
      else msg='That step is out of order. '+(path.length?results[path.length-1]:'Review the first step above.')
    }
    render()
    if(path.length===order.length) ui.pass()
    else if(path.length>before)ui.reward?.('.trail',before)
    else if(k!=='reset')ui.retry?.(k)
  }
  render()
}
function checklist(ui,intro,items,correct,submit,success){
  const selected=new Set()
  let msg='Select all matching records.'
  const render=()=>ui.html(`<p>${intro}</p><div class="stack">${items.map((s,i)=>button(i,(selected.has(i)?'✓ ':'')+s,selected.has(i))).join('')}</div>`+
    button('submit',submit)+output(msg))
  ui.act=k=>{
    if(k==='submit'){
      const ok=correct.length===selected.size && correct.every(i=>selected.has(i))
      msg=ok?success:'Check each selection against the brief and try again.'
      render()
      if(ok)ui.pass()
      else ui.retry?.(k)
      return
    }
    if(selected.has(+k))selected.delete(+k)
    else selected.add(+k)
    msg=`${selected.size} selected`
    render()
  }
  render()
}
// Each lab owns one root and its event handlers. All user input stays in this view.
function mount(root,setup,pass,reset=()=>{},{correct,retry}={}) {
  const ui={
    setTarget:(type,target,selected,round)=>root.closest('dialog')?.querySelector('.figure')?.guide?.(type,target,selected,round,k=>ui.act(k)),
    reflect:values=>root.closest('dialog')?.querySelector('.figure')?.setExperiment?.(values),
    connect:listener=>{
      const figure=root.closest('dialog')?.querySelector('.figure')
      if(figure)figure.onExperiment=listener
    },
    observe:listener=>{
      const figure=root.closest('dialog')?.querySelector('.figure')
      if(figure)figure.observeLab=listener
    },
    listen:notes=>root.closest('dialog')?.querySelector('.figure')?.listen?.(notes),
    html:markup=>{
      const active=root.ownerDocument.activeElement
      const id=root.contains(active)?active.dataset.act:undefined
      root.innerHTML=markup
      for(const tile of root.querySelectorAll('.choices button,.stack button,.answers button'))tile.dataset.tilt=''
      if(id!==undefined){
        const target=Array.from(root.querySelectorAll('[data-act]')).find(b=>b.dataset.act===id&&!b.disabled)
        const next=root.querySelector('.rounds.answered ~ [data-act="next"]')
        const first=id==='next'&&root.querySelector('.rounds.dealt ~ div [data-act]')
        ;(next||first||target||root.querySelector('[data-act="reset"]'))?.focus({preventScroll:true})
      }
    },
    reward:selector=>correct?.(root.querySelector(selector)),
    // Some drills replace their controls before giving feedback.
    retry:key=>retry?.(root.querySelector(key==null?'form button':`[data-act="${key}"]`)),
    find:s=>root.querySelector(s),
    show:html=>{root.querySelector('.readout').innerHTML=html},
    pass
  }
  root.onclick=e=>{
    const el=e.target.closest('[data-act]')
    if(el&&!el.disabled){
      if(el.dataset.act==='reset')reset()
      ui.act?.(el.dataset.act)
    }
  }
  root.oninput=e=>{
    const {type,value,dataset}=e.target
    if(!dataset.field)return
    const label=ui.find('#'+dataset.field+'Val')
    if(label)label.textContent=value
    ui.change?.(dataset.field,type==='range'?Number(value):value)
  }
  root.onsubmit=e=>{e.preventDefault();ui.submit?.()}
  setup(ui)
}
export { escapeText,button,choices,slider,field,output,flow,explorer,sequence,checklist,mount }
