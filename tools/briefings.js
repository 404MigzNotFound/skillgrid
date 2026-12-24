// Optional offline authoring tool. Regenerate with npm run build, then node tools/briefings.js [lesson-id].
// Requires Chromium and ffmpeg with libvpx. Pages only serves the resulting clips.
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,mkdirSync} from 'node:fs'
import {prepare} from '../site/course.js'
import {icon} from '../site/art.js'
const course=prepare(JSON.parse(readFileSync('site/data/roadmap.json')))
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
const fonts=['inter','jetbrains-mono'].map(f=>readFileSync('dist/'+f+'.woff2').toString('base64'))
mkdirSync('site/briefings',{recursive:true})
const work=course.paths.flatMap(s=>s.nodes).filter(n=>!process.argv[2]||process.argv[2]===n.id)
async function encode(){
  const page=await browser.newPage()
  await page.evaluate(async fonts=>{
    for(const [i,font] of fonts.entries()){
      const f=new FontFace(i?'Mono':'Inter','url(data:font/woff2;base64,'+font+')',{weight:'100 800'})
      document.fonts.add(await f.load())
    }
  },fonts)
  while(work.length){
    const n=work.shift()
    const path=n.id.split('-')[0]
    const accent={cyber:'#38dda5',net:'#75b4ff',trade:'#ffbb41',ai:'#ff9156'}[path]
    const glyphs=[n.icon,{cyber:'shield',net:'network',trade:'candles',ai:'cpu'}[path],'book'].map(k=>icon(k).match(/<path d="([^"]+)/)[1])
    const video=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','15','-i','-','-an','-c:v','libvpx-vp9','-pix_fmt','yuv420p','-threads','2','-speed','6','-crf','30','-b:v','0','site/briefings/'+n.id+'.webm'],{stdio:['pipe','ignore','inherit']})
    const done=once(video,'exit')
    for(let part=0;part<3;part++){
      const frames=await page.evaluate(({n,part,accent,glyphs})=>{
        const canvas=document.createElement('canvas')
        canvas.width=720;canvas.height=360
        const c=canvas.getContext('2d')
        function line(x,y,x2,y2,color,width=2){
          c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
        }
        function circle(x,y,r,fill){
          c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=fill;c.fill()
        }
        function text(s,x,y,size,color='#f3f4f6',align='left',face='Inter'){
          c.fillStyle=color;c.font='550 '+size+'px '+face;c.textAlign=align;c.fillText(s,x,y)
        }
        const segments=[...n.points,n.example]
        const captions={
          cia:['Confidentiality keeps a grade private. Only the student and authorized staff can read it.',
            'Integrity protects the grade from unauthorized edits. A changed score breaks that promise.',
            'Availability keeps the portal online when students need their results.'],
          dot:['Pair each input with its weight. Use inputs 2 and 3, with weights 1 and 2.',
            'Multiply the pairs separately. The first contributes 2 × 1 = 2. The second contributes 3 × 2 = 6.',
            'Add the contributions. The weighted sum is 2 + 6 = 8.'],
          orders:['Place a buy limit at $98. This sets the highest price you will accept.',
            'The ask moves from $101 to $99. Both quotes are above your limit, so the order waits.',
            'The ask reaches $98. In this simulation the order fills at the first eligible quote.'],
          osi:['The sender starts at layer 7. Application data passes down through the layers.',
            'Layer 3 uses IP addresses for routing. Layer 2 wraps the packet in a frame for the local link.',
            'Layer 1 sends the bits over a cable, radio or fiber. At the receiver the process goes back up.']
        }
        const labels={dot:['[2, 3] · [1, 2]','[2, 6]','8'],orders:['$98 limit','$101 → $99','$98 fill']}[n.lab]||n.route
        const words=(captions[n.lab]||segments)[part].split(' ')
        const lines=['']
        c.font='550 24px Inter'
        for(const word of words){
          const value=(lines.at(-1)+' '+word).trim()
          if(c.measureText(value).width>640)lines.push(word)
          else lines[lines.length-1]=value
        }
        if(lines.length>4)throw Error('Caption too long '+n.id)
        const frames=[]
        for(let j=0;j<=15;j++){
          const t=1-(1-j/15)**3
          c.fillStyle='#101418';c.fillRect(0,0,720,360)
          text(n.title,32,40,20)
          text('0'+(part+1)+' / 03',684,40,16,accent,'right','Mono')
          for(let x=24;x<720;x+=16)for(let y=64;y<=155;y+=16)circle(x,y,1,'#283137')
          const pos=120+240*(part-1+t)
          line(120,108,600,108,'#364049')
          line(120,108,pos,108,accent)
          for(let i=0;i<3;i++){
            const x=120+240*i,r=i===part?27+7*t:27
            circle(x,108,r+2,i<=part?accent:'#525c63')
            circle(x,108,r,i===part?accent:'#191f24')
            c.save();c.translate(x-14,94);c.scale(1.1667,1.1667);c.lineWidth=2
            c.strokeStyle=i===part?'#101418':'#d0d5dc'
            c.lineJoin='round';c.lineCap='round';c.stroke(new Path2D(glyphs[i]));c.restore()
            text(labels[i],x,180,18,i===part?accent:'#b7bfc7','center','Mono')
          }
          if(j<12)circle(pos,108,6,'white')
          c.globalAlpha=.4+.6*t
          lines.forEach((v,i)=>text(v,36,242+31*i+10*(1-t),24))
          c.globalAlpha=1
          frames.push(canvas.toDataURL().split(',')[1])
        }
        return frames
      },{n,part,accent,glyphs})
      const bytes=frames.map(f=>Buffer.from(f,'base64'))
      for(let i=0;i<105;i++){
        if(!video.stdin.write(bytes[Math.min(i,15)]))await once(video.stdin,'drain')
      }
    }
    video.stdin.end()
    if((await done)[0])throw Error(n.id)
    console.log(n.id,work.length+' remaining')
  }
}
try{await Promise.all([encode(),encode(),encode()])}finally{await browser.close()}
