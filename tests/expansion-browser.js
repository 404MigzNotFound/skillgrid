import assert from 'node:assert/strict'
import {solve} from './scenarios.js'

// Drive the actual preview and sandbox controls without writing learner progress.
export async function checkExpansion(page,data){
  const samples=data.paths.flatMap(p=>p.nodes.map(n=>({id:n.id,track:p.id,tier:data.levels.indexOf(n.level),lab:n.lab,steps:n.drill?.kind==='workshop'?solve(n):null})))
  const results=await page.evaluate(async samples=>{
    const get=s=>document.querySelector(s)
    const press=s=>{const b=get(s);if(!b)throw Error('Missing '+s);b.click()}
    const ready=async el=>{
      const deadline=performance.now()+8000
      while(el.getAttribute('aria-busy')==='true'){
        if(performance.now()>deadline)throw Error('Lab module did not load')
        await new Promise(requestAnimationFrame)
      }
    }
    press('[data-page=flask]')
    const failures=[]
    let current=''
    for(const n of samples){
      try{
        if(current!==n.track){press('[data-path="'+n.track+'"]');current=n.track}
        press('[data-tier="'+n.tier+'"]')
        press('[data-lab="'+n.id+'"]')
        const root=get('.labcard .figure')
        await ready(root)
        if(!root.querySelector('svg')||!root.querySelector('button,input'))throw Error('No interactive graphic')
        if(root.scrollWidth>root.clientWidth+2)throw Error('Clipped figure '+root.scrollWidth+' > '+root.clientWidth)
        if(root.querySelector('.trace'))throw Error('Generic caption stepper')
        if(n.steps){
          press('[data-quick="'+n.id+'"]')
          await ready(get('dialog #lab'))
          press('#lab [data-act=verify]')
          if(!get('#lab .try-again'))throw Error('Empty solution accepted')
          for(const step of n.steps){
            if(step==='verify'){press('#lab [data-act=verify]');continue}
            const cmd=step.slice(3),[key,v]=cmd.split('=')
            const b=get('dialog [data-cmd="'+cmd+'"]')
            if(b)b.click()
            else if(v==='on'||v==='off'){
              const check=get('dialog [data-cmd^="'+key+'="]')
              if(check?.getAttribute('aria-pressed')!==String(v==='on'))throw Error(cmd)
            }else{
              const input=get('dialog [data-knob="'+key+'"]')
              if(!input)throw Error(cmd)
              input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}))
            }
          }
          if(get('#dialog-title').textContent!=='Mission clear')throw Error('Goal failed')
          press('dialog [data-action=close]')
        }
      }catch(e){
        failures.push(n.id+' '+e.message)
        get('dialog[open] [data-action=close]')?.click()
      }
    }
    press('[data-path=music]')
    press('[data-tier="0"]')
    press('[data-lab="music-1"]')
    await ready(get('.labcard .figure'))
    press('[data-source=fifths]')
    press('[data-key="2"]')
    if(!get('.fifths .hub').textContent.includes('D major'))failures.push('Wheel')
    press('[data-source=rhythm]')
    const meter=get('.beat-grid').parentNode.querySelector('select')
    meter.value='6/8';meter.dispatchEvent(new Event('change',{bubbles:true}))
    press('[data-hit="tom-5"]');press('[data-bar]')
    if(!get('.now-playing')||get('[data-bar]').textContent!=='Stop')failures.push('Beat transport')
    press('[data-bar]');press('[data-blank]')
    if(get('.beat-grid [aria-pressed=true]'))failures.push('Clear beats')
    press('[data-source=ear]')
    press('[data-listen]')
    for(const b of document.querySelectorAll('[data-gap]'))b.click()
    if(!get('.interval-box .hub').textContent.includes('semitones'))failures.push('Ear check')
    press('[data-page=map]');press('[data-path=cyber]')
    return failures
  },samples)
  assert.deepEqual(results,[])
  console.log('PASS all '+samples.length+' preview figures, workshop gates and new music controls')
}
