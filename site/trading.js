import { button,choices,slider,output } from './widgets.js'
import { candles,closes,sma,risk,replay,backtest } from './core.js'
const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toFixed(2)
function chart({period,selected,lines=[],series=closes,interactive=false}={}){
  const bars=candles(series)
  const x=i=>14+(i+.5)*450/bars.length,y=n=>12+8*(112-n)
  const grid=[90,95,100,105,110].map(n=>`<path stroke="#d8c9b1" d="M8 ${y(n)}H475"/><text x="485" y="${y(n)+4}">$${n}</text>`).join('')
  const body=bars.map(({o,c,h,l},i)=>{
    const color=c>=o?'#13634d':'#c3452b'
    return `<g stroke="${color}" fill="${color}"><path d="M${x(i)} ${y(h)}V${y(l)}" stroke-width="1.7"/><rect x="${x(i)-5}" y="${y(Math.max(c,o))}" width="10" height="${Math.max(1,Math.abs(o-c)*8)}"/></g>`
  }).join('')
  const avg=period?sma(series,period).map((v,i)=>v===null?'':x(i)+','+y(v)).join(' '):''
  const targets=lines.map(([v,c,t])=>`<path stroke="${c}" stroke-width="1.8" stroke-dasharray="5 3" d="M8 ${y(v)}H475"/><rect x="8" y="${y(v)-8}" width="88" height="16" fill="#fffaef"/><text x="12" y="${y(v)+4}" fill="${c}">${t} $${v}</text>`).join('')
  const hits=interactive?`<div class="hits">${bars.map((b,i)=>`<button aria-label="Candle ${i+1}, open ${b.o}, high ${b.h}, low ${b.l}, close ${b.c}" data-act="${i}" class="${i===selected?'selected':''}"></button>`).join('')}</div>`:''
  return `<div class="chart"><svg viewBox="0 0 530 212" fill="#5d5344" aria-label="Fictional price chart in dollars" role="img">${grid}${body}
    ${avg?`<polyline points="${avg}" fill="none" stroke="#89521a" stroke-width="2.3"/>`:''}${targets}</svg>${hits}</div>`
}
const trading={
  book(ui){
    let held=0, cash=500
    function draw(msg){
      ui.html(`<div class="quotes"><b>Bid $99</b><b>Ask $101</b></div>`+choices(['Buy 2 at ask','Sell 2 at bid'])+
        output(`${held} units · ${money(cash)} cash<br>Cash + holdings at bid · ${money(cash+held*99)}<br>Spread paid on completed sales · ${money(500-cash-held*101)}<br>${msg}`)+button('reset','Reset account'))
    }
    ui.act=k=>{
      if(k==='reset'){held=0;cash=500;draw('New account · $500 cash');return}
      if(+k===0 && !held && cash<202){draw('Insufficient cash for two units. Reset the account to try again.');return}
      if(+k===0 && !held){held=2;cash-=202;draw('You paid $202 for two units. Now sell them.')}
      else if(+k===1 && held){held=0;cash+=198;draw('You received $198. The spread cost $4 on two units.');ui.pass()}
      else{
        draw(held?'Sell the two units before buying again.':'Buy before selling in this exercise.')
        ui.retry?.(k)
      }
    }
    draw('Starting cash $500 · Two-unit trades')
  },
  candles(ui){
    const bars=candles()
    let i=0
    ui.html('<div class="candle-strip">'+chart({interactive:true})+'</div><div class="stepper">'+button('prev','Previous')+button('next','Next')+'</div>'+output())
    function draw(k){
      const b=bars[i]
      ui.find('[data-act="prev"]').disabled=i===0
      ui.find('[data-act="next"]').disabled=i===bars.length-1
      ui.find('.hits .selected')?.classList.remove('selected')
      const bar=ui.find(`[data-act="${i}"]`)
      bar.classList.add('selected')
      if(k==='prev'||k==='next')bar.scrollIntoView?.({block:'nearest',inline:'nearest'})
      const good=b.c>b.o && b.h>=100
      ui.show(`Bar ${i+1} of ${bars.length}<br>Open ${b.o} · High ${b.h} · Low ${b.l} · Close ${b.c}<br>${good?'Green body and a high of at least $100.':'Find a rising candle whose wick reaches $100.'}`)
      if(good) ui.pass()
      else if(k!=null&&k!=='prev'&&k!=='next')ui.retry?.(k)
    }
    ui.act=k=>{
      i=Math.max(0,Math.min(bars.length-1,k==='prev'?i-1:k==='next'?i+1:+k))
      draw(k)
    }
    draw()
  },
  average(ui){
    const seen=new Set()
    function draw(p){
      seen.add(p)
      ui.html(chart({period:p})+choices(['3 bars','5 bars','10 bars'],[3,5,10].indexOf(p))+
        output(`SMA ${p} · ${money(sma(closes,p).at(-1))} at the last close. ${p===10?'A long window reacts more slowly.':'Compare the gold line with the candles.'}`))
      if(seen.has(3) && seen.has(10))ui.pass()
    }
    ui.act=k=>draw([3,5,10][k])
    draw(5)
  },
  risk(ui){
    const state={stop:96,target:104,units:10}
    ui.html('<div class="board"></div>'+slider('stop','Stop-loss $',92,99,96)+slider('target','Take-profit $',101,110,104)+
      slider('units','Units',1,20,10)+button('place','Place & replay')+button('reset','Reset chart')+output())
    function draw(play=false){
      const {stop,target,units}=state
      const {loss,gain,ratio}=risk(stop,target,units)
      const quotes=[99,98,101,104,103,107,102,97,94,99,105]
      const r=replay(stop,target,units,quotes)
      const trail=r.hit<0?quotes:[...quotes.slice(0,r.hit),r.exit]
      ui.find('.board').innerHTML=chart({series:play?[...closes,...trail]:closes,lines:[[stop,'#a53620','Stop'],[100,'#554c40','Entry'],[target,'#13634d','Target']]})
      const ok=loss<=20 && ratio>=2
      ui.show(`Risk ${money(loss)} · Reward ${money(gain)} · 1 : ${Number(ratio.toFixed(2))}<br>`+
        (play?`${r.reason} at $${r.exit} · P/L ${money(r.pnl)}<br>`:'')+
        (ok?'Plan meets both conditions.':loss>20?'Reduce size or narrow your stop.':'Raise the target or reduce risk per unit.')+
        '<br>Replay uses each new close in order. Wicks are illustrative.')
      if(play && ok)ui.pass()
      else if(play)ui.retry?.('place')
    }
    ui.change=(k,v)=>{state[k]=v;draw()}
    ui.act=k=>draw(k==='place')
    draw()
  },
  orders(ui){
    const tapes=[[101,103,100,99,98,97],[102,104,105,101,100,99]]
    let asks=tapes[0],unfilled=false
    let order=0, i=0, price=null
    function draw(){
      const filled=order===0 || (order===1?asks[i]<=98:asks[i]>=103)
      if(price===null && filled)price=asks[i]
      if(i===asks.length-1&&price===null&&order===1)unfilled=true
      ui.html(choices(['Market buy','Buy limit $98','Buy stop $103'],order)+button('tape',asks===tapes[0]?'Try high tape':'Try falling tape')+`<div class="trail">${asks.slice(0,i+1).map(p=>'$'+p).join(' → ')}</div>`+
        (i===asks.length-1?'<button class="chip" data-act="next" disabled>Next quote</button>':button('next','Next quote'))+button('reset',i===asks.length-1?'Replay':'Restart')+output(price===null?(i===asks.length-1?'Unfilled at end of tape. Try the falling tape.':'Waiting for trigger or limit.'):`Filled at $${price}. Choose another order to replay.`))
      if(order===1 && price===98&&unfilled)ui.pass()
      else if(order===1 && price===98)ui.show('Filled at $98. Also run the other tape through its final quote, then return here.')
    }
    ui.act=k=>{
      if(k==='next'){i=Math.min(asks.length-1,i+1)}
      else{
        if(k==='tape')asks=asks===tapes[0]?tapes[1]:tapes[0]
        else if(k==='reset')unfilled=false
        else order=+k
        i=0;price=null
      }
      draw()
    }
    draw()
  },
  backtest(ui){
    let period=3,fee=0
    const seen=new Set()
    ui.html('<div class="board"></div>'+slider('period','SMA window',2,10,period)+slider('fee','Cost per trade $',0,2,0,.25)+button('test','Run backtest')+output())
    function draw(){
      ui.find('.board').innerHTML=chart({period})
      ui.show('20 fictional bars · Charge one round-trip cost per trade.')
    }
    ui.change=(k,v)=>{if(k==='fee')fee=v;else period=v;draw()}
    ui.act=()=>{
      const result=backtest(period,fee)
      seen.add(`${period}/${fee>0}`)
      const passed=seen.has(`${period}/true`) && seen.has(`${period}/false`)
      ui.show(`${result.count} trades · Net ${money(result.pnl)} · Total costs ${money(result.count*fee)}<br>`+
        (passed?`Before costs ${money(backtest(period,0).pnl)}. Costs reduce the result dollar for dollar.`:'Keep the window and run again '+(fee?'without':'with')+' costs.'))
      if(passed)ui.pass()
    }
    draw()
  }
}
export { trading }
