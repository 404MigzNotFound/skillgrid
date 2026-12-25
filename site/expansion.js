import {workshopCase} from './workshop-cases.js'
import software from './engineering.js'
import game from './physics.js'
import cloud from './operations.js'

const levels=['Beginner','Intermediate','Advanced','Mastery']
const architect='AWS Certified Solutions Architect',programmer='Unity Certified Associate Programmer'
const tracks=[
 ['software','Software Engineering & System Design','Software',software,['traffic','history','tables'],[
  'Routing','Branches','Joins','Merge gate','Availability','Divergence','Indexes','Resolution',
  'Caching','Replays','Outer joins','Backports','Resilience','Releases','Fan-out','Integration'
 ],[[architect+' Associate'],[architect+' Associate','CKAD'],[architect+' Professional','CKAD'],[architect+' Professional']]],
 ['game','Game Dev & Physics','Game Dev',game,['flight','frames','enemy'],[
  'Trajectory','Hitboxes','State graph','Late jumps','Bounce','Delta time','Detection','Input timing',
  'Damping','Fixed steps','Retreat','Frame budget','Collision','Fair input','Coverage','Replay'
 ],levels.map(()=>[programmer,'Unreal Engine fundamentals'])],
 ['cloud','Cloud & DevOps','Cloud',cloud,['pipeline','ports','scale'],[
  'Build','Port map','Pod load','Probe','Gates','Binding','Capacity','Endpoint',
  'Recovery','Migration','Elasticity','Listeners','Promotion','Repair','Stress test','Cutover'
 ],[['AZ-104','CKA'],['HashiCorp Certified Terraform Associate','CKA'],['AWS Certified DevOps Engineer – Professional','AZ-104'],['AWS Certified DevOps Engineer – Professional','CKA','HashiCorp Certified Terraform Associate']]]
]
function quiz(text,index,rule){
  const [question,answers]=text.split('?')
  const [right,...choices]=answers.split(';')
  const hints=choices.map(x=>{
    const contrast=Number.isFinite(+right)&&Number.isFinite(+x)
      ?'Your estimate is '+Math.abs(+x-right)+(+x>right?' too high. ':' too low. ')
      :/test|scan|build|deploy|release/i.test(question)?'Trace what happens before “'+x+'”. ':
       /port|host|container/i.test(question)?'Compare “'+x+'” with the listener and its host mapping. ':
       /gravity|jump|frame|speed/i.test(question)?'Vary one control and watch whether “'+x+'” changes the result. ':
       'Check “'+x+'” against this rule. '
    return contrast+rule
  })
  const answer=index%3
  choices.splice(answer,0,right)
  hints.splice(answer,0,null)
  return {question:question+'?',choices,answer,hints,explanation:rule}
}
export function expansion(){
  return tracks.map(([id,title,short,raw,tools,labels,tags])=>{
    const nodes=[],previous=[]
    raw.trim().split('\n').forEach((row,k)=>{
      const tier=Math.floor(k/6),j=k%6,m=tier*4+[0,0,1,2,2,3][j]
      const tool=tools[[0,0,1,2,2,1][j]],uid=id+'-'+(k+1)
      const [name,steps,task,rule,q1,q2]=row.split('|')
      const lesson={certifications:tags[tier],id:uid,title:name,summary:rule,lab:uid,icon:id,minutes:tier+5,xp:100+tier*50,
        task,points:[rule,task],example:quiz(q1,k,rule).question+' '+q1.split('?')[1].split(';')[0]+'.',
        route:['Explore','Adjust','Verify'],quizzes:[quiz(q1,k+1,rule),quiz(q2,k*2,rule)],
        drill:{kind:'workshop',tool,steps:steps.split(' ')},requires:[...previous],
        transfer:workshopCase(id,k,rule)}
      previous.push(uid)
      nodes[m]??={id:id+'-module-'+(m+1),title:labels[m],topic:labels[m],icon:id,level:levels[tier],certifications:tags[tier],lessons:[]}
      nodes[m].lessons.push(lesson)
    })
    return {id,title,short,icon:id,nodes,previous:[]}
  })
}
