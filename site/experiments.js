// A model is shared by free exploration, practice, and the unseen probes.
// Only the authored inputs/outputs travel in lesson data. No learner code is evaluated.
import {security,networks} from './systems-course.js'
import {finance,learning} from './quant-course.js'
import {software,game,cloud} from './builders-course.js'
import {music} from './performance-course.js'
export const catalog={cyber:security,net:networks,trade:finance,ai:learning,music,software,game,cloud}
const machines=new Map()
const display=x=>typeof x==='number'?String(+x.toFixed(3)):String(x)
export function simulate(id,values){
  // Built clients receive precomputed lessons and never run experiment()
  // at startup. Register the requested engine on its first simulation.
  if(!machines.has(id)){
    const track=id.split('-')[0]
    const record=catalog[track].find(([,slug])=>track+'-'+slug===id)
    machines.set(id,record[7])
  }
  const output=machines.get(id)(...values)
  const [result,detail='',series,velocity]=Array.isArray(output)?output:[output]
  return {value:display(result),detail,series,velocity}
}
const combinations=fields=>fields.reduce((rows,f)=>rows.flatMap(r=>f.values.map(v=>[...r,v])),[[]])
const describe=(fields,row)=>row.map((v,i)=>fields[i].name+' '+v).join(' · ')
function options(question,answer,pool,at,explanation){
  const choices=[...new Set(pool)].filter(x=>x!==answer).slice(0,2)
  choices.splice(at,0,answer)
  return {question,answer:at,choices,explanation,hints:choices.map(x=>x===answer?null:'Recheck “'+x+'”. '+explanation)}
}
// Position is the existing island module and optional insertion point within it.
// Each level keeps its original buildings and all stable progress keys.
export function experiment(path,m,record,tier){
  const [,slug,title,summary,rule,parameters,metric,compute,settings={}]=record
  const id=path.id+'-'+slug
  const fields=parameters.split('|').map(f=>{
    const [name,...list]=f.split(':')
    return {name,values:list.join(':').split(',').map(s=>/^-?\d+(\.\d+)?$/.test(s)?+s:s)}
  })
  machines.set(id,compute)
  // A preview needs the model, but not the Cartesian product of every
  // parameter. Share one on-demand assessment between every use of the lab.
  let assessment
  const tasks=()=>assessment??=buildTasks(id,fields,title,summary,rule,metric,settings)
  const objective=summary+' '+rule
  return {id,lab:id,title,icon:m.icon,summary,points:[summary,rule],route:['Inspect','Model','Test'],
    get example(){return tasks().example},
    task:settings.task||rule,
    drill:{kind:'experiment',fields,metric,get rounds(){return tasks().rounds},
      project:!!settings.project,score:settings.score,editor:settings.editor},
    get quizzes(){return tasks().quizzes},
    get transfer(){return tasks().transfer},
    certifications:m.certifications,objective,minutes:(settings.project?14:7)+tier*2,xp:100+tier*50,requires:[]}
}
function buildTasks(id,fields,title,summary,rule,metric,settings){
  const rows=combinations(fields).map(input=>({input,...simulate(id,input)}))
  const unique=[...new Map(rows.map(x=>[x.value,x])).values()]
  if(unique.length<3)throw Error(id+' needs distinct consequences')
  const rounds=[]
  // A scenario fixes the environment and leaves the actuators to the learner.
  for(const [i,context] of fields[0].values.entries()){
    const group=rows.filter(r=>r.input[0]===context)
    const start=group[0]
    const targets=group.filter(r=>r.value!==start.value)
    if(!targets.length)continue
    const goal=settings.goals?.[i]
    const target=goal!==undefined?targets.find(x=>x.value===goal):
      i===1&&!settings.project?targets[Math.floor(targets.length/2)]:targets.at(-1)
    if(!target)throw Error('Unreachable goal '+id+' · '+goal)
    rounds.push({context,value:target.value})
    if(rounds.length===(settings.project?3:2))break
  }
  if(rounds.length<2)throw Error('Insufficient scenarios '+id)
  const pool=rows.filter(r=>!rounds.some(x=>x.context===r.input[0]&&x.value===r.value))
  const a=pool.at(-1),b=pool.find(r=>r.value!==a.value&&r.input[0]!==a.input[0])||pool.find(r=>r.value!==a.value)
  const rest=pool.filter(r=>r!==a&&r!==b)
  const pre=rest.find(r=>r.value!==rows[0].value)||rest[0]
  const post=rest.findLast(r=>r!==pre&&r.value!==pre.value)||rest.at(-1)
  const examples=rest.filter(r=>r!==pre&&r!==post)
  const sample=examples[Math.floor(examples.length/2)]||rows[0]
  const describeRow=r=>describe(fields,r.input)
  const evidence={
    'cyber-siem':'9Ar 10Bw 12Aw 13Br 14Aw 15Ar 16Bw 17Bw (hour, actor, read/write).',
    'ai-frame':'Team A [1,4,2,NA], B [0,6,8,NA].',
    'ai-index':'Documents: train a model / train a team / model cost / safety review.',
    'ai-rag-eval':'Archive: rail pass, leave rules, care guide. Handbook: rail fare, sick leave, child care.',
    'trade-tails':'Losses per unit: −3, 1, 2, 2, 3, 5, 8, 13, 18, 22.',
    'trade-covariance':'Each return R gives [−R,0,R]. Reverse B for opposite or repeat B for flat.',
    'trade-dispersion':'Returns: negative downside, zero, one, upside.',
    'trade-securities':'Bond face $100, coupon 4%.',
    'trade-walk':'Closes: 10 11 13 12 11 14 15 12 16 17 15 18 21 19 16 18 20 22 21 24.',
    'trade-macd':'Seed with first close. Closes: 10 11 13 12 11 14 15 12 16 17 15 18 21 19 16 18 20 22 21 24.',
    'trade-rsi':'Closes: 10 11 13 12 11 14 15 12 16 17 15 18 21 19 16 18 20 22 21 24.',
    'software-function':'Test x = 0, 1 and the last input.',
    'game-loop':'Tick length 0.25 seconds.',
    'game-runner':'The lip requires a peak of at least 1 unit.',
    'cloud-docker':'The base costs 10 seconds.',
    'software-checkout':'An uncached origin handles 30 orders/s.'
  }[id]||''
  const probe=r=>[summary,evidence,describeRow(r)].filter(Boolean).join(' ')
  const why=r=>[r.detail,rule].filter(Boolean).join(' ')
  const quiz=(r,k)=>options(probe(r)+'. What is the '+metric+'?',r.value,
    unique.map(x=>x.value),(title.length+k)%3,why(r))
  return {rounds,
    example:describeRow(sample)+' → '+metric+' '+sample.value+'.',
    quizzes:[quiz(pre,0),quiz(post,1)],
    transfer:{task:'Predict the '+metric+' under these conditions.',cases:[a,b].map(r=>[probe(r),r.value,why(r)])}}
}
