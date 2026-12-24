import { slider,button,output } from './widgets.js'
const pct=n=>`${Number((n*100).toFixed(1))}%`
const money=n=>`${n<0?'−':''}$${Math.abs(n).toFixed(2)}`
const near=(x,y)=>Math.abs(x-y)<1e-7
const colors=['var(--accent)','#54e3b2','#ffb963','#ff7f9b']
function bars(rows){
  return `<div class="measure">${rows.map(([key,ratio,label],i)=>`<div><span>${key}</span><b>${label}</b></div>
    <div class="meter"><i style="width:${100*Math.max(0,Math.min(1,ratio))}%;background:${colors[i%4]}"></i></div>`).join('')}</div>`
}
function plot(series,focus,names){
  const high=Math.max(...series.flat()),low=Math.min(...series.flat())
  const x=i=>16+300*i/(series[0].length-1), y=v=>102-85*(v-low)/(high-low||1)
  return `<svg viewBox="0 0 332 122" role="img" aria-label="${names.join(' and ')}">
    <path d="M16 16H316 M16 60H316 M16 103H316" stroke="#393950" stroke-dasharray="3 4"/>
    <path d="M${x(focus)} 7v104" stroke="#777590"/>
    ${series.map((line,k)=>`<polyline fill="none" stroke="${colors[k]}" stroke-width="2.4" points="${line.map((v,i)=>[x(i),y(v)].join(',')).join(' ')}"/>
      <circle cx="${x(focus)}" cy="${y(line[focus])}" r="5" fill="${colors[k]}" stroke="#141424" stroke-width="2"/>`).join('')}</svg>
    <div class="plot-key">${names.map((n,k)=>`<span style="color:${colors[k]}">● ${n} · ${Number(series[k][focus].toFixed(3))}</span>`).join('')}</div>`
}
function matrix(threshold,security){
  // Five positives and five negatives, ranked by a fixed model score.
  const sample=[[96,1],[89,1],[83,1],[75,0],[70,1],[58,0],[51,0],[43,1],[37,0],[19,0]]
  const tp=sample.filter(([s,v])=>s>=threshold && v).length
  const fp=sample.filter(([s,v])=>s>=threshold && !v).length
  const precision=tp+fp?tp/(tp+fp):null, recall=tp/5
  const visual=`<div class="samples">${sample.map(([s,v])=>`<span class="${s>=threshold?'flagged':''}">${s}<small>${v?'＋':'−'}</small></span>`).join('')}</div>
    <small>Score ≥ ${threshold} gets flagged. Signs show actual labels.</small>
    <div class="matrix">${[['True positives',tp],['False positives',fp],['False negatives',5-tp],['True negatives',5-fp]].map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')}</div>`
  return [visual,`Precision ${precision===null?'undefined':pct(precision)} · Recall ${pct(recall)}`,security?precision>=.75 && recall>=.8:precision===1 && recall>=.6]
}
// Each lab defines slider bounds, starting values and a pure state → view calculation.
const simulations={
  backup:[[['Snapshot min',10,120,60,5],['Restore min',15,90,65,5]],(a,b)=>[
    bars([['Snapshot gap',a/120,a+' min'],['Downtime',b/90,b+' min']]),
    `RPO ${a<=30?'met':'missed'} · RTO ${b<=45?'met':'missed'}. Assume successful snapshots and no extra delays.`,a<=30&&b<=45]],
  signals:[[['Cutoff',0,100,40,5]],x=>matrix(x,true)],
  metrics:[[['Cutoff',0,100,50,5]],x=>matrix(x,false)],
  vlsm:[[['Team A /',24,29,26],['Team B /',24,29,27],['Team C /',24,29,28]],(...prefixes)=>{
    const sizes=prefixes.map(p=>2**(32-p)),needs=[100,50,20]
    let start=0
    const records=sizes.map((size,i)=>{
      start=Math.ceil(start/size)*size
      const end=start+size-1,range=end>255?'Outside /24':`.${start} – .${end}`
      start=end+1
      return [String.fromCharCode(65+i)+' · '+range,(size-2)/needs[i],`${size-2} usable / ${needs[i]} needed`]
    })
    return [bars(records),start>256?'Allocation extends beyond the /24.':`Last address 10.0.0.${start-1} · ${256-start} addresses after the last block.`,sizes.join()==='128,64,32']
  }],
  latency:[[['Rate Mb/s',10,120,40,10],['RTT ms',0,300,200,10]],(rate,ms)=>{
    const seconds=80/rate+ms/1000
    return [bars([['Transfer',80/rate/8,(80/rate).toFixed(2)+' s'],['Round trip',ms/300,ms+' ms']]),
      `80 Mb ÷ ${rate} Mb/s + ${(ms/1000).toFixed(2)} s = ${seconds.toFixed(2)} s`,seconds<=1.1&&rate<=80]
  }],
  cache:[[['Age in seconds',0,600,60,10]],age=>[
    bars([['TTL used',age/300,Math.min(300,age)+' / 300 s']]),
    age<300?`Cached 192.0.2.1 · ${300-age} seconds left.`:'Expired. The next lookup returns 192.0.2.8.',age===300]],
  returns:[[['Exit price $',15,28,19],['Total fees $',0,5,1]],(exit,fees)=>{
    const net=(exit-20)*10-fees
    return [bars([['Cost',200/280,'$200'],['Proceeds after fees',(exit*10-fees)/280,money(exit*10-fees)]]),
      `Gross ${money(net+fees)} − fees ${money(fees)} → net ${money(net)} · Return ${pct(net/200)}`,net===18&&fees===2]
  }],
  depth:[[['Buy units',1,15,2]],qty=>{
    let left=qty,total=0
    const rows=[[100,3],[101,5],[103,7]].map(([price,size])=>{
      const fill=Math.min(left,size);left-=fill;total+=fill*price
      return [`Ask $${price}`,fill/size,`${fill} of ${size} filled`]
    })
    return [bars(rows),`Cost ${money(total)} · Average ${money(total/qty)} · Extra above first quote ${money(total-100*qty)}`,qty===8]
  }],
  volatility:[[['Swing $',2,15,4]],v=>[plot([[100,101,100,99,100],[100,100+v,100,100-v,100]],1,['A','B']),
    `Both end at $100. A’s largest step is $1 and B’s is $${v}.`,v===8]],
  size:[[['Distance $',1,10,5],['Units',1,50,15]],(gap,qty)=>[
    bars([['Budget used',qty*gap/50,pct(qty*gap/50)]]),`${qty} × $${gap} = $${qty*gap} planned · $${Math.abs(50-qty*gap)} ${qty*gap>50?'over':'left'}`,gap===3&&qty===16]],
  drawdown:[[['Drop %',5,50,30,5],['Recovery %',0,100,10]],(drop,gain)=>{
    const low=1000*(1-drop/100),end=low*(1+gain/100)
    return [plot([[1000,low,end],[1000,1000,1000]],2,['Balance','Peak']),`$1,000 → ${money(low)} → ${money(end)} · Net ${money(end-1000)}`,drop===20&&near(end,1000)]
  }],
  leverage:[[['Exposure ×',1,5,1],['Price drop %',0,35,5]],(multiple,loss)=>{
    const cost=10*multiple*loss
    return [bars([['Exposure',multiple/5,money(1000*multiple)],['Equity lost',cost/1000,pct(cost/1000)]]),`Loss ${money(cost)} · Equity ${money(1000-cost)} before borrowing costs.`,multiple===3&&loss===10]
  }],
  portfolio:[[['Weight A %',0,100,80,5],['B loss %',0,30,5]],(a,b)=>{
    const loss=(a*20+(100-a)*b)/100
    return [bars([['Holding A',a/100,a+'%'],['Holding B',1-a/100,(100-a)+'%']]),`Loss = ${a}% × 20% + ${100-a}% × ${b}% = ${Number(loss.toFixed(2))}%`,a===50&&b===10]
  }],
  expectancy:[[['Win rate %',0,100,35],['Cost $',0,3,0,.25]],(rate,fee)=>{
    const net=rate/100*6-(1-rate/100)*4-fee
    return [bars([['Weighted wins',rate/100,money(rate*.06)],['Weighted losses',1-rate/100,money((100-rate)*.04)]]),`After ${money(fee)} costs · ${money(near(net,0)?0:net)} per trade`,fee===1&&near(net,0)]
  }],
  stats:[[['Largest value',4,40,10]],v=>[
    bars([1,2,3,4,v].map((x,i)=>['Sample '+(i+1),x/40,x])),`Mean = (10 + ${v}) ÷ 5 = ${(10+v)/5} · Median 3`,v===20]],
  probability:[[['Positive',0,20,4],['Negative',0,20,6]],(a,b)=>[
    `<div class="dots">${Array.from({length:a+b},(_,i)=>`<i class="${i<a?'on':''}"></i>`).join('')}</div>`,
    a+b?`${a} positives ÷ ${a+b} total = ${pct(a/(a+b))}`:'Add observations before dividing.',a===7&&b===13]],
  gradient:[[['Learning rate',0,1.5,.25,.05]],rate=>{
    const next=1+4*rate
    const loss=Array.from({length:36},(_,i)=>(i/5-3)**2)
    return [plot([loss],Math.round(next*5),['Loss']),`w = 1 + 4 × ${rate} = ${next.toFixed(2)} · Loss ${(next-3)**2<.00001?'0':((next-3)**2).toFixed(2)}`,near(next,3)]
  }],
  overfit:[[['Epoch',1,8,1]],i=>{
    const train=[.9,.68,.5,.37,.27,.19,.12,.08],valid=[.93,.74,.58,.45,.39,.44,.57,.69]
    return [plot([train,valid],i-1,['Training','Validation']),'Epoch '+i+' · Final training loss 0.08. Choose by validation loss.',i===5]
  }],
  embeddings:[[['Angle °',0,180,20,5]],angle=>{
    const arrows=[0,60,150,angle].map((a,i)=>{
      const x=148+97*Math.cos(a*Math.PI/180), y=135-97*Math.sin(a*Math.PI/180)
      return `<g stroke="${colors[i]}"><path d="M148 135L${x} ${y}" stroke-width="${i===3?4:2}"/><circle cx="${x}" cy="${y}" r="4"/></g><text x="${x}" y="${y-10}" text-anchor="middle" fill="${colors[i]}">${i===3?'':('ABC'[i])}</text>`
    }).join('')
    return [`<svg viewBox="0 0 300 155" role="img" aria-label="Query vector in red, B at 60 degrees"><path d="M25 135H275M148 15V148" stroke="#62637c"/>${arrows}</svg>`,`Red query ${angle}° · B 60° · Cosine ${Math.cos((angle-60)*Math.PI/180).toFixed(3)}`,angle===60]
  }]
}
function simulator(ui,name){
  const [controls,calculate]=simulations[name]
  const values=controls.map(c=>c[3])
  ui.html('<div class="board"></div>'+controls.map(([label,min,max,value,step],i)=>slider('v'+i,label,min,max,value,step)).join('')+output()+button('confirm','Check settings'))
  function show(check=false){
    const [chart,info,met]=calculate(...values)
    ui.find('.board').innerHTML=chart
    ui.show(info+(check?`<br><strong>${met?'Target reached.':'Check the target and adjust your settings.'}</strong>`:''))
    if(check&&met)ui.pass()
  }
  ui.change=(key,value)=>{values[Number(key.slice(1))]=value;show()}
  ui.act=k=>{if(k==='confirm')show(true)}
  show()
}
export { simulator,simulations }
