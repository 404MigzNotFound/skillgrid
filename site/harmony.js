import {pitch} from './music.js'

// Match complete pitch-class sets. Repeated notes on different strings
// or octaves do not add chord tones. Keep the actual bass for inversions.
const forms=[
  ['0 4 7','','major'],['0 3 7','m','minor'],
  ['0 3 6','dim','diminished'],['0 4 8','aug','augmented'],
  ['0 2 7','sus2','suspended 2nd'],['0 5 7','sus4','suspended 4th'],
  ['0 4 7 10','7','dominant 7th'],['0 4 7 11','maj7','major 7th'],
  ['0 3 7 10','m7','minor 7th'],['0 3 7 11','m(maj7)','minor major 7th'],
  ['0 3 6 9','dim7','diminished 7th'],['0 3 6 10','m7♭5','half-diminished 7th'],
  ['0 4 7 9','6','major 6th'],['0 3 7 9','m6','minor 6th'],
  ['0 2 4 7','add9','add 9'],['0 2 3 7','m(add9)','minor add 9'],
  ['0 5 7 10','7sus4','dominant 7th sus4'],
  ['0 2 4 7 10','9','dominant 9th'],['0 2 4 7 11','maj9','major 9th'],
  ['0 2 3 7 10','m9','minor 9th'],['0 2 4 7 9','6/9','sixth add 9'],
  ['0 2 3 5 7 10','m11','minor 11th'],['0 2 4 5 7 10','11','dominant 11th']
]
const names=new Map(forms.map(([steps,symbol,name])=>[steps,{symbol,name}]))
const label=m=>pitch(60+m).slice(0,-1)
export function identify(notes){
  const tones=[...new Set(notes.map(m=>m%12))]
  if(tones.length<3)return null
  const bass=Math.min(...notes)%12
  // Some sets have multiple names (e.g. C6 and Am7). Prefer a root
  // in the bass, then a stable reading independent of selection order.
  tones.sort((a,b)=>(a-bass+12)%12-(b-bass+12)%12)
  for(const root of tones){
    const steps=tones.map(m=>(m-root+12)%12).sort((a,b)=>a-b).join(' ')
    const form=names.get(steps)
    if(form)return {
      symbol:label(root)+form.symbol+(root===bass?'':'/'+label(bass)),
      name:label(root)+' '+form.name
    }
  }
  return null
}

// Every window starts and ends on a natural key. Preserve the original
// 25-key shortcut layout and the central C3–C5 window.
export const registers=[21,24,36,48,60,72,84]
export const natural=m=>![1,3,6,8,10].includes(m%12)
