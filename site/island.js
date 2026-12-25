import {escapeText as esc} from './widgets.js'
import {portrait} from './avatars.js'
import {tracks} from './cases.js'
import {progress} from './core.js'

const catalog=['Cottage','Pine','Wildflowers','Flagstone path','Fence','Pond','Lantern','Fox companion','Trophy plinth','Watchtower','Communication center','Market exchange','Research lab','Music pavilion','Development studio','Arcade workshop','Cloud operations','Spring blossom','Summer parasol','Autumn maple','Winter star']
const costs=[0,0,0,0,4,12,6,18,0]
const palette=['#bb6046','#61865b','#ecb054','#d9bc93','#925f47','#569eac','#efad49','#c46b2d','#efb340','#9a5340','#478697','#d0a054','#83729d','#468665','#4e8495','#be5e3f','#679b8c']
export const starter=[[0,3,3,0],[1,0,2,0],[1,2,0,0],[2,4,4,0],[3,3,4,0],[3,3,5,0],[3,3,6,0],[2,1,3,0]]
const xy=(x,y)=>[340+(x-y)*43,135+(x+y)*22]
export function place(items,kind,x,y,turn,index=-1){
 if(![kind,x,y,turn].every(Number.isInteger)||x<0||x>6||y<0||y>6||kind<0||kind>=catalog.length||turn<0||turn>3||items.some((p,i)=>i!==index&&p[1]===x&&p[2]===y))return null
 const next=items.filter((_,i)=>i!==index)
 if((kind===0||kind>=7)&&next.some(p=>p[0]===kind))return null
 return [...next,[kind,x,y,turn]]
}
export function economy(c){
 const {j,p,data,done}=c,base=p()
 const total=base.done.length*3+j.keys('mission.').length*8+j.keys('boss.').length*15+
  j.keys('daily.').length*2+Object.keys(base.speed).length*2+
  data.paths.filter(s=>s.nodes.every(done)).length*40+base.days.filter((d,i,a)=>i&&a[i-1]===d-1).length*2
 let coins=total
 const paid=new Set()
 for(const k of j.keys('item.').sort()){
  const id=Number(k.split('.')[1])
  if(costs[id]&&coins>=costs[id]){paid.add(id);coins-=costs[id]}
 }
 const available=i=>i<4||paid.has(i)||i===8&&base.done.length>0||i>=9&&i<17&&data.paths.find(s=>s.id===tracks[i-9]).nodes.slice(0,2).every(done)||i>=17&&i<=20&&!!j.get('season.'+(i-17))
 return {total,coins,available}
}
function miniature(i,t,awards){
 const roof=palette[i]||'#9db467',flip=t%2?'scale(-1 1)':'',type=i-9
 const tree=`<path fill="#936044" d="M-4 0v-28h8V0"/><g fill="${i===17?'#dc957e':i===19?'#d78242':'#70955d'}"><circle cy="-33" r="20"/><circle cx="9" cy="-24" r="15"/><circle cx="-11" cy="-25" r="14"/></g><circle cx="-7" cy="-40" r="11" fill="#fff8aa40"/>`
 const obj={
  1:tree,17:tree,19:tree,
  2:[-14,0,14].map((x,k)=>`<path stroke="#608048" stroke-width="3" d="M${x} 0v-13"/><circle cx="${x}" cy="-13" r="6" fill="${k===1?'#d77755':'#fff4c6'}"/>`).join(''),
  3:'<path d="M-38 0L0-19 38 0 0 19Z" fill="#e2ceaa" stroke="#b6a17d"/><path d="M-18-8L18 9" stroke="#f6e6bf"/>',
  4:'<path d="M-26-20L24 5m-50-16L24 14m-48-39v21M0-13V8M24-2v22" stroke="#9c6844" stroke-width="5"/>',
  5:'<ellipse rx="36" ry="17" fill="#ebd7ad"/><ellipse rx="31" ry="14" fill="#68afbb"/><path stroke="white" d="M-20-4h12m8 8h14"/><ellipse cx="13" cy="-5" rx="7" ry="4" fill="#97bd64"/>',
  6:'<path d="M0 3V-40" stroke="#71442d" stroke-width="5"/><circle cy="-39" r="20" fill="#ffdb6c50" stroke="none"/><rect x="-8" y="-47" width="16" height="18" rx="5" fill="#ffe49c"/><path d="M-11-45L0-55 11-45Z" fill="#654e3d"/>',
  7:'<path fill="#ce7439" d="M4-3Q34 2 24-25L14-14Z"/><ellipse cy="-11" rx="12" ry="14" fill="#dc7744"/><path d="M-14-18L-14-38-4-31 4-31 14-38 14-18 0-12Z" fill="#e68b47"/><path d="M-14-20L0-11 14-20 0-17Z" fill="#fff5d4"/><path stroke="#413226" stroke-width="4" d="M-7-25v4M7-25v4"/>',
  8:`<path fill="#ab7754" d="M-16 0V-21H16V0Z"/><path fill="#ffd25a" d="M-15-47H15Q12-28 3-28V-22H10V-18H-10V-22H-3V-28Q-12-28-15-47Z"/><text y="-4" text-anchor="middle" fill="white" stroke="none" font-size="13">${awards}</text>`,
  18:'<path stroke="#8b5934" stroke-width="4" d="M0 0V-44"/><path fill="#d86f49" d="M-27-34Q0-66 27-34L0-25Z"/>',
  20:'<text font-size="43" x="-20" fill="#ffdc6c">★</text>'
 }
 const tower=[
 '<path fill="#915c48" d="M-12-53V-80H12V-53Z"/><path fill="#e5b879" d="M-16-76V-86H-10V-81H-3V-86H3V-81H10V-86H16V-76Z"/><path stroke="#ffdb94" stroke-width="4" d="M0-71v7"/>',
 '<path stroke="#735849" stroke-width="3" d="M0-53V-89"/><circle cy="-88" r="4" fill="#ffd875"/><path d="M-9-95q-8 7 0 14M9-95q8 7 0 14M-15-99q-12 11 0 22M15-99q12 11 0 22" stroke="#397c82" fill="none" stroke-width="3"/>',
 '<path fill="#f6de99" d="M-24-56L0-72 24-56Z"/><path fill="#fdf1c9" d="M-20-55V-38M0-55V-38M20-55V-38" stroke-width="6" stroke="#fef4cd"/>',
 '<path fill="#84c2c5" d="M-20-51a20 20 0 0 1 40 0L0-43Z"/><path stroke="#ecf6e9" fill="none" stroke-width="3" d="M-14-54q1-10 12-12"/>',
 '<path d="M-23-42V-69L-3-77V-53" stroke="#56473e" stroke-width="4" fill="none"/><g fill="#56473e"><ellipse cx="-27" cy="-42" rx="7" ry="4"/><ellipse cx="-7" cy="-53" rx="7" ry="4"/></g>',
 '<rect x="-20" y="-79" width="40" height="25" rx="4" fill="#375e61"/><path stroke="#a9f5cc" d="M-6-72l-7 6 7 6M6-72l7 6-7 6M3-74l-6 16" fill="none" stroke-width="2"/>',
 '<path stroke-width="5" d="M12-49l8-25"/><circle cx="20" cy="-74" r="9" fill="#d75948"/>',
 '<path fill="#e6f4ee" d="M-18-57a9 9 0 0 1 5-18 14 14 0 0 1 26-2 10 10 0 0 1 3 20Z"/>'
 ][type]||'<path fill="#bd7553" d="M12-49V-70H22V-43Z"/><path fill="#f6c191" d="M10-72H24V-66H10Z"/>'
 const house=`${tower}<path fill="#ffe2b3" d="M-29-36L0-21V11L-29-4Z"/><path fill="#f7cc91" d="M0-21L29-36V-4L0 11Z"/>
 <path fill="${roof}" d="M-36-35L-5-64 34-38 0-19Z"/><path fill="#ffffff44" d="M-36-35L-5-64 0-19Z"/>
 <path fill="#865b43" d="M-20 0V-21L-8-15V6Z"/><path fill="#ffed96" d="M8-13L23-21V-9L8-1Z"/>
 <path d="M8-8L23-16M15-17V-5" stroke="#98663d"/><path d="M-27-30L0-16 29-31" stroke="#6d493566" stroke-width="3" fill="none"/><circle cx="-11" cy="-6" r="1.8" fill="#fbdb93"/>
 ${i?`<circle cy="-40" r="12" fill="#fff2cf"/><text y="-35" font-size="15" text-anchor="middle" stroke="none" fill="#372f26">${['♜','⌁','¤','✦','♫','⌘','◆','☁'][type]}</text>`:''}`
 return `<ellipse rx="29" ry="10" fill="#3c553637" stroke="none"/><g transform="${flip}">${obj[i]||house}</g>`
}
export function island(c){
 const {j,page,button,collection,p}=c,history=[],redo=[]
 let items=j.get('layout',starter),kind=1,selected=-1,rot=0,x=2,y=4
 const earned=collection().filter(b=>b.earned)
 function render(){
  const {coins,total,available}=economy(c)
  page(j.get('isle','My Island'),`<div class="trail-row"><span>${portrait(p().avatar?.id)} <b>${esc(j.get('name','Explorer'))}</b></span><strong>${coins} Skill Coins · ${total} earned</strong></div>
  <svg class="plot-board" aria-label="Seven by seven island. Tap a piece to move it or select a new piece below." viewBox="0 0 680 475">
  <defs>
   <linearGradient id="isle-land" x2=".5" y2="1"><stop stop-color="#d8e8a1"/><stop offset="1" stop-color="#a0c784"/></linearGradient>
   <linearGradient id="isle-surf" x2="0" y2="1"><stop stop-color="#8fcec3"/><stop offset=".67" stop-color="#c3e3cf"/><stop offset="1" stop-color="#84c3ba"/></linearGradient>
  </defs>
  <rect width="680" height="475" fill="url(#isle-surf)"/>
  <g fill="none" stroke="#f7fff4" stroke-width="2" opacity=".6" stroke-linecap="round">
  ${Array.from({length:46},(_,s)=>`<path transform="translate(${s*151%674},${s*97%462+7})" d="M0 0q5 4 11 0t13 0"/>`).join('')}
  <path d="M24 277L340 119 656 277V295L340 461 24 295Z" stroke-width="5"/></g>
  <image href="./islands/sail.webp" x="65" y="322" width="90" height="115"/>
  <path d="M39 267L340 113 641 267V288L340 449 39 288Z" fill="#be925f" stroke="#f4dfae" stroke-width="6"/>
  <path d="M39 268L340 423V449L39 288Z" fill="#daa96f"/>
  <path d="M40 272L340 430 640 272" stroke="#f1d295" stroke-width="6" fill="none"/>
  <path d="M39 267L340 113 641 267 340 424Z" fill="url(#isle-land)"/>
  <g class="terrain" stroke="#66462d" stroke-width="1.4" stroke-linejoin="round"></g></svg>
  <output id="notice" aria-live="polite"></output>
  <div class="garden-controls">${button('move','←','-1,0')}${button('move','→','1,0')}${button('move','↑','0,-1')}${button('move','↓','0,1')}
  ${button('place','Place')}${button('rotate','Flip')}${button('remove','Store')}${button('undo','Undo')}${button('redo','Redo')}</div>
  <details open><summary>Inventory · ${items.length}/49</summary><p>Tap an item, then a free plot. Drag to move. With the keyboard, choose a column and row, then select or place.</p>
  <div class="garden-controls">${button('select','Select at cursor')}${catalog.map((name,i)=>button('piece',name+(available(i)?' · '+items.filter(b=>b[0]===i).length:costs[i]?' · '+costs[i]+' coins':i===8?' · First lesson':i>=17?' · Seasonal': ' · 2 '+tracks[i-9]+' lessons'),i,i===kind)).join('')}</div></details>
  <details><summary>Island name and trophies</summary><label>Island name<input maxlength="32" id="isle" value="${esc(j.get('isle','My Island'))}"></label>${button('name','Rename')}<p>${earned.map(b=>esc(b.name)).join(' · ')||'Complete a lesson to unlock the trophy plinth.'}</p>
  <p>Earn coins from lessons, missions, timed clears, active streaks, challenges and completed tracks. Decorations never affect grades or XP.</p></details>`,{},bind)
 }
 function bind(root){
  const svg=root.querySelector('svg.plot-board'),notice=root.querySelector('#notice')
  const notify=t=>notice.textContent=t
  const at=()=>items.findIndex(v=>v[1]===x&&v[2]===y)
  const terrain=svg.querySelector('.terrain')
  const shade=i=>i%2?'#71974a16':'#d2e2a92b'
  terrain.innerHTML=Array.from({length:49},(_,i)=>{
   const a=i%7,b=Math.floor(i/7),[u,v]=xy(a,b)
   return `<path transform="translate(${u},${v})" d="M-43 0L0-22 43 0 0 22Z" stroke="#ffffdf77" fill="${shade(i)}"/>`
  }).join('')
  // Keep the grid and its occupants mounted while the cursor moves.
  // An edit, undo or redo replaces the item array and changes depth order.
  const plots=[...terrain.children]
  let previous,placed,pieces=[],highlight
  function draw(){
   const valid=place(items,kind,x,y,rot,selected)
   if(previous!==undefined)plots[previous].setAttribute('fill',shade(previous))
   previous=y*7+x
   plots[previous].setAttribute('fill',valid?'#ffea8e':'#ec9273')
   if(placed!==items){
    for(const piece of pieces)piece.remove()
    terrain.insertAdjacentHTML('beforeend',items.map(([k,a,b,t],i)=>({i,z:a+b,html:`<g data-piece="${i}" transform="translate(${xy(a,b)})" opacity="1">${miniature(k,t,earned.length)}</g>`})).sort((a,b)=>a.z-b.z).map(p=>p.html).join(''))
    pieces=[...terrain.querySelectorAll('[data-piece]')]
    placed=items;highlight=null
   }
   if(highlight!==selected){
    for(const piece of pieces)piece.setAttribute('opacity',+piece.dataset.piece===selected?'.64':'1')
    highlight=selected
   }
   notify(catalog[kind]+' · Column '+(x+1)+' · Row '+(y+1)+(valid?' · Ready':' · Occupied or already placed'))
   for(const [act,disabled] of Object.entries({undo:!history.length,redo:!redo.length,remove:selected<0||!kind,place:!valid}))root.querySelector('[data-do='+act+']').disabled=disabled
  }
  function save(next,log=true){
   if(!next)return notify('Choose an empty plot.')
   if(log){history.push(items);redo.length=0}
   items=next;selected=-1;kind=1;j.set('layout',items)
   root.querySelector('details summary').textContent='Inventory · '+items.length+'/49'
   const {available}=economy(c)
   root.querySelectorAll('[data-do=piece]').forEach(b=>{
    const id=+b.dataset.val
    b.setAttribute('aria-pressed',String(id===kind))
    if(available(id))b.textContent=catalog[id]+' · '+items.filter(p=>p[0]===id).length
   })
   draw()
  }
  function select(i){if(i<0)return;selected=i;[kind,x,y,rot]=items[i];draw()}
  function drop(){save(place(items,kind,x,y,rot,selected))}
  const clamp=n=>Math.max(0,Math.min(6,n))
  function aim(e){
   const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),a=(pt.x-340)/86,b=(pt.y-135)/44
   const u=clamp(Math.round(a+b)),v=clamp(Math.round(b-a))
   if(x===u&&y===v)return
   x=u;y=v;draw()
  }
  let drag,frame=0
  svg.onpointerdown=e=>{
   if(drag)return
   const hit=e.target.closest('[data-piece]')
   drag={id:e.pointerId,start:e.clientX,top:e.clientY,hit:!!hit}
   svg.setPointerCapture(e.pointerId)
   if(hit)select(+hit.dataset.piece);else aim(e)
  }
  svg.onpointermove=e=>{
   if(drag?.id!==e.pointerId||Math.hypot(drag.start-e.clientX,drag.top-e.clientY)<=6)return
   drag.moved=e
   if(!frame)frame=requestAnimationFrame(()=>{
    frame=0
    if(svg.isConnected&&drag?.moved)aim(drag.moved)
   })
  }
  svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=e=>{
   if(drag?.id!==e.pointerId)return
   if(e.type==='lostpointercapture'&&e.target!==svg&&svg.hasPointerCapture(e.pointerId))return
   cancelAnimationFrame(frame);frame=0
   if(e.type==='pointerup'&&(!drag.hit||drag.moved)){aim(e);drop()}
   drag=null
  }
  root.onclick=e=>{
   const b=e.target.closest('button[data-do]');if(!b)return
   const {do:act,val}=b.dataset
   if(act==='name'){j.set('isle',root.querySelector('#isle').value.replace(/[<>]/g,'').trim()||'My Island');render()}
   if(act==='select')select(at())
   if(act==='move'){const [a,b]=val.split(',').map(Number);x=clamp(x+a);y=clamp(y+b);draw()}
   if(act==='rotate'){rot=1-rot;if(selected>=0)drop();else draw()}
   if(act==='place')drop()
   if(act==='remove'&&selected>=0&&kind)save(items.filter((_,i)=>i!==selected))
   if(act==='undo'&&history.length){redo.push(items);save(history.pop(),false)}
   if(act==='redo'&&redo.length){history.push(items);save(redo.pop(),false)}
   if(act==='piece'){
    const i=+val,{available,coins}=economy(c)
    if(!available(i)){
     if(!costs[i]||coins<costs[i])return notify(costs[i]?'Earn more coins to unlock this item.':'Complete the listed achievement first.')
     j.set('item.'+i,1)
    }
    kind=i;rot=0;selected=-1
    if(!i||i>=7)select(items.findIndex(it=>it[0]===i))
    render()
   }
  }
  draw()
 }
 render()
}
