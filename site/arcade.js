import {islandArt} from './island-art.js'
import {icon} from './art.js'
import {escapeText as esc} from './widgets.js'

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
// A challenge contains only a public lab ID and a self-reported time.
export function raceLink(base,track,id,ms){
  const url=new URL(base)
  url.search=''
  url.hash='/'+track+'/labs/race/'+id+'/'+ms
  return url.href
}
export function raceTarget(hash,path){
  const match=/^#\/([\w-]+)\/labs\/race\/([\w-]+)\/([1-9]\d{0,7})$/.exec(hash)
  if(!match||match[1]!==path.id)return
  const n=path.nodes.find(n=>n.id===match[2])
  if(n&&+match[3]<budget(n)*1000)return {n,ms:+match[3]}
}
export function raceResult(ms,target){
  const margin=+(Math.abs(ms-target)/1000).toFixed(3)
  if(!margin)return 'Exact tie!'
  return margin.toFixed(3)+' s '+(ms<target?'ahead of':'behind')+' the shared time.'
}
export function stopwatch(el,n,expire){
  const limit=budget(n)*1000,start=performance.now()
  let handle,ended=false,previousSecond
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
    if(left===previousSecond)return
    previousSecond=left
    el.querySelector('b').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  }
  handle=setInterval(update,100);update()
  return {cancel,elapsed}
}

const props={
  software:['server','screen','books','chip','globe','key','bars','model'],
  game:['model','chip','screen','globe','bars','books','coins','pass'],
  cloud:['server','globe','chip','pass','screen','lock','bars','model'],
  music:['books','screen','pass','globe','bars','model','chip','mail'],
  cyber:['lock','mail','key','pass','globe','screen','server','books'],
  net:['server','screen','globe','pass','mail','model','chip','books'],
  trade:['coins','books','bars','server','screen','globe','pass','chip'],
  ai:['model','screen','server','bars','coins','books','chip','globe']
}
export function board(path,n,tiers,levels,progress,times,locked,figure,streak){
  const rows=path.nodes.filter(item=>item.level===n.level)
  const difficulty=levels.indexOf(n.level)+1
  const chapter=String(rows.indexOf(n)+1).padStart(2,'0')
  return `<section class="arcade" aria-label="${path.title} labs">
    <div class="lab-index">
      <div class="gallery-head"><h1>Practice labs</h1>${tiers}</div>
      <div class="garden-bar"><button data-g="missions">Scenarios</button><button data-g="sandbox">Free sandbox</button><button data-g="daily">Today</button></div>
      <details class="lab-book" open>
        <summary>Choose lab <span>${chapter} of ${rows.length}</span> ${icon('down',16)}</summary>
        <div class="lab-choices">${rows.map((item,i)=>{
          const prop=props[path.id][(i+2*(difficulty-1))%8]
          return `<button class="lab-choice" data-tilt data-lab="${item.id}" aria-pressed="${item.id===n.id}">
            ${path.id==='music'?'<span class="music-mini">'+icon('music',25)+'</span>':`<img loading="lazy" decoding="async" src="./islands/${prop}.webp" alt="" width="54" height="43">`}
            <span><strong>${esc(item.title)}</strong><small>${item.minutes} min${progress.done.includes(item.id)?'<em class="mastered">Mastered</em>':''}</small></span>
            ${icon(progress.done.includes(item.id)?'check':'arrow',18)}</button>`
        }).join('')}</div>
      </details>
    </div>
    ${labCard(path,n,chapter,difficulty,progress,times,locked,figure,streak)}
  </section>`
}

export function labCard(path,n,chapter,difficulty,progress,times,locked,figure,streak){
  const best=times.best(n.id),score=progress.scores[n.id]
  return `<article class="labcard">
      <div class="lab-number"><span>Lab ${chapter}</span><span class="stars" aria-label="Difficulty ${difficulty} of 4">${[1,2,3,4].map(k=>icon('star',15,k<=difficulty)).join('')}</span></div>
      <div class="lab-banner"><div><h2>${esc(n.title)}</h2>
      <div class="mission-flags"><small>Target · ${budget(n)}s</small>${progress.done.includes(n.id)?'<small>Mastered</small>':''}${streak>=2?'<small>Hot streak · '+streak+' days</small>':''}${best?'<small>Personal best</small>':''}</div></div>
      <img alt="" src="${islandArt(path.id,difficulty-1)}"></div>
      <p>${esc(n.summary)}</p>
      ${figure}
      <div class="record"><span>${icon('trophy',16)} ${score==null?'No quiz score':score+' / 2 quiz'}</span>
        <span>${icon('timer',16)} ${best?'Best '+seconds(best):budget(n)+'s target'}</span>
      </div>
      <div class="modes"><button class="primary" data-quick="${n.id}">${icon('play',15,true)} Quick play</button>
        <button class="watch" data-timed="${n.id}">${icon('timer',18)} Timed challenge</button></div>
      <div class="quest-link"><small>${progress.speed[n.id]?'Speed bonus earned · +'+progress.speed[n.id]+' XP':progress.done.includes(n.id)?'First timed clear · up to +15 XP':'Complete the quest to unlock speed XP.'}</small>
        <button data-open="${n.id}">${locked(n)?'Preview quest':score==null?'Start quest':'Review quest'} ${icon('right',17)}</button>
      </div>
    </article>`
}
