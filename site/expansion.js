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
// Each pair has two different inputs, so the transfer check cannot be
// completed simply by copying a result from the interactive exercise.
function transfer(tool,i){
  const pair=(task,a,b)=>({task,cases:[a,b]})
  const math=(task,f,rule)=>pair(task,...[i+2,i+3].map(v=>{
    const [input,result]=f(v)
    return [input,String(result),rule]
  }))
  switch(tool){
    case 'traffic':return math('How many requests must wait or drop?',v=>[v+' servers, 4 free slots each, '+(v*5)+' calls at once',v],'Subtract all free slots from incoming calls.')
    case 'history':return pair('Choose an integration strategy.',['Main has not moved since branch '+(i+1)+' started.','Fast-forward','The new tip descends from main.'],['Both branches replaced line '+(i+3)+' differently.','Review the conflict','Check both edits before combining them.'])
    case 'tables':return math('How many pairs match?',v=>['One key occurs twice on the left and '+v+' times on the right.',2*v],'Each left row matches every right row for this key.')
    case 'flight':return math('Upward rebound speed in m/s?',v=>['Downward speed '+v*2+' m/s, restitution 0.5.',v],'Multiply the incoming normal speed by restitution.')
    case 'frames':return math('How many milliseconds elapsed?',v=>[v+' frames at 50 fps',v*20],'Each frame lasts 20 ms.')
    case 'enemy':return pair('Choose the state with all edges connected.',['Target distance '+(i+3)+', attack range 12, detection 30.','Attack','The target is in striking distance.'],['Target distance '+(i+18)+', attack range 12, detection 30.','Chase','The target is visible but out of reach.'])
    case 'pipeline':return pair('What should the release do?',['Revision '+i+' has one failed required test.','Block release','Every required gate must pass.'],['Revision '+(i+1)+' passed all required gates and has approval.','Promote','The tested artifact is ready.'])
    case 'ports':return math('Which host port should the client use?',v=>['Mapping '+(8000+v)+' → '+(3000+v),8000+v],'The host port is on the left.')
    case 'scale':return math('How many pods before limits?',v=>[v*20-1+' users at 20 per pod',v],'Divide by the target and round up.')
  }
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
        transfer:transfer(tool,tier*2+Number(j===1||j===4||j===5))}
      previous.push(uid)
      nodes[m]??={id:id+'-module-'+(m+1),title:labels[m],topic:labels[m],icon:id,level:levels[tier],certifications:tags[tier],lessons:[]}
      nodes[m].lessons.push(lesson)
    })
    return {id,title,short,icon:id,nodes,previous:[]}
  })
}
