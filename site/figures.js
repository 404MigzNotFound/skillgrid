import {traffic,transmission,orderBook} from './live.js'
import {icon} from './art.js'
import {escapeText as esc} from './widgets.js'
import {stack} from './stack.js'
import {candles,neuron,subnet,sma,closes,risk,backtest,attention} from './core.js'
import {usePart} from './parts.js'

const property=[
  ['Confidentiality','Keep data private','A private transcript becomes visible to a stranger.'],
  ['Integrity','Prevent tampering','A record changes without authorization.'],
  ['Availability','Keep services online','A student can no longer reach the portal.']
]
const osi=[
  ['Application','HTTP starts a request.'],['Presentation','Represent the message in an agreed format.'],
  ['Session','Coordinate the conversation.'],['Transport','TCP handles ordered delivery.'],
  ['Network','An IP address identifies the destination.'],['Data link','A frame carries the packet over one link.'],
  ['Physical','The bits travel as electrical, radio or optical signals.']
]
function layers(root,tell,network){
  const labels=network?osi:property
  root.innerHTML=stack(labels,network)
  const buttons=[...root.querySelectorAll('[data-layer]')]
  const plates=[...root.querySelectorAll('[data-plate]')]
  tell(network?'Select a layer to follow the message.':'Toggle a layer to see what happens when it fails.')
  function choose(i){
    const enabled=buttons[i].getAttribute('aria-pressed')==='true'
    for(const [k,b] of buttons.entries()){
      if(!network&&i!==k)continue
      const active=network?i===k:!enabled
      b.setAttribute('aria-pressed',String(active))
      root.querySelector(`[data-plate="${k}"] .plate`).classList.toggle('off',!active)
    }
    if(!network)tell(enabled?labels[i][2]:labels[i][0]+' restored. '+labels[i][1]+'.')
  }
  const route=network?transmission(root,i=>{
    choose(i)
    // Keep motion out of the screen-reader live region.
    root.querySelector('.stack-scene').dataset.level=7-i
  }):traffic(root,buttons)
  const activate=i=>{
    if(!network)choose(i)
    route(i)
    if(network)tell(labels[i][1])
  }
  buttons.forEach((b,i)=>b.onclick=()=>activate(i))
  plates.forEach(g=>g.onclick=()=>activate(+g.dataset.plate))
}
function range(label,min,max,value,step=1){
  return `<label class="dial">${esc(label)}<input type="range" min="${min}" max="${max}" value="${value}" step="${step}"><output>${value}</output></label>`
}
function controls(root,render){
  const inputs=[...root.querySelectorAll('input')]
  const update=()=>{
    for(const el of inputs)el.nextElementSibling.textContent=el.value
    render(...inputs.map(el=>+el.value))
  }
  inputs.forEach(el=>el.oninput=update)
  update()
}
// Scrub the plot itself. A native range gives identical control to keyboard users.
function scrub(field,el,start=0,end=1){
  const set=e=>{
    const box=field.getBoundingClientRect()
    const ratio=((e.clientX-box.left)/box.width-start)/(end-start)
    el.value=+el.min+ratio*(el.max-el.min)
    el.dispatchEvent(new Event('input',{bubbles:true}))
  }
  field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);set(e)}
  field.onpointermove=e=>{if(field.hasPointerCapture(e.pointerId))set(e)}
}
function market(root,tell){
  const bars=candles()
  root.innerHTML=`<div class="instrument"><div class="ticker"></div><div class="plot"></div>
    ${range('Candle',1,bars.length,9)}</div>`
  const plot=root.querySelector('.plot')
  const x=i=>35+(i+.5)*492/bars.length,y=v=>18+10*(108-v)
  const width=13
  scrub(plot,root.querySelector('input'),x(0)/570,x(bars.length-1)/570)
  controls(root,k=>{
    const bar=bars[k-1]
    root.querySelector('.ticker').textContent=`Open ${bar.o}   High ${bar.h}   Low ${bar.l}   Close ${bar.c}`
    plot.innerHTML=`<svg viewBox="0 0 570 216" aria-hidden="true">
      ${[92,96,100,104,108].map(v=>`<path d="M35 ${y(v)}H530" stroke="#ac9d88" stroke-dasharray="4 5"/><text x="0" y="${y(v)+5}">${v}</text>`).join('')}
      <rect x="${x(k-1)-width}" y="4" width="${width*2}" height="206" fill="var(--accent)" opacity=".1"/>
      ${bars.map(({c,o,h,l},i)=>{
        const color=c>=o?'var(--bright)':'#a64028'
        return `<g stroke="${color}" stroke-width="2">
          <path d="M${x(i)} ${y(h)}V${y(l)}"/><rect x="${x(i)-width/2}" y="${y(Math.max(c,o))}" width="${width}" height="${Math.max(1,Math.abs(c-o)*10)}" fill="${o>c?'#fff9ed':color}"/></g>`
      }).join('')}
      </svg>`
    tell('Scrub to compare candles. This one closed '+(bar.c>bar.o?'above':'below')+' its open.')
  })
}
function model(root,tell,neural){
  root.innerHTML=`<div class="instrument"><div class="plot"></div>${range('Weight a',-4,4,1)}${range('Weight b',-4,4,2)}</div>`
  const plot=root.querySelector('.plot')
  const circle=(x,y,v,r=26)=>`<circle cx="${x}" cy="${y}" r="${r+6}" stroke="var(--accent)" stroke-opacity=".22" fill="none"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff9ed" stroke="var(--bright)"/><text x="${x}" y="${y+7}" text-anchor="middle">${v}</text>`
  scrub(plot,root.querySelector('input'))
  controls(root,(a,b)=>{
    const inputs=neural?[1,.5]:[2,3],sum=a*inputs[0]+b*inputs[1]
    const sigmoid=neuron(sum,0,0)
    const curve=Array.from({length:101},(_,i)=>[370+i*1.8,186-142*neuron(i*.12-6,0,0)].join(',')).join(' ')
    plot.innerHTML=`<svg viewBox="0 0 570 225" aria-hidden="true" style="font-size:20px">
      ${[a,b].map((v,i)=>{
        const y=i?173:51,d=`M58 ${y}C167 ${y} 164 112 272 112`
        return `<path d="${d}" fill="none" stroke="${v<0?'#3b9094':'var(--accent)'}" stroke-width="${1.8+Math.abs(v)*2}" opacity=".7"/>
        ${v?`<path class="synapse" style="--speed:${2.15/(.5+Math.abs(v))}s;--peak:${2+Math.abs(v)*1.35}" d="${d}" stroke="${v<0?'#227c88':'#b3662c'}" stroke-dasharray="9 43" stroke-linecap="round" fill="none"/>`:''}
        ${circle(58,y,inputs[i])}<text x="149" y="${i?190:44}">× ${v}</text>`
      }).join('')}
      <path class="synapse" style="--speed:${2/(1+Math.abs(sum)*.22)}s;--peak:4" d="M272 112H${neural?370:490}" stroke="var(--accent)" stroke-width="2" stroke-dasharray="6 5"/>
      ${circle(272,112,'Σ',34)}
      ${neural?`<path d="M370 112H550 M460 24V200" stroke="#53575d"/><polyline points="${curve}" fill="none" stroke="var(--bright)" stroke-width="3"/>
        <circle cx="${460+sum*15}" cy="${186-142*sigmoid}" r="8" fill="#573c27"/>`:
        circle(490,112,sum,48)+`<text x="490" y="196" text-anchor="middle">Score</text>`}
      </svg>`
    tell(`${inputs[0]} × (${a}) + ${inputs[1]} × (${b}) = ${sum}`+(neural?' · Sigmoid '+sigmoid.toFixed(3):' · Drag a weight to change the score.'))
  })
}
function tuner(root,tell,n,simulations){
  const [fields,calculate]=simulations[n.lab]
  root.innerHTML=`<div class="instrument tuner"><div class="wave"></div><div class="meters"></div>${fields.map(v=>range(...v)).join('')}</div>`
  const wave=root.querySelector('.wave'),display=root.querySelector('.meters')
  wave.onpointerdown=e=>{
    const inputs=root.querySelectorAll('input')
    const box=wave.getBoundingClientRect()
    const f=(e.clientX-box.left)/box.width*inputs.length
    const el=inputs[Math.min(inputs.length-1,Math.max(0,Math.floor(f)))]
    el.value=+el.min+(f-Math.floor(f))*(el.max-el.min)
    el.dispatchEvent(new Event('input',{bubbles:true}))
  }
  controls(root,(...values)=>{
    const [chart,info]=calculate(...values)
    wave.innerHTML=`<svg viewBox="0 0 500 32" aria-hidden="true">${values.map((v,i)=>{
      const [,lo,hi]=fields[i],w=500/fields.length,pos=(w-22)*(v-lo)/(hi-lo)
      return `<g transform="translate(${w*i+11} 0)"><path d="M0 16h${w-22}" stroke="#51565b" stroke-width="10" stroke-dasharray="2 4"/>
        <path d="M0 16h${pos}" stroke="var(--accent)" stroke-width="10" stroke-dasharray="2 4"/><path d="M${pos} 4v24" stroke="white" stroke-width="3"/></g>`
    }).join('')}</svg>`
    display.innerHTML=chart
    tell(info.replace(/<br>/g,' · '))
  })
}
function packets(root,tell,n){
  const firewall=n.lab==='firewall'
  const labels=firewall?['Client','Firewall','Server']:n.route
  const notes=n.lab==='handshake'?['Client requests a connection.','Server acknowledges the request and synchronizes.','Client confirms. The connection is open.']:
    ['Your laptop sends the request.','Routers forward the packet toward the server.','The server receives the request.']
  root.innerHTML=`<div class="instrument"><div class="plot"></div>${range('Packet',0,100,25)}
    ${firewall?'<button class="chip" data-rule aria-pressed="true">Allow HTTPS</button>':''}</div>`
  const plot=root.querySelector('.plot'),field=root.querySelector('input'),rule=root.querySelector('[data-rule]')
  scrub(plot,field,.1,.9)
  if(rule)rule.onclick=()=>{
    const on=rule.getAttribute('aria-pressed')!=='true'
    rule.setAttribute('aria-pressed',String(on))
    rule.textContent=on?'Allow HTTPS':'Block HTTPS'
    field.oninput()
  }
  controls(root,v=>{
    const closed=rule?.getAttribute('aria-pressed')==='false'
    const pos=closed?Math.min(v,40):v
    const focus=Math.round(pos/50)
    plot.innerHTML=`<svg viewBox="0 0 550 180" aria-hidden="true">
      <path d="M55 78H495" stroke="#57606a" stroke-dasharray="5 6" stroke-width="2"/>
      <path class="signal" d="M55 78h${pos*4.4}" stroke="var(--accent)" stroke-dasharray="9 5" stroke-width="4"/>
      ${labels.map((l,i)=>`<g transform="translate(${55+220*i} 78)">
        <circle r="39" fill="#37534e" stroke="${focus===i?'var(--accent)':'#545e67'}" stroke-width="3"/>
        <g transform="translate(-16 -16)" color="white">${icon(['terminal',firewall?'shield':'network','layers'][i],32)}</g>
        <text y="75" font-size="17" text-anchor="middle">${esc(l)}</text></g>`).join('')}
      <path class="datagram" stroke="${closed?'#ad3722':'var(--bright)'}" pathLength="100" d="M55 52H${closed?230:495}" stroke-width="6"/>
      <rect x="${46+pos*4.4}" y="43" width="18" height="18" rx="3" fill="var(--bright)" stroke="white"/></svg>`
    tell(firewall?(closed&&v>=40?'Blocked at the firewall.':closed?'Move the packet toward the closed port.':'HTTPS can pass through the firewall.'):notes[focus])
  })
}
function address(root,tell){
  root.innerHTML=`<div class="instrument"><div class="ticker">192.168.10.74</div><div class="plot"></div>${range('Prefix /',0,32,24)}</div>`
  const plot=root.querySelector('.plot')
  scrub(plot,root.querySelector('input'))
  controls(root,bits=>{
    const s=subnet('192.168.10.74',bits)
    plot.innerHTML=`<svg viewBox="0 0 512 112" aria-hidden="true">${Array.from({length:32},(_,i)=>
      `<rect class="bit-cell" style="animation-delay:${-3+i*.086}s" x="${i*16+1}" y="18" width="12" height="56" rx="3" fill="${i<bits?'var(--accent)':'#51575e'}"/>`).join('')}
      <text x="4" y="98">${bits} network bits</text><text x="508" y="98" text-anchor="end">${32-bits} host bits</text></svg>`
    tell(`${s.network}/${bits} · ${s.hosts.toLocaleString()} usable hosts`)
  })
}

// A decision routes a real drill record to a category. No preview writes to the journal.
function decision(root,tell,n){
  const d=n.drill,cases=d.rounds||d.items
  let current=0
  function draw(){
    const row=cases[current],options=row.choices||d.options
    root.innerHTML=`<div class="decisions"><strong class="drag-card">${esc(row.question||row.prompt)}</strong>
      <svg viewBox="0 0 500 56" preserveAspectRatio="none" aria-hidden="true">${options.map((_,k)=>{
        const x=500*(k+.5)/options.length
        return `<path class="decision-wire" style="animation-delay:${k*-.28}s" d="M250 0C250 36 ${x} 14 ${x} 55" fill="none" stroke="currentColor" stroke-dasharray="5 4" stroke-width="2"/>`
      }).join('')}</svg><div class="bins">${options.map((t,i)=>`<button class="chip" data-tilt data-bin="${i}">${esc(t)}</button>`).join('')}</div>
      <button class="another" data-next>Next example ${icon('right',15)}</button></div>`
    tell('Drag the card onto a match, or tap a destination.')
    const paths=root.querySelectorAll('.decision-wire')
    const bins=root.querySelectorAll('[data-bin]')
    const card=root.querySelector('.drag-card')
    card.onpointerdown=e=>{
      if(e.button)return
      card.setPointerCapture(e.pointerId)
      // The shared drag feedback controller owns the visual transform.
      const reset=()=>{card.onpointerup=card.onpointercancel=card.onlostpointercapture=null}
      card.onpointercancel=card.onlostpointercapture=reset
      card.onpointerup=m=>{
        if(m.pointerId!==e.pointerId)return
        const target=Array.from(bins).find(el=>{
          const r=el.getBoundingClientRect()
          return m.clientX>=r.left&&m.clientX<=r.right&&m.clientY>=r.top&&m.clientY<=r.bottom
        })
        reset();target?.click()
      }
    }
    bins.forEach((b,i)=>b.onclick=()=>{
      bins.forEach((v,j)=>{
        v.classList.toggle('active',i===j)
        paths[j].classList.toggle('signal',i===j)
        paths[j].style.stroke=i===j?(i===row.answer?'var(--bright)':'#a93620'):''
      })
      if(i===row.answer)rewardChoice(b)
      else retry(b)
      tell((i===row.answer?'Correct. ':'Try again. ')+(row.why||row.explanation))
    })
    root.querySelector('[data-next]').onclick=()=>{current=(current+1)%cases.length;draw()}
  }
  draw()
}
function strategy(root,tell,lab){
  const stops=lab==='risk',spread=lab==='book'
  const dials=spread?range('Bid $',95,100,99)+range('Ask $',100,105,101):
    stops?range('Stop $',92,99,96)+range('Target $',101,110,104):
    range('SMA window',2,10,4)+(lab==='backtest'?range('Fee $',0,2,0,.25):'')
  root.innerHTML=`<div class="instrument"><div class="plot"></div>${dials}</div>`
  const plot=root.querySelector('.plot')
  scrub(plot,root.querySelector('input'))
  const x=i=>25+i*27,y=v=>190-(v-90)*8
  const points=series=>series.map((v,i)=>v===null?'':x(i)+','+y(v)).join(' ')
  controls(root,(a,b)=>{
    let marks
    if(spread){
      const at=v=>285+(v-100)*44
      marks=`<rect x="${at(a)}" y="38" width="${at(b)-at(a)}" height="140" fill="var(--tint)"/>
        <path d="M24 107H546" stroke="#57646b" stroke-dasharray="3 4"/>
        ${[a,b].map((v,i)=>`<path d="M${at(v)} 42V178" stroke="var(--accent)" stroke-width="3"/>
          <text x="${at(v)}" y="${i?201:28}" text-anchor="middle">${i?'Ask':'Bid'} $${v}</text>`).join('')}`
      tell(`Spread $${b-a} · Buying two units at the ask and selling at the bid costs $${2*(b-a)}.`)
    }else{
      marks=`<polyline points="${points(closes)}" stroke="#75877e" stroke-width="2.5" fill="none"/>`
      if(stops){
        marks+=[a,100,b].map((v,i)=>`<path d="M25 ${y(v)}H545" stroke="var(--bright)" stroke-width="2" stroke-dasharray="5 5"/>
          <text x="24" y="${y(v)-5}">${['Stop','Entry','Target'][i]} $${v}</text>`).join('')
        const r=risk(a,b,10)
        tell(`10 units · Risk $${r.loss} · Reward $${r.gain} · Reward / risk ${r.ratio.toFixed(2)}`)
      }else{
        const avg=sma(closes,a)
        marks+=`<polyline points="${points(avg)}" stroke="var(--bright)" stroke-width="4" fill="none"/>`
        const r=backtest(a,b||0)
        tell(lab==='average'?`Last close $100 · ${a}-bar average $${avg.at(-1).toFixed(2)}. Try a shorter window.`:
          `${r.count} simulated trades · Net $${r.pnl.toFixed(2)} · Fees $${(r.count*b).toFixed(2)}`)
      }
    }
    plot.innerHTML=`<svg viewBox="0 0 570 220" style="font-size:18px" aria-hidden="true">${marks}</svg>`
  })
}
function dataLab(root,tell,lab){
  const tokens=['Read','the','note','then','read','again']
  const dials={
    attention:range('Token',1,tokens.length,5),fit:range('Slope',0,3,1,.1)+range('Bias',-1,3,1),
    python:range('Multiplier',.1,2,1,.1)
  }
  root.innerHTML=`<div class="instrument"><div class="plot"></div>${dials[lab]}</div>`
  const plot=root.querySelector('.plot')
  scrub(plot,root.querySelector('input'))
  controls(root,(v,b)=>{
    let marks
    if(lab==='fit'){
      const y=x=>194-(x*v+b)*15
      const errors=[1,2,3].map(x=>x*2+1-(x*v+b))
      marks=`<path d="M45 10V194H530" stroke="#615d4c" fill="none"/><path d="M45 ${y(0)}L525 ${y(4)}" stroke="var(--accent)" stroke-width="3"/>`
      marks+=errors.map((err,i)=>{
        const x=165+i*120,actual=194-15*(3+2*i)
        return `<path d="M${x} ${actual}v${err*15}" stroke="#947e65" stroke-width="2" stroke-dasharray="4 5"/><circle cx="${x}" cy="${actual}" r="7" fill="#573c27"/>`
      }).join('')
      tell(`y = ${v}x + (${b}) · Mean squared error ${(errors.reduce((s,e)=>s+e*e,0)/3).toFixed(2)}`)
    }else{
      const focus=lab==='attention'
      const values=focus?attention(tokens,v-1):[0,5*v,10*v]
      marks=values.map((num,i)=>{
        const x=(i+.5)*570/values.length,h=focus?num*140:num*7
        return `<g transform="translate(${x} 165)"><rect x="-25" y="${-h}" width="50" height="${h}" rx="4" fill="var(--accent)"/>
          <text text-anchor="middle" y="${-h-8}">${focus?Math.round(num*100)+'%':Number(num.toFixed(1))}</text>
          <text text-anchor="middle" y="32" fill="${focus&&i===v-1?'var(--bright)':'#504c44'}">${focus?tokens[i]:[0,5,10][i]+' × '+v}</text></g>`
      }).join('')
      tell(focus?`Token ${v} · “${tokens[v-1]}” weights earlier matches and nearby tokens. Future tokens are masked.`:
        `[x * ${v} for x in [0, 5, 10]] → [${values.map(z=>Number(z.toFixed(1))).join(', ')}]`)
    }
    plot.innerHTML=`<svg viewBox="0 0 570 220" style="font-size:19px" aria-hidden="true">${marks}</svg>`
  })
}

// Toggle choices and see which parts of the plan meet the scenario requirements.
function checklist(root,tell,n){
  const {options,correct,reason}=n.drill
  root.innerHTML=`<div class="instrument checklist"><svg viewBox="0 0 500 64" aria-hidden="true">
    ${options.map((_,i)=>`<g transform="translate(${i*100+50} 30)">
      <circle data-link="${i}" r="23" stroke="currentColor" fill="var(--panel)" stroke-width="3"/>
      <text fill="currentColor" y="6" font-size="18" text-anchor="middle">${i+1}</text></g>`).join('')}</svg>
    ${options.map((label,i)=>`<button data-tilt aria-pressed="false" data-option="${i}"><b>${i+1}</b>${esc(label)}</button>`).join('')}</div>`
  for(const point of root.querySelectorAll('[data-link]')){
    point.parentElement.onclick=()=>root.querySelector('[data-option="'+point.dataset.link+'"]').click()
  }
  const picked=new Set()
  tell(`Select ${correct.length} actions to build a plan.`)
  root.querySelectorAll('[data-option]').forEach((b,i)=>{
    b.onclick=()=>{
      if(picked.has(i))picked.delete(i)
      else picked.add(i)
      b.setAttribute('aria-pressed',String(picked.has(i)))
      root.querySelectorAll('g')[i].style.color=picked.has(i)?correct.includes(i)?'var(--bright)':'#a93620':''
      const good=correct.filter(k=>picked.has(k)).length
      if(picked.has(i)&&!correct.includes(i)){retry(b);tell('Try again. '+reason);return}
      if(picked.has(i))rewardChoice(b)
      tell(good===correct.length&&picked.size===good?reason:`${good} of ${correct.length} actions match · ${picked.size-good} to reconsider`)
    }
  })
}
function route(root,tell,n){
  const notes={
    shell:['pwd → /home/student','ls → brief.txt   notes.txt','cat brief.txt → Preserve the log files for the incident team.'],
    vault:['Choose a long, unique passphrase.','A different salt per account keeps identical inputs from sharing the same stored hash.','Store the salt and the password hash for later verification.'],
    query:['Start with a fixed lookup template.','Bind the contact name as data.','The matching contact record is returned.'],
    scope:['Read-only review from 09:00 to 11:00.','Stay inside the approved training app.','Share the findings privately with its owner.'],
    soc:['09:04 · Mira reports an unexpected session.','Match both Mira and session S8 in the records.','Hand off the matching events and times.'],
    routing:['The local frame carries a packet to the router.','Compare matching prefixes for 10.2.4.8.','A matching /24 is more specific than a matching /8.'],
    webflow:['DNS returns a demo address for learn.example.','TCP connects. TLS authenticates the server.','The browser sends its request. A 200 response returns the page.'],
    agent:['Find a slot that works for Ana and Jo.','Calendar lookup · Wednesday at 11 is free for both.','Keep the draft pending until a person approves that exact slot.'],
    prompts:['Extract the weekday and time.','Use only the meeting note. Missing fields stay unknown.','Return weekday and time as JSON.']
  }[n.lab]||[...n.points,n.example]
  const d=n.drill
  const steps=d?.kind==='order'?d.steps:n.route.map((v,i)=>[v,notes[i]])
  root.innerHTML=`<div class="trace"><svg viewBox="0 0 500 106" aria-hidden="true">
    <path d="M40 54H460" stroke="#51575c" stroke-width="2" stroke-dasharray="4 5"/>
    <path class="signal" d="M40 54H460" stroke="var(--accent)" stroke-width="3" stroke-dasharray="5 9"/>
    <g class="probe"><circle r="37" fill="#fff9ed" stroke="var(--accent)" stroke-width="2"/><circle r="46" stroke="var(--accent)" fill="none" stroke-opacity=".4"/>
    <g transform="translate(-17 -17)" color="var(--bright)">${icon(n.icon,34)}</g></g></svg>
    <div>${steps.map(([label],i)=>`<button data-stop="${i}"><b>${i+1}</b>${esc(label)}</button>`).join('')}</div>
    ${range('Step',1,steps.length,1)}</div>`
  const field=root.querySelector('input'),buttons=root.querySelectorAll('[data-stop]')
  buttons.forEach((b,i)=>b.onclick=()=>{field.value=i+1;field.oninput()})
  scrub(root.querySelector('svg'),field,.1,.9)
  controls(root,i=>{
    root.querySelector('.probe').setAttribute('transform',`translate(${50+(i-1)*400/(steps.length-1)} 54)`)
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i-1)))
    tell(steps[i-1][1])
  })
}
import {explore,arrange} from './explorers.js'
import {workshop} from './workshops.js'
import {correct as rewardChoice,retry} from './game.js'
export function mountFigure(shell,n,after){
  const kind=n.drill?.kind
  const specialized=['music','tune','experiment','applied'].includes(kind)
  usePart(specialized?kind:null,shell.querySelector('.figure'),part=>{
    setupFigure(shell,n,part)
    after?.()
  })
}
function setupFigure(shell,n,part){
  const root=shell.querySelector('.figure'),output=shell.querySelector('.caption span')
  const tell=t=>{if(output.textContent!==t)output.textContent=t}
  root.dataset.sim=n.lab
  root.dataset.kind=n.drill?.kind||'explore'
  function reset(){
    if(n.drill?.kind==='experiment')part.playground(root,tell,n)
    else if(n.drill?.kind==='applied')part.appliedPreview(root,tell,n)
    else if(n.drill?.kind==='workshop')workshop(root,tell,n)
    else if(n.drill?.kind==='music'){
      if(root.resetStudio)root.resetStudio()
      else part.mountStudio(root,tell,n)
    }else if(explore(root,tell,n))return
    else if(n.drill?.kind==='order')arrange(root,tell,n)
    else if(['cia','osi'].includes(n.lab))layers(root,tell,n.lab==='osi')
    else if(n.lab==='orders')orderBook(root,tell,range)
    else if(n.lab==='candles')market(root,tell)
    else if(['dot','neural'].includes(n.lab))model(root,tell,n.lab==='neural')
    else if(['handshake','journey','firewall'].includes(n.lab))packets(root,tell,n)
    else if(n.lab==='subnet')address(root,tell)
    else if(n.drill?.kind==='tune')tuner(root,tell,n,part.simulations)
    else if(['sort','case'].includes(n.drill?.kind))decision(root,tell,n)
    else if(['book','average','risk','backtest'].includes(n.lab))strategy(root,tell,n.lab)
    else if(['attention','fit','python'].includes(n.lab))dataLab(root,tell,n.lab)
    else if(n.drill?.kind==='select')checklist(root,tell,n)
    else route(root,tell,n)
  }
  shell.querySelector('[data-reset-figure]').onclick=reset
  reset()
}
