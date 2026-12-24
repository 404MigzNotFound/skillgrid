import {action,slider,svg,label,box,dot,path,travel,chips} from './workshops.js'
import {escapeText as esc} from './widgets.js'
import {tokenize,attention,subnet} from './core.js'

const controls=(...items)=>'<div class="knobs">'+items.join('')+'</div>'
const sequence=(items,index)=>svg(items.map((name,i)=>{
  const w=432/items.length,x=4+w*i
  return box(x+1,18,w-5,43,i===index?'dark':i<index?'green':'cream')+label(x+w/2,45,name,i<=index?'light':'')
}).join('')+path('M18 82H422','wire dashed')+dot(18+404*index/(items.length-1),82,8,'red'),100)
const flow=(names,steps,i)=>[sequence(names,i),names.map((name,k)=>action('step='+k,name,k===i)).join(''),steps[i]]
const ops={
  phish(s){
    const fields=['From','Reply-To','SPF','DKIM'],ok=s.sample===1
    const lines=ok?['help@school.example','help@school.example','pass · school.example','pass · school.example']:
      ['help@sch00l.example','pay@external.example','pass · sch00l.example','none']
    const why=ok?['Sender domain matches the school.','Replies stay in the same domain.','SPF covers the envelope domain.','Signature matches. Still check the request.']:
      ['Check the two zeros in sch00l.','Replies go outside the claimed school.','A lookalike can pass its own SPF check.','No DKIM signature is present.']
    return [svg(fields.map((f,i)=>box(8,4+i*39,424,35,i===s.step?'mint':'cream')+label(69,27+i*39,f)+label(280,27+i*39,lines[i])).join('')),
      fields.map((f,i)=>action('step='+i,f,s.step===i)).join('')+action('sample='+(ok?0:1),'Other email'),why[s.step]]
  },
  firewall(s){
    const names=['Web','Mail','Admin'],ports=[443,25,22],k=s.step,pass=s.rules[k]
    const route='M40 106 H'+(pass?392:216)
    return [svg(box(10,80,95,54)+box(187,62,68,90,pass?'green':'red')+label(58,112,ports[k])+label(221,112,pass?'Allow':'Deny','light')+
      box(346,80,85,54)+label(388,112,'App')+path('M105 106H187 M255 106H346')+travel(route,.8)+label(220,31,'Simulated packet · '+names[k])),
      names.map((f,i)=>action('step='+i,'Send '+f,i===k)).join('')+'<div class="rowset">'+ports.map((v,i)=>action('rule='+i,v+' · '+(s.rules[i]?'Allow':'Block'),s.rules[i])).join('')+'</div>',
      pass?'Rule permits this demo packet. Toggle its port to block it.':'The rule stopped the packet before the app.']
  },
  vault(s){
    const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const wheel=Array.from(letters,(ch,i)=>{
      const a=Math.PI*2*i/26
      return label(106+92*Math.sin(a),105-92*Math.cos(a),ch)+label(106+65*Math.sin(a),105-65*Math.cos(a),letters[(i+s.shift)%26],'light')
    }).join('')
    return [svg(dot(106,100,77,'dark')+wheel+label(106,106,'+'+s.shift,'light')+label(323,33,'A → '+letters[s.shift])+
      label(323,65,'SHA-256 · two inputs')+'<g class="digest"></g>',205),
      controls(slider('shift','Alphabet shift',s.shift,0,25))+action('sample='+(s.sample?0:1),s.sample?'Compare A / B':'Compare A / a'),
      'Outer → inner shows a toy shift. The grids show the first digest bytes for each input.']
  },
  subnet(s){
    const net=subnet('192.168.10.74',s.bits),count=2**Math.max(0,s.bits-24)
    const bands=Array.from({length:count},(_,i)=>{
      const w=416/Math.min(16,count),h=80/Math.ceil(count/16)
      return box(12+i%16*w,43+Math.floor(i/16)*h,w-2,h-2,i===Math.floor(74/net.size)?'green':'cream',2)
    }).join('')
    return [svg(label(220,22,'192.168.10.74 / '+s.bits)+bands+label(220,151,count+' blocks · '+net.size+' addresses each')),
      controls(slider('bits','Network prefix',s.bits,0,32)),net.network+' → '+net.broadcast+' · '+net.hosts+' usable in this block']
  },
  handshake(s){
    const rows=['SYN','SYN + ACK','ACK']
    return [svg(label(52,20,'Client')+label(387,20,'Server')+path('M52 32V160 M387 32V160')+rows.map((name,i)=>{
      const y=53+i*43,line='M'+(i===1?387:52)+' '+y+'H'+(i===1?52:387)
      return path(line,i<=s.step?'wire flowing':'wire dashed')+label(221,y-7,(i===1?'← ':'')+name+(i!==1?' →':''))+(i===s.step?travel(line):'')
    }).join('')),rows.map((v,i)=>action('step='+i,v,i===s.step)).join('')+action('step='+(s.step+1)%3,'Step →'),
    ['Client proposes its sequence number.','Server acknowledges and offers its own number.','Client acknowledges the server. Connection established.'][s.step]]
  },
  webflow(s){
    const names=s.sample?['Browser','Resolver','Answer']:['Browser','Resolver','Root','TLD','Zone','Answer']
    const steps=s.sample?['Ask for learn.example.','Cached answer still valid.','Return 192.0.2.8 without another query.']:['Request learn.example.','Check the recursive resolver.','Root refers the resolver to the top-level zone.','The TLD delegates to the authoritative server.','The authoritative zone returns 192.0.2.8.','The browser can now connect.']
    const [art,ui,hint]=flow(names,steps,s.step)
    return [art,ui+action('cache',s.sample?'Expire cache':'Cache result')+action('step='+(s.step+1)%names.length,'Trace →'),hint]
  },
  depth(s){
    const amounts=[12,25,41,58,80],q=s.lots
    const side=(sign,i)=>box(sign===1?222:218-amounts[i]*2.3,12+i*26,amounts[i]*2.3,19,sign===1?'red':'green',3)
    const level=amounts.findIndex(x=>x>=q)
    return [svg(amounts.map((a,i)=>side(-1,i)+side(1,i)+label(138,27+i*26,99-i)+label(302,27+i*26,101+i)).join('')+path('M'+(222+q*2.3)+' 5V140','wire dashed')+label(220,158,'Bids       ·       Asks')),
      controls(slider('lots','Buy quantity',q,1,80)),q+' units reach ask '+(101+level)+' · cumulative depth, simulated prices only.']
  },
  risk(s){
    const qty=Math.floor(s.budget/s.stop)
    return [svg(box(42,82,356,6,'dark')+box(90,82,98,6*s.stop,'red')+box(254,82-5*s.take,98,5*s.take,'green')+label(135,59,'Risk '+qty*s.stop)+label(303,117,'Reward '+qty*s.take)+label(220,158,qty+' units · 1 : '+(s.take/s.stop).toFixed(2))),
      controls(slider('budget','Loss budget',s.budget,10,300,10),slider('stop','Stop gap',s.stop,1,10),slider('take','Target gap',s.take,1,14)),
      'Demo size = floor(budget ÷ stop gap). Slippage and fees excluded.']
  },
  structure(s){
    const prices=[99,102,107,103,98,101,106,108,104,98,99,104,109,113,111,116]
    const y=p=>159-6*(p-95),at=s.bar
    return [svg(path('M12 '+y(s.low)+'H430 M12 '+y(s.high)+'H430','wire dashed')+
      path(prices.slice(0,at).map((p,i)=>(i?'L':'M')+(16+i*27)+' '+y(p)).join(' '),'wire flowing')+
      dot(16+(at-1)*27,y(prices[at-1]),6,'red')+label(217,19,'Bar '+at+' · '+prices[at-1])),
      controls(slider('bar','Reveal bar',at,1,16),slider('low','Support',s.low,95,103),slider('high','Resistance',s.high,104,117)),
      prices[at-1]>s.high?'Above resistance. A single close cannot confirm a trend.':prices[at-1]<s.low?'Below support. Review the prior range.':'Inside the marked range. Scrub forward one bar.']
  },
  gradient(s){
    const x=s.x/10,y=v=>145-v*v*4.3
    return [svg(path('M20 37 Q220 253 420 37')+dot(220+40*x,y(x)-9,10,'red')+label(220,25,'Loss '+(x*x).toFixed(2)+' · slope '+(2*x).toFixed(1))),
      controls(slider('x','Position × 10',s.x,-50,50),slider('rate','Rate %',s.rate,5,110,5))+action('descent','Take step'),
      'For x², subtract rate × 2x. A high rate can overshoot the minimum.']
  },
  attention(s){
    const tokens=tokenize(s.text).slice(0,8),i=Math.min(tokens.length-1,s.step),w=i>=0?attention(tokens,i):[]
    return [svg(w.map((a,k)=>box(13+k*52,32,47,80,'cream',5)+`<g opacity="${a}">${box(13+k*52,32,47,80,'green',5)}</g>`+
      label(36+k*52,20,String(Math.round(a*100))+'%')+label(36+k*52,135,tokens[k].slice(0,5))).join(''),146),
      '<input type="text" aria-label="Token source" data-variable="text" maxlength="64" value="'+esc(s.text)+'"><div class="rowset">'+tokens.map((v,k)=>action('step='+k,esc(v),k===i)).join('')+'</div>',
      'Select a token. This illustrative causal head masks future tokens. First eight tokens shown.']
  },
  sampling(s){
    const words=['river','forest','town','coast','field'],raw=[3,2.5,2,1.5,1].map(x=>Math.exp(x/(s.temp/100)))
    const sum=raw.reduce((a,b)=>a+b),keep=[]
    let mass=0
    for(const v of raw){keep.push(mass<s.top/100);mass+=v/sum}
    const total=raw.reduce((a,v,i)=>a+(keep[i]?v:0),0)
    let r=s.roll*total
    const selected=raw.findIndex((v,i)=>keep[i]&&(r-=v)<0)
    return [svg(words.map((w,k)=>label(55,25+31*k,w)+box(107,8+31*k,Math.max(2,270*raw[k]/total),23,keep[k]?selected===k?'red':'green':'muted',4)+label(404,25+31*k,keep[k]?Math.round(raw[k]/total*100)+'%':'out')).join('')),
      controls(slider('temp','Temp × 100',s.temp,10,200,5),slider('top','Top P %',s.top,5,100,5))+action('sample','Draw token'),
      'Drawn · '+words[selected]+'. Temperature changes the weights. Top P trims the tail.']
  }
}
ops.boundary=ops.firewall
ops.size=ops.risk
ops.probability=ops.sampling
ops.volume=ops.structure
ops.cache=ops.webflow
export function explore(root,tell,n){
  const draw=ops[n.lab]
  if(!draw)return false
  const s={hour:8,step:0,rules:[true,true,false],sample:0,bits:26,bar:9,low:98,high:108,lots:20,budget:100,stop:4,take:8,
    x:42,rate:25,shift:3,text:'rain and sun and rain',temp:85,top:90,roll:.52}
  root.innerHTML='<div class="bench"><div class="drawing"></div><div class="tools"></div></div>'
  const art=root.querySelector('.drawing'),tools=root.querySelector('.tools')
  function paint(hold){
    const [drawing,buttons,hint]=draw(s),active=document.activeElement
    art.innerHTML=drawing
    if(!hold){
      tools.innerHTML=buttons
      if(active.dataset.cmd)Array.from(tools.querySelectorAll('button')).find(b=>b.dataset.cmd===active.dataset.cmd)?.focus({preventScroll:true})
      if(active.dataset.variable){
        const el=tools.querySelector('input'),pos=active.selectionStart
        el.focus({preventScroll:true});el.setSelectionRange(pos,pos)
      }
    }
    if(n.lab==='vault')digest(art.querySelector('.digest'),s.sample?'a':'B')
    tell(hint)
  }
  tools.oninput=e=>{
    const el=e.target
    if(el.dataset.knob){
      el.previousElementSibling.textContent=el.value
      s[el.dataset.knob]=Number(el.value);paint(true)
    }else if(el.dataset.variable){s.text=el.value;s.step=0;paint(false)}
  }
  tools.onclick=e=>{
    const cmd=e.target.closest('[data-cmd]')?.dataset.cmd
    if(!cmd)return
    const [name,v]=cmd.split('=')
    if(name==='rule')s.rules[v]=!s.rules[v]
    else if(name==='cache'){s.sample=1-s.sample;s.step=0}
    else if(name==='sample'&&!v)s.roll=Math.random()
    else if(name==='descent')s.x=Math.max(-50,Math.min(50,Math.round(s.x*(1-s.rate/50))))
    else s[name]=Number(v)
    paint(false)
  }
  paint(false);return true
}
// Display ordinary digest outputs for fixed classroom examples using Web Crypto.
async function digest(group,input){
  if(!globalThis.crypto?.subtle){group.innerHTML=label(320,113,'HTTPS required');return}
  const hashes=await Promise.all(['A',input].map(async str=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(str)))))
  group.innerHTML=hashes.map((bytes,k)=>label(228,100+51*k,k?input:'A')+Array.from(bytes.slice(0,16),(byte,i)=>
    `<g opacity="${.15+.85*byte/255}">${box(244+i%8*20,79+51*k+Math.floor(i/8)*20,17,17,'green',2)}</g>`).join('')).join('')
}

export function arrange(root,tell,n){
  const steps=n.drill.steps,order=steps.map((_,i)=>(i+1)%steps.length)
  let from=null
  function draw(){
    const wrong=order.findIndex((v,i)=>v!==i)
    root.innerHTML='<div class="bench">'+sequence(order.map((_,i)=>String(i+1)),wrong<0?steps.length-1:wrong)+
      '<div class="tools reorder">'+order.map((v,i)=>action(String(i),esc(steps[v][0]),i===from)).join('')+'</div></div>'
    tell(wrong<0?'Sequence complete. '+steps.at(-1)[1]:from==null?'Tap two pieces to swap them. Start with step '+(wrong+1)+'.':steps[order[from]][1])
  }
  root.onclick=e=>{
    const b=e.target.closest('[data-cmd]')
    if(!b)return
    const to=Number(b.dataset.cmd)
    if(from===null)from=to
    else{[order[from],order[to]]=[order[to],order[from]];from=null}
    draw();root.querySelector('[data-cmd="'+to+'"]').focus({preventScroll:true})
  }
  draw()
}
ops.scope=s=>{
  const allowed=s.hour>=9&&s.hour<11&&s.step===0
  return [sequence(['Start','Scope',allowed?'Allowed':'Hold'],allowed?2:1),
    controls(slider('hour','Time of day',s.hour,7,13))+chips('step',s.step,[[0,'Read'],[1,'Write']]),
    allowed?'Read-only review is within the approved window.':'Only reading between 09:00 and 11:00 is approved.']
}
ops.shell=s=>flow(['pwd','ls','Read file'],['Current folder · /home/student','Two files · notes.txt and brief.txt','brief.txt · Preserve the log files for the incident team.'],s.step)
ops.query=s=>[sequence(['Template','Bind name','Result'],2),
  chips('step',s.step,[[0,'Mira'],[1,'Jo'],[2,'No match']]),
  'WHERE name = ? · parameter '+['Mira → contact 12','Jo → contact 18','Kai → no rows'][s.step]]
ops.soc=s=>[sequence(['Report','Match','Handoff'],s.step===1?2:1),chips('step',s.step,[[0,'Mira · S2'],[1,'Mira · S8'],[2,'Jo · S8']]),
  s.step===1?'Matched by both account and session. Record the event times.':'Find the record for Mira’s reported session S8.']
ops.routing=s=>[sequence(['10.2.4.8','Router',s.sample?'10 /8':'10.2.4 /24'],2),action('sample='+(s.sample?0:1),s.sample?'Restore /24':'Withdraw /24'),
  s.sample?'Fallback to the broader route.':'The more specific matching /24 wins.']
ops.prompts=s=>[sequence(['Task','Note','Output'],s.step),chips('step',s.step,[[0,'Extract date'],[1,'Add note'],[2,'Format JSON']]),
  ['No source yet. Leave unknown fields empty.','Note · Meet on Tuesday at 9.','{"day":"Tuesday","hour":9}'][s.step]]
ops.agent=s=>[sequence(['Request','Check slot','Approval'],s.step),action('step=1','Check calendars')+action('step='+(s.step?2:0),'Draft invite')+action('step=0','Clear'),
  ['Find a free slot before drafting.','Ana and Jo are free Wednesday at 11.','Draft ready · a human must approve it. Nothing was sent.'][s.step]]
