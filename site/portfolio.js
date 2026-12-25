import {progress,dayNumber} from './core.js'
import {portrait} from './avatars.js'
import {escapeText as esc} from './widgets.js'
import {mastery,careerMap,careers} from './journey.js'
import {cases,tracks,phoenixProgress} from './cases.js'
import {paths,route,campaigns} from './missions.js'
import {islandArt} from './island-art.js'
import {files,download} from './free.js'
const day=d=>new Date(d*86400000).toISOString().slice(0,10)
function subjects(c){
 const {data,done,j}=c,results=[]
 for(const s of data.paths)if(s.nodes.every(done))results.push(['track.'+s.id,s.title,s.id,s.modules.filter((_,i)=>i%4===0).map(m=>m.title),Math.max(...s.nodes.map(n=>j.get('date.'+n.id,0)))])
 for(const [i,p] of paths.entries())if(route(c,p).complete)results.push(['career.'+i,p[0],tracks[p[2][0]],p[2].map(k=>data.paths[k].title),0])
 for(const [i,[name,,ids]] of campaigns.entries())if(j.get('boss.'+i))results.push(['boss.'+i,name,cases[ids[0]].track,ids.map(k=>cases[k].title),j.get('date.boss.'+i,0)])
 return results
}
// A single landscape PDF page embeds a locally rendered certificate. No external fonts or services.
function pdf(canvas){
 const bytes=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]),c=>c.charCodeAt(0))
 const chunks=[],offsets=[0]
 let len=0
 function write(data){const buf=typeof data==='string'?new TextEncoder().encode(data):data;chunks.push(buf);len+=buf.length}
 function object(n,body){offsets.push(len);write(n+' 0 obj\n'+body+'\nendobj\n')}
 write('%PDF-1.4\n')
 object(1,'<< /Type /Catalog /Pages 2 0 R >>')
 object(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
 object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /Img 4 0 R >> >> /Contents 5 0 R >>')
 offsets.push(len)
 write('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>\nstream\n')
 write(bytes);write('\nendstream\nendobj\n')
 const ops='q 842 0 0 595 0 0 cm /Img Do Q\n'
 object(5,'<< /Length '+ops.length+' >>\nstream\n'+ops+'endstream')
 const start=len
 write('xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n')
 return new Blob(chunks,{type:'application/pdf'})
}
async function certificate(c,[key,name,track,skills,date]){
 const {j,button,page}=c
 if(!j.get('cert.'+key))j.set('cert.'+key,'SG-'+crypto.randomUUID().toUpperCase())
 const identifier=j.get('cert.'+key)
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.width=2021;canvas.height=1428;ctx.scale(2.4,2.4)
 ctx.fillStyle='#fff9e9';ctx.fillRect(0,0,842,595)
 for(const [margin,color,size] of [[22,'#285f4d',4],[31,'#c69750',1]]){
  ctx.strokeStyle=color;ctx.lineWidth=size;ctx.strokeRect(margin,margin,842-margin*2,595-margin*2)
 }
 ctx.textAlign='center'
 function line(str,y,font,color='#342e25'){ctx.font=font;ctx.fillStyle=color;ctx.fillText(str,421,y,732)}
 line('S K I L L G R I D',73,'bold 20px sans-serif','#24674e')
 line('Certificate of learning completion',126,'bold 38px Georgia')
 const img=new Image();img.src=islandArt(track,3)
 const scope=j.scope
 page('Completion certificate',`<p role="status">Preparing the local illustration…</p>`)
 const placeholder=c.dialog.querySelector('.grove')
 try{await img.decode();ctx.drawImage(img,339,133,164,130)}catch{line('★',213,'52px Georgia','#a86a2f')}
 if(!placeholder.isConnected||j.scope!==scope)return
 line(j.get('name','Explorer'),301,'bold 35px Georgia','#1d644d')
 line('completed the Skillgrid learning requirements for',334,'18px Georgia')
 line(name,379,'bold 30px Georgia')
 line(skills.join('   ·   '),416,'16px sans-serif')
 line(date?'Completed '+day(date):'Completion verified '+day(dayNumber()),462,'bold 16px sans-serif','#944226')
 line(identifier,502,'13px monospace')
 line('Independent learning record issued by Skillgrid. No third-party certification or accreditation.',539,'13px sans-serif')
 page('Completion certificate',`<img style="width:100%" alt="Skillgrid completion certificate for ${esc(name)}" src="${canvas.toDataURL('image/png')}">
 ${button('save','Download printable PDF')}${button('back','Return to portfolio')}`,{save:()=>download('Skillgrid-'+key+'.pdf',pdf(canvas),'application/pdf'),back:()=>portfolio(c)})
}
export function portfolio(c){
 const {j,page,button,p,data,collection}=c,person=p(),{xp,level,streak}=progress(data,person)
 const achievements=collection().filter(b=>b.earned),list=subjects(c),name=esc(j.get('name','Explorer'))
 const activity=new Set(person.days),days=Array.from({length:84},(_,i)=>dayNumber()-83+i)
 const stats=`<h2>${name}</h2><p>Level ${level} · ${xp.toLocaleString()} XP · ${person.done.length}/${data.paths.reduce((count,path)=>count+path.nodes.length,0)} lessons · ${streak} day streak</p>
 <p>${list.filter(i=>i[0].startsWith('track.')).length} tracks complete · ${j.keys('mission.').length} scenarios · ${j.keys('boss.').length} capstones · ${j.keys('week.').length} weekly badges</p>`
 const body=`<h3>Disciplines</h3>${data.paths.map(s=>{
 const count=s.nodes.filter(c.done).length
 const score=Math.round(s.nodes.reduce((v,n)=>v+mastery(j,n.id).score,0)/s.nodes.length)
 return `<div class="trail-row"><b>${s.title}</b><span>${count}/${s.nodes.length} lessons · ${score}% mastery</span></div>`}).join('')}
 <h3>Milestones</h3><p>${achievements.map(b=>esc(b.name)).join(' · ')||'First lesson ahead'}</p>
 <h3>Career roadmaps</h3>${careers.map(([name])=>{
 const r=careerMap(data,c.done,name)
 return `<div class="trail-row"><span>${name}${j.get('career')===name?' · Current goal':''}</span><span>${r.percent}% · ${r.remaining.length} remaining</span></div>`}).join('')}
 <h3>Project Phoenix</h3><p>${phoenixProgress(j).count} / 6 districts restored · ${j.keys('date.relic-').length} / 32 hidden compasses found</p>
 <h3>Career paths</h3>${paths.map(p=>`<div class="trail-row"><span>${p[0]}</span>${route(c,p).complete?'★ Completed':route(c,p).stages.filter(s=>s.complete).length+' / 3 milestones'}</div>`).join('')}
 <h3>Applied work</h3><p>${cases.filter(m=>j.get('mission.'+m.id)).map(m=>m.title).join(' · ')||'No missions completed yet.'}</p>
 <p>${list.filter(x=>x[0].startsWith('boss.')).map(x=>x[1]).join(' · ')}</p>`
 page('Learning portfolio',`<div class="field-note">${portrait(person.avatar?.id)}<div>${stats}</div></div>
 <div class="garden-controls">${button('export','Download static portfolio')}${button('name','Display name')}</div>
 <h3>Certificates</h3>${list.length?list.map((item,i)=>button('cert',item[1],i)).join(''):'<p>Finish a track, career path or capstone to earn a printable Skillgrid certificate.</p>'}
 <h3>Last 12 weeks · ${activity.size} active days all time</h3><div class="calendar">${days.map(d=>`<span title="${day(d)}" aria-label="${day(d)} ${activity.has(d)?'active':'rest'}" class="${activity.has(d)?'studied':''}"></span>`).join('')}</div>
 <details><summary>Saved experiments · this device</summary><p id="projects">Checking storage…</p></details>
 ${body}`,{
 cert:i=>certificate(c,list[i]),name:c.settings,
 export:()=>download('Skillgrid-portfolio.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>Skillgrid · Learning portfolio</title><style>body{background:#abd2c4;color:#332c24;font:16px/1.6 system-ui;margin:3%}main{max-width:740px;margin:auto;padding:5%;background:#fffaee;border:1px solid #bdac8f;border-radius:22px;box-shadow:0 6px #25695336}h1,h3{color:#216548}h1{letter-spacing:3px;font-size:18px}h2{font:700 32px Georgia}h3{margin-top:30px}div{display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between;border-bottom:1px dashed #d6c8af;padding:10px 0}</style><main><h1>SKILLGRID · LEARNING PORTFOLIO</h1>${stats}${body}<p>Independent learning record · ${day(dayNumber())}</p></main></html>`,'text/html')
 },async r=>{try{r.querySelector('#projects').textContent=(await files(j.projects)).join(' · ')||'Save a project in Free Sandbox.'}catch{r.querySelector('#projects').textContent='Device storage unavailable.'}})
}
