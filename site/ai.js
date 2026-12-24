import { button,choices,slider,field,output,escapeText } from './widgets.js'
import { neuron,tokenize,attention } from './core.js'
const ai={
  dot(ui){
    let a=0,b=0
    ui.html(slider('a','Weight a',-4,4,0)+slider('b','Weight b',-4,4,0)+output())
    function draw(){
      const score=2*a+3*b
      ui.show(`<div class="formula">2 × (${a}) + 3 × (${b}) = <strong>${score}</strong></div>Target 7 · ${Math.abs(7-score)} away`)
      if(score===7)ui.pass()
    }
    ui.change=(k,v)=>{if(k==='a')a=v;else b=v;draw()}
    draw()
  },
  python(ui){
    const forms=['x + 10','x / 10','x * 10']
    let index=0
    function draw(run=false){
      const data=[0,5,10],fn=[x=>x+10,x=>x/10,x=>x*10][index]
      ui.html(`<pre>data = [0, 5, 10]\ny = [${forms[index]} for x in data]</pre>`+
        choices(forms,index)+button('run','Run example')+output(run?`y = [${data.map(fn).join(', ')}]`:'Choose an expression. Keep the first item at zero.'))
      if(run && index===1)ui.pass()
      else if(run)ui.retry?.(index)
    }
    ui.act=k=>{if(k!=='run')index=+k;draw(k==='run')}
    draw()
  },
  fit(ui){
    const model={w:1,b:0}
    ui.html('<div class="board"></div>'+slider('w','Slope w',0,3,1)+slider('b','Bias b',-1,3,0)+button('test','Evaluate holdout')+output())
    function draw(test=false){
      const {w,b}=model, predict=x=>w*x+b
      const rows=[[1,3],[2,5],[3,7]]
      const mse=rows.reduce((s,[x,y])=>s+(y-predict(x))**2,0)/rows.length
      const held=[[4,10],[5,10],[6,14]]
      const errors=held.map(([x,y])=>y-predict(x))
      const testLoss=errors.reduce((sum,e)=>sum+e*e,0)/held.length
      if(test)rows.push(held[0])
      ui.find('.board').innerHTML=`<svg viewBox="0 0 330 160" role="img" aria-label="Training points with model line"><path d="M25 5V140H320" fill="none" stroke="#786e61"/><path d="M25 ${140-b*8}L285 ${140-predict(4)*8}" stroke="var(--accent)" stroke-width="2.5"/>
        ${rows.map(([x,y])=>`<circle cx="${25+x*65}" cy="${140-y*8}" r="5" fill="#24785c"/><text x="${25+x*65}" y="${127-y*8}" text-anchor="middle" fill="var(--text)">(${x}, ${y})</text>`).join('')}</svg>`
      ui.show(`y = ${w}x + (${b}) · MSE ${mse.toFixed(2)}<br>`+(test?`Test MSE ${testLoss.toFixed(2)}<br>${held.map(([x,y],i)=>`x = ${x} · predicted ${predict(x)}, actual ${y} · residual ${errors[i]}`).join('<br>')}`:mse?'Fit the three training points.':'Ready for new examples.'))
      if(test && mse===0)ui.pass()
      else if(test)ui.retry?.('test')
    }
    ui.change=(k,v)=>{model[k]=v;draw()}
    ui.act=()=>draw(true)
    draw()
  },
  neural(ui){
    const model={w1:0,w2:0,bias:0,input:1}
    let clipped=false
    ui.html('<div class="board"></div>'+slider('input','Input 1',-2,2,1,.5)+slider('w1','Weight 1',-4,4,0,.1)+slider('w2','Weight 2',-4,4,0,.1)+slider('bias','Bias',-3,3,0,.1)+output())
    function draw(){
      const {w1,w2,bias,input}=model,hidden=Math.max(0,input),out=neuron(w1*hidden,w2,bias)
      if(input<0)clipped=true
      const node=(x,y,v,color)=>`<circle cx="${x}" cy="${y}" r="23" fill="#fffaf0" stroke="${color}" stroke-width="2"/><text x="${x}" y="${y+4}" text-anchor="middle" fill="var(--text)">${v}</text>`
      ui.find('.board').innerHTML=`<svg viewBox="0 0 356 150" role="img" aria-label="Two ReLU units feed one sigmoid neuron">
        ${[w1,w2].map((w,i)=>`<path d="M33 ${35+80*i}H134" stroke="#827665"/><path d="M134 ${35+80*i}L298 75" stroke="${w<0?'#b13d2a':'#287969'}" stroke-width="${1+Math.abs(w)*1.5}"/>
        ${node(33,35+80*i,i?.5:input,'#876d4f')}${node(134,35+80*i,i?.5:hidden,'var(--accent)')}<text x="214" y="${i?118:39}" fill="var(--text)">${w}</text>`).join('')}
        ${node(298,75,out.toFixed(3),'var(--accent)')}<g fill="#625647" text-anchor="middle"><text x="83" y="79">ReLU</text><text x="298" y="115">Sigmoid</text></g></svg>`
      ui.show(`${clipped?'ReLU clipping observed.':'Try a negative input first.'}<br>Weighted sum ${(w1*hidden+.5*w2+bias).toFixed(2)} · Output ${(out*100).toFixed(2)}%<div class="meter"><i style="width:${out*100}%"></i></div>`)
      if(out>.9&&clipped)ui.pass()
    }
    ui.change=(k,v)=>{model[k]=v;draw()}
    draw()
  },
  attention(ui){
    let tokens=[],selected=-1
    const example='Summarize the report in three bullets'
    ui.html(field('prompt','Prompt • toy causal attention',example,140)+button('sample','Try a repeated word')+output())
    function draw(){
      if(!tokens.length){ui.show('Type a few words to create tokens.');return}
      const weights=attention(tokens,selected)
      ui.show(`<b>${tokens.length} tokens</b> · Selected token ${selected+1}<div class="tokens">${tokens.map((t,i)=>`<button data-act="${i}" class="${i===selected?'active':''}" style="--intensity:${weights[i]}">${escapeText(t)}<small>${(weights[i]*100).toFixed(1)}%</small></button>`).join('')}</div>Earlier matches and nearby tokens receive more weight. Future tokens are masked.`)
    }
    ui.change=(_,value)=>{tokens=tokenize(value);selected=tokens.length-1;draw()}
    ui.act=k=>{
      if(k==='sample'){
        const s='Explain gravity then summarize gravity in bullets'
        ui.find('input').value=s;ui.change('prompt',s);return
      }
      selected=+k;draw()
      const word=tokens[selected].toLowerCase()
      if(tokens.length>=5 && /\p{L}/u.test(word) && tokens.slice(0,selected).some(t=>t.toLowerCase()===word)) ui.pass()
      else ui.retry?.(k)
    }
    ui.change('prompt',example)
  },
  agent(ui){
    let step=0, message='Find a slot for Ana and Jo. Only send after human approval.'
    const options=[
      ['Look up calendar','Send without checking'],
      ['Assume both are free','Retry read-only lookup'],
      ['Check another slot','Book the conflicting slot'],
      ['Simulate send','Request human approval'],
      ['Send old draft','Propose Thursday at 10'],
      ['Approve revised draft','Send immediately'],
      ['Change the recipients','Simulate approved send']
    ]
    const expected=[0,1,0,1,1,0,1]
    const results=['Tool timeout. No availability was returned.','Tuesday at 14 · Ana free, Jo busy.','Wednesday at 11 · both free. Draft created.','Human declined Wednesday. Approval missing.','Thursday at 10 · both free. Revised draft ready.','Approved for Thursday at 10 only.','Invitation simulated. No external message was sent.']
    const warnings=['Check the calendar before sending.','A timeout is missing evidence.','Jo is busy.','The draft has no approval.','The person declined this time.','The new time needs new approval.','Changing recipients invalidates approval.']
    function draw(){
      ui.html(`<div class="trail">Calendar → Check → Consent → Send · ${step} / ${expected.length}</div>`+
        output(message)+(options[step]?choices(options[step]):'')+button('reset','Start over'))
    }
    ui.act=k=>{
      const before=step
      if(k==='reset'){step=0;message='Check both calendars before sending.'}
      else if(+k===expected[step])message=results[step++]
      else message=warnings[step]+' '+(results[step-1]||'')
      draw()
      if(step===expected.length)ui.pass()
      else if(step>before)ui.reward?.('.trail',before)
      else if(k!=='reset')ui.retry?.(k)
    }
    draw()
  }
}
export { ai }
