import { button,choices,field,output,explorer,checklist,escapeText } from './widgets.js'
const security={
  journey(ui){
    explorer(ui,['Laptop','Router','Internet','Server'],[
      'The browser wraps your message in TLS. The packet gets a destination IP.',
      'Your router reads the destination IP and forwards the packet toward the next hop.',
      'Transit routers move the packet across networks. The TLS application data stays encrypted.',
      'The destination server terminates TLS and reads the HTTP request.'
    ],true)
  },
  shell(ui){
    let listed=false
    ui.html(`<div class="terminal"><pre>Skillgrid Linux • sandbox
Try pwd, ls, cat filename, help or clear.</pre>
      <form><span>student:~$</span><input aria-label="Terminal command" maxlength="80" autocomplete="off" spellcheck="false"><button>Run</button></form></div>`+
      choices(['pwd','ls','cat brief.txt']))
    const line=ui.find('input'),screen=ui.find('pre')
    ui.act=k=>{line.value=['pwd','ls','cat brief.txt'][k];ui.submit(k)}
    ui.submit=key=>{
      const cmd=line.value.trim().replace(/\s+/g,' ')
      line.value=''
      if(cmd==='clear'){screen.textContent='';line.focus();return}
      if(cmd==='ls')listed=true
      const commands=new Map([
        ['pwd','/home/student'],['ls','brief.txt    notes.txt'],['help','pwd   ls   cat <name>   clear'],
        ['cat notes.txt','Read brief.txt after listing the directory.'],
        ['cat brief.txt',listed?'Briefing received. Preserve the log files for the incident team.':'Run ls first, then read this file again.']
      ])
      screen.textContent+=`\n$ ${cmd}\n${commands.get(cmd)??'Unknown command or file. Try help.'}`
      screen.scrollTop=screen.scrollHeight
      if(cmd==='cat brief.txt' && listed)ui.pass()
      else if(cmd==='cat brief.txt'||!commands.has(cmd))ui.retry?.(key)
      line.focus()
    }
  },
  vault(ui){
    const values=[0,0,0]
    const rows=[['Password','Short, reused','Long, unique'],['Storage','Plain text','Argon2id'],['Salt','One shared salt','Unique per user']]
    function draw(){
      const count=values.reduce((s,x)=>s+x,0)
      ui.html(rows.map(([label,l,r],i)=>`<div class="pair"><b>${label}</b>${button(i+'0',l,!values[i])}${button(i+'1',r,values[i])}</div>`).join('')+
        output(`${count} / 3 protections enabled · ${['Avoid reusing a password.','Choose a dedicated password hash.','Use a separate salt per account.'][values.indexOf(0)]||'Each account has a unique salted password hash.'}`))
      if(count===3)ui.pass()
    }
    ui.act=k=>{values[+k[0]]=+k[1];draw()}
    draw()
  },
  query(ui){
    let bound=false, name='Mika'
    ui.html(choices(['String concatenation','Parameterized query'])+field('contact','Contact name',name)+button('fill','Use O’Neil')+button('run','Run lookup')+output())
    const show=()=>{
      ui.find('[data-act="0"]').classList.toggle('active',!bound)
      ui.find('[data-act="1"]').classList.toggle('active',bound)
      ui.show(bound?`<code>SELECT id FROM contacts WHERE name = ?</code><br>Parameter 1 → ${escapeText(name)}`:'Direct concatenation mixes input with SQL text. Choose a bound parameter to run the lookup.')
    }
    ui.change=(_,v)=>{name=v;show()}
    ui.act=k=>{
      if(k==='0'||k==='1')bound=k==='1'
      if(k==='fill')ui.find('input').value=name='O’Neil'
      show()
      if(k==='run' && bound){
        const n=name.trim().toLowerCase().replace('’',"'")
        const id=new Map([["o'neil",42],['mika',18]]).get(n)
        ui.show(`Fixed query + bound value → ${id?'contact #'+id:'no exact match'}. Input was treated as data.`)
        if(id===42)ui.pass()
        else ui.retry?.(k)
      }else if(k==='run')ui.retry?.(k)
    }
    show()
  },
  scope(ui){
    checklist(ui,'Scope • Read-only review of the training app from 09:00 to 11:00. Send findings privately to its owner.',[
      '09:20 · Review the training app’s access policy',
      '09:30 · Change a production setting',
      '10:10 · Share evidence privately with the owner',
      '11:15 · Continue the review without an extension'
    ],[0,2],'Check scope','Within scope. The production system and late review were excluded.')
  },
  soc(ui){
    checklist(ui,'Case 24 • An unrecognized session S8 for Mira appeared at 09:04. Match its account and session across the logs.',[
      '09:01 · A11 · Mira · New device · S8',
      '09:02 · A12 · Leo · Backup · S4',
      '09:04 · A13 · Mira · Sign-in · S8',
      '09:05 · A14 · Mira · Scheduled sync · S3',
      '09:06 · A15 · Mira · Access change · S8'
    ],[0,2,4],'Escalate case','A11 → A13 → A15. Original records preserved for review. Confirm the session with Mira through a trusted channel.')
  }
}
export { security }
