// Closed, deterministic teaching models. No network, accounts or command interpreter.
export const tracks=['cyber','net','trade','ai','music','software','game','cloud']
const toggle=(name,v=0)=>[name,v,['Off','On']]
const range=(name,max,v=0,min=0)=>[name,v,max,min]
const pick=(name,...values)=>[name,0,values]
const check=(label,ok,report)=>({label,ok:!!ok,report:String(report)})
const jobs=[]
function add(title,story,controls,hint,run){
 const id=jobs.length
 jobs.push({id,title,story,controls,hint,run,track:tracks[Math.floor(id/4)],tier:id%4})
}
add('The unusual invoice','From billing@harbor.example · Reply-To parcel.invalid · Authentication failed. A supplier asks to change payment details.',[pick('Inbox','Deliver','Hold','Trash'),toggle('Retain original headers'),toggle('Call supplier via directory')],'Preserve the message and use an independent channel.',([a,b,c])=>[
 check('Contain the request',a===1,['Exposed','Held for triage','Evidence removed'][a]),check('Keep evidence',b,b?'Headers saved':'No audit trail'),check('Verify the change',c,c?'Supplier denies it':'Unconfirmed request')])
add('The gatehouse','Open the public help page over HTTPS. Only staff on the private network may reach the console. Default policy denies other traffic.',[toggle('Public web'),toggle('Public console',1),toggle('Private console')],'Use separate rules for public and staff traffic.',([a,b,c])=>[
 check('Serve the help page',a,a?'HTTPS ready':'Page blocked'),check('Close public administration',!b,b?'Console exposed':'Denied'),check('Maintain staff access',c,c?'Staff connected':'Staff blocked')])
add('A lost tablet','A staff tablet has gone missing. The training tenant shows one live session and cached files. Keep the rest of the team online.',[pick('Sessions','Leave open','Revoke this device','Revoke all'),toggle('Remote lock'),toggle('Record incident')],'Contain the affected device and document the response.',([a,b,c])=>[
 check('Isolate only this device',a===1,['Session active','Session closed','Team interrupted'][a]),check('Protect local files',b,b?'Lock queued':'Cache at risk'),check('Preserve a timeline',c,c?'Time logged':'Evidence missing')])
add('Archive recovery','An archive failed its integrity check at 14:00. The last trusted snapshot is 12:00. Restore a verified copy in isolation before reconnecting.',[pick('Recovery image','14:00','12:00','11:00'),toggle('Isolate restore'),toggle('Compare trusted manifest'),toggle('Run read test')],'Use the newest trusted snapshot and test both integrity and readability.',([a,b,c,d])=>[
 check('Meet recovery point',a===1,['Damaged image','2 h gap','3 h gap'][a]),check('Contain restore',b,b?'Isolated':'Live workspace'),check('Verify files',a&&b&&c&&d,!c?'Unchecked':!a?'Mismatch':!d?'Read untested':!b?'Unsafe trial':'Readable and verified')])
add('Office offline','A workstation needs a unique address on 192.0.2.0/24. The router is .1 and printer .20. Connect the switch uplink.',[range('Host · last octet',32,20,1),range('Gateway · last octet',8,4,1),toggle('Uplink')],'Reserve the printer and router addresses. Send external traffic to .1.',([a,b,c])=>[
 check('Unique address',a!==1&&a!==20,'192.0.2.'+a+([1,20].includes(a)?' in use':'')),check('Reach router',b===1&&c,c?'Next hop .'+b:'No link')])
add('Subnet squeeze','Fit 42 desks and one gateway into the smallest ordinary IPv4 subnet. The next branch starts at .64. Start this block at .0.',[range('Prefix length',29,27,24),range('Gateway host',64,64,1)],'Usable hosts are 2^(32 − prefix) − 2. Reserve network and broadcast.',([a,b])=>{
 const size=2**(32-a)
 return [check('Fit 43 hosts without overlap',size===64,(size-2)+' usable · broadcast .'+(size-1)),check('Usable gateway',b<size-1,b<size-1?'Host .'+b:'Outside usable range')]})
add('Stale directory','portal.example moved to 198.51.100.12. The resolver still caches .9. Repair the authoritative record and refresh that entry.',[range('A record · last octet',20,9,1),toggle('Refresh cached entry'),toggle('Resolver reachable',0)],'The client reads the cache until expiry or refresh.',([a,b,c])=>[
 check('Publish .12',a===12,'Origin .'+a),check('Resolve from client',b&&c&&a===12,c?'Client sees .'+(b?a:9):'Timeout')])
add('Branch ferry','East needs 70 seats, west needs 50. Partition a /24 using adjacent blocks from .0, with the smallest subnet for each branch.',[range('East prefix',28,26,24),range('West prefix',28,25,24),range('West start',192,64),toggle('Return route')],'Place the larger subnet first. The next network begins after its entire block.',([a,b,c,d])=>[
 check('Size east',a===25,(2**(32-a)-2)+' seats'),check('Size west',b===26,(2**(32-b)-2)+' seats'),check('Avoid gaps and overlap',c===2**(32-a)&&c+2**(32-b)<=256,'West .'+c+' – .'+(c+2**(32-b)-1)),check('Two-way traffic',d,d?'Reply received':'No reply')])
add('Paper portfolio','Allocate 100 practice credits between two fictional funds and cash. Keep 20 in cash and limit each fund to 50.',[range('Orchard',100,68),range('Rail',100,20)],'Cash equals 100 less both allocations.',([a,b])=>[
 check('Hold 20 in reserve',a+b===80,100-a-b+' cash'),check('Limit concentration',Math.max(a,b)<=50,Math.max(a,b)+' largest position')])
add('Storm replay','Model a price drop of 6 credits per share. Hedge units offset 3 credits each at a cost of 1. Keep at least 8 shares and net loss at most 36. No overhedging.',[range('Shares',20,14),range('Hedge units',16)],'Net loss = 6 × shares − 2 × hedge units. Do not hedge more units than shares.',([a,b])=>[
 check('Retain exposure',a>=8,a+' shares'),check('Match hedge',b<=a,b+' units'),check('Limit simulated loss',6*a-2*b<=36,6*a-2*b+' credits')])
add('Risk desk','A paper account permits 60 credits of loss. Set a stop distance of at least 3 and use 50–60 credits of risk. Fees and gaps are excluded.',[range('Units',30,25,1),range('Stop distance',10,1,1)],'Units × stop distance gives the modeled loss.',([a,b])=>[
 check('Allow price movement',b>=3,b+' per unit'),check('Use the risk band',a*b>=50&&a*b<=60,a*b+' at risk')])
add('Drawdown review','Equity fell from 1,000 to 800. A second stress test removes 20% of deployed capital. End with at least 740 and keep 200 or more deployed.',[range('Recovery target %',50,20),range('Capital deployed',800,600)],'Recovery is measured from the lower base. Stress only deployed capital.',([a,b])=>[
 check('Return to the peak',800+8*a===1000,800+8*a+' after recovery'),check('Pass separate stress test',b>=200&&800-.2*b>=740,(800-.2*b).toFixed(1)+' stressed equity')])
add('Fit the weather line','The simulator predicts y = weight × x + bias. Match sensors at (2,7) and (4,13).',[range('Weight',7,1),range('Bias',8,4)],'Subtract the readings to isolate the slope. Then find the offset.',([w,b])=>[
 check('Sensor A',2*w+b===7,'Prediction '+(2*w+b)),check('Sensor B',4*w+b===13,'Prediction '+(4*w+b))])
add('Representation audit','The training sample has 80 coastal and 20 inland examples. Create a balanced, 120-example sample and measure both groups separately.',[range('Coastal kept',80,80),range('New inland examples',80),toggle('Group evaluation')],'Balance is a sampling target, not proof of fairness. Compare errors by group.',([a,b,c])=>[
 check('Equal representation',a===20+b,a+' vs '+(20+b)),check('Meet sample size',a+b===100,(a+b+20)+' rows'),check('Audit subgroup errors',c,c?'Both reported':'Only average shown')])
export function distribution(temp,p){
 const w=[3,2,1,0].map(x=>Math.exp(x/(temp/10))),sum=w.reduce((a,b)=>a+b)
 let mass=0
 const kept=w.map(v=>{if(mass>=p/100)return 0;mass+=v/sum;return v})
 return kept.map(x=>x/kept.reduce((a,b)=>a+b))
}
add('Story sampler','Keep three next-word candidates from logits 3, 2, 1, 0. Keep the leading probability under 60% after renormalization.',[range('Temperature × 10',20,6,3),range('Top-P %',100,65,10)],'Increase temperature to flatten scores. Raise Top-P just enough to include the third word.',([a,b])=>{
 const v=distribution(a,b),n=v.filter(Boolean).length
 return [check('Retain three words',n===3,n+' words'),check('Avoid domination',v[0]<.6,v.map(n=>Math.round(n*100)+'%').join(' · '))]})
add('The memorizer','Tune a toy learning curve. Keep validation loss below 0.2, the train gap below 0.08 and the test set sealed.',[range('Epoch',20,18,1),range('Regularization',8),toggle('Tune on test',1)],'Find the validation minimum. A falling training loss can hide a widening gap.',([a,b,c])=>{
 const t=.9/(1+a)+b*.008,v=t+.004*(a-8)**2+.012*Math.abs(b-3)
 return [check('Generalize',v<.2,'Validation '+v.toFixed(3)),check('Close the gap',v-t<.08,'Training '+t.toFixed(3)),check('Independent test',!c,c?'Leaked':'Sealed')]})
add('Repair a melody','Play C4, E4, G4 in order. The second and third notes on this treble staff were copied incorrectly.',[range('Second MIDI note',72,62,60),range('Third MIDI note',72,65,60)],'C4 is MIDI 60. Move up four semitones then three.',([a,b])=>[check('Major third',a===64,(a-60)+' semitones'),check('Perfect fifth above C',b===67,(b-60)+' semitones')])
add('Echoes','Build a perfect fifth followed by a major third, beginning on D4. Compare the two intervals by ear or by semitone count.',[range('Middle pitch',74,67,62),range('High pitch',79,71,62)],'D4 is 62. A perfect fifth spans seven semitones, a major third four.',([a,b])=>[check('Fifth from D',a===69,(a-62)+' semitones'),check('Third above middle pitch',b-a===4,(b-a)+' semitones')])
add('Missing beat','Repair a 4/4 bar. Its opening note lasts 2.5 beats. Fill the remaining time with two notes, the longer one first.',[range('First · eighth notes',6,1,1),range('Second · eighth notes',6,3,1)],'Count eight eighth notes per bar. Five are taken.',([a,b])=>[check('Complete one bar',a+b===3,(5+a+b)/2+' beats'),check('Long then short',a>b,a+' then '+b)])
add('Fifth street','Resolve a G major chart. Set the key signature and voice its root-position dominant triad above D4.',[range('Sharps',7),range('Middle pitch',72,65,62),range('Upper pitch',75,68,62)],'G major has F sharp. Stack a major third and a minor third above D.',([s,a,b])=>[check('Signature',s===1,s+' sharps'),check('D major third',a===66,(a-62)+' semitones'),check('Fifth',b===69,(b-62)+' semitones')])
add('Slow receipt lookup','Find 8 matching orders in a training table of 1,000 rows. Return every match using fewer than 30 reads.',[pick('Index','None','Customer','Date'),range('Row limit',16,4,1)],'The filter uses Customer. The model charges 10 index probes plus the fetched rows.',([a,b])=>[check('Avoid full scan',a===1,(a===1?10+Math.min(b,8):1000)+' reads'),check('Return all matches',b>=8,Math.min(b,8)+' rows')])
add('Merge two edits','A hotfix changed timeout to 8 seconds. A feature branch added retry tracking. Combine both changes and run the regression suite.',[range('Timeout seconds',15,4),toggle('Record retries'),toggle('Run tests')],'Resolve the shared file field by field and verify the result.',([a,b,c])=>[check('Keep hotfix',a===8,a+' s'),check('Keep telemetry',b,b?'Recorded':'Dropped'),check('Regression suite',a===8&&b&&c,!c?'Pending':a===8&&b?'Green':'Failing')])
add('Rush hour','Serve 100 requests per second across up to four 20 rps workers. Cache at most 40% of requests and keep spare capacity under 15 rps.',[range('Workers',4,1,1),range('Cache hits %',40)],'Origin load equals requests minus cache hits.',([a,b])=>[check('Prevent backlog',20*a+b>=100,Math.max(0,100-b-a*20)+' queued'),check('Limit idle capacity',20*a+b<115,Math.max(0,a*20+b-100)+' spare')])
add('Split the queue','Two healthy nodes can serve 40 and 60 rps. Remove a failed node and split 100 rps across the remaining pair.',[toggle('Route to failed node',1),range('Node A %',100,50),toggle('Health probe')],'Route proportionally to capacity and verify the pool.',([a,b,c])=>[check('Exclude bad host',!a,a?'Unhealthy route':'Drained'),check('Respect both limits',b===40,b+' / '+(100-b)),check('Verify availability',c&&!a&&b===40,!c?'Pending':a||b!==40?'Errors':'100 rps served')])
add('Gap jump','Land on a ledge 8–10 m away at the same height. Clear a 2 m barrier at the apex. Gravity is 10 m/s².',[range('Upward speed',12,4,1),range('Horizontal speed',10,3,1)],'Flight time is twice upward speed divided by gravity. Peak height is speed squared divided by 20.',([a,b])=>[check('Reach ledge',a*b/5>=8&&a*b/5<=10,a*b/5+' m'),check('Clear barrier',a*a/20>2,a*a/20+' m high')])
add('Slippery collider','The solid part of a sprite spans pixels 6 through 25 inclusive. Align both edges of its rectangular collider.',[range('Left edge',15),range('Width',32,32,1)],'Rightmost occupied pixel = left + width − 1.',([a,b])=>[check('Align left',a===6,'Pixel '+a),check('Align right',a+b===26,'Pixel '+(a+b-1))])
add('Patrol loop','An enemy should patrol at distance 40, chase at 24 and attack at 8. Restore transitions without letting the attack extend past 12.',[range('Detection radius',48,14),range('Attack radius',30,18),toggle('Return to patrol')],'Think about which radius is crossed first on approach.',([a,b,c])=>[check('Chase at 24',a>=24&&a<40,a+' detection'),check('Attack near target',b>=8&&b<=12,b+' reach'),check('Disengage',c,c?'Patrol':'Stuck chasing')])
add('Frame budget','The render loop costs 7 ms plus 0.25 ms per visible object. Fit 60 Hz while displaying at least 30 objects and keep physics steps at 60 Hz.',[range('Visible objects',80,62),range('Physics Hz',120,30,1)],'A 60 Hz frame has 16.67 ms. Keep the simulation tick independent.',([a,b])=>[check('Stay in budget',a>=30&&7+a/4<=1000/60,7+a/4+' ms'),check('Preserve physics',b===60,(1000/b).toFixed(2)+' ms per tick')])
add('Broken build','A failing test let a release proceed. Repair the build, require the test gate and verify a clean run.',[toggle('Repair failing test'),toggle('Enforce gate'),toggle('Run pipeline')],'Fix the test failure and enforce a passing result before deploy.',([a,b,c])=>[check('Block unsafe builds',b,b?'Gated':'Unchecked'),check('Verify artifact',a&&c,!c?'Idle':a?'Passed':'Test failed')])
add('Freight terminal','The host must serve port 8080. The process inside its container listens on 3000. Free the host port and route to the listener.',[pick('Host port','80','8080','3000'),pick('Destination','8080','80','3000'),toggle('Release conflict')],'The host port is the public side. The destination must match the app.',([a,b,c])=>[check('Bind host',a===1&&c,!c?'Busy':a===1?'8080 bound':'Wrong host'),check('Forward traffic',b===2,b===2?'Listener ready':'Refused')])
add('Surge protection','A service has 245 users at 40 per replica. Configure a warm minimum of two and the smallest safe ceiling.',[range('Minimum',6,1,1),range('Maximum',12,4,1),toggle('Enable scaler')],'Round 245 / 40 up. The minimum keeps warm instances alive.',([a,b,c])=>[check('Warm pool',a===2,a+' minimum'),check('Size peak',b===7&&c,(c?Math.min(7,b):a)*40+' capacity')])
add('Rollback drill','Revision 9 fails readiness. Revision 8 is the most recent compatible image. Restore it, check health and switch traffic to the healthy pool.',[range('Revision',9,9,6),toggle('Check readiness'),range('Traffic to recovery %',100)],'Verify revision 8 and drain the old pool.',([a,b,c])=>[check('Healthy release',a===8&&b,!b?'Unverified':a===8?'Ready':'Incompatible'),check('Restore traffic',a===8&&b&&c===100,(a===8&&b?c:0)+'% served')])
export const cases=jobs
export const defaults=m=>m.controls.map(c=>c[1])
export const cleared=(m,x)=>m.run(x).every(r=>r.ok)

// The campaign uses the same closed simulators as the practice library.
// An independent completion date keeps an earlier free play from skipping a phase.
export const phoenix=[
 ['Network Infrastructure','Reconnect the dispatch office so the city can coordinate repairs.',[4]],
 ['Digital Security','Let residents reach the help desk while keeping administrative controls private.',[1]],
 ['Cloud Deployment','Repair the service build, then size the cloud pool for reopening day.',[28,30]],
 ['AI Assistant','Calibrate the assistant against two weather sensors before it reports to residents.',[12]],
 ['Virtual Economy','Balance the city’s simulated reserve and investment funds.',[8]],
 ['Interactive Entertainment District','Make the arcade jump playable and restore the music hall’s rhythm.',[24,18]]
]
const seal=(phase,id)=>'date.phoenix-'+phase+'-'+id
export function phoenixProgress(j){
 const phases=phoenix.map(([title,story,ids],index)=>{
  const remaining=ids.filter(id=>!j.get(seal(index,id)))
  return {index,title,story,ids,remaining,complete:!remaining.length}
 })
 const active=phases.find(p=>!p.complete)
 return {phases,active,count:active?.index??phases.length}
}
export function restoreDistrict(j,index,id,values,day){
 const phase=phoenixProgress(j).active
 if(!phase||phase.index!==index||phase.remaining[0]!==id)return false
 const mission=cases[id]
 if(values.length!==mission.controls.length||!mission.controls.every(([, ,limit,min=0],i)=>
  Number.isInteger(values[i])&&values[i]>=min&&values[i]<=(Array.isArray(limit)?limit.length-1:limit)))return false
 if(!cleared(mission,values))return false
 j.set(seal(index,id),day)
 j.set('active.'+day,1)
 return true
}
