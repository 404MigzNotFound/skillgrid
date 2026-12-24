import {surface,animate,refresh} from './world.js'
import {reduced} from './game.js'
import {candles} from './core.js'

// Each lane terminates at one projected plate. A failed control changes the
// packet trajectories themselves, so overlapping failures remain visible.
export function traffic(root,buttons){
  const panel=root.querySelector('.plates')
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  panel.append(canvas)
  surface(canvas,(c,w,h,t)=>{
    const scale=Math.min(w/372,h/342)
    c.translate(w/2,(h-342*scale)/2)
    c.scale(scale,scale)
    c.lineJoin='round'
    for(let lane=0;lane<3;lane++){
      const y=84+76*lane,active=buttons[lane].getAttribute('aria-pressed')==='true'
      const color=active?'#86ffda':lane===0?'#ffbc66':'#ff615e'
      const sign=lane===1?-1:1
      c.save();c.scale(sign,1);c.translate(0,y)
      c.strokeStyle=color;c.fillStyle=color
      c.globalAlpha=.6
      c.beginPath();c.moveTo(-202,-37);c.lineTo(-138,0);c.lineTo(-75,32);c.stroke()
      if(!active&&lane===0){
        c.beginPath();c.moveTo(-95,18);c.lineTo(-168,-44);c.lineTo(-168,-73);c.stroke()
        c.lineWidth=2;c.strokeRect(-176,-75,16,12)
      }
      const count=active?4:lane===2?11:7
      for(let k=0;k<count;k++){
        const p=(t*(active ? .54:.73)+k/count)%1
        let x=-206+120*p,v=.54*(x+138)
        if(!active&&lane===0){x=-92-76*Math.min(1,1.35*p);v=20-87*p}
        if(!active&&lane===1&&p>.42){v+=6*Math.sin(t*57+k);x+=p*24}
        if(!active&&lane===2){
          x=Math.min(-148,-204+85*p)
          v=.52*(x+139)+Math.pow(Math.max(0,p-.65),2)*700
        }
        c.globalAlpha=.94*Math.min(1,p*9,(1-p)*8)
        c.save();c.translate(x,v);c.rotate((!active&&lane===2?p*1.6:.48))
        c.fillRect(-5,-2,10,4);c.globalAlpha*=.23;c.fillRect(-14,-4,21,8)
        if(!active&&lane===1)c.fillRect(2,-10,6,5)
        c.restore()
      }
      const ping=(t*1.8)%1
      c.globalAlpha=1-ping
      c.beginPath();c.arc(-139,0,4+12*ping,0,Math.PI*2);c.stroke()
      c.restore()
    }
  })
  return ()=>refresh(canvas)
}

// Encapsulation is illustrative. Transport, network and link add the visible
// wrappers. The physical layer transmits the result as bits.
export function transmission(root,select){
  const svg=root.querySelector('.plates svg')
  svg.setAttribute('viewBox','-183 -3 475 360')
  svg.insertAdjacentHTML('beforeend',`<g class="transport" pointer-events="none">
    <path d="M-65 63V298Q-65 318 -44 318H232V239" stroke="#8ab6ff" stroke-dasharray="5 4" fill="none"/>
    <g transform="translate(192 180)" fill="#172b47" stroke="#99c6ff" stroke-width="2">
      <rect width="82" height="57" rx="6"/><path d="M41 57v12m-19 0h38"/><path d="m26 25 11 11 19-19" fill="none"/>
      <text x="41" y="-12" text-anchor="middle" stroke="none" fill="#c1dcff" font-size="18">Host</text>
    </g>
    <g class="capsule"><rect x="-23" y="-14" width="46" height="28" rx="6" fill="#e6f5ff"/>
      <text y="6" text-anchor="middle" fill="#09182d" font-weight="700" font-size="18"></text>
      ${[0,1,2].map(i=>`<rect x="${-27-4*i}" y="${-18-4*i}" width="${54+8*i}" height="${36+8*i}" rx="9" fill="none" stroke="#9aceff" stroke-width="2"/>`).join('')}</g></g>`)
  const pod=svg.querySelector('.capsule'),chip=pod.querySelector('text')
  const wrappers=[...pod.querySelectorAll('rect')].slice(1)
  let phase=0,last=-1
  function draw(){
    const i=Math.min(Math.floor(phase),6)
    if(i!==last){
      select(i)
      chip.textContent='L'+(7-i)
      wrappers.forEach((r,k)=>r.style.display=i>=k+3?'':'none')
      last=i
    }
    const u=Math.max(0,phase-7),p=Math.min(1,u/1.55)
    const x=-65+297*p,y=phase<7?65+30*Math.min(phase,6)+Math.max(0,phase-6)*73:318-78*Math.min(1,Math.max(0,u-1.55)*2)
    pod.setAttribute('transform',`translate(${x} ${y}) scale(${phase>7 ? .75:1})`)
    if(phase>=9.1){
      chip.textContent='RX'
      wrappers.forEach((r,k)=>r.style.display=phase>9.1+(3-k)*.22?'none':'')
    }
  }
  const job=animate(svg,(_,dt)=>{phase=(phase+dt*.95)%10.2;draw()})
  const toggle=document.createElement('button')
  toggle.className='run-toggle'
  const label=()=>{toggle.textContent=job.paused?'Play transfer':'Pause transfer'}
  job.paused=reduced()
  const advance=job.draw
  job.draw=(t,dt)=>{if(!job.paused)advance(t,dt)}
  toggle.onclick=()=>{job.paused=!job.paused;job.manual=!job.paused;label();refresh(svg)}
  root.querySelector('.plates').append(toggle)
  label();draw()
  return i=>{phase=i;last=-1;job.paused=true;job.manual=false;label();draw()}
}

export function orderBook(root,tell,range){
  // The falling tape from the graded lab follows twelve bars of context.
  const bars=candles([100,99,101,102,100,101,103,102,104,103,100,102,101,103,100,99,98,97,99,100,102,104,105,101,100,99])
  const start=12
  let tick=start,side='limit',price=98,speed=1,playing=!reduced(),acc=0,hit=-1
  root.innerHTML=`<div class="instrument market">
    <div class="deck"><button data-run></button><button data-speed>1×</button>
    <button data-order="limit" aria-pressed="true">Buy limit</button><button data-order="stop" aria-pressed="false">Buy stop</button>
    <b></b></div><div class="plot"></div>${range('Order $',96,106,price)}</div>`
  const pick=s=>root.querySelector(s),plot=pick('.plot'),field=pick('input'),run=pick('[data-run]')
  const x=i=>17+i*19,y=v=>15+(108-v)*13
  const glyphs=bars.map(({c,o,h,l},i)=>`<g stroke="${c>=o?'#ffbd47':'#aab6c3'}" stroke-width="2">
    <path d="M${x(i)} ${y(h)}V${y(l)}"/><rect x="${x(i)-5}" y="${y(Math.max(c,o))}" width="10" height="${Math.max(2,Math.abs(c-o)*13)}" fill="${c>=o?'#f59e0b':'#25303a'}"/></g>`)
  function draw(){
    const was=hit
    hit=bars.findIndex(({c},i)=>i>=start&&i<=tick&&(side==='limit'?c<=price:c>=price))
    const now=bars[tick].c
    pick('.deck b').textContent='Ask $'+now
    field.nextElementSibling.textContent=price
    run.textContent=playing?'Pause':'Play'
    plot.innerHTML=`<svg viewBox="0 0 570 210" aria-hidden="true">
      ${[108,105,102,99,96].map(v=>`<path d="M6 ${y(v)}H516" stroke="#38404a" stroke-dasharray="4 5"/><text x="527" y="${y(v)+5}">${v}</text>`).join('')}
      ${glyphs.slice(0,tick+1).join('')}
      <path d="M${x(start)-9} 5V200" stroke="#eee6" stroke-dasharray="2 5"/>
      <path class="laser" stroke="${hit<0?'#ffbd47':'#6af2bf'}" stroke-width="2" d="M5 ${y(price)}H517"/>
      <circle cx="${x(tick)}" cy="${y(now)}" r="5" fill="white"/>
      ${hit<0?'':`<g transform="translate(${x(hit)} ${y(bars[hit].c)})"><circle r="7" fill="#60f8ab"/>
      ${was!==hit?'<circle class="fill-flash" r="12" stroke="#a1ffda" fill="none"/>':''}</g>`}
      </svg>`
    tell(hit>=0?`Simulated buy filled at $${bars[hit].c}. The dotted line marks order placement.`:
      `Waiting for an ask ${side==='limit'?'at or below':'at or above'} $${price}. Drag the price line.`)
  }
  const job=animate(plot,(_,dt)=>{
    if(!playing||!dt)return
    acc+=dt*speed
    if(acc>=.86){acc=0;tick=tick===bars.length-1?start:tick+1;draw()}
  })
  run.onclick=()=>{playing=!playing;job.manual=playing;refresh(plot);draw()}
  pick('[data-speed]').onclick=e=>{speed=speed===4 ? .5:speed*2;e.target.textContent=speed+'×'}
  root.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>{
    side=b.dataset.order;tick=start;acc=0;hit=-1
    field.value=price=side==='limit'?98:103
    for(const el of root.querySelectorAll('[data-order]'))el.setAttribute('aria-pressed',String(el===b))
    draw()
  })
  field.oninput=()=>{price=+field.value;draw()}
  const drag=e=>{
    const svg=plot.firstElementChild
    const coords=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    field.value=Math.round(108-(coords.y-15)/13);field.oninput()
  }
  plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);drag(e)}
  plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))drag(e)}
  draw()
}
