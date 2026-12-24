import {icon} from './art.js'
import {escapeText as esc} from './widgets.js'
import {surface} from './world.js'
import {colors} from './game.js'

// Times belong to this browser and journal epoch. Never mix guest and signed-in runs.
export function records(account,epoch){
  const prefix='skillgrid.arcade.'+(account||'guest')+'.'+epoch+'.'
  function best(id){
    try{
      const ms=Number(localStorage.getItem(prefix+id))
      return Number.isFinite(ms)&&ms>0?ms:null
    }catch{return null}
  }
  return {best,save(id,ms){
    if(best(id)&&best(id)<=ms)return 'Personal best · '+seconds(best(id))
    try{localStorage.setItem(prefix+id,String(ms));return 'New personal best'}
    catch{return 'Local storage unavailable'}
  }}
}
export const seconds=ms=>(ms/1000).toFixed(2)+' s'
export const budget=n=>Math.max(45,n.minutes*10)
export function stopwatch(el,n,expire){
  const limit=budget(n)*1000,start=performance.now()
  let handle,ended=false
  function cancel(){ended=true;clearInterval(handle)}
  function elapsed(){
    const ms=Math.max(1,Math.round(performance.now()-start))
    if(ms>=limit&&!ended){cancel();expire()}
    return ended?null:ms
  }
  function update(){
    if(!el.isConnected)return cancel()
    const ms=elapsed()
    if(ms==null)return
    const left=Math.ceil((limit-ms)/1000)
    el.style.setProperty('--remaining',(100-100*ms/limit)+'%')
    el.classList.toggle('urgent',left<=10)
    el.querySelector('b').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  }
  handle=setInterval(update,100);update()
  return {cancel,elapsed}
}
export function board(path,level,tiers,levels,progress,times,locked){
  const rows=path.nodes.filter(n=>n.level===level)
  return `<section class="arcade" aria-label="${path.title} labs">
    <div class="gallery-head"><div><small>${icon('flask',16)} Practice labs</small>
      <h1>Mission arcade</h1></div>${tiers}</div>
    <p>Play a lab freely or race the clock. Open a quest to earn XP.</p>
    <div class="cartridges">${rows.map((n,i)=>{
      const difficulty=levels.indexOf(n.level)+1,best=times.best(n.id),score=progress.scores[n.id]
      return `<article class="labcard" data-tilt>
        <button class="cover" data-open="${n.id}" aria-label="Open quest · ${esc(n.title)}">
          <canvas aria-hidden="true" data-preview="${n.id}"></canvas>
          <span class="serial">M / ${String(i+1).padStart(2,'0')}</span>
          <span class="stars" aria-label="Difficulty ${difficulty} of 4">${[1,2,3,4].map(k=>icon('star',13,k<=difficulty)).join('')}</span>
          <span class="card-emblem">${icon(n.icon,34)}</span>
          <strong>${esc(n.title)} ${icon('arrow',17)}</strong>
        </button>
        <div class="record"><span>${icon('trophy',15)} ${score==null?'Unscored':score+' / 2 quiz'}</span>
          <span>${icon('clock',15)} ${best?'Best '+seconds(best):budget(n)+'s target'}</span>
        </div>
        <p>${esc(n.summary)}</p>
        <div class="modes"><button data-quick="${n.id}">${icon('play',14,true)} Quick play</button>
          <button data-timed="${n.id}">${icon('timer',16)} Timed</button></div>
        <button class="quest-link" data-open="${n.id}">${locked(n)?'Practice quest':score==null?'Start quest':'Review quest'} ${icon('right',15)}</button>
      </article>`
    }).join('')}</div></section>`
}
export function previews(root,path){
  const ink=colors[path.id]
  for(const [index,el] of root.querySelectorAll('canvas[data-preview]').entries()){
    const n=path.nodes.find(n=>n.id===el.dataset.preview)
    const seed=n.id.split('').reduce((s,v)=>s+v.charCodeAt(0),0)
    let mouse=.5
    el.parentNode.onpointermove=e=>{
      const b=el.getBoundingClientRect()
      mouse=(e.clientX-b.left)/b.width
    }
    surface(el,(c,w,h,time)=>{
      const t=time+seed,mid=h*.47
      c.strokeStyle=c.fillStyle=ink
      c.lineWidth=1.3
      // Small, bounded previews hint at the interaction behind the cover.
      if(n.lab==='cia'||n.lab==='osi'){
        const layers=n.lab==='osi'?7:3
        c.translate(w/2,mid)
        for(let i=0;i<layers;i++){
          const y=(i-(layers-1)*.5)*(layers===3?16:9)
          c.globalAlpha=.21+.55*Math.max(0,Math.cos(t*2-i*1.1+mouse))
          c.beginPath();c.moveTo(-94,y);c.lineTo(0,y-36);c.lineTo(94,y);c.lineTo(0,y+36);c.closePath();c.stroke()
          c.fillRect(-96,y-2,4,4);c.fillRect(92,y-2,4,4)
        }
        return
      }
      if(n.drill?.kind==='select'||n.lab==='python'||n.lab==='shell'){
        c.font='11px "JetBrains Mono", monospace'
        for(let i=0;i<8;i++){
          const x=22+((i*31+seed)%(w*.28)),y=mid+(i-3)*12
          c.globalAlpha=.25+.32*(.5+.5*Math.sin(t*2+i+mouse))
          c.fillText((Math.floor(seed+t+i*7)%256).toString(2).padStart(8,'0'),x,y)
          c.fillRect(w-x-65,y-5,Math.max(4,35+29*Math.cos(t+i)),3)
        }
        return
      }
      if(n.drill?.kind==='tune'||['average','fit','backtest'].includes(n.lab)){
        for(let j=0;j<3;j++){
          c.globalAlpha=.66-j*.17
          c.beginPath()
          for(let x=0;x<=w;x+=3){
            const y=mid+Math.sin(x*.04+t+j*.67)*(25+12*mouse)+Math.cos((index+3)*x*.013-t)*12
            c.lineTo(x,y)
          }
          c.stroke()
        }
        return
      }
      if(path.id==='trade'){
        for(let i=0;i<27;i++){
          const a=Math.sin(t*.7+i*.84),x=w*i/26,y=mid+Math.sin(t*.4+i*.3)*28+a*9
          c.globalAlpha=.3+.5*Math.max(0,1-Math.abs(i/26-mouse)*6)
          c.fillRect(x-3,y,6,a*27);c.fillRect(x,y-14,1,36)
        }
        return
      }
      if(path.id==='cyber'&&index%3!==1){
        c.translate(w*.5,mid)
        for(let i=0;i<4;i++){
          c.rotate((i%2 ? .1:1)*(t*.23+mouse))
          c.globalAlpha=.5-i*.085;c.setLineDash([i===2?2:20,5+i])
          c.beginPath();c.ellipse(0,0,51+i*19,47+i*7,0,0,Math.PI*2);c.stroke()
        }
        c.rotate(t*.5);c.globalAlpha=.6;c.fillRect(86,0,4,4)
        return
      }
      for(let i=0;i<7;i++){
        const x=w*(i%2 ? .1:.9),y=mid+Math.sin(t*.6+i*2+mouse)*50
        const p=(t*.38+i*.72)%1,u=w*.5
        c.globalAlpha=.5;c.beginPath();c.moveTo(x,y)
        if(path.id==='ai')c.lineTo(u,mid)
        else c.lineTo(u,y)
        c.lineTo(u,mid);c.stroke()
        c.fillRect(x-3,y-3,6,6)
        c.globalAlpha=.85;c.fillRect(x+(u-x)*p, path.id==='ai'?y+(mid-y)*p:y,6,3)
      }
    },1)
  }
}
