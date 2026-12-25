import {arithmetic,query} from './expressions.js'
const project={project:true}
function arithmeticTests(n,source){
  const xs=[0,1,n].map(x=>arithmetic(source,x))
  return xs.every(Number.isFinite)?[xs.map(x=>+x.toFixed(3)).join(' / '),'Inputs 0, 1 and '+n,xs]:
    ['Syntax error','Use x, numbers, parentheses and arithmetic.']
}
function find(target,mode,size){
  const xs=[2,5,8,10,12,14,21,25].slice(0,size),visits=[]
  let lo=0,hi=xs.length-1
  while(lo<=hi){
    const i=mode==='scan'?lo:Math.floor((lo+hi)/2)
    visits.push(xs[i])
    if(xs[i]===target)break
    if(mode==='scan'||xs[i]<target)lo=i+1
    else hi=i-1
  }
  return [visits.length,'Visited '+visits.join(' → '),visits]
}
function queue(n,rate,workers,retries){
  const pending=[0]
  for(let t=0;t<4;t++)pending.push(Math.max(0,pending[t]+n+retries-rate*workers))
  return [pending.at(-1),'Backlog after each second · '+pending.slice(1).join(', '),pending]
}
function api(path,method,scope){
  return path==='missing'?'404':scope==='none'?'401':method==='GET'?'200':scope==='read'?'403':method==='POST'?'201':'204'
}
export const software=[
['0<','function','Write a function','Use a variable to calculate the output of a small function on three test inputs.','Write an expression in x with + − * / and parentheses. Multiplication runs before addition.',
'Last input:3,5,8|Return expression:x,x+1,x*2,x*x,2*x+3','test vector',arithmeticTests,{editor:true,project:true,task:'Write one expression that passes all three test cases. The first two inputs are 0 and 1.'}],
['0<','loop','Loops & conditions','Trace a loop over integers from one to a limit, accumulating selected values.','Each iteration tests a condition before adding to a running sum. Inspect the accumulator after every step.',
'Limit:4,6,8|Include:even,odd,all|Start:0,1,5','sum',
(n,m,s)=>{const trace=[s];for(let i=1;i<=n;i++)trace.push(trace.at(-1)+(m==='all'||i%2===+(m==='odd')?i:0));return [trace.at(-1),'Running total '+trace,trace]}],
['1<','search','Arrays & algorithms','Locate a key in the sorted array [2,5,8,10,12,14,21,25] or a shorter prefix.','A scan checks consecutive elements. Binary search halves the remaining sorted range after each comparison.',
'Key:8,12,21|Method:scan,binary|Length:4,6,8','comparisons',find],
['0<','protocol','HTTP requests','Trace requests to a toy API before routing them to multiple servers.','This API checks route then identity. Successful reads return 200, creates 201 and deletions 204.',
'Route:orders,users,missing|Verb:GET,POST,DELETE|Scope:none,read,write','HTTP status',api],
['2<','sql','Query a table','Run SQL on orders with amounts [2,4,6,6,8,12]. Change the aggregate and filter.','Use SELECT SUM(amount) FROM orders WHERE amount >= :min. COUNT counts rows and MAX keeps the largest value.',
'min:2,4,6|SQL:SELECT COUNT(amount) FROM orders WHERE amount = :min,SELECT SUM(amount) FROM orders WHERE amount >= :min,SELECT COUNT(amount) FROM orders WHERE amount > :min,SELECT MAX(amount) FROM orders WHERE amount >= :min','query result',query,{editor:true,task:'Edit and run the SQL to match each target. Use :min for the supplied threshold.'}],
[3,'structures','Stacks & queues','Process a backlog of letters A through H using one removal policy.','A stack takes the most recent item first. A queue removes the oldest remaining item.',
'Initial letters:4,6,8|Structure:stack,queue|Removals:1,2,3','last removed item',
(n,m,k)=>'ABCDEFGH'[m==='queue'?k-1:n-k]],
[4,'contract','API implementation','Implement a pagination contract as an offset function. Pages start at one.',
'The zero-based offset is page size times (page − 1). Use x for the page number and test adjacent pages.',
'Page size:5,10,20|Offset expression:x,x-1,5*(x-1),10*(x-1),20*(x-1)','offsets for pages 1–3',
(n,s)=>{const xs=[1,2,3].map(x=>arithmetic(s,x));return xs.every(Number.isFinite)?[xs.join(' / '),xs.every((v,i)=>v===n*i)?'Contract satisfied':'Inspect the page boundaries',xs]:['Syntax error','Use an expression in x.']},
{editor:true,project:true,goals:['0 / 5 / 10','0 / 10 / 20','0 / 20 / 40']}],
[5,'objects','Objects & invariants','Simulate two wallets. Make a withdrawal on one and inspect the other.','Private instance state changes one balance. A shared field changes both, and a guard prevents overdrafts.',
'Opening:10,20,30|Storage:shared,instance|Withdraw:5,15,25|Guard:off,on','balances A / B',
(n,m,x,g)=>{const a=x>n&&g==='on'?n:n-x;return [a+' / '+(m==='shared'?a:n),'Debit '+(n-a)]}],
[5,'debug','Tests & debugging','Find a boundary defect in a minimum-age check using three test inputs.','The specification accepts age equal to the minimum. Compare actual output with expected output below, at and above that threshold.',
'Minimum:16,18,21|Comparison:strict,inclusive|Offset:-1,0,1,2','failed tests',
(n,c,o)=>{const bad=[n-1,n,n+1].filter(x=>(x>=n)!==(c==='strict'?x>n+o:x>=n+o));return [bad.length,'Failing ages · '+(bad.join(', ')||'none')]}],
[6,'transactions','Atomic transfers','Transfer funds between balances 100 and 50 while injecting an interruption.','A transaction commits both writes together. On failure, rollback restores the original pair.',
'Amount:10,20,40|Writes:independent,atomic|Interrupt:before,after debit,never','final balances',
(v,w,f)=>f==='before'||w==='atomic'&&f!=='never'?'100 / 50':(100-v)+' / '+(f==='never'?50+v:50)],
[7,'race','Concurrent writes','Interleave two increments and inspect a shared counter.','Two stale reads can lose an update. Serialize the writes or detect a stale version and retry.',
'Start:0,5,10|Increment A:1,2,4|Increment B:1,3,5|Mode:stale,locked,retry','committed value',
(x,a,b,m)=>[x+b+(m==='stale'?0:a),m==='stale'?'B overwrote A from the original snapshot':'Both increments retained'],project],
[8,'events','Queue backpressure','Run a queue for four seconds with constant input, service capacity and retry traffic.','Add fresh arrivals and retries each second, then subtract worker throughput. An empty queue cannot go negative.',
'Incoming/s:10,15,20|Worker rate:2,4,6|Workers:1,2,3|Retries/s:0,2,4','remaining jobs',queue],
[9,'replicas','Replication & consistency','Evaluate whether every read quorum overlaps every write quorum.','R + W must exceed the replica count to force overlap. Availability also needs enough reachable replicas for each request.',
'Replicas:3,4,5|Read R:1,2,3|Write W:1,2,3|Offline:0,1,2','quorum status',
(n,r,w,o)=>Math.max(r,w)>n-o?'Unavailable':r+w>n?'Forced overlap':'May read stale'],
[10,'shards','Partitioning','Distribute eight keys using the remainder after division by shard count.','Count keys per partition. A stride sharing a factor with the shard count can leave some shards idle.',
'Stride:1,2,3|Partitions:2,3,4,5|Keys:6,8,10','peak shard load',
(s,p,n)=>{const a=Array(p).fill(0);for(let k=0;k<n;k++)a[k*s%p]++;return [Math.max(...a),'Shard loads '+a,a]}],
[11,'ckad','Kubernetes workloads','Connect a Deployment to a Service using a selector, readiness probe and target port.','A Service sends traffic to matching ready pods. Its targetPort must reach the application listener.',
'Pod label:api,web,worker|Selector:web,worker,api|Probe:failing,ready|Target:80,8080','request to port 8080',
(l,s,h,p)=>l!==s?'Selector mismatch':h!=='ready'?'No ready endpoints':p!==8080?'Connection refused':'Served',{project:true,goals:Array(3).fill('Served')}],
[12,'capacity','Capacity estimates','Plan origin capacity behind an AWS edge cache with one unavailable instance.','Subtract cache hits from incoming traffic and reserve a spare. Round instance demand up before adding the spare.',
'Requests/s:400,600,900|Hit %:0,25,50|Rate per host:50,100,200','hosts including spare',
(n,h,r)=>[Math.ceil(n*(1-h/100)/r)+1,'Origin load '+n*(1-h/100)]],
[13,'slo','Reliability budget','Measure the remaining error budget of a service with a 99.9% request objective.','One failed request per thousand is allowed. Subtract failures across both releases to measure remaining headroom.',
'Thousands:50,100,150|Old errors:10,30,50|New errors:20,40,80','errors remaining',(n,a,b)=>n-a-b],
[14,'aws','Architecture trade-offs','Compare two-zone service plans under a monthly cost ceiling and loss of one zone.','Each zone must independently sustain peak traffic. At $40 per instance, charge both zones against the $400 budget.',
'Peak:120,180,240|Hosts per zone:1,2,3,4,6|Rate:40,60,80','architecture status',
(n,h,r)=>[h*80>400?'Over budget':h*r<n?'Failover short':'Within both limits','Survivor '+h*r+'/s · total $'+h*80],{project:true,goals:Array(3).fill('Within both limits')}],
[15,'checkout','Checkout project','Assemble a checkout request path through a cache, queue and transactional store.','A cached product page saves reads. Orders still need worker capacity and a unique key for safe retries.',
'Orders/s:20,40,60|Cache:cold,warm|Workers:1,2,3|Writes:plain,unique key','checkout state',
(n,c,w,k)=>[k==='plain'?'Duplicate orders':c==='cold'&&n>30?'Read overload':w*20<n?'Growing queue':'Stable','Worker capacity '+w*20+'/s · cold read limit 30/s'],{project:true,goals:Array(3).fill('Stable')}]
]

function path(distance,wall,detour){
  const map=Array.from({length:3},()=>Array(distance+1).fill(Infinity))
  map[1][0]=0
  const todo=[[1,0]]
  for(const [y,x] of todo)for(const [i,j] of [[y,x+1],[y+1,x],[y-1,x],[y,x-1]]){
    if(map[i]?.[j]!==Infinity||i===1&&j===wall||i!==1&&detour==='closed')continue
    map[i][j]=map[y][x]+1
    todo.push([i,j])
  }
  return [Number.isFinite(map[1][distance])?map[1][distance]:'Blocked','Center row · '+map[1].map(x=>x===Infinity?'×':x).join(' ')]
}
export const game=[
['0<','vectors','Coordinate vectors','Move a point in world coordinates and measure its straight-line displacement.','Add the horizontal and vertical offsets separately. Distance is the square root of dx² + dy².',
'dx:3,4,6|dy:0,3,4,8','distance',(x,y)=>[Math.hypot(x,y),'End point ('+x+', '+y+')',[0,x,y]]],
['0<','angle','Launch angles','Resolve launch speed into horizontal and vertical components.','For angle θ above horizontal, vertical speed is v sin θ and horizontal speed is v cos θ.',
'Speed:10,20,30|Angle degrees:0,30,45,60,90','vertical m/s',
(v,a)=>[v*Math.sin(a*Math.PI/180),'Horizontal '+(v*Math.cos(a*Math.PI/180)).toFixed(2)+' m/s']],
['1<','loop','Game loop','Write a movement expression using frame time x in seconds.','Velocity is measured per second. Multiply it by elapsed seconds to keep motion independent of frame rate.',
'Speed:2,4,8|Movement:x,x*2,x*4,x*8','distance after 1 / 2 / 4 ticks',
(v,s)=>{const a=[1,2,4].map(t=>arithmetic(s,t/4));return a.every(Number.isFinite)?[a.join(' / '),'Quarter-second ticks at '+v+' units/s',a]:['Syntax error','Use x and arithmetic.']},
{editor:true,project:true,goals:['0.5 / 1 / 2','1 / 2 / 4','2 / 4 / 8']}],
['2<','component','Engine components','Assemble a Unity-style object from a transform, collider and physics body.','The transform locates the object. A collider describes contact geometry and a dynamic body responds to forces.',
'Object:crate,ball,platform|Collider:none,trigger,solid|Body:static,dynamic','contact behavior',
(o,c,b)=>[c==='none'?'No contact':c==='trigger'?'Overlap event':b==='static'?'Fixed obstacle':'Physical response',o+' · '+b+' body']],
[3,'input','Input & scripts','Update a character position from a signed movement axis, speed and elapsed time.','Sample keyboard input once per tick. Integrate velocity by adding axis × speed × elapsed seconds to position.',
'Start:0,2,4|Axis:-1,0,1|Speed:4,8,12|Seconds:0.25,0.5,1','new position',(p,d,v,t)=>p+d*v*t],
[4,'force','Forces & acceleration','Apply a constant horizontal force to a body starting at rest.','Acceleration equals net force divided by mass. Multiply acceleration by elapsed time to get velocity change.',
'Force N:12,24,36|Mass kg:1,2,4|Seconds:1,2,3','velocity m/s',(f,m,t)=>f/m*t],
[5,'aabb','Collision detection','Check two equal-height boxes using overlap along each axis.','For half-width two, horizontal penetration is 4 − |dx|. A vertical separation of four or more prevents overlap.',
'Horizontal gap:1,2,3|Vertical gap:0,2,4|Extra width:0,1,2','horizontal penetration',
(x,y,w)=>y>=4?0:4+w-x],
[6,'animate','Animation states','Drive a character animation controller through grounded and airborne transitions.','Jump and fall depend on vertical speed. Grounded movement selects a run cycle only when horizontal velocity is nonzero.',
'Vertical speed:-2,0,2|Grounded:yes,no|Horizontal:0,2,4','animation clip',
(v,g,h)=>g==='yes'?h?'Run':'Idle':v>0?'Rise':'Fall'],
[7,'blend','Animation blending','Blend two poses across a transition interval and inspect each intermediate joint angle.','Linear interpolation uses start + t × (end − start). Divide elapsed frames by duration and clamp at one.',
'End degrees:45,90,120|Duration:4,8,12|Frame:1,2,4,8','joint angle',
(e,d,t)=>[e*Math.min(1,t/d),'Pose samples',Array.from({length:t+1},(_,i)=>e*Math.min(1,i/d))],project],
[8,'integrate','Physics integration','Advance a falling body from rest using semi-implicit Euler integration.','Update velocity before position. Smaller time steps reduce discretization error at a fixed elapsed time.',
'Gravity:8,10,12|Steps per second:1,2,4,8|Seconds:1,2,3','distance fallen',
(g,n,t)=>{let v=0,y=0;const a=[0];for(let i=0;i<n*t;i++){v+=g/n;y+=v/n;a.push(y)}return [y,'Exact '+(.5*g*t*t)+' m · velocity '+v,a]}],
[9,'spatial','Spatial partitioning','Split evenly distributed objects into equal-size buckets for a broad-phase estimate.','This lower bound counts only pairs inside each bucket. Objects near boundaries may need neighbor checks too.',
'Objects:24,48,72|Cells:1,2,3,4,6','candidate pairs',(n,k)=>[n*(n/k-1)/2,'All pairs '+n*(n-1)/2]],
[10,'path','Pathfinding','Run breadth-first search from the left edge of a three-row grid to the right.','Each orthogonal move costs one. A blocked center cell forces a detour if another row is open.',
'Distance:4,5,6|Wall column:8,1,3,4|Other rows:closed,open','shortest path',path],
[11,'shader','Fragment shader','Calculate one output channel of a diffuse surface under a directional light.','Multiply base channel by nonnegative cosine, add ambient and clamp the result to 255.',
'Base:80,160,240|Cosine:-1,0,0.5,1|Ambient:0,20,40','channel',
(c,d,a)=>Math.min(255,c*Math.max(0,d)+a)],
[11,'profile','Frame profiling','Profile a CPU and GPU that overlap work between frames.','The slower stage bounds steady throughput here. Divide 1000 by the larger millisecond time for frames per second.',
'CPU ms:8,12,20|GPU ms:8,16,25|CPU savings:0,2,4','FPS',
(c,g,s)=>[1000/Math.max(c-s,g),c-s>g?'CPU bound':g>c-s?'GPU bound':'Balanced'],{project:true,goals:['40','40','62.5']}],
[12,'sweep','Fast collisions','Compare discrete and swept collision checks for a fast projectile.','A point can cross a thin wall between frames. A swept test examines the entire segment.',
'Wall x:4,6,8|Travel:2,5,8,10|Mode:discrete,swept','contact',
(w,t,m)=>[t<w?'Short':t<=w+1||m==='swept'?'Hit':'Tunneled','Wall spans '+w+' to '+(w+1),[0,t]]],
[13,'sync','Network prediction','Reconcile a predicted client position with an authoritative server snapshot.','Replay only the inputs newer than the acknowledged tick. Compare that result with the predicted position.',
'Server x:4,8,12|Pending ticks:0,1,2,3|Speed per tick:1,2,3|Client x:8,12,16','correction',
(s,t,v,c)=>[s+t*v-c,'Reconciled position '+(s+t*v)],project],
[14,'budget','Optimization pass','Meet a 60 FPS frame budget while preserving the render resolution.','In this sequential model, subtract culling savings and add physics time to drawing time. Keep total below 16.67 ms.',
'Draw ms:12,15,18|Culling ms:0,3,6|Physics ms:2,4,6','frame ms',(d,c,p)=>[d-c+p,(d-c+p)*60<=1000?'Within budget':'Over budget'],{project:true,goals:['13','16','14']}],
[15,'runner','Platformer project','Build a short platform crossing using a launch impulse and horizontal movement.','A jump at speed u returns to its launch height at 2u/g. Land inside a two-unit platform and clear its lip.',
'Gap:4,7,10|Impulse:3,5,7|Run speed:3,5,7,9|Gravity:8,10,12','landing',
(g,u,v,a)=>{const x=2*u*v/a,h=u*u/(2*a);return [x<g?'Short':x>g+2?'Overshoot':h<1?'Lip collision':'Landed','Range '+x.toFixed(2)+' · peak '+h.toFixed(2),Array.from({length:17},(_,i)=>{const t=i*u/(8*a);return u*t-a*t*t/2})]},
{project:true,goals:Array(3).fill('Landed')}]
]

function terraform(live,source){
  const m=/^\s*replicas\s*=\s*(\d{1,2})\s*$/.exec(source)
  if(!m)return ['Invalid argument','Use replicas = followed by a whole number from 0 to 99.']
  const target=+m[1]
  return [target-live,'Plan · '+live+' running → '+target+' desired',[live,target]]
}
function manifest(name,s){
  const m=/^\s*app:\s+([a-z]+)\s*$/.exec(s)
  return !m?['Invalid label','Use app: followed by a space and the workload label.']:
    [m[1]===name?'Selected':m[1]==='old'?'Stale selector':'Wrong workload','Pod template · app: '+name]
}
export const cloud=[
['0<','linux','Linux services','Inspect a local service from process, file access and socket state.','A stopped process cannot listen. Check the service account’s read permission and confirm the configured port.',
'Port:80,443,8080|Process:stopped,running|Config:denied,readable|Listen:80,443,8080','health check',
(p,s,r,l)=>s==='stopped'?'Start service':r==='denied'?'Permission denied':p!==l?'Wrong socket':'Healthy',{project:true,goals:['Healthy','Healthy','Healthy']}],
['0<','iam','Cloud roles','Give a deployment identity only the rights needed for its resource group.','A role grants operations inside a scope. Reader cannot deploy and a resource role cannot change account ownership here.',
'Group:dev,test,prod|Scope:dev,test,prod|Role:reader,contributor,owner','deployment decision',
(a,b,c)=>a!==b?'Outside scope':c==='reader'?'Read only':c==='owner'?'Excess privilege':'Scoped deploy',{goals:['Scoped deploy','Scoped deploy']}],
['1<','subnet','Virtual networks','Link a service subnet to a private database through routing and a security rule.','A route selects the destination network. A separate inbound rule must permit the application port.',
'Network:10,20,30|Route:10,20,30|Database port:3306,5432,6379|Rule:deny,allow','path to PostgreSQL',
(n,r,p,f)=>n!==r?'Missing route':f==='deny'?'Policy drop':p!==5432?'Listener mismatch':'Connected',{goals:['Connected','Connected']}],
['1<','docker','Docker image layers','Rebuild an application from a base image, dependencies and a source layer.','Changing a layer invalidates downstream layers in this linear build. Cache hits avoid repeating work.',
'Install seconds:15,30,60|Changed:base,dependencies,source|Compile seconds:5,10,20','build seconds',
(i,c,t)=>[(c==='base'?10:0)+(c==='source'?0:i)+t,'Base costs 10 seconds · only later layers rebuild']],
['2<','pods','Pods & nodes','Schedule equal pods across two worker nodes with fixed CPU requests.','Each pod needs its full requested CPU on one node. Round capacity down independently on each worker.',
'Cores per node:2,4,8|Request:1,2,3,4|Nodes:1,2,3','schedulable pods',(n,r,c)=>Math.floor(n/r)*c],
[3,'storage','Cloud storage','Plan durable storage for documents, persistent disks and short-lived cache entries.','A local cache disappears with its node. A persistent disk survives a pod restart and replicated objects survive the modeled zone failure.',
'Failure:pod,node,zone|Storage:cache,disk,replicated object|Backup:none,snapshot','recovery path',
(f,s,b)=>s==='replicated object'||s==='disk'&&f!=='zone'?'Online':b==='snapshot'?'Restore snapshot':'Data lost'],
[4,'ci','Pipeline dependencies','Configure a pipeline graph and inspect what can deploy after a failed job.','A release should depend on both tests and policy checks. Missing dependency edges allow premature deployment.',
'Failure:test,scan,none|Needs:build,test,scan,both|Approval:no,yes','release state',
(f,n,a)=>a==='no'?'Waiting':f==='none'?'Published':n===f||n==='both'?'Blocked':'Ungated failure'],
[5,'terraform','Terraform plan & state','Write a replicas argument for a simulated resource and inspect the proposed change.','Refresh compares live state with the declaration. Desired count minus live count gives the signed replica change.',
'Live:2,4,6|HCL:replicas = 0,replicas = 2,replicas = 5,replicas = 8','plan delta',terraform,{editor:true,goals:['3','-2'],task:'Write replicas = N to produce each plan. A negative change removes replicas.'}],
[5,'manifest','Kubernetes manifest','Edit one YAML selector entry to target the intended workload.','The label key and value must match the pod template. Use app: followed by a space and the name.',
'Workload:api,web,queue|Selector:app: old,app: web,app: api,app: queue','service selector',manifest,{editor:true,project:true,goals:Array(3).fill('Selected')}],
[6,'rbac','Kubernetes RBAC','Scope a service account to a namespace and a set of pod verbs.','A RoleBinding is namespaced. A read-only role allows get and list here, while editor also allows patch.',
'Namespace:blue,green,red|Binding:red,green,blue|Role:view,edit|Verb:get,patch,delete','authorization',
(a,b,c,d)=>a!==b?'Wrong namespace':d==='delete'?'No delete grant':c==='view'&&d==='patch'?'Read only':'Allowed',{goals:['Allowed','Read only']}],
[7,'pvc','Persistent claims','Bind a storage claim using class, requested size and available space.','A persistent volume needs a compatible storage class and at least the requested capacity.',
'Requested GiB:8,16,32|Class:slow,fast|Available GiB:4,12,24,48','claim using fast storage',
(r,c,v)=>c!=='fast'?'Class mismatch':v<r?'Insufficient space':'Bound', {project:true,goals:Array(3).fill('Bound')}],
[8,'observe','Observability','Join a trace with service latency and isolate the slowest span.','Sequential spans add to total latency. Trace identifiers link the same request across services.',
'Gateway ms:10,30,50|Service ms:10,40,90|Storage ms:5,20,70','trace duration',
(g,s,d)=>[g+s+d,'Slowest · '+['gateway','service','storage'][[g,s,d].indexOf(Math.max(g,s,d))],[0,g,g+s,g+s+d]]],
[9,'secrets','Secret rotation','Rotate a simulated service secret while an old revision still serves traffic.','Publish the next version before switching consumers. Revoke the old version only after all consumers have moved.',
'New consumers:0,50,100|Enabled:old,both,new|Refresh:no,yes','authentication health',
(n,e,r)=>{const active=r==='yes'?n:0;return [e==='both'?'Overlap window':(e==='new'?100-active:active)+'% failed','New revision '+active+'%']}],
[10,'canary','Deployment strategies','Route requests between two AWS release versions and evaluate a rollback threshold.','Weight each revision’s error rate by traffic share. A blended rate above two percent triggers rollback here.',
'Canary errors %:3,6,12|Share %:0,10,25,50,100|Old errors %:0,1,2','blended errors %',
(c,s,o)=>{const p=(c*s+o*(100-s))/100;return [p,p>2?'Roll back':'Continue observation']}],
[11,'azure','Azure administration','Scope an operator to an Azure resource group and recover a virtual machine.','Use a scoped role for management. A read-only lock prevents the restart in this simulated recovery.',
'Group:east,west,north|Assignment:east,west,north|Role:reader,VM contributor|Lock:read only,none','VM recovery',
(a,b,c,d)=>a!==b?'Wrong scope':c==='reader'?'Missing operation':d==='none'?'Running':'Locked',{project:true,goals:Array(3).fill('Running')}],
[12,'drift','Infrastructure drift','Compare a Terraform declaration, stored state and a manual scaling change.','Refresh records the observed count without editing configuration. A later plan uses the refreshed value.',
'Declared:3,5,7|Stored:1,3,5|Live:2,4,6|Refresh:no,yes','planned delta',
(d,s,l,r)=>[d-(r==='yes'?l:s),'Drift since last record '+(l-s)],project],
[13,'diagnosis','Cluster troubleshooting','Follow a broken deployment from scheduling to image pull and readiness.','Read the earliest failing condition before changing the Service. A running container can still be unready.',
'Requested CPU:1,2,4|Free CPU:0,1,2,4|Image:missing,available|Probe:failing,passing','workload state',
(c,f,i,p)=>c>f?'Pending':i==='missing'?'ImagePullBackOff':p==='failing'?'Running unready':'Ready',{project:true,goals:Array(3).fill('Ready')}],
[14,'disaster','Regional recovery','Restore a snapshot into a standby region and check recovery obligations.','This exercise allows 30 minutes of data loss and 60 minutes of downtime. Budget for restore and traffic cutover.',
'Cutover min:5,10,20|Snapshot age:45,30,15|Restore min:60,45,30','recovery verdict',
(c,a,r)=>[a>30?'Data too old':c+r>60?'Too slow':'Objectives met','Elapsed '+(c+r)+' min · lost '+a+' min'],{project:true,goals:Array(3).fill('Objectives met')}],
[15,'rollout','Production incident','Restore an application after a failed rollout using a known artifact, a healthy listener and enough replicas.','Fix the release first, verify reachability and serve the load at 40 requests per replica. Keep the failed version isolated.',
'Demand:60,100,140|Artifact:failed,stable|Listener:3000,8080|Replicas:1,2,3,4','service on 8080',
(n,a,l,r)=>[a==='failed'?'Roll back':l!==8080?'Probe failed':n>40*r?'Saturated':'Recovered','Capacity '+r*40+' requests/s'],{project:true,goals:Array(3).fill('Recovered')}]
]
