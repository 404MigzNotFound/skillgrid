import {dayNumber} from './core.js'
import {harborKind} from './ports.js'
import {layout,footprint} from './layout.js'
import {project} from './walkways.js'
import {industrialSpots} from './island-art.js'
import {boatHorn,reduced,particles} from './game.js'

// Coordinates are percentages of the same 5:4 projection as the island renders.
// Keep the interactive layer separate so panning and quest selection still work.
const villages={
  cyber:['lighthouse','house','tower','house'],
  net:['tower','observatory','house','house'],
  trade:['pier','house','lighthouse','house'],
  ai:['observatory','greenhouse','castle','house']
}
function landmarks(id,tier){
  if(id==='music')return ['piano pavilion','concert hall','bell tower',tier===1||tier===2?'amphitheater':'vinyl studio']
  if(!tier)return villages[id]
  const order=(Object.keys(villages).indexOf(id)+tier)%4
  return [['castle','greenhouse','lighthouse','observatory'][order],
    tier===2?'tower':tier===3?'castle':'house',
    ['greenhouse','observatory','pier','castle'][order],tier===2?'greenhouse':'house']
}
const stations={
 cloud:['container skyport','server racks','wind turbine','weather radar'],
 game:['trajectory launcher','pixel forge arcade','low gravity test dome','telemetry dish']
}
const crews={
  cyber:['Watchkeeper','#22635b','M16 13l6-3 6 3v5q-1 5-6 7-5-2-6-7Z'],
  net:['Cable technician','#2d6394','M13 12h11v7H13zM16 19v5h5v-5'],
  trade:['Market clerk','#9d5b2b','M15 11h12v12H15zM17 20l3-5 2 3 3-5'],
  ai:['Roboticist','#705588','M15 13h12v10H15zM21 13V9m-3 8h2m3 0h2'],
  music:['Conductor','#42795b','M16 23l9-14m-7 3 7-3-1 7'],
  software:['Developer','#225d87','M14 12h12v8H14zM12 21h16'],
  game:['Game designer','#b44c30','M14 15h12l2 8-6-3h-4l-6 3Z'],
  cloud:['Airship pilot','#327967','M14 21q-5-6 1-7 3-8 9-1 7 0 3 8Z']
}
function worker(id,x,y,i){
  const [job,coat,tool]=crews[id]
  return `<svg class="crew-member" aria-hidden="true" style="left:${x+(i%2?-8:8)}%;top:${y+8}%;animation-delay:-${i*1.6}s" viewBox="0 0 32 36">
    <title>${job}</title><ellipse cx="13" cy="32" rx="10" ry="3" fill="#22393944"/>
    <path d="M9 29v-9m7 9v-9" stroke="#3e3b3a" stroke-width="5" stroke-linecap="round"/>
    <path d="M5 22l2-10h11l3 10q-8 5-16 0" fill="${coat}" stroke="#352d28"/>
    <circle cx="13" cy="9" r="6" fill="#eeb27b"/><path d="M6 9Q6-1 15 2q5 1 5 6l3 2H10v3H6Z" fill="${coat}" stroke="#393632"/>
    <circle cx="16" cy="10" r="1"/><path d="M8 17l6 4" stroke="#ffca90" stroke-width="3.5" stroke-linecap="round"/>
    <path d="${tool}" fill="#f6cf76" stroke="#41382d" stroke-linejoin="round" stroke-width="1.4"/>
  </svg>`
}
export function coast(id,x,y){
  if(id==='cloud'||id==='game')return ''
  return `<svg class="harbor-water" aria-hidden="true" style="left:${x}%;top:${y}%" viewBox="0 0 140 60">
    <g class="harbor-glow" stroke-linecap="round" stroke-width="3" fill="none" stroke="#ffe796">
    <path d="M56 12h20m-16 6h27M44 25h13m8 0h18M52 31h21m6 0h14M64 39h13m-16 6h19M70 52h8"/></g>
    <g class="harbor-foam" stroke="#fffcec" stroke-linecap="round" fill="none" stroke-width="2">
    <path d="M5 16q10 6 18 1t16 0m-25 6 7 1m68-15q11 5 20 0t21 2m-15 5h12M30 39q8 3 17 0m41 4q12-5 25 0"/>
    <path d="M27 27h3m2-1h5m58-9h3m4 1h5M18 12h4m25 33h4"/></g></svg>`
}
export function decorations(id,tier,ps,j){
  const industry=industrialSpots(id,tier),plan=layout(id,tier)
  const spots=(industry?.map(([name])=>name)||landmarks(id,tier)).map((item,i)=>{
    const kind=harborKind(id,i,item)
    const [x,y]=project(...plan.sites[i],[74,71,77,60][i]*footprint(plan,i,kind)[1])
    const area=x<35?'west':x>65?'east':y<39?'north':'south'
    const label=stations[id]?.[i]||(industry?'':area+' ')+(kind==='tower'?'radio tower':kind)
    const origin=item==='tower'?-18:item==='lighthouse'?-1:43
    const built=ps[i]?.state==='done'
    const treasure=i===(tier+Object.keys(crews).indexOf(id))%4
    const key='date.relic-'+id+'-'+tier
    const find=treasure&&!j.get(key)
    const extra=find?' · Look for a hidden compass':''
    return `<i class="land-shadow" aria-hidden="true" style="left:${x}%;top:${y+9}%"></i>
      ${built?worker(id,x,y,i):''}
      <button type="button" data-prop="${item}" data-site="${ps[i]?.m.id||''}" ${find?'data-relic="'+key+'"':''} class="landmark" style="left:${x}%;top:${y}%;--origin:${origin}%" aria-label="Explore ${label}${extra}" title="${label}${extra}">
        ${find?'<svg class="compass-find" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fce5a3" stroke="#925428" stroke-width="2"/><path d="M18 5l-3 10L6 19l3-10Z" fill="#26766a"/><path d="M18 5l-3 10-6-6Z" fill="#cf5534"/></svg>':''}
        <span aria-hidden="true"><i></i><i></i></span></button>`
  }).join('')
  return spots
}
export function construct(view,module){
  const prop=Array.from(view.querySelectorAll('[data-site]')).find(b=>b.dataset.site===module)
  if(!prop||reduced())return
  const scaffold=document.createElement('div')
  scaffold.className='site-build'
  scaffold.setAttribute('aria-hidden','true')
  scaffold.innerHTML='<svg viewBox="0 0 90 90"><g stroke="#754b2b" stroke-width="3" fill="none"><path d="M9 84V18h71v66M9 80l71-56M80 80L9 24"/><path d="M3 54h84M3 24h84" stroke="#f8c06e" stroke-width="6"/></g><path fill="#bd5532" d="M45 18V0l22 6-20 6v6Z"/></svg>'
  prop.append(scaffold)
  const motion=scaffold.animate([{clipPath:'inset(100% 0 0)',opacity:0},{clipPath:'inset(0 0 0)',opacity:1,offset:.46},{opacity:1,offset:.7},{opacity:0,translate:'0 -12%'}],{duration:1350,easing:'ease-out'})
  motion.onfinish=motion.oncancel=()=>scaffold.remove()
}
export function animateWorld(view,j){
  view.addEventListener('click',e=>{
    if(e.defaultPrevented)return
    const prop=e.target.closest('[data-prop]')
    if(!prop)return
    const kind=prop.dataset.prop
    const key=prop.dataset.relic
    if(key&&j){
      if(!j.get(key))j.set(key,dayNumber())
      prop.querySelector('.compass-find')?.remove()
      delete prop.dataset.relic
      prop.title=prop.title.split(' · ')[0]
      prop.setAttribute('aria-label','Explore '+prop.title)
      view.querySelector('.relic-note')?.remove()
      const note=document.createElement('div')
      note.setAttribute('role','status')
      note.className='relic-note'
      note.textContent='Compass found · '+j.keys('date.relic-').length+'/32 in your headquarters'
      view.append(note)
      setTimeout(()=>note.remove(),2600)
    }
    const spot=prop.querySelector('span')
    prop.classList.add('awake')
    clearTimeout(prop.cooldown)
    prop.cooldown=setTimeout(()=>prop.classList.remove('awake'),850)
    if(kind==='boat')boatHorn()
    if(reduced()||kind==='gull')return
    const boat=kind==='boat',wave=kind==='tower'||kind==='bell tower'
    const count=particles(wave?2:9)
    for(let i=0;i<count;i++){
      const bit=document.createElement('i')
      bit.className=wave?'echo':boat?'splash':'glint'
      spot.append(bit)
      const angle=i*Math.PI*2/count,r=30+Math.random()*32
      const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r*.64
      const frames=wave?[{transform:'scale(.2,.12)',opacity:1},{transform:'scale(9,5)',opacity:0}]:
        [{transform:'scale(.4)',opacity:1},
          {transform:`translate(${dx}px,${boat?-Math.abs(dy)-14:dy-20}px) rotate(120deg)`,offset:.52},
          {transform:`translate(${dx*1.3}px,${boat?8:dy-39}px) rotate(250deg)`,opacity:0}]
      const motion=bit.animate(frames,{duration:wave?1130:boat?690:940,delay:wave?i*190:i*16,easing:'ease-out',fill:'both'})
      motion.onfinish=motion.oncancel=()=>bit.remove()
    }
  })
}

// Nine plots share the same dimetric projection. The centre is the town
// hall. The other lots grow from foundations to lit, staffed buildings.
const roofs={net:'#3976a0',cyber:'#c85431',cloud:'#4a9689',ai:'#8172a6',trade:'#bb8041',game:'#b14d37',music:'#398270',software:'#386e8f'}
function block(x,y,w,h,roof,wall='#ffedbb',side='#c6945a'){
  const d=w/2
  return `<g transform="translate(${x} ${y})" stroke="#493f3544" stroke-width=".9" stroke-linejoin="round">
    <path d="M-${w} 0L0 ${d}v-${h}L-${w} -${h}Z" fill="${wall}"/>
    <path d="M${w} 0L0 ${d}v-${h}L${w} -${h}Z" fill="${side}"/>
    <path d="M0 -${h+d}l${w} ${d}-${w} ${d}-${w}-${d}Z" fill="${roof}"/></g>`
}
function building(id,level){
  const color=roofs[id]||'#c45732',h=22+(level-1)*7
  const windows=Array.from({length:level+1},(_,r)=>[0,1,2].map(i=>
    `<path d="M${-22+i*7} ${3+i*3.5-r*7}l4 2v-4l-4-2ZM${5+i*7} ${10-i*3.5-r*7}l4-2v-4l-4 2Z" fill="${(i+r)%3?'#365466':'#ffd979'}"/>`).join('')).join('')
  const top={
    net:'<path d="M-9 5L0-24 9 5M-5-7H5M-8 1L5-7" fill="none" stroke="#4a5364" stroke-width="2"/><circle cy="-23" r="3" fill="#f75b36"/>',
    cyber:'<path d="M-12-11L0-16 12-11V-2Q11 7 0 12Q-11 7-12-2Z" fill="#244f59" stroke="#ffe4a3" stroke-width="2"/><path d="M-6-3L-1 2 6-7" fill="none" stroke="#ffdc83" stroke-width="3"/>',
    cloud:'<path d="M0 5V-9" stroke="#4e4a44" stroke-width="4"/><path d="M-16-4Q-24-15-11-16Q-2-32 8-18Q22-19 17-5Q0 1-16-4Z" fill="#fff9e7" stroke="#556566"/>',
    ai:'<rect x="-12" y="-15" width="24" height="17" rx="5" fill="#efe6cc" stroke="#453d3b"/><rect x="-9" y="-11" width="18" height="9" rx="3" fill="#305063"/><path d="M-4-9v4M4-9v4" stroke="#8ef6cb" stroke-width="3"/><path d="M0-15v-6" stroke="#322a21" stroke-width="2"/><circle cy="-22" r="3" fill="#ffd478"/>',
    trade:[0,1,2].map(i=>block(i*9-9,4,5,7+6*i,'#ffd972','#ffce6e','#a84926')).join(''),
    music:'<g fill="#fff3c4"><ellipse cx="-8" cy="3" rx="6" ry="4"/><ellipse cx="7" cy="-2" rx="6" ry="4"/><path d="M-5 4V-15L13-21V-1H10V-14L-2-10V4Z"/></g>',
    game:'<rect x="-15" y="-13" width="30" height="17" rx="7" fill="#fcda82" stroke="#754632"/><path d="M-11-5H-3M-7-9V-1" stroke="#314455" stroke-width="3"/><circle cx="6" cy="-3" r="2.5" fill="#be4733"/><circle cx="10" cy="-8" r="2" fill="#387983"/>',
    software:'<rect x="-15" y="-16" width="30" height="19" rx="2" fill="#284258" stroke="#ede6d0" stroke-width="2"/><path d="M-6-11l-5 5 5 4M6-11l5 5-5 4M2-12l-4 12" stroke="#9fe4c5" stroke-width="2" fill="none"/>',
    hall:'<path d="M0 3V-28" stroke="#534c3f" stroke-width="3"/><path d="M1-28l20 6-20 6" fill="#f8c44c"/>'
  }[id]
  return block(0,2,29,5,'#ead9ac')+block(0,0,25,h,color)+windows+
    block(0,-h,28,5,color,color,'#543c34')+`<g transform="translate(0 -${h+5})">${top}</g>`
}
export function newLandmark(id){
  return `<svg role="img" aria-label="Island construction" viewBox="-46 -59 92 87" width="66" height="62">
    <ellipse cx="4" cy="10" rx="37" ry="14" fill="#3f532f33"/>
    ${block(0,3,37,5,'#a4c875','#779757','#63805b')}
    <g data-rising>${building(id,1)}</g></svg>`
}
export function raiseBuilding(root){
  const lot=root.querySelector('[data-rising]')
  if(lot&&!reduced())lot.animate([{transform:'scaleY(.08)',opacity:0},{transform:'scaleY(1.06)',offset:.78},{transform:'none',opacity:1}],{duration:760,easing:'ease-out'})
}
export function campus(lots,label,latest=-1){
  let tiles='',buildings=''
  for(let k=0;k<9;k++){
    const row=Math.floor(k/3),col=k%3,x=260+(col-row)*78,y=92+(col+row)*39
    const i=k<4?k:k-1
    const [id,name,level]=k===4?['hall','City hall',2]:lots[i]
    const pose=`translate(${x} ${y})`
    tiles+=`<g transform="${pose}">${block(0,15,78,15,'#eed19a','#b47e52','#865d46')}${block(0,0,71,3,level?'#a4c875':'#bbcb99','#779757','#63805b')}</g>`
    const base=level?building(id,level):'<path d="M-39 0L0-20 39 0 0 20Z" fill="#e7d9ad" stroke="#9c946b" stroke-dasharray="5 4"/><path d="M-19-9v-11m38 11v-11M0 20V9" stroke="#997448" stroke-width="3"/>'
    buildings+=`<g transform="${pose}"><title>${name} · ${level?'Built':'Planned'}</title>
      <ellipse cx="6" cy="8" rx="37" ry="14" fill="#3f532f33"/>
      <g ${k!==4&&i===latest?'data-rising=""':''}>${base}</g>
      <g transform="translate(${k%2?42:-42} 4)"><ellipse cy="6" rx="10" ry="4" fill="#52624044"/><path d="M0-5v11" stroke="#784d31" stroke-width="4"/><path d="M0-22l-9 21Q0 4 9-1Z" fill="#257460"/><path d="M0-22l-9 21L0 1Z" fill="#57a66d"/></g>
      ${level?'<path d="M-15 24h7m3 2h5" stroke="#fff3b0" stroke-width="2"/>':''}</g>`
  }
  return `<svg role="img" aria-label="${label}" viewBox="0 0 520 305" style="display:block;width:100%;max-width:490px;margin:0 auto">
    <path d="M260 3L514 129Q527 138 510 148L270 274Q260 283 245 275L9 151Q-6 141 9 132Z" transform="translate(0 20)" fill="#68b6ae" opacity=".6"/>
    ${tiles}${buildings}<path d="M48 194l22 11m6 3 8 4m316 18 28-14m12-6 12-6M190 268l15 8" stroke="#fff9e3" stroke-width="3" stroke-linecap="round"/></svg>`
}
