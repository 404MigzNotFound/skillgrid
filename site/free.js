import {subnet,tokenize,candles,closes,dayNumber} from './core.js'
import {animate,refresh} from './world.js'
import {escapeText as esc} from './widgets.js'
import {mountFigure} from './figures.js'
import {cases,defaults,distribution} from './cases.js'
import {controls,sound} from './missions.js'
import {instrument,reduced,soundButton} from './game.js'

export function files(scope,key,value){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('skillgrid.sketches',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('projects')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('projects',value?'readwrite':'readonly'),table=tx.objectStore('projects')
   const query=value?table.put(value,scope+key):key?table.get(scope+key):table.getAllKeys(IDBKeyRange.bound(scope,scope+'\uffff'))
   tx.oncomplete=()=>{db.close();resolve(key?query.result:query.result.map(k=>k.slice(scope.length)))}
   tx.onabort=tx.onerror=()=>{db.close();reject(tx.error)}
  }
 })
}
export function download(name,content,type='application/json'){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}))
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const graphs={net:['Router','Switch','Device'],software:['Gateway','Cache','Database'],game:['Platform','Wall','Spawn'],cloud:['Build','Test','Scan','Deploy']}
const example=[ [60,91,0],[210,56,1],[360,91,2] ]
export function experiment(id){
 const m=cases[id]
 return {v:1,id,x:defaults(m),frame:0,text:m.track==='software'?'SELECT name FROM people':'A sparrow lands.',nodes:structuredClone(example),links:[[0,1],[1,2]],address:'192.0.2.8',bits:24,gravity:10,drag:2,shape:0,notes:[60,64,67],cash:10000,units:0}
}
export function parse(raw){
 if(typeof raw!=='string'||raw.length>50000)throw Error('File too large')
 const v=JSON.parse(raw),inRange=(a,b,n=0)=>Number.isInteger(a)&&a>=n&&a<=b
 const array=(a,b,f)=>Array.isArray(a)&&a.length<=b&&a.every(f)
 if(!v||v.v!==1||!inRange(v.id,31))throw Error('Wrong format')
 const m=cases[v.id],base=experiment(v.id)
 if(Object.keys(v).some(k=>!Object.hasOwn(base,k))||
 !array(v.x,5,(a,i)=>{const c=m.controls[i];return c&&inRange(a,Array.isArray(c[2])?c[2].length-1:c[2],c[3]||0)})||v.x.length!==m.controls.length||
 !inRange(v.frame,999999)||typeof v.text!=='string'||v.text.length>240||typeof v.address!=='string'||!subnet(v.address,v.bits)||!inRange(v.bits,30,8)||
 !inRange(v.gravity,30,1)||!inRange(v.drag,10)||!inRange(v.shape,1)||!inRange(v.cash,100000000)||!inRange(v.units,100000)||
 !array(v.notes,32,n=>inRange(n,96,24))||!array(v.nodes,14,n=>array(n,3,Number.isInteger)&&n.length===3&&inRange(n[0],399,21)&&inRange(n[1],145,15)&&inRange(n[2],(graphs[m.track]?.length||3)-1))||
 !array(v.links,40,e=>array(e,2,n=>inRange(n,v.nodes.length-1))&&e.length===2&&e[0]!==e[1]))throw Error('Invalid experiment')
 return v
}
const lessons={
 cyber:'Change routing and evidence settings. Compare how the inbox, private access and recovery state react.',
 net:'Select a device and then a second device to toggle a cable. Drag a node, or select it and use the arrow buttons. Test reachability from the router.',
 trade:'Step through fictional quotes. Buy or sell a unit at the displayed ask or bid. Inspect how position size changes paper risk.',
 ai:'Change the model controls. Compare tokens, output scores and the error trace. Step through the gradient update.',
 music:'Build a phrase on the keys. Play it back and try the full instruments below for notation, chords and ear training.',
 software:'Connect two services. Run SELECT name FROM people or SELECT * FROM people WHERE id = 2. Only this tiny grammar and three local rows are supported.',
 game:'Place a spawn, add platforms and adjust gravity and drag. Step a frame to inspect collisions. Change workshop for enemy behavior.',
 cloud:'Add stages and connect them in order. Try removing a gate or rolling back a revision. Run a step to inspect the release state.'
}
export function query(text){
 const m=/^select\s+(name|id|\*)\s+from\s+people(?:\s+where\s+id\s*=\s*([1-3]))?\s*;?$/i.exec(text.trim())
 if(!m)return 'Use SELECT name, id or * FROM people, optionally WHERE id = 1.'
 return ['Aya','Bo','Cam'].map((n,i)=>[String(i+1),n]).filter(r=>!m[2]||r[0]===m[2]).map(r=>m[1]==='*'?r.join(' · '):r[m[1].toLowerCase()==='name'?1:0]).join(' / ')
}
function reachable(s){
 const seen=new Set(s.nodes.length?[0]:[])
 for(let i=0;i<s.nodes.length;i++)for(const [a,b] of s.links){if(seen.has(a))seen.add(b);if(seen.has(b))seen.add(a)}
 return seen.size
}
function scene(s,sel){
 const m=cases[s.id],t=m.track,f=s.frame,labels=graphs[t]
 const edge=s.links.map(([a,b])=>{
  const [x,y]=s.nodes[a],[u,v]=s.nodes[b],r=(f%30)/30
  return `<path d="M${x} ${y}L${u} ${v}" stroke="#588677" stroke-width="3"/><circle cx="${x+(u-x)*r}" cy="${y+(v-y)*r}" r="4" fill="#cf5c32"/>`
 }).join('')
 const boxes=s.nodes.map(([x,y,k],i)=>`<g data-hit="${i}" transform="translate(${x} ${y})"><rect x="-21" y="-13" width="42" height="26" rx="${t==='game'?2:8}" fill="${i===sel?'#b74c2c':'#206a50'}"/><text font-size="10" text-anchor="middle" y="4" fill="white">${labels?.[k]}</text></g>`).join('')
 const candlesSvg=t!=='trade'?'':candles().map(({o,h,l,c},i)=>`<path d="M${18+20*i} ${(110-h)*7}v${(h-l)*7}" stroke="#80523e"/><rect x="${12+20*i}" y="${(110-Math.max(o,c))*7}" width="12" height="${Math.max(1,Math.abs(o-c)*7)}" fill="${c>o?'#206a50':'#be5734'}" opacity="${i>f%20?.15:1}"/>`).join('')
 const dist=distribution(...(s.id===14?s.x:[10,100]))
 let content=labels?edge+boxes:t==='trade'?candlesSvg:t==='ai'?dist.map((p,i)=>`<path d="M30 80L170 ${20+i*38}L375 80" fill="none" stroke="#689f81" stroke-width="${2+p*9}"/><circle cx="170" cy="${20+i*38}" r="17" fill="#246b53"/><text x="170" y="${24+i*38}" font-size="11" text-anchor="middle" fill="white">${Math.round(p*100)}%</text>`).join(''):
 t==='music'?s.notes.map((n,i)=>`<circle cx="${14+i*12}" cy="${119-(n-60)*5}" r="5" fill="${i===f%s.notes.length?'#c4502b':'#236545'}"/>`).join(''):
 m.run(s.x).map((a,i)=>`<rect x="15" y="${8+i*37}" width="390" height="31" rx="9" fill="${a.ok?'#1f7052':'#a65232'}"/><text x="25" y="${29+i*37}" fill="white" font-size="13">${a.report}</text>`).join('')
 if(t==='game'){
  const spawn=s.nodes.find(n=>n[2]===2)||[30,110],dt=1/30
  let [x,y]=spawn,vx=76,vy=-100
  for(let i=0;i<f%180;i++){
   const old=y
   vy+=s.gravity*dt*7;vx*=1-s.drag*.001;x+=vx*dt;y+=vy*dt
   for(const [a,b,k] of s.nodes)if(k!==2&&Math.abs(a-x)<27&&old<=b-19&&y>=b-19){y=b-19;vy=-vy*.55}
   if(y>153){y=153;vy=-Math.abs(vy)*.65}
   if(x>410){x=410;vx=-vx}
  }
  content=boxes+`<rect x="${x-6}" y="${y-6}" width="12" height="12" rx="${s.shape?0:6}" fill="#cc522c"/>`
 }
 return content
}
export function sandbox(c,initial=cases.find(m=>m.track===c.path.id).id,seed,projectName){
 const {page,button,j,data}=c,m=cases[initial],t=m.track,scope=j.scope,projects=j.projects
 let s=seed||experiment(initial),past=[],future=[],sel=-1,run=false,speed=1,drag=null
 const tracks=data.paths.find(p=>p.id===t)
 const field=(k,label,min,max)=>`<label>${label}<input data-extra="${k}" type="range" min="${min}" max="${max}" value="${s[k]}"><output>${s[k]}</output></label>`
 page('Free sandbox · '+(tracks.short||tracks.title),`<label>Workshop<select id="workshop">${cases.filter(n=>n.track===t).map(n=>`<option value="${n.id}" ${m===n?'selected':''}>${n.title}</option>`).join('')}</select></label>
 <details><summary>Try this</summary><p>${lessons[t]}</p><p>${m.hint}</p></details>
 <svg class="canvas-paper simulator" viewBox="0 0 420 165" aria-label="Experiment workspace"></svg>
 <div class="garden-controls">${button('pause','Resume')}${button('step','Step')}<select aria-label="Playback speed" id="speed"><option value=".5">½×</option><option selected value="1">1×</option><option value="2">2×</option></select>
 ${button('undo','Undo')}${button('redo','Redo')}${button('reset','Reset')}${button('example','Example preset')}</div>
 <div class="garden-card" id="readings"></div>
 <div class="garden-grid" id="knobs">${controls(m,s.x)}</div>
 <div id="extra" class="garden-controls">
 ${graphs[t]?graphs[t].map((name,i)=>button('add','+ '+name,i)).join('')+button('delete','Remove selected')+'<div id="nodes" class="garden-controls"></div>'+['←','↑','→','↓'].map((l,i)=>button('nudge',l,i)).join(''):''}
 ${t==='game'?field('gravity','Gravity',1,30)+field('drag','Drag',0,10)+button('shape','Round / square'):''}
 ${t==='net'?'<label>Device IP<input id="ip" maxlength="15"></label>'+field('bits','Prefix',8,30)+button('test','Test connectivity'):''}
 ${t==='trade'?button('buy','Buy 1')+button('sell','Sell 1'):''}
 ${['software','ai'].includes(t)?'<label>'+(t==='ai'?'Tokenize text':'Local SQL')+'<input id="text" maxlength="240"></label>'+button('query',t==='ai'?'Split words':'Run query'):''}
 ${t==='music'?soundButton()+['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B','C5'].map((n,i)=>button('note',n,60+i)).join('')+button('clear','Clear')+button('listen','Play phrase'):''}
 ${t==='cloud'?button('rollback','Roll back to v8'):''}</div>
 <output role="status"></output>
 <details><summary>Experiments on this device</summary>
 <label>Project name<input id="title" maxlength="48" value="${esc(projectName||m.title)}"></label>
 <div class="garden-controls">${button('save','Save') }${button('duplicate','Duplicate')}${button('export','Export JSON')}</div>
 <label>Load<select id="saved"></select></label>${button('load','Open saved experiment')}
 <label>Import JSON<input id="import" type="file" accept=".json"></label><p id="file-status"></p></details>
 <details id="tools"><summary>More instruments and live figures</summary>
 <select aria-label="Choose live figure">${tracks.nodes.map(n=>`<option value="${n.id}">${esc(n.title)}</option>`).join('')}</select>
 <div class="stage"><button data-reset-figure class="tool" title="Reset live figure">↺</button><div class="figure"></div><div class="caption"><span></span></div></div>
 <small>These original lesson previews use their own controls. Project saves include the workshop above.</small></details>`,{},root=>{
 const $=q=>root.querySelector(q),svg=$('.simulator'),msg=t=>{$('output[role]').textContent=t},note=t=>{$('#file-status').textContent=t}
 const remember=()=>{past.push(structuredClone(s));if(past.length>70)past.shift();future=[]}
 function draw(){
  svg.innerHTML=scene(s,sel)
  const price=closes[s.frame%20],sub=subnet(s.address,s.bits)
  const stats={net:sub.network+'/'+s.bits+' · '+sub.first+' – '+sub.last+' · '+reachable(s)+' linked',
   trade:'Bid '+(price-1)+' · Ask '+(price+1)+' · Cash '+s.cash+' · '+s.units+' units · Value '+(s.cash+price*s.units),
   ai:'Gradient descent · w = '+(3-3*.8**(s.frame%30)).toFixed(3)+' · Target 3 · Learning rate 0.1 · Loss (w − 3)²',
   game:'Frame '+s.frame+' · '+(s.shape?'Square':'Circle')+' · 30 steps/s',
   cloud:'Pipeline · '+s.nodes.map(n=>graphs.cloud[n[2]]).join(' → ')+' · '+(s.nodes.map(n=>n[2]).join('')==='0123'&&[0,1,2].every(i=>s.links.some(([a,b])=>a===i&&b===i+1))?'Connected':'Incomplete'),
   software:'Service graph · '+reachable(s)+' connected components from gateway',music:s.notes.length+' notes · MIDI '+s.notes.join(' ')}
  $('#readings').textContent=[stats[t],...m.run(s.x).map(o=>o.report)].filter(Boolean).join('  ·  ')
 }
 function sync(){
  if(sel>=s.nodes.length)sel=-1
  $('#knobs').innerHTML=controls(m,s.x)
  root.querySelectorAll('[data-extra]').forEach(el=>{el.value=s[el.dataset.extra];el.nextElementSibling.value=el.value})
  if($('#nodes'))$('#nodes').innerHTML=s.nodes.map((n,i)=>button('link',graphs[t][n[2]]+' '+(i+1),i,sel===i)).join('')
  if($('#ip'))$('#ip').value=s.address
  if($('#text'))$('#text').value=s.text
  $('[data-do=undo]').disabled=!past.length;$('[data-do=redo]').disabled=!future.length
  draw()
 }
 function link(i){
  if(sel<0||sel===i)sel=sel===i?-1:i
  else{
   remember()
   const k=s.links.findIndex(([a,b])=>a===sel&&b===i)
   if(k>=0)s.links.splice(k,1);else if(s.links.length<40)s.links.push([sel,i])
   sel=-1
  }
  sync()
 }
 let elapsed=0
 const loop=animate(svg,(_,dt)=>{if(run&&(elapsed+=dt*speed)>1/30){elapsed=0;s.frame=(s.frame+1)%999999;draw()}})
 loop.paused=true;loop.manual=true
 const play=on=>{run=on;loop.paused=!on;$('[data-do=pause]').textContent=on?'Pause':'Resume';if(on)refresh(svg)}
 const list=async()=>{try{$('#saved').innerHTML=(await files(projects)).map(k=>'<option>'+esc(k)+'</option>').join('')}catch{note('Storage unavailable. Export JSON to keep a copy.')}}
 const load=(raw,title)=>{const v=parse(raw);if(root.isConnected&&scope===j.scope)sandbox(c,v.id,v,title)}
 root.onclick=async e=>{
  const b=e.target.closest('[data-do]');if(!b)return
  const {do:a,val:v}=b.dataset,i=+v,price=closes[s.frame%20]
  if(a==='pause')return play(!run)
  if(a==='link')return link(i)
  if(a==='listen')return instrument(s.notes,'keys',.3,.28)
  if(a==='test')return msg('Router can reach '+Math.max(0,reachable(s)-1)+' other nodes on this model link. '+subnet(s.address,s.bits).hosts+' usable addresses.')
  if(a==='export')return download('Skillgrid-experiment.json',JSON.stringify(s))
  if(['save','duplicate','load'].includes(a))try{
   if(a==='load'){if(!$('#saved').value)return note('Save an experiment first.');const title=$('#saved').value;return load(await files(projects,title),title)}
   const name=($('#title').value.trim()||m.title)+(a==='duplicate'?' '+Date.now():'')
   await files(projects,name,JSON.stringify(s));await list();note('Saved '+name);return
  }catch{return note('Could not open device storage. Try JSON export.')}
  if(a==='undo'||a==='redo'){
   const from=a==='undo'?past:future,to=a==='undo'?future:past
   if(from.length){to.push(s);s=from.pop();sel=-1;sync()}return
  }
  remember()
  if(a==='step'){play(false);s.frame=(s.frame+1)%999999}
  if(a==='reset'){s=experiment(m.id);sel=-1;play(false)}
  if(a==='example'){s=experiment(m.id);s.x=s.x.map((n,i)=>Array.isArray(m.controls[i][2])?1:m.controls[i][2]);s.frame=12;sel=-1}
  if(a==='note'&&s.notes.length<32){s.notes.push(i);instrument([i])}
  if(a==='clear')s.notes=[]
  if(a==='query'){s.text=$('#text').value;msg(t==='ai'?tokenize(s.text).join(' | '):query(s.text))}
  if(a==='add'&&s.nodes.length<14){
   const spot=Array.from({length:20},(_,k)=>[44+k%5*82,18+Math.floor(k/5)*42]).find(([x,y])=>s.nodes.every(([u,v])=>Math.abs(x-u)>48||Math.abs(y-v)>31))
   if(spot)s.nodes.push([...spot,i]);else msg('Make space before adding another node.')
  }
  if(a==='delete'&&sel>=0){s.nodes.splice(sel,1);s.links=s.links.filter(e=>!e.includes(sel)).map(e=>e.map(n=>n>sel?n-1:n));sel=-1}
  if(a==='nudge'&&sel>=0){const n=s.nodes[sel];n[0]=Math.min(399,Math.max(21,n[0]+[-8,0,8,0][i]));n[1]=Math.min(145,Math.max(15,n[1]+[0,-8,0,8][i]))}
  if(a==='buy'&&s.cash>=price+1){s.units++;s.cash-=price+1}
  if(a==='sell'&&s.units){s.units--;s.cash+=price-1}
  if(a==='shape')s.shape=1-s.shape
  if(a==='rollback'){const next={...s,id:31,x:[8,1,100]};return sandbox(c,31,next)}
  sync()
 }
 root.oninput=e=>{
  const el=e.target,{i,extra}=el.dataset
  if(i==null&&!extra)return
  remember();if(i!=null)s.x[i]=+el.value;else s[extra]=+el.value
  if(el.nextElementSibling)el.nextElementSibling.value=el.value
  $('[data-do=undo]').disabled=false;$('[data-do=redo]').disabled=true;draw()
 }
 $('#workshop').onchange=e=>sandbox(c,+e.target.value)
 $('#speed').onchange=e=>speed=+e.target.value
 if($('#ip'))$('#ip').onchange=e=>{if(!subnet(e.target.value,s.bits))return msg('Enter four valid octets.');remember();s.address=e.target.value;sync()}
 $('#import').onchange=async e=>{try{const file=e.target.files[0];if(!file||file.size>50000)throw Error();load(await file.text())}catch{note('Invalid or oversized experiment. Your work is unchanged.')}}
 svg.onpointerdown=e=>{const el=e.target.closest('[data-hit]');if(el){svg.setPointerCapture(e.pointerId);drag={i:+el.dataset.hit,x:e.clientX,y:e.clientY}}}
 svg.onpointermove=e=>{
  if(!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
  if(!drag.moved)remember();drag.moved=true
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),n=s.nodes[drag.i]
  n[0]=Math.min(399,Math.max(21,Math.round(p.x)));n[1]=Math.min(145,Math.max(15,Math.round(p.y)));draw()
 }
 svg.onpointerup=()=>{if(drag&&!drag.moved)link(drag.i);drag=null;sync()}
 svg.onpointercancel=()=>drag=null
 const tools=$('#tools'),mount=()=>mountFigure($('#tools .stage'),tracks.nodes.find(n=>n.id===$('#tools select').value))
 tools.ontoggle=()=>{if(tools.open)mount()};$('#tools select').onchange=mount
 sync();list()
 })
}
