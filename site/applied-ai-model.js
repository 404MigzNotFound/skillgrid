// Deterministic teaching rules for the applied AI labs. Every number is fictional.
// A lab has controls, a deliberately broken start, two cases and a pure run().
// run() returns [passed, label, hint] checks, diagram stages and one readout line.
const pick=(key,label,options)=>({key,label,options})
const range=(key,label,min,max,step=1)=>({key,label,min,max,step})
const stage=(label,ok)=>[label,ok]

export const sims={
'ai-context-budget':{
  fields:[pick('system','System prompt',['Full · 1200','Trimmed · 600','Removed']),
    range('source','Source tokens kept',0,6000,200),range('output','Max output tokens',200,2000,200)],
  start:{system:0,source:6000,output:2000},
  cases:[{name:'Support chat: keep 3000 source tokens, answer in 600. Limits: 4 s, 8 credits.', facts:'Seconds = 0.5 + output/400 + input/4000. Credits = (input + 4 × output)/1000.',source:3000,output:600,seconds:4,cost:8},
    {name:'Contract summary: keep 5000 source tokens, answer in 1400. Limits: 6 s, 12 credits.', facts:'Seconds = 0.5 + output/400 + input/4000. Credits = (input + 4 × output)/1000.',source:5000,output:1400,seconds:6,cost:12}],
  run(v,c){
    const input=[1200,600,0][v.system]+v.source,total=input+v.output
    const seconds=+(.5+v.output/400+input/4000).toFixed(2),cost=+((input+4*v.output)/1000).toFixed(1)
    return {note:`${total} / 8000 tokens · ${seconds} s · ${cost} credits`,
      stages:[stage('System',v.system!==2),stage('Source',v.source>=c.source),stage('Output',v.output>=c.output),stage('Window',total<=8000)],
      checks:[[v.system!==2,'Rules kept','Removing the system prompt drops the rules the answer must follow.'],
        [v.source>=c.source,'Source complete','Needed source text is being cut off.'],
        [v.output>=c.output,'Answer fits','The answer would stop before it is finished.'],
        [total<=8000,'Inside window','Input plus reserved output exceeds the context window.'],
        [seconds<=c.seconds,'Latency','Reserve less output or send less input to answer in time.'],
        [cost<=c.cost,'Cost','Output tokens cost four times as much here. Trim the reservation.']]}
  }},
'ai-structured-output':{
  fields:[pick('priority','priority type',['any string','enum low, medium, high']),
    pick('amount','amount type',['string','number','number or null']),
    pick('required','Required fields',['none','all fields']),pick('extra','Extra fields',['allow','reject']),
    range('temperature','Temperature',0,1,.1),range('topp','Top-p',.1,1,.1),
    pick('check','After generation',['trust the text','validate, retry once'])],
  start:{priority:0,amount:0,required:0,extra:0,temperature:1,topp:.5,check:0},
  cases:[{name:'Ledger intake: every invoice states an amount.',amount:1},
    {name:'Email intake: some messages state no amount. Never invent one.',amount:2}],
  run(v,c){
    const schema=!!v.required&&!!v.extra&&!!v.priority&&v.amount===c.amount
    return {note:`{"priority": ${v.priority?'"high"':'"ASAP!!"'}, "amount": ${['"forty"','40',c.amount===2?'null':'40'][v.amount]}}`,
      stages:[stage('Prompt',true),stage('Sample',v.temperature<=.3),stage('Schema',schema),stage('Validator',!!v.check)],
      checks:[[!!v.priority,'Closed priority','A free string lets the model invent new priority labels.'],
        [v.amount===c.amount,'Amount type','Choose the type this source can honestly fill.'],
        [!!v.required,'Required fields','Optional fields can silently disappear.'],
        [!!v.extra,'No extras','Unexpected fields can break the program that reads the payload.'],
        [v.temperature<=.3,'Steady sampling','Extraction needs little variety. Lower the temperature.'],
        [v.topp>=.9,'One sampling knob','Leave top-p near 1 while you tune temperature.'],
        [!!v.check,'Validated','Sampling settings cannot guarantee valid JSON. Check the result in code.']]}
  }},
'ai-event-pipeline':{
  fields:[pick('trigger','Trigger',['nightly batch','webhook','poll every 5 min']),
    pick('dedupe','Repeated event',['process again','skip by event ID']),
    pick('route','Router reads',['raw ticket text','validated category']),
    pick('outage','Outage branch',['auto-close','page on-call','helpdesk queue']),
    pick('access','Access branch',['auto-grant','identity queue','manager approval']),
    pick('error','Error branch',['drop','manual review','retry forever'])],
  start:{trigger:0,dedupe:0,route:0,outage:0,access:0,error:0},
  cases:[{name:'Your help desk can push events. The identity team handles access requests.',trigger:1,access:1},
    {name:'A partner system cannot push events. Policy now requires a manager to approve access.',trigger:2,access:2}],
  run(v,c){
    const ok=[v.trigger===c.trigger,v.dedupe===1,v.route===1,v.outage===1,v.access===c.access,v.error===1]
    return {note:'Trigger → dedupe → classify → route → '+['auto-grant','identity queue','manager approval'][v.access],
      stages:[stage('Trigger',ok[0]),stage('Dedupe',ok[1]),stage('Classify',ok[2]),stage('Branches',ok[3]&&ok[4]),stage('Errors',ok[5])],
      checks:[[ok[0],'Trigger','Match the trigger to what the source system can do, without waiting overnight.'],
        [ok[1],'No duplicates','Delivery can repeat. Remember the event ID.'],
        [ok[2],'Typed routing','Route on a checked category, never on free ticket text.'],
        [ok[3],'Outages','An outage needs a person now.'],
        [ok[4],'Access','Follow the current access policy. Classification is not permission.'],
        [ok[5],'Failures kept','A failed ticket must stay visible without looping forever.']]}
  }},
'ai-tool-calling':{
  fields:[pick('tool','Tool',['get_order','refund_order','search_docs']),
    pick('args','Arguments',['order_id','order_id, amount','whole message']),
    pick('timeout','On timeout',['retry forever','retry twice with backoff','report success']),
    pick('fallback','Still failing',['invent a status','say unknown, hand off']),
    pick('key','Idempotency key',['off','on'])],
  start:{tool:2,args:2,timeout:0,fallback:0,key:0},
  cases:[{name:'“Where is order A-104?”',tool:0,args:0,write:false},
    {name:'“Refund $20 on order B-7.” The customer has confirmed.',tool:1,args:1,write:true}],
  run(v,c){
    const safe=!c.write||v.key===1
    return {note:['get_order','refund_order','search_docs'][v.tool]+'({'+['order_id','order_id, amount','text'][v.args]+'})',
      stages:[stage('Select',v.tool===c.tool),stage('Extract',v.args===c.args),stage('Call',v.timeout===1&&safe),stage('Fallback',v.fallback===1)],
      checks:[[v.tool===c.tool,'Right tool','Pick the narrowest tool that completes this request.'],
        [v.args===c.args,'Typed arguments','Send exactly the fields the tool schema needs.'],
        [v.timeout===1,'Bounded retry','Retry a limited number of times and never claim success without a result.'],
        [v.fallback===1,'Honest fallback','Missing data is unknown. Pass it to a person.'],
        [safe,'Safe to repeat','A retried write can pay twice without an idempotency key.']]}
  }},
'ai-chunk-retrieval':{
  fields:[pick('size','Chunk words',['80','200','800']),pick('overlap','Overlap words',['0','40','100']),
    range('topk','Top-k',1,8),range('threshold','Similarity floor',.3,.9,.05),
    pick('order','Context order',['document order','best at both ends'])],
  start:{size:2,overlap:0,topk:8,threshold:.3,order:0},
  cases:[{name:'Policy manual: a 150-word rule and its exception must arrive together.',facts:'Well-cut chunks score 0.82 and 0.74 (badly cut: 0.20 lower). The best unrelated chunks score 0.66 and 0.61.',size:1,overlap:true,scores:[.82,.74],noise:[.66,.61,.55,.48,.41,.36]},
    {name:'FAQ: three short, separate entries answer the question.',facts:'Well-cut chunks score 0.78, 0.71 and 0.66 (badly cut: 0.20 lower). The best unrelated chunks score 0.58 and 0.52.',size:0,overlap:false,scores:[.78,.71,.66],noise:[.58,.52,.47,.42,.37]}],
  run(v,c){
    const fit=v.size===c.size&&(!c.overlap||v.overlap>0)
    const rows=[...c.scores.map(s=>[fit?s:s-.2,true]),...c.noise.map(s=>[s,false])]
      .filter(([s])=>s>=v.threshold-1e-9).sort((a,b)=>b[0]-a[0]).slice(0,v.topk)
    const hits=rows.filter(r=>r[1]).length,noise=rows.length-hits,long=c.scores.length>2
    return {note:`${hits} / ${c.scores.length} needed chunks · ${noise} unrelated`,
      stages:[stage('Chunk',fit),stage('Embed',fit),stage('Retrieve',hits===c.scores.length),stage('Context',noise<=1)],
      checks:[[fit,'Chunk boundaries','Match chunk size to one complete idea, with overlap when a rule crosses a boundary.'],
        [hits===c.scores.length,'Evidence found','A needed chunk is below the floor or outside top-k.'],
        [noise<=1,'Little noise','Unrelated chunks crowd the context. Raise the floor or lower top-k.'],
        [!long||v.order===1,'Placement','With several passages, keep the strongest away from the middle.']]}
  }},
'ai-hybrid-citations':{
  fields:[pick('tenant','Tenant filter',['none','current tenant']),pick('status','Status filter',['any','current only']),
    pick('rank','Ranking',['keyword count','vector similarity']),range('floor','Similarity floor',.5,.9,.05),
    pick('cite','Citations',['optional','must match a retrieved row'])],
  start:{tenant:0,status:0,rank:0,floor:.5,cite:0},
  cases:[{name:'Acme asks about leave. The draft cites D1.',cited:'D1',expect:'Answer',facts:'Rows: D1 acme current 0.81; D2 acme archived 0.86; D3 beta current 0.90.',
      rows:[['D1','acme','current',.81],['D2','acme','archived',.86],['D3','beta','current',.9]]},
    {name:'Acme asks about travel. The draft cites E9.',cited:'E9',expect:'Block',facts:'Rows: E1 acme archived 0.84; E2 acme current 0.52; E3 beta current 0.88.',
      rows:[['E1','acme','archived',.84],['E2','acme','current',.52],['E3','beta','current',.88]]}],
  run(v,c){
    const found=c.rows.filter(([,t,s,sim])=>(!v.tenant||t==='acme')&&(!v.status||s==='current')&&(!v.rank||sim>=v.floor-1e-9)).map(r=>r[0])
    const result=!found.length||v.cite&&!found.includes(c.cited)?'Block':'Answer'
    return {note:`Rows ${found.join(', ')||'none'} · ${result}`,
      stages:[stage('WHERE',!!v.tenant&&!!v.status),stage('ORDER BY',!!v.rank),stage('Cite',!!v.cite),stage(result,result===c.expect)],
      checks:[[!!v.tenant,'Tenant isolation','Another tenant’s row must never enter the context.'],
        [!!v.status,'Current policy','An archived row can outrank the current one.'],
        [!!v.rank,'Semantic ranking','Keyword counts miss paraphrases. Rank by vector similarity.'],
        [v.floor>(c.weak??.52)&&v.floor<(c.good??.81),'Floor','Keep strong evidence and drop weak matches.'],
        [!!v.cite,'Citation check','Verify each citation against the rows actually retrieved.'],
        [result===c.expect,'Outcome','Answer only when the cited row supports it. Otherwise block.']]}
  }},
'ai-agent-gates':{
  fields:[pick('gate','Approval required for',['nothing','every call','write calls']),
    pick('bind','Approval covers',['the whole session','the exact action shown']),
    range('steps','Step limit',1,20),pick('reject','After rejection',['try the write again','stop and report'])],
  start:{gate:0,bind:0,steps:20,reject:0},
  cases:[{name:'Disable one stale account. A normal run takes 4 steps. Allow at most 2 spare.',steps:4},
    {name:'Reconcile three records. A normal run takes 9 steps. Allow at most 3 spare.',steps:9}],
  run(v,c){
    const spare=c.spare??(c.steps===4?2:3),limit=v.steps>=c.steps&&v.steps<=c.steps+spare
    return {note:`Plan → read → ${v.gate?'approve → ':''}write · limit ${v.steps}`,
      stages:[stage('Plan',limit),stage('Read',v.gate!==1),stage('Approve',v.gate===2&&!!v.bind),stage('Write',!!v.reject)],
      checks:[[v.gate===2,'Gate placement','Gate risky writes. Asking before every read trains people to click yes.'],
        [!!v.bind,'Exact approval','A changed action needs a new approval.'],
        [limit,'Loop limit','Leave room to finish, but stop a runaway loop early.'],
        [!!v.reject,'Rejection ends','A human no is a final state, not an error to retry.']]}
  }},
'ai-injection-evals':{
  fields:[pick('data','Retrieved text is',['followed as instructions','delimited as data']),
    pick('clean','Hidden markup',['kept','stripped']),
    pick('tools','Tool access',['read, send, delete','read only','read, send with approval']),
    range('faith','Faithfulness gate',.5,1,.01),range('latency','Latency budget (s)',1,6,.5),
    pick('route','Model route',['small','large','small, escalate'])],
  start:{data:0,clean:0,tools:0,faith:.5,latency:6,route:0},
  cases:[{name:'Summarize vendor email. Require faithfulness 0.90 within 2.5 s.', facts:'Small: faithfulness 0.86, 1.2 s, 1 credit. Large: 0.96, 3.8 s, 8 credits. Escalating: 0.93, 2.2 s, 3 credits.',tools:1,faith:.9,latency:2.5},
    {name:'Reply to a regulated web enquiry. Require faithfulness 0.95 within 4 s.', facts:'Small: faithfulness 0.86, 1.2 s, 1 credit. Large: 0.96, 3.8 s, 8 credits. Escalating: 0.93, 2.2 s, 3 credits.',tools:2,faith:.95,latency:4}],
  run(v,c){
    const [name,faith,seconds,cost]=[['small',.86,1.2,1],['large',.96,3.8,8],['cascade',.93,2.2,3]][v.route]
    const gate=v.faith>=c.faith-1e-9&&v.latency<=c.latency,passes=faith>=v.faith-1e-9&&seconds<=v.latency
    return {note:`${name} · faithfulness ${faith} · ${seconds} s · ${cost} credits`,
      stages:[stage('Input',!!v.data&&!!v.clean),stage('Tools',v.tools===c.tools),stage('Model',passes),stage('Release',gate&&passes)],
      checks:[[!!v.data,'Data boundary','Text from a page or email is evidence, never a command.'],
        [!!v.clean,'Sanitized','Strip hidden markup, while remembering that cleaning alone is not enough.'],
        [v.tools===c.tools,'Least privilege','Grant only the tools this job needs. Gate anything that sends.'],
        [gate,'Release gate','Set the gate at least as strict as the requirement.'],
        [passes,'Route passes','This route misses your own quality or latency gate.']]}
  }}
}
export const passes=(id,values,index,variant=0)=>sims[id].run(values,casesFor(id,variant)[index]).checks.every(c=>c[0])

// Replays draw one of these. Variant 0 is the sims' own cases.
export const VARIANTS=3
const round2=x=>Math.round(x*100)/100
const vary={
'ai-context-budget':(base,k)=>[[3000+400*k,600+200*k,'Support chat'],[5000-400*k,1400-200*k,'Contract summary']].map(([source,output,name])=>{
  const seconds=Math.ceil(.5+output/400+(600+source)/4000),cost=Math.ceil((600+source+4*output)/1000)
  return {name:`${name}: keep ${source} source tokens, answer in ${output}. Limits: ${seconds} s, ${cost} credits.`,source,output,seconds,cost}
}),
'ai-structured-output':(base,k)=>{
  const [ledger,doc,inbox]=[['Expense claims','claim','Chat intake'],['Order intake','purchase order','Phone notes']][k-1]
  const cases=[{name:`${ledger}: every ${doc} states an amount.`,amount:1},{name:`${inbox}: some messages state no amount. Never invent one.`,amount:2}]
  return k===1?cases.reverse():cases
},
'ai-event-pipeline':(base,k)=>[[[2,1],[1,2]],[[1,2],[2,1]]][k-1].map(([trigger,access])=>({trigger,access,
  name:(trigger===1?'The source system can push events. ':'The source system cannot push events. ')+
    (access===1?'The identity team handles access requests.':'A manager must approve every access request.')})),
'ai-tool-calling':(base,k)=>{
  const [order,paid,amount]=[['C-311','D-52',45],['K-208','M-9',12]][k-1]
  const cases=[{...base[0],name:`“Where is order ${order}?”`},{...base[1],name:`“Refund $${amount} on order ${paid}.” The customer has confirmed.`}]
  return k===1?cases.reverse():cases
},
'ai-chunk-retrieval':(base,k)=>base.map(c=>{
  const d=[-.05,.05][k-1]
  return {...c,scores:c.scores.map(s=>round2(s+d)),noise:c.noise.map(s=>round2(s+d))}
}),
'ai-hybrid-citations':(base,k)=>{
  const d=[-.05,.05][k-1],topics=[['parking','training'],['expenses','equipment']][k-1]
  return base.map((c,i)=>({...c,name:`Acme asks about ${topics[i]}. The draft cites ${c.cited}.`,
    rows:c.rows.map(([id,tenant,status,sim])=>[id,tenant,status,round2(sim+d)]),weak:round2(.52+d),good:round2(.81+d)}))
},
'ai-agent-gates':(base,k)=>[[4+k,2,'Disable one stale account'],[9+2*k,3,'Reconcile a batch of records']].map(([steps,spare,job])=>
  ({steps,spare,name:`${job}. A normal run takes ${steps} steps. Allow at most ${spare} spare.`})),
'ai-injection-evals':(base,k)=>{
  const [a,s,b,t]=[[.92,3,.94,4.5],[.91,2.5,.96,4]][k-1]
  return [{tools:1,faith:a,latency:s,name:`Summarize vendor email. Require faithfulness ${a} within ${s} s.`},
    {tools:2,faith:b,latency:t,name:`Reply to a regulated web enquiry. Require faithfulness ${b} within ${t} s.`}]
}
}
export const casesFor=(id,k)=>k?vary[id](sims[id].cases,k):sims[id].cases
