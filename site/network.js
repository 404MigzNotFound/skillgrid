import { button,choices,slider,field,output,sequence } from './widgets.js'
import { subnet } from './core.js'
const network={
  osi(ui){
    const names=['Application','Presentation','Session','Transport','Network','Data link','Physical']
    const notes=['Application services such as HTTP','Data formats and representation','Starting and managing conversations','End-to-end delivery such as TCP','IP addressing and routing','Local frames and MAC addresses','Bits on a cable, radio or fiber']
    let count=0, msg='Start at layer 7.'
    function draw(){
      ui.html(`<div class="stack osi">${names.map((n,i)=>button(i,`${7-i} · ${n}${i<count?' ✓':''}`,i<count)).join('')}</div>`+output(msg))
    }
    ui.act=k=>{
      const before=count
      if(+k<=count) {msg=notes[k]; if(+k===count)count++}
      else msg='Visit '+names[count]+' next.'
      draw()
      if(+k>before)ui.retry?.(k)
      if(count===7)ui.pass()
      else if(count>before)ui.reward?.('.readout',before)
    }
    draw()
  },
  handshake(ui){
    sequence(ui,['Client → ACK','Server → SYN-ACK','Client → SYN'],[2,1,0],[
      'Client requests a connection. The server must acknowledge and synchronize.',
      'Server agrees. The client needs to confirm receipt.',
      'Connected. Both ends have acknowledged the initial sequence numbers.'
    ])
  },
  subnet(ui){
    const state={ip:'192.168.10.74',bits:24}
    ui.html(field('ip','IPv4 address',state.ip,15)+slider('bits','CIDR prefix /',0,32,24)+output())
    function draw(){
      const s=subnet(state.ip,state.bits)
      if(!s){ui.show('Use four decimal octets from 0 to 255, with no leading zeros.');return}
      ui.show(`<div class="bitbar">${Array.from({length:32},(_,i)=>`<i class="${i<state.bits?'on':''}"></i>`).join('')}</div>
        ${state.bits} network bits · ${32-state.bits} host bits
        <dl>${Object.entries({'Network':s.network,'Mask':s.mask,'Broadcast':s.broadcast,'Usable range':s.first+' – '+s.last,'Hosts':s.hosts.toLocaleString('en-US')}).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
        ${state.bits===32?'Single host route':state.bits===31?'Point-to-point link':s.hosts<50?'Too small for 50 hosts.':s.hosts>62?'Try a smaller block.':'62 usable hosts. The next smaller block has only 30.'}`)
      if(s.hosts===62)ui.pass()
    }
    ui.change=(key,v)=>{state[key]=v;draw()}
    draw()
  },
  routing(ui){
    ui.html('<div class="trail">LAN switch → Router → 10.2.4.8</div>'+choices(['A · 10.0.0.0/8','B · 10.2.4.0/24','C · 10.2.5.0/24','D · 0.0.0.0/0'])+output('Choose the next hop.'))
    ui.act=k=>{
      ui.show(['A matches only the first octet. Can you match three?','B matches all 24 prefix bits. Packet forwarded.','C names a different third octet.','D is the fallback. Look for a more specific match.'][k])
      if(k==='1')ui.pass()
      else ui.retry?.(k)
    }
  },
  firewall(ui){
    let rule=['UDP','80','Allow']
    function draw(msg='Test inbound traffic to the training server.'){
      ui.html([['Protocol','TCP','UDP'],['Allow port','80','443'],['Default','Allow','Deny']].map(([label,a,b],i)=>`<div class="pair"><b>${label}</b>${[a,b].map(v=>button(i+v,v,rule[i]===v)).join('')}</div>`).join('')+button('test','Test packets')+output(msg))
    }
    ui.act=k=>{
      if(k!=='test'){rule[+k[0]]=k.slice(1);draw();return}
      const ok=rule.join(' ')==='TCP 443 Deny'
      const checks=['TCP 443','UDP 443','TCP 80'].map(s=>s+' → '+(s===rule.slice(0,2).join(' ')?'Allow':rule[2]))
      draw(checks.join('<br>')+'<br>'+(ok?'Policy passed.':'Only the first packet should pass.'))
      if(ok)ui.pass()
      else ui.retry?.(k)
    }
    draw()
  },
  webflow(ui){
    let mode='normal'
    const failures={dns:[0,'DNS · no address. No TCP connection.'],tls:[2,'TLS · certificate rejected. No request sent.'],http:[4,'HTTP 404 · connected, page missing.']}
    const seen=new Set()
    const labels=['DNS','TCP','TLS','GET','200']
    const notes=[
      'A resolver returns a demo address for learn.example, 192.0.2.7.',
      'A TCP handshake opens a connection to port 443.',
      'TLS authenticates the server and establishes encryption.',
      'The browser sends GET /lesson over the protected connection.',
      'HTTP 200 OK returns the resource. The browser can render it.'
    ]
    let index=0,msg='Choose DNS to begin.'
    function draw(){
      const options=[['normal','Normal'],['dns','Bad name'],['tls','Bad certificate'],['http','Missing page']]
      const fault=failures[mode]
      const stages=labels.map((v,i)=>fault&&i===fault[0]?(mode==='http'?'404':v+' ×'):v)
      ui.html('<div class="choices">'+options.map(([k,v])=>button(k,v,mode===k)).join('')+'</div>'+
        '<div class="trail">'+stages.map((v,i)=>button(i,v,i<index)).join('')+'</div>'+output(msg+'<br>'+seen.size+' / 4 traces completed.'))
    }
    ui.act=k=>{
      const before=seen.size
      if(['normal','dns','tls','http'].includes(k)){mode=k;index=0;msg='Start at DNS.'}
      else if(+k===index){
        const fault=failures[mode]
        msg=notes[index]
        const stop=fault?fault[0]:4
        if(index===stop){seen.add(mode);msg=fault?fault[1]:msg;index=5}
        else index++
      }else if(index<5){
        msg='Try '+labels[index]+' first.'
        draw()
        ui.retry?.(k)
        return
      }
      draw()
      if(seen.size===4)ui.pass()
      else if(seen.size>before)ui.reward?.('.readout',before)
    }
    draw()
  }
}
export { network }
