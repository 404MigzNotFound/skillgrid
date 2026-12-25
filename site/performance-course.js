// MIDI pitches are also used by the existing keyboard. Scores contain no recordings.
const score={score:true}
const project={score:true,project:true}
const names='C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ')
const note=n=>names[n%12]+(Math.floor(n/12)-1)
// Use sharp spellings for raised scale degrees in sharp keys.
const phrase=(ns,comment,sharps=false)=>[ns.map(n=>sharps?note(n).replace('A♭','G♯').replace('E♭','D♯').replace('B♭','A♯'):note(n)).join(' '),comment,ns]
const root=k=>({C:60,D:62,F:65,G:67,A:69}[k])
const diatonic=[0,2,4,5,7,9,11,12]
export const music=[
[0,'reading','Sight-reading','Read a three-note phrase from a starting pitch on the treble staff.','In C major, move one letter for each line-to-space step. Listen to the result and compare its contour.',
'Start:C,D,F|Steps up:1,2,3|Finish:repeat,return,rise','phrase',
(k,s,f)=>{const a=diatonic.indexOf(root(k)-60);return phrase([a,a+s,f==='repeat'?a+s:f==='return'?a:a+s+1].map(i=>60+diatonic[i]),'White keys · one staff position per step')},score],
[1,'scale','Scale construction','Build the first four degrees of a scale from a movable tonic.','A major opening uses whole, whole, half steps. Minor lowers degree three and Lydian raises degree four.',
'Key:C,D,G|Mode:major,minor,Lydian','opening notes',
(k,m)=>phrase([0,2,m==='minor'?3:4,m==='Lydian'?6:5].map(v=>root(k)+v),'Compare degrees three and four',k==='D'),score],
[2,'meter','Durations & rests','Assemble a four-beat measure from a held note, silence and shorter notes.','In 4/4 a quarter gets one beat. Each eighth fills half a beat even after a rest.',
'Held beats:1,2,3|Rest beats:0,1,2|Eighths:0,1,2,3,4','beats remaining',
(h,r,n)=>[4-h-r-n/2,'A negative count runs into the next bar.'],{project:true,goals:['0','0','0']}],
[3,'touch','Dynamics & touch','Shape a phrase with an accent and a gradual change in key velocity.','Forte is stronger than piano. A crescendo raises the attack level, while articulation controls note length separately.',
'Start velocity:40,60,80|Change per note:-10,0,10|Final accent:0,5,10','last velocity',
(s,d,a)=>[s+3*d+a,'Play four repeated C notes',[60,60,60,60],[s,s+d,s+2*d,s+3*d+a]],score],
[4,'relative','Relative minor','Find the relative minor tonic and play its triad.','The relative minor lies three semitones below the major tonic. The two scales share a key signature.',
'Major:C,D,G|Shift:-5,-3,-2|Third:minor,major','new triad',
(k,d,m)=>{const v=root(k)+d;return phrase([v,v+(m==='minor'?3:4),v+7],'Compare bass and third')},{...score,goals:['A3 C4 E4','B3 D4 F♯4']}],
[5,'aural','Interval recognition','Build and audition two-note intervals from different bass notes.','Three semitones make a minor third, four a major third and seven a perfect fifth. Compare across registers.',
'Bass:C,D,F|Distance:3,4,7,12','upper note',
(k,d)=>[note(root(k)+d),({3:'Minor third',4:'Major third',7:'Perfect fifth',12:'Octave'})[d],[root(k),root(k)+d]],score],
[6,'progression','Chord progressions','Arrange a three-chord bass line in C, D or G major.','I rests on the tonic, IV is five semitones higher and V is seven higher. Listen for resolution back to I.',
'Key:C,D,G|Middle:IV,V,vi|End:I,V,vi','bass line',
(k,m,f)=>phrase([0,({IV:5,V:7,vi:9})[m],({I:0,V:7,vi:9})[f]].map(x=>x+root(k)),'Roots only · compare V to I'),{...project,goals:['C4 G4 C4','D4 G4 A4','G4 D5 G4']}],
[7,'grouping','Rhythmic dictation','Reconstruct a bar in eighth-note subdivisions from accents and duration.','An accent every three eighth notes suggests compound grouping. Count the subdivisions remaining after the last complete group.',
'Eighths:6,9,12|Spacing:2,3,4,5','complete groups',
(n,d)=>[Math.floor(n/d),n%d+' subdivisions left',Array.from({length:n},(_,i)=>i%d?60:72)],score],
[8,'cadence','Cadence lab','Resolve a pair of chord roots in a major key and hear its cadence.','In this root-position model V–I is authentic, IV–I plagal and V–vi deceptive. An arrival on V is a half cadence.',
'Key:C,F,G|Approach:IV,V|Arrival:I,V,vi','cadence',
(k,a,b)=>[b==='V'?'Half':b==='I'?a==='IV'?'Plagal':'Authentic':a==='V'?'Deceptive':'Other','Bass movement',[root(k)+(a==='IV'?5:7),root(k)+({I:0,V:7,vi:9})[b]]],score],
[9,'melodic','Melodic minor','Alter the top of a minor scale and hear the effect of direction.','Classical melodic minor raises degrees six and seven ascending. Descending normally uses natural minor here.',
'Tonic:A,D,G|Sixth:8,9|Seventh:10,11|Direction:up,down','upper tetrachord',
(k,a,b,d)=>{const ns=[7,a,b,12].map(i=>root(k)+i);return phrase(d==='up'?ns:ns.reverse(),'Count semitones from the tonic',k==='A')},{...score,goals:['A5 G5 F5 E5','A4 B4 C♯5 D5']}],
[10,'modulation','Modulation','Establish a new tonal center through a dominant-to-tonic resolution.','A dominant bass lies seven semitones above its tonic. An isolated accidental is weaker evidence than a confirming cadence.',
'Old tonic:C,D,F|New tonic shift:2,5,7|Approach:IV,V','closing bass notes',
(k,s,a)=>phrase([root(k),root(k)+s+(a==='V'?7:5),root(k)+s],'The middle pitch prepares the arrival.'),{...score,goals:['C4 D5 G4','D4 E5 A4']}],
[11,'counterpoint','Counterpoint','Check the motion between two independent voices for consecutive perfect fifths.','Two fifths moving in the same direction create parallel fifths. Contrary movement sends the voices in opposite directions.',
'Bass motion:1,2,3|Upper motion:-2,0,1,2,3','voice motion',
(b,t)=>[t===b?'Parallel fifths':t<0?'Contrary':!t?'Oblique':'Similar','Sound both pairs in turn',[48,55,48+b,55+t]],{...project,goals:['Parallel fifths','Oblique','Similar']}],
[12,'function','Harmonic analysis','Label the quality of a diatonic chord by stacking alternate degrees in major.','The major scale produces major I, IV and V, minor ii, iii and vi, and diminished vii.',
'Key:C,D,F|Degree:1,2,3,4,5,6,7','triad quality',
(k,d)=>{const ns=[d-1,d+1,d+3].map(i=>root(k)+diatonic[i%7]+12*Math.floor(i/7));return [d===7?'Diminished':[1,4,5].includes(d)?'Major':'Minor',ns.map(note).join(' '),ns]},score],
[13,'orchestrate','Orchestration','Distribute a concert melody between a flute, a B-flat clarinet and a cello.','Write clarinet pitches two semitones above concert pitch. This exercise also allows an octave displacement for register.',
'Concert:C,F,G|Part:flute,clarinet,cello|Octave:-1,0,1','written part',
(k,p,o)=>phrase([0,2,4].map(x=>root(k)+x+12*o+(p==='clarinet'?2:0)),'Verify sounding pitch before doubling.',p==='clarinet'),{...score,goals:['D4 E4 F♯4','G4 A4 B4']}],
[14,'variation','Composition','Create a four-note variation by transposing and transforming a motif.','Retrograde reverses note order. Inversion reflects intervals around the opening pitch while keeping the rhythm.',
'Tonic:C,D,G|Second:2,4,5|Third:5,7,9|Transform:original,reverse,invert','variation',
(k,a,b,t)=>{let xs=[0,a,b,2];if(t==='reverse')xs.reverse();return phrase(xs.map(x=>root(k)+(t==='invert'?-x:x)),'Compare the opening and closing intervals')},project],
[15,'ensemble','Recital project','Build and audition a complete eight-note phrase across three keys.','A leading tone resolves upward by one semitone. Prepare the final arrival and compare it with an open dominant ending.',
'Key:C,D,F|Opening:step,skip|Peak:5,7,9|Close:open,resolved','melody',
(k,a,b,c)=>phrase([0,a==='step'?2:4,4,b,5,4,...(c==='open'?[2,7]:[-1,0])].map(x=>x+root(k)),'Read, play and check the last interval.'),project]
]
