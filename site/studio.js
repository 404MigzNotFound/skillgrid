import {identify,natural,registers} from './harmony.js'
import {drumPads,strikeDrum} from './kit.js'
import {icon} from './art.js'
import {musicianship} from './musicianship.js'
import {pads,pitch,tuning,white,signature} from './music.js'
import {soundButton,soundEnabled,instrument,correct,retry} from './game.js'

const shortcuts='zsxdcvgbhnjmq2w3er5t6y7ui'
const lengths=[1,.5,2,4]
const durations=['Quarter','Eighth','Half','Whole']
const modes={staff:'Staff',keys:'Piano',guitar:'Guitar',uke:'Ukulele',pads:'Drums',fifths:'Fifths',rhythm:'Rhythm',ear:'Intervals'}
const scales={Major:[0,2,4,5,7,9,11],Minor:[0,2,3,5,7,8,10],'Major triad':[0,4,7],'Minor triad':[0,3,7],'Fifth':[0,7]}
const clefs=`<g fill="currentColor">
  <path fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" d="M39 57c-8-12 11-19 15-6 6 20-28 25-28 5 0-15 23-26 20-43-1-8-9 1-9 9l11 52c2 13-14 14-14 5"/>
  <circle cx="35" cy="78" r="3.7"/>
  <path d="M25 119c5-23 35-13 20 9q-5 8-21 14c22-13 24-39 7-30l-2 3c8-3 9 10 1 9q-5 0-5-5"/>
  <circle cx="54" cy="110" r="2.2"/><circle cx="54" cy="121" r="2.2"/>
</g>`
function drawStaff(note,accidentals=0,value=1,conceal=false){
  const y=m=>92-(white.indexOf(m)-7)*11/2
  // Middle C on its own ledger line, with a gap between the two staves.
  const pos=m=>y(m)+(m<60?12:-12)
  const sharps=[0,3,-1,2,5,1,4],flats=[4,1,5,2,6,3,7]
  const dots=accidentals>=0?sharps:flats
  const lines=[25,115].map((top,staff)=>`<path d="${[0,1,2,3,4].map(i=>'M15 '+(top+11*i)+'H426').join('')}" stroke="#685e50" stroke-width="1.3"/>
    ${dots.slice(0,Math.abs(accidentals)).map((offset,i)=>`<text x="${68+15*i}" y="${top+(staff?11:0)+offset*5.5+7}" font-size="24">${accidentals>0?'♯':'♭'}</text>`).join('')}`).join('')
  const active=white.includes(note)?note:note-1
  const keyChanges=accidentals<0?[11,4,9,2,7,0,5]:[5,0,7,2,9,4,11]
  const altered=keyChanges.slice(0,Math.abs(accidentals)).includes(active%12)
  const mark=active===note?(altered?'♮':''):(altered&&accidentals>0?'':'♯')
  const cy=pos(active),up=active<60?active<50:active<71
  return `<svg class="grand" viewBox="0 0 440 175" role="img" aria-label="Grand staff, ${active>=60?'treble':'bass'} clef, ${Math.abs(accidentals)} ${accidentals<0?'flats':'sharps'}">
    <path d="M15 25V159M426 25V159" stroke="currentColor" stroke-width="2"/>${lines}${clefs}
    <g class="lit-note" data-hear="${note}" role="button" tabindex="0" aria-label="Hear note" transform="translate(253 ${cy})">
      ${mark?'<text x="-26" y="8" font-size="26" fill="currentColor">'+mark+'</text>':''}
      <circle r="39" fill="transparent"/>
      <circle r="21" fill="currentColor" opacity=".1"/>
      ${active===60?'<path d="M-16 0H16" stroke="currentColor" stroke-width="1.7"/>':''}
      <ellipse rx="8" ry="5.4" transform="rotate(-19)" fill="${value>=2?'#fffaf0':'currentColor'}" stroke="currentColor" stroke-width="2.5"/>
      ${value===4?'':`<path d="M${up?7:-7} 0v${up?-30:30}${value===.5?(up?'q13 6 9 18':'q-13-6-9-18'):''}" fill="none" stroke="currentColor" stroke-width="2.8"/>`}
    </g>${conceal?'':`<text font-size="19" x="373" y="${active<60?141:52}" font-weight="700" fill="currentColor">${pitch(note)}</text>`}</svg>`
}
const middle=registers.indexOf(48)
function piano(first){
  let result='',count=0
  for(let i=0;i<=24;i++){
    const m=first+i,dark=!natural(m)
    result+=`<button class="ivory ${dark?'ebony':''}" data-play="${m}" aria-label="${pitch(m)} · ${shortcuts[i]}" title="${pitch(m)} · ${shortcuts[i]}" style="--left:${count*100/15}%">
      <small>${shortcuts[i].toUpperCase()}</small><span>${dark?'':pitch(m)}</span></button>`
    if(!dark)count++
  }
  return `<div class="piano">${result}</div>`
}
function keyboardControls(){
  return `<div class="register">
    <button data-shift="-1" aria-label="Lower piano range">${icon('back',16)}</button>
    <button data-shift="0" aria-label="Reset to middle range" title="Return to C3–C5"></button>
    <button data-shift="1" aria-label="Higher piano range">${icon('right',16)}</button>
  </div>`
}
function fretboard(mode,guided){
  const strings=tuning[mode]
  return `<div class="strings">${strings.map((m,s)=>`<div style="--thickness:${1+(strings.length-s)*.35}px">
    <b>${guided?(strings.length-s)+' · '+pitch(m):`<button data-mute="${s}" aria-label="Mute string ${strings.length-s}, ${pitch(m)}" title="Mute or unmute string ${strings.length-s}"></button>`}</b>
    ${Array.from({length:6},(_,f)=>`<button data-play="${s}:${f}" aria-label="String ${strings.length-s}, fret ${f}, ${pitch(m+f)}"><span>${f}</span></button>`).join('')}
  </div>`).reverse().join('')}</div>`
}
const padNames=Object.keys(pads)
const select=(name,values)=>`<select aria-label="${name}" data-picker="${name}">${values.map(x=>`<option>${x}</option>`).join('')}</select>`
export function mountStudio(root,tell,n){
  const d=n.drill
  let mode={ear:'keys',signature:'staff'}[d.instrument]||d.instrument
  let note=60,acc=0,value=1,shape='Major',tonic=0,held=[],frets=[],beat=[],round=-1
  let register=middle
  const muted=new Set()
  const voicing=()=>frets.flatMap((f,s)=>muted.has(s)?[]:[tuning[mode][s]+f])
  function shift(step){
    if(mode!=='keys'||guided)return
    const i=step?Math.max(0,Math.min(registers.length-1,register+step)):middle
    if(register===i)return
    register=i
    root.querySelector('.piano').outerHTML=piano(registers[i])
    refresh()
    const button=root.querySelector('[data-shift="'+step+'"]')
    ;(button.disabled?root.querySelector('[data-shift="0"]'):button).focus({preventScroll:true})
  }
  let taps=[],strokes=[],rhythm=false
  let guided=false,target,selected=[],input
  const current=()=>root.closest('.stage')
  const hint=()=>!soundEnabled()?'Use the speaker here to enable sound. ':''
  function draw(){
    const strings=tuning[mode],onStaff=mode==='staff'
    register=middle;muted.clear()
    root.innerHTML=`<section class="studio" aria-label="Music workbench">
      <div class="sources">${guided?`<strong>${modes[mode]}</strong>`:Object.entries(modes).map(([id,name])=>`<button data-source="${id}" aria-pressed="${id===mode}">${name}</button>`).join('')}
      ${soundButton().replace('data-sound','data-sound data-instrument-sound')}</div>
      <div class="tuning">
      ${onStaff?`<button data-acc="-1" aria-label="Move toward flats">− ♭</button><b class="key-name"></b><button data-acc="1" aria-label="Move toward sharps">♯ +</button>
       ${guided?'':select('Duration',durations)+'<button data-rhythm>Read rhythm</button>'}`:
        strings?'<button data-strum="down">↓ Strum</button><button data-strum="up">↑ Strum</button><button data-clear>Open strings</button>':
        mode==='pads'?'<b>Tap a pulse</b><button data-clear>Clear</button>':
        guided?'<b>Tap a key or type its letter</b>':select('Root',Array.from({length:12},(_,k)=>pitch(60+k).slice(0,-1)))+select('Guide',['Free',...Object.keys(scales)])+'<button data-chord>Play selection</button><button data-clear>Clear</button>'}
      </div>
      ${onStaff?'<div class="score"></div>':''}
      ${mode==='keys'&&!guided?keyboardControls():''}
      ${mode==='pads'?drumPads():'<div class="key-strip">'+(strings?fretboard(mode,guided):piano(registers[register]))+'</div>'}
      <div class="heard" aria-live="polite" aria-atomic="true"></div></section>`
    if(musicianship[mode]){
      const section=root.querySelector('.studio')
      section.replaceChildren(section.querySelector('.sources'))
      const body=document.createElement('div')
      body.className='musicianship'
      section.append(body)
      musicianship[mode](body,tell)
      return
    }
    frets=strings?.map(()=>0)||[]
    held=[];beat=[];strokes=[];taps=[];rhythm=false
    if(!onStaff&&!strings&&mode!=='pads')root.querySelector('[data-picker="Guide"]')?.querySelector('option:nth-child(2)')?.setAttribute('selected','')
    refresh()
    tell(hint()+(guided?'Use the instrument for the challenge.':strings?'Choose frets. Tap a string name to mute it, then strum.':mode==='pads'?'Tap the kit or use 1–4. The strip shows your last eight hits.':onStaff?'Play a key or tap the note to hear it.':'Select a guide or play with your keyboard.'))
  }
  function refresh(){
    if(musicianship[mode])return
    if(mode==='staff'){
      const shown=guided&&d.instrument==='staff'?target:note
      root.querySelector('.score').innerHTML=drawStaff(shown,acc,value,guided)+
        (rhythm?'<div class="tuning beat-choices"><b>Beats in 4/4?</b>'+lengths.map(v=>'<button data-beats="'+v+'">'+v+'</button>').join('')+'</div>':'')
      root.querySelector('.key-name').textContent=guided?Math.abs(acc)+(acc<0?' ♭':' ♯'):signature(acc)
    }
    if(mode==='keys'&&!guided){
      const first=registers[register]
      root.querySelector('[data-shift="-1"]').disabled=register===0
      root.querySelector('[data-shift="1"]').disabled=register===registers.length-1
      root.querySelector('[data-shift="0"]').textContent=pitch(first)+' – '+pitch(first+24)
    }
    const strings=tuning[mode],labels=[]
    for(const el of root.querySelectorAll('[data-play]')){
      const k=el.dataset.play,m=Number(k)
      let lit
      if(strings){
        const [s,f]=k.split(':').map(Number)
        lit=!muted.has(s)&&frets[s]===f
      }else if(mode==='pads')lit=beat.at(-1)===k
      else{
        lit=(guided?selected:held).includes(m)
        el.classList.toggle('guide',!guided&&mode==='keys'&&!!scales[shape]?.includes((m-tonic+12)%12))
      }
      el.setAttribute('aria-pressed',String(lit))
    }
    if(strings){
      for(const b of root.querySelectorAll('[data-mute]')){
        const i=Number(b.dataset.mute)
        b.setAttribute('aria-pressed',String(muted.has(i)))
        b.textContent=(strings.length-i)+' · '+(muted.has(i)?'×':pitch(strings[i]))
      }
      frets.forEach((f,i)=>labels.push(muted.has(i)?'×':pitch(strings[i]+f)))
      if(strokes.length)labels.push(strokes.join(' '))
    }
    else if(mode==='pads')labels.push(...beat.map(k=>pads[k]))
    else labels.push(...(guided?selected:held).map(pitch))
    if(!strings&&mode!=='pads'&&mode!=='staff'&&labels.length===2){
      const distance=Math.abs((guided?selected:held)[0]-(guided?selected:held)[1])
      labels.push(distance+' semitones')
    }
    const output=root.querySelector('.heard')
    output.textContent=mode==='staff'&&guided&&d.instrument==='signature'?'Find the key signature':labels.join(' · ')||' '
    if(!guided&&(strings||mode==='keys')){
      const chord=identify(strings?voicing():held)
      if(chord){
        const name=document.createElement('strong')
        name.className='chord-id'
        name.textContent=chord.symbol+' · '+chord.name
        output.prepend(name)
      }
    }
  }
  function play(key,piece){
    if(tuning[mode]){
      const [s,f]=key.split(':').map(Number)
      muted.delete(s)
      frets[s]=f
      instrument([tuning[mode][s]+f],mode)
    }else if(mode==='pads'){
      strikeDrum(root,key,piece)
      beat=[...beat.slice(-7),key]
      const now=performance.now()
      if(now-taps.at(-1)>2400)taps=[]
      taps=[...taps.slice(-7),now]
      if(!guided&&taps.length>=3){
        const period=(now-taps[0])/(taps.length-1)
        const deviation=Math.max(...taps.slice(1).map((t,i)=>Math.abs(t-taps[i]-period)))
        if(period>150)tell(Math.round(60000/period)+' BPM · '+(deviation<.16*period?'Steady pulse!':'Try spacing your hits evenly.'))
      }
      instrument([],key)
    }else{
      note=Number(key)
      if(mode==='staff'){
        const natural=white.includes(note)?note:note-1
        const sharp=[5,0,7,2,9,4,11].slice(0,Math.max(0,acc)).includes(natural%12)
        const flat=[11,4,9,2,7,0,5].slice(0,Math.max(0,-acc)).includes(natural%12)
        held=[note]
        if(rhythm)tell('Read the stem and note head. How many beats in 4/4?')
        else if(!guided&&!white.includes(note))tell('Accidental · '+pitch(note))
        else if(!guided)tell(hint()+pitch(note)+' · '+value+' quarter-note beat'+(value===1?'':'s')+(sharp||flat?' · natural overrides key signature':''))
      }else held=held.includes(note)?held.filter(m=>m!==note):[...held.slice(-5),note]
      instrument([note],'keys',mode==='staff'?value:.9)
    }
    if(guided&&d.instrument!=='signature')input('play:'+key)
    refresh()
  }
  function down(e){
    const piece=e.target.closest('.drums [data-piece]')
    const el=piece?root.querySelector('[data-play="'+piece.dataset.piece+'"]'):e.target.closest('[data-play]')
    if(!el||e.button!==0)return
    // A swipe across the keyboard should scroll without playing the
    // initial note. A native scroll generates pointercancel instead of up.
    if(e.pointerType==='touch'&&el.closest('.key-strip'))return
    el.focus({preventScroll:true})
    play(el.dataset.play,piece)
  }
  root.listen=notes=>{instrument([notes].flat());tell(soundEnabled()?'Find those pitches on the keyboard.':'Turn on the speaker, then press Listen again.')}
  root.onkeydown=e=>{
    if(mode==='keys'&&!guided&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&
       e.target.closest('.piano,.register')&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      shift(e.key==='ArrowLeft'?-1:1)
      return
    }
    if(e.target.matches('[data-hear]')&&(e.key==='Enter'||e.key===' ')){
      e.preventDefault()
      instrument([Number(e.target.dataset.hear)],'keys',value)
    }
  }
  root.onpointerdown=down
  root.onpointerup=e=>{
    if(e.pointerType!=='touch')return
    const key=e.target.closest('.key-strip [data-play]')
    if(key)play(key.dataset.play)
  }
  root.onclick=e=>{
    const b=e.target.closest('button,[data-hear]')
    if(!b)return
    if(b.closest('.musicianship')||!root.contains(b))return
    const k=b.dataset
    if('source' in k){mode=k.source;note=60;shape='Major';tonic=acc=0;value=1;draw();return}
    if('shift' in k){shift(Number(k.shift));return}
    if('mute' in k){
      const s=Number(k.mute)
      if(muted.has(s))muted.delete(s)
      else muted.add(s)
    }
    if('play' in k){if(!e.detail)play(k.play);return}
    if('sound' in k){tell(soundEnabled()?'Audio enabled. Play a note.':'Sound off. Visual practice is still available.');return}
    if('hear' in k){instrument([Number(k.hear)],'keys',value);return}
    if('acc' in k){
      acc=Math.max(-7,Math.min(7,acc+Number(k.acc)))
      if(guided&&d.instrument==='signature')input('play:'+acc)
      else tell(signature(acc)+' · '+Math.abs(acc)+(acc<0?' flats':' sharps'))
    }
    if('rhythm' in k){
      const picker=root.querySelector('[data-picker=Duration]')
      rhythm=!rhythm
      picker.hidden=rhythm
      b.textContent=rhythm?'Exit drill':'Read rhythm'
      if(rhythm){
        value=lengths[Math.floor(Math.random()*lengths.length)]
        tell('Read the stem and note head. How many beats in 4/4?')
      }else{
        value=lengths[picker.selectedIndex]
        tell('Tap a key or the written note to hear it.')
      }
    }
    if('beats' in k){
      if(value!==Number(k.beats)){
        retry(b)
        tell('Try again. A filled note with a flag is half a beat. An open note with a stem is two beats.')
      }else{
        rhythm=false
        const picker=root.querySelector('[data-picker=Duration]')
        picker.hidden=false
        picker.selectedIndex=lengths.indexOf(value)
        root.querySelector('[data-rhythm]').textContent='Read rhythm'
        refresh()
        correct(root.querySelector('.heard'))
        tell(durations[picker.selectedIndex]+' note · '+value+' beat'+(value===1?'':'s')+' in 4/4.')
      }
      return
    }
    if('strum' in k){
      strokes=[...strokes.slice(-7),k.strum==='up'?'↑':'↓']
      const chord=voicing()
      if(chord.length)instrument(k.strum==='up'?chord.reverse():chord,mode,1,.028)
    }
    if('chord' in k){
      if(held.length)instrument(held,'keys',1)
      else tell('Tap keys to select a chord first.')
    }
    if('clear' in k){held=[];muted.clear();beat=[];taps=[];strokes=[];frets.fill(0);if(guided)input('clear')}
    refresh()
  }
  root.onchange=e=>{
    const el=e.target
    if(el.dataset.picker==='Guide')shape=el.value
    if(el.dataset.picker==='Root')tonic=el.selectedIndex
    if(el.dataset.picker==='Duration'){value=lengths[el.selectedIndex];instrument([note],'keys',value);tell(el.value+' note · '+value+' quarter-note beats')}
    refresh()
  }
  root.playKey=e=>{
    if(mode==='pads')return padNames[Number(e.key)-1]
    if(mode!=='keys'&&mode!=='staff')return
    const i=shortcuts.indexOf(e.key.toLowerCase())
    return i<0||e.key.length!==1?undefined:String(registers[register]+i)
  }
  root.strike=play
  root.guide=(type,t,answer,index,act)=>{
    const fresh=!guided||round!==index
    guided=true;target=t;selected=answer;input=act;round=index
    mode={ear:'keys',signature:'staff'}[type]||type
    if(fresh){acc=0;value=1;note=60;draw()}
    if(type==='signature'&&answer.length===0)acc=0
    if(type==='ear'&&fresh)tell(hint()+'Press Listen again to hear the target.')
    refresh()
  }
  root.resetStudio=()=>{acc=tonic=0;value=1;shape='Major';if(guided)input('clear');draw()}
  draw()
}
export {practiceMusic} from './music.js'
