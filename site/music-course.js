// Independent, cumulative practice. Skillgrid tiers group selected syllabus topics,
// not exam equivalences. All prompts, cases and hints are authored here.
const levels=['Beginner','Intermediate','Advanced','Mastery']
const bands=['Initial–2','3–4','5–6','7–8']
const towns=['Melody Harbor','Harmony Gardens','Symphony Heights','Maestro Summit']
const modules=[
  ['Grand staff','Reading the grand staff'],['Keyboard','Finding your way on the piano'],['First pulse','Beat, rests and meter'],['Open strings','Guitar and ukulele basics'],
  ['Key signatures','Reading sharps and flats'],['Intervals','Interval training'],['Triads','Building major and minor triads'],['Rhythm studio','Dotted values and compound meter'],
  ['Voicings','Inversions and seventh chords'],['Fretboard','Chord shapes on two instruments'],['Minor keys','Minor scales and key changes'],['Time & texture','Syncopation and counterpoint'],
  ['Harmony','Harmonic function and voice leading'],['Score study','Transposing instruments and score reading'],['Ear training','Listening for chord quality'],['Recital hall','Practical musicianship review']
]
// Each lesson uses two diagnostic questions, two alternate transfer cases
// and playable targets. Pitch numbers follow the MIDI convention (C4 = 60).
const list=[]
function lesson(module,title,instrument,targets,summary,rule,example,q1,q2,task,a,b){
  list.push({module,title,instrument,targets,summary,rule,example,q1,q2,task,cases:[a,b]})
}
lesson(0,'Treble landmarks','staff',[60,64,67],
 'Find middle C and read the treble lines.','The treble clef curls around the second line, G4. Lines and spaces alternate through the alphabet.','Above middle C, D fills the space below the staff and E sits on its bottom line.',
 ['Which note sits on the lowest treble line?','E4','G4','G is one line higher.','D4','D lies below the bottom line.'],
 ['Where is middle C in treble clef?','One ledger line below','Bottom line','E occupies the bottom line.','Second space','The second space holds A.'],
 'Name the pitch.',['Treble clef, first space','F4','The first space lies between E and G.'],['Treble clef, third line','B4','Count E, G, B from the bottom.'])
lesson(0,'Bass landmarks','staff',[48,53,59],
 'Read the lower staff using the two bass clef dots.','The dots frame F3, the fourth line up. Read from G2 on the lowest line.','C3 sits in the second space, below the middle line D3.',
 ['Which clef places F3 between its dots?','Bass','Treble','Treble curls around G4.','Alto','Alto centers on middle C.'],
 ['What is the highest bass line?','A3','B3','B is in the space above.','F3','F is the fourth line.'],
 'Identify the bass note.',['Middle line of bass clef','D3','Read upward through G, B, D.'],['Space beneath the top bass line','G3','This space lies between F and A.'])
lesson(1,'Octaves & steps','keys',[60,61,72],
 'Use the black keys to locate C and its octave.','One semitone moves to the nearest key. An octave spans twelve semitones.','E to F is one semitone, even though both keys are white.',
 ['What sits immediately left of a pair of black keys?','C','F','F sits before three black keys.','D','D sits between two black keys.'],
 ['How many semitones make an octave?','12','8','Eight counts letter names inclusively.','7','Seven semitones make a perfect fifth.'],
 'Choose the distance in semitones.',['Move from B3 to C4','1','These are neighboring keys.'],['Move from C4 to D4','2','There is a black key between them.'])
lesson(1,'Major scale map','keys',[65,71,72],
 'Locate the two semitone gaps in C major.','A major scale has half steps between degrees three and four, then seven and eight.','In C major the leading note B sits just below C.',
 ['Which C major degree is F?','Fourth','Third','E is third.','Fifth','G is fifth.'],
 ['Which pair is a semitone apart?','B and C','G and A','G sharp lies between them.','C and D','C sharp lies between them.'],
 'Choose the scale degree in C major.',['E above the tonic','Third','Count C, D, E.'],['G above the tonic','Fifth','G is the dominant.'])
lesson(2,'Pulse & rests','pads',['kick','snare','hat'],
 'Compare a beat, its subdivision and a rest.','A quarter note takes one beat in 4/4. A rest uses time even when the instrument is silent.','Two eighth notes take the same time as one quarter note.',
 ['How many quarter-note beats fill 4/4?','Four','Two','Two would fill 2/4.','Three','Three would fill 3/4.'],
 ['What happens during a rest?','Count silently','Stop counting','The pulse must continue.','Speed up','Rests have fixed relative values.'],
 'How many quarter-note beats?',['A half note','Two','A half equals two quarters.'],['A whole note in 4/4','Four','A whole equals four quarters.'])
lesson(3,'String names','guitar',['0:0','1:0','3:0'],
 'Trace the open guitar strings and their fretted neighbors.','Standard tuning runs E A D G B E from thick to thin. Each fret raises the pitch one semitone.','The first fret on the low E string gives F.',
 ['What does fret zero mean?','Open string','Muted string','A muted string is often marked X.','First fret','The first fret raises pitch.'],
 ['Which string is highest in standard guitar tuning?','Thin E','Thick E','The thick E sounds two octaves lower.','B','One higher string remains.'],
 'Which pitch sounds?',['Open A string, two frets higher','B','Two semitones above A give B.'],['Open D string, two frets higher','E','E is two semitones above D.'])
lesson(4,'Sharp keys','signature',[1,2,3],
 'Use the final sharp to identify a major tonic.','Read sharps in the order F C G D A E B. Move one semitone above the last sharp for the major key.','With F sharp and C sharp, the last sharp leads to D major.',
 ['Which major key has one sharp?','G major','D major','D needs two sharps.','F major','F has one flat.'],
 ['What is the third sharp added?','G sharp','D sharp','D sharp is fourth.','C sharp','C sharp is second.'],
 'Identify the major key.',['Four sharps ending on D sharp','E major','E is just above D sharp.'],['Three sharps ending on G sharp','A major','A follows G sharp.'])
lesson(4,'Flat keys','signature',[-1,-2,-3],
 'Read flat signatures on both staves.','Flats arrive in the order B E A D G C F. With multiple flats, the second-last flat names the major key.','One flat is the exception, F major.',
 ['Which flat appears first?','B flat','E flat','That is the second flat.','A flat','That is the third flat.'],
 ['Which major key has two flats?','B flat','E flat','E flat has three.','F','F has just one.'],
 'Identify the major key.',['Four flats ending on D flat','A flat major','The preceding flat is A flat.'],['Three flats ending on A flat','E flat major','The preceding flat is E flat.'])
lesson(5,'Interval shapes','keys',[[60,64],[60,67],[60,72]],
 'Build intervals from a fixed lower note.','Count letters inclusively for interval number and semitones for quality. A perfect fifth spans seven semitones.','C to E spans three letter names and four semitones, a major third.',
 ['Which interval spans eight letter names?','Octave','Seventh','A seventh stops one letter earlier.','Sixth','A sixth spans six letters.'],
 ['Which interval is seven semitones wide from C to G?','Perfect fifth','Minor third','A minor third spans three semitones.','Perfect fourth','A perfect fourth spans five.'],
 'Choose the interval.',['C up to F','Perfect fourth','F is the fourth letter and five semitones higher.'],['C up to D','Major second','D is two semitones higher.'])
lesson(6,'Major & minor','keys',[[60,64,67],[60,63,67],[62,65,69]],
 'Hear how changing the third changes a triad.','Stack a third and fifth above a root. Lower the major third by one semitone to form a minor triad.','C minor contains E flat instead of E natural.',
 ['Which note changes between C major and C minor triads?','The third','The root','Both start on C.','The fifth','Both contain G.'],
 ['What is the third of D minor?','F','F sharp','That gives D major.','A','A is the fifth.'],
 'Identify the chord quality.',['A, C, E','Minor','C is three semitones above A.'],['F, A, C','Major','A is four semitones above F.'])
lesson(6,'Ukulele chords','uke',['3:3','2:0','0:2'],
 'Read chord boxes in standard high-G ukulele tuning.','Ukulele strings run G C E A. In reentrant tuning, the first G sounds above the following C.','The shape 0003 raises A to C for a C major chord.',
 ['Which open string sounds lowest in high-G tuning?','C','G','This G is reentrant.','A','A is the highest open string.'],
 ['Which pitches form C major?','C E G','C E flat G','That is C minor.','C F G','F replaces the third.'],
 'Find the pitch.',['A string at fret two','B','Move up two semitones.'],['C string at fret two','D','D is a whole step above C.'])
lesson(7,'Compound pulse','pads',['hat','kick','snare'],
 'Group six eighth notes into two larger beats.','In a typical 6/8 bar, each dotted-quarter beat divides into three eighth notes. A dot adds half the original value.','A dotted quarter lasts three eighth notes, so a 6/8 bar contains two dotted quarters.',
 ['What does a dot add?','Half the value','A full beat','The amount depends on the original value.','Double the value','The total becomes one and a half times the value.'],
 ['How many main beats are typical in 6/8?','Two','Six','Six counts subdivisions.','Three','Three pairs suggest 3/4.'],
 'Count the dotted-quarter beats.',['A compound 9/8 bar','Three','Nine eighths form three groups.'],['A compound 12/8 bar','Four','Twelve eighths form four groups.'])

lesson(8,'Triad inversions','keys',[[52,55,60],[55,60,64],[60,64,67]],
 'Rearrange a triad without changing its notes.','The lowest sounding note determines inversion. Put the third in the bass for first inversion, the fifth for second.','G beneath C and E makes a second-inversion C major triad.',
 ['What determines inversion?','Bass note','Highest note','The top may change freely.','Volume','Dynamics do not change pitch order.'],
 ['C major with E in the bass is in which position?','First inversion','Second inversion','That needs G underneath.','Root position','That needs C underneath.'],
 'Choose the inversion.',['D minor over F','First','F is the third.'],['D minor over A','Second','A is the fifth.'])
lesson(8,'Dominant seventh','keys',[[55,59,62,65],[60,64,67,70],[53,57,60,63]],
 'Build a dominant seventh from its chord members.','Add a minor seventh to a major triad. The third and seventh of this chord form a tritone.','G7 contains G, B, D and F, with B and F forming the tritone.',
 ['Which note turns G major into G7?','F','F sharp','F sharp creates a major seventh.','E','E adds a sixth.'],
 ['What is the interval between B and F above it?','Diminished fifth','Perfect fifth','F sharp supplies the perfect fifth.','Major third','D sharp supplies this third.'],
 'Find the seventh.',['C dominant seventh','B flat','A minor seventh lies ten semitones up.'],['D dominant seventh','C','C natural is a minor seventh above D.'])
lesson(9,'Guitar voicings','guitar',['2:2','4:1','5:3'],
 'Find the same chord member on different strings.','An open C shape uses X32010 from low to high. The X tells you to skip the lowest string.','Fret three on the A string gives C, a useful bass for C major.',
 ['Which bass suits root-position C?','C','E','E gives first inversion.','G','G gives second inversion.'],
 ['What does X mean on a string chart?','Skip or mute','Play open','An open string uses zero.','Press fret ten','The X is a mute mark.'],
 'Identify the pitch.',['High E, third fret','G','Move three semitones up from E.'],['B string, first fret','C','B and C are neighbors.'])
lesson(9,'Suspended shapes','uke',['1:2','2:1','3:3'],
 'Compare suspended tones with the third of a triad.','A suspended fourth chord uses degrees one, four and five. A suspended second substitutes degree two for three.','In Csus4 the pitch F replaces E.',
 ['Which note replaces E in Csus2?','D','F','F gives a suspended fourth.','G','G is already in the chord.'],
 ['Which member usually identifies major versus minor?','Third','Fifth','Both simple qualities share a perfect fifth.','Root','The same root can support either.'],
 'Name the chord.',['D, G, A','Dsus4','G is a fourth above D.'],['D, E, A','Dsus2','E is a second above D.'])
lesson(10,'Minor key colors','keys',[56,59,60],
 'Distinguish natural and harmonic minor by the leading note.','Harmonic minor raises degree seven relative to natural minor. Relative major and minor share a key signature.','A harmonic minor contains G sharp, a half step below A.',
 ['Which major key shares the signature of A minor?','C major','A major','A major has three sharps.','F major','F major has one flat.'],
 ['Which note rises in A harmonic minor?','G','F','Raising F also would change the scale further.','C','C is the minor third.'],
 'Supply the raised seventh.',['D harmonic minor','C sharp','C sharp leads to D.'],['E harmonic minor','D sharp','D sharp leads to E.'])
lesson(11,'Offbeat accents','pads',['snare','hat','kick'],
 'Place a drum hit between two main beats.','Syncopation emphasizes a normally weak part of the meter. A tie joins durations on the same pitch.','Sustaining a sound from an offbeat across the next strong beat can create syncopation.',
 ['Which marking joins durations at the same pitch?','Tie','Slur','Slurs group a phrase.','Staccato','Staccato shortens articulation.'],
 ['Which change creates an offbeat accent?','Stress the subdivision','Play every beat equally','That keeps the accents uniform.','Lower the tempo','Tempo changes speed.'],
 'Name the rhythmic feature.',['Extra stress on a weak subdivision','Syncopation','The weak position receives emphasis.'],['A regular recurring beat','Pulse','The beat is the underlying pulse.'])
lesson(12,'Voice leading','keys',[[60,67],[59,68],[57,69]],
 'Track the direction of two independent voices.','In contrary motion voices travel in opposite directions. Oblique motion holds one voice still.','If the bass falls while the soprano rises, the lines move in contrary motion.',
 ['Which motion holds one part still?','Oblique','Parallel','Both voices move in parallel motion.','Contrary','Both move in opposite directions.'],
 ['What defines parallel motion?','Same direction and interval','Only the same direction','Similar motion can change interval size.','One sustained note','One sustained part suggests oblique motion.'],
 'Classify the movement.',['Both parts move up a third and stay a sixth apart','Parallel','The spacing is maintained.'],['Bass rises as soprano falls','Contrary','The directions oppose each other.'])
lesson(12,'Diminished chords','keys',[[59,62,65],[59,62,65,68],[59,62,65,69]],
 'Distinguish diminished and half-diminished sevenths.','A diminished triad stacks two minor thirds. A fully diminished seventh adds another minor third above it.','B, D, F and A flat form a fully diminished seventh chord.',
 ['Which interval frames a diminished triad?','Diminished fifth','Perfect fifth','This is one semitone too wide.','Augmented fifth','That spans eight semitones.'],
 ['What distinguishes a half-diminished seventh from a fully diminished one?','Higher seventh','Different third','Both use a minor third.','Perfect fifth','Both use a diminished fifth.'],
 'Classify the seventh chord.',['B, D, F, A','Half-diminished','A is a minor seventh above B.'],['B, D, F, A flat','Fully diminished','A flat is a diminished seventh above B.'])
lesson(13,'Concert pitch','staff',[58,62,65],
 'Translate a written pitch to its sounding equivalent.','A B-flat clarinet sounds a major second lower than written. A concert-pitch instrument sounds as written.','Written C4 on B-flat clarinet sounds B-flat3.',
 ['How does B-flat clarinet sound relative to its part?','A tone lower','A tone higher','Reverse that direction for concert pitch.','At written pitch','That applies to non-transposing instruments.'],
 ['What should a B-flat clarinet read to sound concert C4?','D4','C4','Written C gives B flat.','B-flat3','This sounds A flat.'],
 'Find concert pitch for B-flat clarinet.',['Written G4','F4','Move down a whole tone.'],['Written E4','D4','Move down two semitones.'])
lesson(13,'Related keys','signature',[4,-4,5],
 'Read key signatures within a score and check tonal context.','A key signature alone does not establish the tonic. Look at phrase endings and leading notes for evidence of a key change.','Three sharps can indicate A major or F-sharp minor.',
 ['Which is the relative minor of E major?','C-sharp minor','E minor','E minor is the parallel minor.','A minor','A minor has no sharps.'],
 ['Which evidence best supports a new tonic?','A confirming cadence','A single accidental','An accidental can be decorative.','A louder dynamic','Loudness does not define key.'],
 'Identify the relative minor.',['Four flats with A flat major','F minor','F lies a minor third below A flat.'],['Five sharps with B major','G-sharp minor','G sharp lies a minor third below B.'])
lesson(14,'Hearing intervals','ear',[[60,63],[60,64],[60,67]],
 'Listen to one interval at a time and reproduce it.','A minor third spans three semitones and a major third spans four. Compare the size while keeping the same lower pitch.','From C, E flat makes a minor third and E natural a major third.',
 ['Which third is narrower?','Minor','Major','Major has one extra semitone.','Both are equal','They differ by one semitone.'],
 ['How many semitones make a perfect fifth?','Seven','Six','Six gives a tritone.','Eight','Eight gives a minor sixth.'],
 'Identify the interval quality.',['D up to F','Minor third','F is three semitones above D.'],['D up to F sharp','Major third','F sharp is four semitones above D.'])
lesson(14,'Chord recognition','ear',[[60,64,67],[60,63,67],[60,63,66]],
 'Reproduce a single chord by ear and compare its color.','Identify the third first. A minor third with a diminished fifth suggests a diminished triad.','C, E flat and G flat stack two minor thirds.',
 ['Which chord has a lowered third and unchanged perfect fifth?','Minor','Major','Major has a major third.','Diminished','Diminished lowers the fifth too.'],
 ['Which alteration changes C minor to C diminished?','Lower G','Raise G','That expands the fifth.','Raise E flat','That restores C major.'],
 'Classify the triad.',['D, F, A flat','Diminished','The outer interval spans six semitones.'],['D, F, A','Minor','The outer interval is perfect.'])
lesson(15,'Recital review','keys',[[53,57,60,64],[55,59,62,65],[57,60,64,67]],
 'Check chord spellings and practical preparation for a performance.','Identify the seventh as well as the underlying triad. Check clefs, key, meter and pulse before playing.','F major seventh adds E to the F major triad.',
 ['Which seventh belongs to F major seventh?','E','E flat','That creates a dominant seventh.','D','That is a sixth.'],
 ['What is the most useful first step before sight-reading?','Scan clefs, key and meter','Play immediately','A short scan helps anticipate changes.','Skip the rests','Rests are part of the timing.'],
 'Classify the seventh chord.',['A, C, E, G','Minor seventh','The triad and seventh are minor.'],['G, B, D, F','Dominant seventh','The triad is major with a minor seventh.'])

function question([question,answer,wrong,hint,other,tip],at){
  const choices=[wrong,other],hints=[hint,tip]
  choices.splice(at,0,answer)
  hints.splice(at,0,null)
  return {question,choices,hints,answer:at,explanation:answer+'. '+hint+' '+tip}
}
export function musicCourse(){
  let previous=[]
  const nodes=modules.map(([title,topic],i)=>{
    const tier=Math.floor(i/4),id='music-module-'+(i+1)
    const certifications=['ABRSM · '+bands[tier],'Trinity · '+bands[tier]]
    const lessons=list.filter(l=>l.module===i).map(l=>{
      const k=previous.length,uid='music-'+(k+1)
      const quizzes=[question(l.q1,(k*7+1)%3),question(l.q2,(k*5+2)%3)]
      const route=['Read','Play','Check']
      const result={certifications,id:uid,title:l.title,icon:'music',lab:uid,summary:l.summary,points:[l.summary,l.rule],example:l.example,
        route,task:l.instrument==='ear'?'Listen to each isolated sound and match its notes on the keys.':'Complete three challenges on the instrument. Check each answer before moving on.',
        drill:{kind:'music',instrument:l.instrument,targets:l.targets},quizzes,transfer:{task:l.task,cases:l.cases},
        requires:[...previous],minutes:5+tier,xp:[100,150,200,250][tier]}
      previous.push(uid)
      return result
    })
    return {id,title,topic,level:levels[tier],icon:'music',lessons,certifications}
  })
  return {id:'music',title:'Music',color:'#20704f',ink:'#20704f',icon:'music',nodes,previous:[],towns}
}
