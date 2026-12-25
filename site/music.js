// Music controls send only individual learner actions to the exercise controller.
export const tuning={guitar:[40,45,50,55,59,64],uke:[67,60,64,69]}
export const white=[48,50,52,53,55,57,59,60,62,64,65,67,69,71,72]
const notes=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B']
export const pitch=m=>notes[m%12]+(Math.floor(m/12)-1)
export const keys=['C','G','D','A','E','B','F♯','C♯']
export const flats=['C','F','B♭','E♭','A♭','D♭','G♭','C♭']
export const signature=n=>(n<0?flats[-n]:keys[n])+' major'
export const pads={kick:'Kick',snare:'Snare',hat:'Hi-hat',tom:'Tom'}
export function describe(type,t){
  if(type==='signature')return signature(t)
  if(type==='pads')return pads[t]
  if(tuning[type]){
    const [s,f]=t.split(':').map(Number)
    return pitch(tuning[type][s]+f)+' on string '+(tuning[type].length-s)
  }
  return [t].flat().map(pitch).join(' + ')
}
export function practiceMusic(ui,n){
  const {instrument:type,targets}=n.drill
  let i=0,chosen=new Set(),done=false
  function draw(msg=''){
    const t=targets[i],listen=type==='ear'
    const prompt=type==='signature'?'Set the signature for ':type==='pads'?'Strike the ':tuning[type]?'Find ':type==='staff'?'Play the written note':listen?'Match the sound by ear':'Play '
    const label=type==='staff'||listen?'':describe(type,t)
    ui.html(`<div class="music-task" data-round="${i}">
      <small>Challenge ${i+1} / ${targets.length}</small>
      <strong>${prompt}${label}</strong>
      ${listen?'<button class="chip" data-act="listen">Listen again</button>':''}
      <p>${type==='signature'?'Choose the correct number of sharps or flats.':type==='pads'?'Use a drum pad or its keyboard shortcut.':tuning[type]?'Select a fret on the numbered string.':type==='staff'?'Read the colored note and find its key below.':'Tap notes to select or deselect them.'}</p>
      <div class="readout" aria-live="polite">${msg||([...chosen].map(x=>describe(type,x)).join(' · ')||'Use the instrument to answer.')}</div>
      <div class="music-check"><button class="chip" data-act="clear">Clear</button>
      <button class="primary" data-act="check">Check answer</button></div></div>`)
    ui.setTarget?.(type,t,[...chosen],i)
  }
  ui.act=key=>{
    if(done)return
    if(key==='listen'){ui.listen?.(targets[i]);return}
    if(key==='clear'){chosen.clear();draw();return}
    if(key==='check'){
      const expected=[targets[i]].flat()
      if(chosen.size!==expected.length||!expected.every(v=>chosen.has(v))){
        const tip=type==='staff'?'Count lines and spaces from the clef landmark.':type==='ear'?'Replay the sound and compare the lowest note first.':type==='signature'?'Check the order of sharps or flats.':tuning[type]?'Move one semitone per fret on the requested string.':type==='pads'?'Check the pad label and try again.':'Check the octave number and count semitones.'
        draw('Try again. '+tip)
        ui.retry?.('check')
        return
      }
      const answer=describe(type,targets[i])
      if(i+1===targets.length){
        done=true
        if(patterns[n.id])return rhythmTest(ui,patterns[n.id])
        ui.html('<div class="readout correct">All three matched. Last answer · '+answer+'</div>')
        ui.pass();return
      }
      i++;chosen.clear();draw('Correct · '+answer+'. Try the next one.')
      ui.reward?.('.readout',i-1)
      return
    }
    if(!key.startsWith('play:'))return
    const value=key.slice(5),v=tuning[type]||type==='pads'?value:Number(value)
    if(!Array.isArray(targets[i]))chosen.clear()
    if(chosen.has(v))chosen.delete(v)
    else chosen.add(v)
    draw()
  }
  draw()
}

// Subdivision positions are graded separately from the instrument warmup.
// The visual pulse works with sound off and does not require precise motor timing.
export const patterns={
  'music-5':[4,[0,2,3],'Four quarter beats. Rest only on the second beat.'],
  'music-12':[6,[0,3],'Six eighths. Mark the start of each dotted-quarter group.'],
  'music-18':[8,[1,3,5,7],'Eight eighths. Accent the offbeats between the four quarter notes.']
}
function rhythmTest(ui,[size,target,prompt]){
  const hits=new Set()
  function show(){
    ui.html('<div class="scenario">'+prompt+'</div><div class="choices">'+Array.from({length:size},(_,i)=>
      '<button class="chip '+(hits.has(i)?'active':'')+'" aria-pressed="'+hits.has(i)+'" data-act="slot-'+i+'">'+(i+1)+'</button>').join('')+
      '</div><div class="readout" aria-live="polite">Tap the subdivisions that should sound.</div>'+
      '<button class="chip" data-act="audition">Play bar</button><button class="primary" data-act="check">Check rhythm</button>')
  }
  ui.act=async key=>{
    if(key==='audition'){
      const {instrument}=await import('./game.js')
      const b=ui.find('[data-act=audition]')
      if(!b.isConnected||b.disabled)return
      b.disabled=true
      for(let i=0;i<size;i++){
        if(!b.isConnected)return
        const slot=ui.find('[data-act=slot-'+i+']')
        slot.classList.add('now-playing')
        slot.textContent='●'
        if(hits.has(i))instrument([],'snare')
        await new Promise(resolve=>setTimeout(resolve,size===4?500:250))
        slot.textContent=i+1
        slot.classList.remove('now-playing')
      }
      b.disabled=false
    }else if(key==='check'){
      const mismatch=Array.from({length:size},(_,i)=>i).find(i=>hits.has(i)!==target.includes(i))
      if(mismatch!==undefined){
        ui.show('Listen again from slot '+(mismatch+1)+'. Check the pulse before adding the next hit.')
        ui.retry?.('check')
      }else{
        ui.html('<div class="readout correct">Bar matched. '+prompt+'</div>')
        ui.pass()
      }
    }else if(key.startsWith('slot-')){
      const k=Number(key.slice(5))
      if(hits.has(k))hits.delete(k)
      else hits.add(k)
      show()
    }
  }
  show()
}
