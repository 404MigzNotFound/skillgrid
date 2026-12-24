import {instrument,soundEnabled,correct,retry} from './game.js'
import {pads} from './music.js'

const keys=['C','G','D','A','E','B','F♯','D♭','A♭','E♭','B♭','F']
const minors=['Am','Em','Bm','F♯m','C♯m','G♯m','D♯m','B♭m','Fm','Cm','Gm','Dm']
const intervals={3:'Minor 3rd',4:'Major 3rd',5:'Perfect 4th',7:'Perfect 5th',12:'Octave'}
const audioTip=()=>soundEnabled()?'':'Enable the speaker to listen. '
function fifths(root,tell){
  root.innerHTML=`<div class="fifths"><div class="hub"></div>${keys.map((k,i)=>{
    const angle=i*Math.PI/6
    return `<button data-key="${i}" aria-label="${k} major" style="left:${50+41*Math.sin(angle)}%;top:${50-41*Math.cos(angle)}%">${k}</button>`
  }).join('')}</div>`
  const select=(i,hear)=>{
    const count=i>6?12-i:i
    root.querySelector('.hub').innerHTML=`<b>${keys[i]} major</b><span>${count?count+(i>6?' ♭':' ♯'):'No sharps or flats'}</span><span>Relative · ${minors[i]}</span>`
    for(const b of root.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.key===String(i))
    const tonic=48+i*7%12
    if(hear)instrument([tonic,tonic+4,tonic+7])
    tell(audioTip()+'Move clockwise by a fifth. Tap a key for its major triad.')
  }
  root.onclick=e=>{
    const b=e.target.closest('[data-key]')
    if(b)select(+b.dataset.key,true)
  }
  select(0,false)
}
function ear(root,tell){
  const options=Object.keys(intervals)
  let gap,solved=false
  root.innerHTML=`<div class="interval-box"><div class="hub">Listen first</div>
    <div class="tuning"><button data-listen>Listen</button><button data-next-gap>New interval</button></div>
    <div class="tuning">${options.map(k=>`<button data-gap="${k}">${intervals[k]}</button>`).join('')}</div></div>`
  const feedback=root.querySelector('.hub')
  function next(){
    const pool=options.filter(k=>k!==gap)
    gap=pool[Math.floor(Math.random()*pool.length)]
    solved=false;feedback.textContent='Two pitches · ?'
    tell(audioTip()+'Listen for the distance from the lower note.')
  }
  root.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-next-gap'))next()
    else if(b.dataset.gap){
      if(solved)return
      if(b.dataset.gap===gap){
        solved=true;feedback.textContent=intervals[gap]+' · '+gap+' semitones'
        correct(feedback);tell('Matched! Choose a new interval to continue.')
      }else{
        retry(b)
        tell('Try a '+(+b.dataset.gap>+gap?'smaller':'larger')+' distance.')
      }
      return
    }
    instrument([60,60+Number(gap)])
    if(!soundEnabled())tell(audioTip()+'Then press Listen.')
  }
  next()
}
// A blank bar. Only user-selected percussion hits are played.
function rhythm(root,tell){
  const hits=new Set()
  let meter='4/4',tempo=90,timer=0
  const names=Object.keys(pads)
  function stop(){
    clearTimeout(timer);timer=0
    root.querySelectorAll('.now-playing').forEach(el=>el.classList.remove('now-playing'))
    const play=root.querySelector('[data-bar]')
    if(play)play.textContent='Play bar'
  }
  function draw(){
    const count=Number(meter[0])
    root.innerHTML=`<div class="tuning"><select aria-label="Time signature">${['2/4','3/4','4/4','6/8'].map(x=>`<option ${meter===x?'selected':''}>${x}</option>`).join('')}</select>
      <button data-bar>Play bar</button><button data-blank>Clear</button></div>
      <div class="beat-grid" style="--beats:${count}">${names.map(k=>`<b>${pads[k]}</b>${Array.from({length:count},(_,i)=>
        `<button data-hit="${k}-${i}" data-column="${i}" aria-label="${pads[k]} beat ${i+1}" aria-pressed="false">${i+1}</button>`).join('')}`).join('')}</div>
      <label class="tempo"><output>${tempo}</output> BPM <input aria-label="Tempo in quarter notes per minute" type="range" min="50" max="180" value="${tempo}"></label>`
    tell(audioTip()+'Select hits for one bar. Tempo counts quarter notes.')
  }
  function tick(i){
    if(!root.isConnected||document.hidden||document.querySelector('dialog[open]')&&!root.closest('dialog')||i===Number(meter[0]))return stop()
    for(const b of root.querySelectorAll('[data-hit]'))b.classList.toggle('now-playing',Number(b.dataset.column)===i)
    for(const name of names)if(hits.has(name+'-'+i))instrument([],name)
    timer=setTimeout(()=>tick(i+1),60000/tempo*4/Number(meter[2]))
  }
  root.oninput=e=>{
    if(e.target.type==='range'){
      tempo=+e.target.value
      root.querySelector('output').textContent=tempo
    }
  }
  root.onchange=e=>{
    if(e.target.tagName==='SELECT'){stop();meter=e.target.value;hits.clear();draw()}
  }
  root.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const key=b.dataset.hit
    if(key){
      if(hits.has(key))hits.delete(key)
      else{hits.add(key);instrument([],key.split('-')[0])}
      b.setAttribute('aria-pressed',String(hits.has(key)))
    }else if(b.hasAttribute('data-blank')){stop();hits.clear();draw()}
    else if(timer)stop()
    else{b.textContent='Stop';tick(0)}
  }
  draw()
}
export const musicianship={fifths,rhythm,ear}
