import { slider,button,output } from './widgets.js'
const pct=n=>`${Number((n*100).toFixed(1))}%`
const money=n=>`${n<0?'−':''}$${Math.abs(n).toFixed(2)}`
const near=(x,y)=>Math.abs(x-y)<1e-7
const colors=['var(--accent)','#166652','#8b5918','#ae321e']
function bars(rows){
  return `<div class="measure">${rows.map(([key,ratio,label],i)=>`<div><span>${key}</span><b>${label}</b></div>
    <div class="meter"><i style="width:${100*Math.max(0,Math.min(1,ratio))}%;background:${colors[i%4]}"></i></div>`).join('')}</div>`
}
function plot(series,focus,names){
  const high=Math.max(...series.flat()),low=Math.min(...series.flat())
  const x=i=>16+300*i/(series[0].length-1), y=v=>102-85*(v-low)/(high-low||1)
  return `<svg viewBox="0 0 332 122" role="img" aria-label="${names.join(' and ')}">
    <path d="M16 16H316 M16 60H316 M16 103H316" stroke="#b6a88e" stroke-dasharray="3 4"/>
    <path d="M${x(focus)} 7v104" stroke="#665b49"/>
    ${series.map((line,k)=>`<polyline fill="none" stroke="${colors[k]}" stroke-width="2.4" points="${line.map((v,i)=>[x(i),y(v)].join(',')).join(' ')}"/>
      <circle cx="${x(focus)}" cy="${y(line[focus])}" r="5" fill="${colors[k]}" stroke="#fffaf0" stroke-width="2"/>`).join('')}</svg>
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
export function portfolioScores(weight){
  const a=[4,-3,6,-1,4,-2],b=[-1,2,-2,3,2,-1]
  const returns=a.map((v,i)=>v*weight+(1-weight)*b[i])
  const avg=returns.reduce((x,y)=>x+y,0)/returns.length
  const rms=fn=>Math.sqrt(returns.reduce((v,r)=>v+fn(r)**2,0)/returns.length)
  return [rms(r=>r-avg),rms(r=>Math.min(0,r))].map(d=>d?avg/d:null)
}
const simulations={
  loss:[[['Events / yr',0,.5,.4,.1],['Control $',0,6000,1000,500]],(rate,cost)=>{
    const after=rate*20000, benefit=10000-after-cost
    return [bars([['Original annual loss',1,'$10,000'],['Residual annual loss',after/10000,money(after)],['Control',cost/10000,money(cost)]]),
      `Net annual benefit ${money(benefit)} · report residual risk to the owner.`,near(rate,.1)&&cost===3000]
  }],
  dynamic:[[['Keep /24',0,1,1],['Keep /16',0,1,1]],(specific,aggregate)=>{
    const table=[[24,specific,'Edge'],[16,aggregate,'Core'],[0,1,'Default']]
    const best=table.filter(([,up])=>up).sort((a,b)=>b[0]-a[0])[0]
    return [bars(table.map(([p,up,name])=>[name+' /'+p,up,up?'Installed':'Withdrawn'])),`10.4.8.7 → ${best[2]} /${best[0]} · 0 withdraws, 1 installs.`,best[0]===16]
  }],
  acl:[[['State rule',1,3,3],['HTTPS rule',1,3,2],['Deny all',1,3,1]],(a,b,c)=>{
    const rules=[[a,'Allow replies',p=>p.reply],[b,'Allow TCP 443',p=>p.port===443],[c,'Deny',()=>true]].sort((x,y)=>x[0]-y[0])
    const tests=[{reply:true,port:5000},{reply:false,port:443},{reply:false,port:80}]
    const matches=tests.map(p=>rules.find(r=>r[2](p)))
    const distinct=new Set([a,b,c]).size===3
    return [bars(matches.map(([i,name],j)=>[['Reply','HTTPS','HTTP'][j],name==='Deny'?0:1,distinct?'#'+i+' '+name:'Duplicate rank'])),
      distinct?'First match wins · 1 runs first.':'Give each rule a different rank from 1 to 3.',distinct&&matches[0][0]===a&&matches[1][0]===b&&matches[2][0]===c]
  }],
  bgp:[[['Private pref',50,250,80,10],['VPN pref',50,250,120,10],['VPN up',0,1,0]],(a,b,up)=>{
    const winner=!up||a>b?'Private':a===b?'Tie · inspect more attributes':'VPN'
    return [bars([['Private link',a/250,a],['VPN',up*b/250,up?b:'Down']]),`Active → ${winner} · After private outage → ${up?'VPN':'No route'}`,up===1&&a>b]
  }],
  overlay:[[['Broadband ms',20,150,130,5],['Fiber ms',20,150,110,5],['Use fiber',0,1,1]],(a,b,f)=>{
    const candidates=[['Broadband',a,2],['Fiber',b,5]]
    const best=candidates.find(([,ms])=>ms<80)
    return [bars(candidates.map(([name,ms,cost])=>[name+' · $'+cost,ms/150,ms+' ms'])),`Selected ${candidates[f][0]} · Preferred ${best?.[0]||'none'} · 0 broadband, 1 fiber.`,best===candidates[f]]
  }],
  regions:[[['West req/s',20,120,50,10],['East req/s',20,120,60,10]],(a,b)=>{
    const caps=[a,b], deficit=Math.max(0,80-Math.min(a,b))
    return [bars(caps.map((v,i)=>[i?'West down':'East down',v/80,v+' / 80 req/s'])),`Peak failover deficit · ${deficit} requests per second.`,deficit===0]
  }],
  volume:[[['Bar',2,6,2]],i=>{
    const prices=[20,18,21,20,23,21],lots=[110,130,80,90,170,210]
    const average=lots.slice(0,i-1).reduce((a,b)=>a+b)/(i-1)
    const up=prices[i-1]>prices[i-2],busy=lots[i-1]>average
    return [plot([prices],i-1,['Close']),`Price ${up?'up':'down'} · volume ${lots[i-1]} vs prior mean ${average.toFixed(1)} · ${busy?'above':'below'}`,up&&busy]
  }],
  gap:[[['Fill $',90,96,96],['Units',1,20,5]],(fill,qty)=>{
    const planned=4*qty,actual=(100-fill)*qty
    return [bars([['Planned loss',planned/200,money(planned)],['Realized loss',actual/200,money(actual)]]),`Gap cost ${money(actual-planned)} · trigger $96, fill $${fill}`,actual===70&&qty===10]
  }],
  greeks:[[['Price move',-5,5,0],['Vol points',-6,6,0]],(x,v)=>{
    const terms=[.5*x,.5*.08*x*x,.2*v]
    return [bars(terms.map((z,i)=>[['Delta 0.50','Gamma 0.08','Vega 0.20'][i],Math.abs(z)/2.5,money(z)])),`Estimated option change ${money(terms.reduce((a,b)=>a+b))} · time fixed. Bars show magnitude.`,x===2&&v===3]
  }],
  markets:[[['Stocks %',0,100,90,5]],w=>{
    const losses=[[12,-4],[-2,10]].map(([s,b])=>(w*s+(100-w)*b)/100)
    return [bars(losses.map((z,i)=>[['Stocks −12%, bonds +4%','Stocks +2%, bonds −10%'][i],z/12,(-z).toFixed(1)+'%'])),`Worst loss ${Math.max(...losses).toFixed(1)}% · bonds ${100-w}%`,Math.max(...losses)<=5]
  }],
  costs:[[['Units',5,50,10,5],['Slip $',0,1,.1,.05],['Total fee $',0,5,1]],(units,slip,fee)=>{
    const cost=units*slip+fee
    return [bars([['Slippage',units*slip/50,money(units*slip)],['Fee',fee/5,money(fee)]]),`Quoted gain $1/unit · total costs ${money(cost)} · net ${money(units-cost)}`,units===20&&near(slip,.25)&&fee===2]
  }],
  ratios:[[['Weight A %',0,100,0,10],['Sortino',0,1,0]],(w,mode)=>{
    const grid=Array.from({length:11},(_,i)=>portfolioScores(i/10))
    const best=Math.max(...grid.map(row=>row[mode]))
    const [sh,so]=grid[w/10]
    return [plot([grid.map(r=>r[0]),grid.map(r=>r[1])],w/10,['Sharpe','Sortino']),
      `0 Sharpe · 1 Sortino. Target ${mode?'Sortino':'Sharpe'} ${best.toFixed(3)} · B ${100-w}%.<br>A 4, −3, 6, −1, 4, −2%<br>B −1, 2, −2, 3, 2, −1%`,near(mode?so:sh,best)]
  }],
  clean:[[['Drop nulls',0,1,0],['Keep zero',0,1,0],['Index',0,3,0]],(drop,zero,i)=>{
    const xs=[null,0,5,null,8].filter(v=>(!drop||v!==null)&&(zero||v!==0))
    return [`<div class="trail">[None, 0, 5, None, 8] → [${xs.map(v=>v??'None').join(', ')}]</div>`,
      `0 = no · 1 = yes. Item ${i} → ${i>=xs.length?'Out of range':xs[i]??'None'}`,drop===1&&zero===1&&i===1]
  }],
  transform:[[['Mean',0,20,14],['Std dev',1,10,5]],(mean,sd)=>{
    const z=(16-mean)/sd
    return [bars([['Training mean',.5,10],['Training deviation',.1,2],['Validation value',.8,16]]),`z = (16 − ${mean}) ÷ ${sd} = ${z.toFixed(2)}`,mean===10&&sd===2]
  }],

  backup:[[['Snapshot min',10,120,60,5],['Restore min',15,90,65,5]],(a,b)=>[
    bars([['Snapshot gap',a/120,a+' min'],['Downtime',b/90,b+' min']]),
    `RPO ${a<=30?'met':'missed'} · RTO ${b<=45?'met':'missed'}. Assume successful snapshots and no extra delays.`,a<=30&&b<=45]],
  signals:[[['Cutoff',0,100,40,5]],x=>matrix(x,true)],
  metrics:[[['Cutoff',0,100,50,5]],x=>matrix(x,false)],
  vlsm:[[['Team A /',24,29,26],['Team B /',24,29,27],['Team C /',24,29,28],['B start .',0,192,64,32]],(a,b,c,offset)=>{
    const prefixes=[a,b,c]
    const sizes=prefixes.map(p=>2**(32-p)),needs=[100,50,20]
    let start=0,overlap=false,aligned=true
    const records=sizes.map((size,i)=>{
      if(i===1){overlap=offset<start;aligned=offset%size===0;start=offset}
      else start=Math.ceil(start/size)*size
      const end=start+size-1,range=end>255?'Outside /24':`.${start} – .${end}`
      start=end+1
      return [String.fromCharCode(65+i)+' · '+range,(size-2)/needs[i],`${size-2} usable / ${needs[i]} needed`]
    })
    return [bars(records),overlap?'B overlaps A. Move the second start.':!aligned?'B must start on a block boundary.':start>256?'Allocation extends beyond the /24.':`Last address 10.0.0.${start-1} · ${256-start} addresses after the last block.`,!overlap&&aligned&&start<=256&&sizes.join()==='128,64,32']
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
  size:[[['Distance $',1,10,5],['Units',1,50,15],['Equity $',1000,9000,3000,500]],(gap,qty,equity)=>{const budget=equity*.01;return [
    bars([['Budget used',qty*gap/budget,pct(qty*gap/budget)]]),`${qty} × $${gap} = $${qty*gap} planned · $${Math.abs(budget-qty*gap)} ${qty*gap>budget?'over':'left'}`,equity===5000&&gap===3&&qty===Math.floor(budget/gap)]}],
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
    return [`<svg viewBox="0 0 300 155" role="img" aria-label="Query vector in red, B at 60 degrees"><path d="M25 135H275M148 15V148" stroke="#64584b"/>${arrows}</svg>`,`Red query ${angle}° · B 60° · Cosine ${Math.cos((angle-60)*Math.PI/180).toFixed(3)}`,angle===60]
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
    else if(check)ui.retry?.('confirm')
  }
  ui.change=(key,value)=>{values[Number(key.slice(1))]=value;show()}
  ui.act=k=>{if(k==='confirm')show(true)}
  show()
}
export { simulator,simulations }
