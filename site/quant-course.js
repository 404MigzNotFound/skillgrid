// Closed, reproducible datasets for both the arcade and graded attempts.
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const mean=xs=>sum(xs)/xs.length
const variance=xs=>mean(xs.map(x=>(x-mean(xs))**2))
const series=[10,11,13,12,11,14,15,12,16,17,15,18,21,19,16,18,20,22,21,24]
const prices=end=>series.slice(0,end)
const show=xs=>'Sample · '+xs.join(' ')
function ema(xs,period){
  const a=2/(period+1)
  return xs.reduce((s,x)=>s+a*(x-s))
}
function oscillator(end,n){
  const xs=prices(end).slice(-n-1),diff=xs.slice(1).map((v,i)=>v-xs[i])
  const up=sum(diff.map(x=>Math.max(0,x))),moves=sum(diff.map(Math.abs))
  return [moves?100*up/moves:50,show(xs)+' · gains '+up+' / movement '+moves,xs]
}
function forward(end,n,fee){
  const xs=prices(end)
  const trades=xs.slice(-4).map((x,i)=>{
    const k=xs.length-4+i
    return xs[k-1]>mean(xs.slice(k-n,k))?x-xs[k-1]-fee:0
  })
  return [sum(trades),'Four holdout changes after cost · '+trades.map(x=>+x.toFixed(2)).join(' / '),trades]
}
const tail=(start,count,kind)=>{
  const losses=[-3,1,2,2,3,5,8,13,18,22].map(v=>v*start)
  const worst=losses.slice(-count)
  return [kind==='ES'?mean(worst):worst[0],show(losses)+' · tail '+worst.join(', '),losses]
}
const project={project:true}
export const finance=[
['trade-orders-module','securities','Product cash flows','Compare a coupon bond, common stock and a pooled fund using fictional distributions.','A bond pays the stated coupon here. Stock dividends and fund distributions are declared amounts, with no guarantee of repetition.',
'Units:5,10,20|Product:stock,bond,fund|Distribution per unit:1,2,3','cash received',
(n,p,d)=>[n*(p==='bond'?4:d),p==='bond'?'$100 face at 4% pays $4 per unit':'Units × declared distribution']],
['trade-orders-module','yield','Bond yield','Compare current yield with the stated coupon rate on a $100 face-value bond.','Current yield divides annual coupon cash by market price. It excludes any gain or loss at redemption.',
'Coupon $:3,5,8|Price $:80,90,100,125','current yield %',(c,p)=>100*c/p],
['trade-book-module','settlement','Clearing & settlement','Reconcile an account after a purchase settles, keeping pending credits separate.','For this cash-account exercise, only settled cash is available. Subtract quantity times fill price and the fee.',
'Cash $:500,800,1000|Quantity:5,10,20|Price $:20,30,40|Fee $:0,5','settled balance',(a,n,p,f)=>[a-n*p-f,'Purchase debits $'+(n*p+f)]],
['trade-candles-module','conduct','Market conduct','Route fictional primary offerings and resales through a compliance review.','Block simulated wash trades and misuse of material nonpublic information. Clear ordinary transactions to their appropriate market.',
'Market:issue,resale,offering|Information:public,material nonpublic|Ownership:unchanged,transferred','review result',
(m,i,o)=>i!=='public'?'Escalate information':o==='unchanged'?'Review wash trade':m==='resale'?'Secondary market':'Primary market',{project:true,goals:['Primary market','Secondary market','Escalate information']}],
['trade-average-module','dispersion','Return distribution','Measure uncertainty across four equally likely simulated returns.','Population variance averages squared deviations from the mean. Standard deviation is its square root.',
'Upside:3,6,9|Downside:1,2,4|Measure:mean,variance,standard deviation','statistic',
(a,b,m)=>{const xs=[-b,0,1,a];return [m==='mean'?mean(xs):m==='variance'?variance(xs):Math.sqrt(variance(xs)),show(xs),xs]}],
['trade-average-module','rsi','Momentum & RSI','Compute initial RSI from the last few changes in a price series.','Divide gains by total absolute movement and multiply by 100. This is the initial window before Wilder smoothing.',
'End bar:8,12,16,20|Changes:3,4,5,6','initial RSI',oscillator],
['trade-structure-module','macd','MACD spread','Measure the gap between fast and slow exponential averages.','Use weight 2 ÷ (period + 1) on each new close. Subtract the slow EMA from the fast EMA.',
'End bar:8,12,16,20|Fast:2,3,4|Slow:5,7,9','MACD line',
(e,f,s)=>{const xs=prices(e),a=ema(xs,f),b=ema(xs,s);return [a-b,'Fast '+a.toFixed(3)+' · slow '+b.toFixed(3),xs]}],
['trade-structure-module','breadth','Market breadth','Compare index direction with the number of stocks participating in a move.','Advance–decline breadth subtracts declining issues from advancing issues. Flat issues do not enter the difference.',
'Advances:30,40,50|Declines:10,30,45|Index:up,down','breadth',
(a,b,d)=>[a-b,(a-b)*(d==='up'?1:-1)<0?'Index and breadth diverge':'Compare the breadth sign with the index']],
['trade-size-module','breakout','Pattern validation','Test a breakout rule against a fixed resistance level and a later close.','Require price above resistance and volume above baseline. A later close below resistance invalidates the pattern.',
'Resistance:90,95,100|Close:88,98,105|Volume:low,high|Next close:85,97,107','signal status',
(r,c,v,n)=>c<=r?'No breakout':v==='low'?'Unconfirmed':n<r?'Invalidated':'Held',project],
['trade-volatility-module<','payoff','Calls & puts','Plot a long option at expiry across five possible prices with a strike of 100.','Calls gain intrinsic value above strike and puts below it. Subtract the premium even if the option expires worthless.',
'Price:85,95,105,115|Option:call,put|Premium:2,5,8','profit per unit',
(p,k,c)=>{const payoff=x=>Math.max(0,(x-100)*(k==='call'?1:-1))-c;return [payoff(p),'Profit at 80 / 90 / 100 / 110 / 120',[80,90,100,110,120].map(payoff)]}],
['trade-volatility-module<','binomial','Option pricing','Price a one-period call using supplied risk-neutral probabilities.','Weight the two expiry payoffs by their risk-neutral probabilities, then discount once. The down state pays zero.',
'Up payoff:8,12,20|Up chance %:25,50,75|Rate %:0,5,10','discounted value',
(x,p,r)=>[x*p/(100+r),'Expected payoff '+(x*p/100)+' before discounting']],
['trade-portfolio-module','covariance','Co-movement','Measure population covariance across paired returns.','Center both series on their own means and average paired products. Negative covariance indicates opposing movement on average.',
'Return A:2,4,6|Return B:1,3,5|Relationship:opposite,aligned,flat','covariance',
(a,b,k)=>{const x=[-a,0,a],y=k==='flat'?[b,b,b]:k==='aligned'?[-b,0,b]:[b,0,-b];return [mean(x.map((v,i)=>v*(y[i]-mean(y)))),'A '+x+' · B '+y]},{goals:['-4','8']}],
['trade-portfolio-module','hedge','Portfolio stress','Stress a two-asset basket against an equity shock and a change in rates.','Approximate bond return as negative duration times yield change. Weight both returns by starting allocation.',
'Equity drop %:4,8,12|Bond weight %:20,40,60|Rate move bp:-100,0,100|Duration:2,5,8','basket return %',
(e,w,r,d)=>[-e*(1-w/100)-w*r*d/10000,'Bond return '+(-r*d/100)+'% before weighting'],project],
['trade-backtest-module','walk','Walk-forward testing','Replay the last four bars with a moving window estimated only from earlier closes.','Enter at the prior close in this toy tape when it exceeds its trailing mean. Deduct a fee each time.',
'End bar:12,16,20|Window:2,3,5|Cost:0,0.5,1','net holdout result',forward,project],
['trade-expectancy-module','tails','VaR & expected shortfall','Compare a discrete loss threshold with average losses in a selected adverse tail.','Use the smallest loss inside this upper tail as the cutoff. Expected shortfall averages all losses in that tail.',
'Exposure:1,2,3|Worst observations:2,3,4|Measure:cutoff,ES','tail loss',tail],
['trade-ratios-module','credit','Credit risk','Estimate average credit loss across a homogeneous portfolio.','Multiply exposure at default by default probability and loss given default. Recovery reduces the loss fraction.',
'Exposure:1000,2000,5000|Default %:1,3,5|Recovery %:0,25,50,75','expected loss',
(e,p,r)=>e*p/100*(1-r/100)],
['trade-ratios-module','model-risk','Risk committee','Reconcile equity losses, stressed credit losses and a liquidity reserve.','Add the scenario losses once and subtract from the capital buffer. A deficit calls for review of the model assumptions.',
'Capital:100,150,200|Equity loss:20,50,80|Credit loss:10,40,70|Reserve:10,20,30','surplus',
(a,b,c,d)=>[a-b-c-d,'Capital after each charge',[a,a-b,a-b-c,a-b-c-d]],{project:true,goals:['0','40','80']}]
]

function cluster(x,a,b){
  const d=Math.abs(x-a),e=Math.abs(x-b)
  return [d===e?'Tie':d<e?'Cluster A':'Cluster B','Distances '+d+' and '+e]
}
function train(n,lr,epochs){
  let w=0
  const losses=[]
  for(let i=0;i<epochs;i++){
    w-=lr*2*(w-n)
    losses.push((w-n)**2)
  }
  return [w,'Squared errors · '+losses.map(x=>x.toFixed(3)).join(' '),losses]
}
function attention(q,k,v){
  const weight=1/(1+Math.exp(-q*k))
  return [weight*v,'Key weights '+weight.toFixed(3)+' and '+(1-weight).toFixed(3),[weight,1-weight]]
}
const documents=[['train','a','model'],['train','a','team'],['model','cost'],['safety','review']]
function search(term,second,k){
  const scores=documents.map(doc=>+doc.includes(term)+ +doc.includes(second))
  const top=scores.map((score,i)=>({score,i})).sort((a,b)=>b.score-a.score).slice(0,k)
  return [top.filter(x=>x.score===2).length/k,'Ranked documents · '+top.map(x=>documents[x.i].join(' ')).join(' / '),scores]
}
export const learning=[
['ai-dot-module','matrix','Matrix multiplication','Pass a two-element vector through a two-row matrix.','Take a dot product with each row separately. For rows [1, 2] and [3, w], the second output is 3x + wy.',
'x:1,2,3|y:1,2,4|w:-1,0,2','second output',(x,y,w)=>[3*x+w*y,'Output vector ['+(x+2*y)+', '+(3*x+w*y)+']',[x+2*y,3*x+w*y]]],
['ai-python-module<','arrays','Python & NumPy','Evaluate a vector expression on three readings in a small Python expression interpreter.','Write arithmetic with x, numbers, parentheses and + − * /. NumPy applies scalar arithmetic to each element.',
'x start:1,3,5|Expression:x,x+2,x*2,x*x,x*2+1','array',vector,{editor:true,task:'Write a formula for x and its next two integers. Test all three elements together.'}],
['ai-python-module','frame','pandas filtering','Filter a tiny sales table, drop missing amounts and aggregate the surviving rows.','A boolean mask selects rows before aggregation. Zero is a measurement and still counts.',
'Team:A,B,all|Minimum:0,2,5|Aggregate:sum,count,mean','aggregate',
(t,m,f)=>{const xs=[1,0,4,6,2,8,null,null].filter((v,i)=>v!==null&&(t==='all'||'AB'[i%2]===t)&&v>=m);return [f==='count'?xs.length:f==='sum'?sum(xs):xs.length?mean(xs):'Empty','A [1, 4, 2, NA] · B [0, 6, 8, NA] → ['+xs+']']}],
['ai-probability-module','binomial','Probability mass','Find the probability of two independent trials with equal success probability.','Both successes have probability p². Exactly one has probability 2p(1−p) because either trial can succeed.',
'Success %:20,40,70|Count:0,1,2','probability %',
(p,k)=>[[(100-p)**2,2*p*(100-p),p*p][k]/100,'Distribution for 0, 1 and 2 successes',[(100-p)**2,2*p*(100-p),p*p].map(x=>x/100)],{project:true,goals:['32','16','42']}],
['ai-split-module','tree','Decision trees','Split six ordered labels [0, 0, 1, 0, 1, 1] into two leaves.','A sample at or below the threshold goes left. Count misclassifications after choosing the class for each side.',
'Threshold:2,3,4|Left class:0,1|Right class:0,1','mistakes',
(t,l,r)=>{const a=[0,0,1,0,1,1].map((v,i)=>i<t?l:r);return [a.filter((v,i)=>v!==[0,0,1,0,1,1][i]).length,'Predictions '+a,a]},{goals:['1','2']}],
['ai-split-module','clusters','K-means assignment','Assign a new measurement to its closest centroid in one dimension.','Compare absolute distances. A full clustering loop recomputes centroids as the mean of each assigned group.',
'Point:3,5,7|Center A:1,3,5|Center B:5,7,9','assignment',cluster],
['ai-neural-module<','calculus','Local derivatives','Measure the slope of squared error around a parameter.','For loss (w − target)² the derivative is 2(w − target). A negative slope favors increasing w.',
'Target:1,3,5|Weight:-1,0,2,4,6','derivative',
(t,w)=>[2*(w-t),'Loss on either side of w',[-2,-1,0,1,2].map(i=>(w+i-t)**2)]],
['ai-neural-module','backprop','Backpropagation','Propagate error through a linear hidden unit h = wx and output y = ah.','The chain rule multiplies the upstream derivative by a, then x. This gives the loss gradient for w.',
'Upstream:1,2,-1|Output weight:-2,1,3|Input:1,2,4','weight gradient',(g,a,x)=>[g*a*x,'Gradient at hidden unit '+g*a]],
['ai-neural-module','train','Training loop','Train a constant regressor from zero on a dataset with the given mean.','Update w by subtracting rate × 2(w − mean) each epoch. Inspect convergence before choosing a checkpoint.',
'Mean:2,4,6|Rate:0.1,0.25,0.5,0.75|Epochs:1,2,4','trained weight',train,project],
['ai-transform-module','pipeline','Cloud training pipeline','Prepare a versioned data snapshot, train on the training split and evaluate an artifact.','Fit preprocessing on training rows only. Registration requires a version and a held-out score above the release floor.',
'Floor %:70,80,90|Fit data:all,train|Score %:65,75,85,95|Artifact:local,versioned','registry result',
(a,b,c,d)=>b==='all'?'Data leakage':c<a?'Below baseline':d==='local'?'Version missing':'Registered',{project:true,goals:['Registered','Registered','Registered']}],
['ai-attention-module','head','Transformer attention','Mix two values using scalar queries and keys. The second key and value are zero.',
'Normalize scores qk and 0 with softmax. The first weight is 1 ÷ (1 + exp(−qk)), then multiply by its value.',
'Query:-1,1,2|Key:0,1,2|Value:2,4,6','head output',attention],
['ai-embeddings-module','index','Retrieval index','Rank a four-document corpus using query-term overlap. Inspect the top results.',
'Each matching term adds one point. Precision here counts selected documents containing both terms divided by the number returned.',
'First:train,model,safety|Second:team,cost,review|Top k:1,2,3,4','precision',search],
['ai-embeddings-module','serve','Model endpoint','Size an online prediction service and reserve a replica for failure.','Subtract failed replicas before multiplying by per-replica throughput. A queue forms when incoming requests exceed capacity.',
'Requests/s:80,120,160|Replicas:2,3,4|Each per s:20,40,60|Unavailable:0,1','excess per second',
(n,r,c,f)=>Math.max(0,n-(r-f)*c),project],
['ai-rag-module','ground','Grounded answers','Connect a question to an index of dated policy revisions and check the supporting passage.','Discard superseded passages before ranking. Require a matching citation or abstain when no evidence remains.',
'Question:travel,leave,training|Index:archive,current|Passage:travel,leave,training|Citation:none,linked','answer status',
(q,i,p,c)=>i==='archive'?'Stale evidence':q!==p?'Abstain':c==='none'?'Missing citation':'Grounded', {project:true,goals:['Grounded','Grounded','Grounded']}],
['ai-rag-module','adapt','Adapter fine-tuning','Update a one-dimensional adapter while freezing the original model.','For prediction b + ax, start with a = 0 and b = 2. Update a by rate × (target − prediction) × x.',
'Target:3,5,7|Input:1,2,3|Rate:0.1,0.25,0.5','updated prediction',
(t,x,r)=>[2+r*(t-2)*x*x,'Adapter '+(r*(t-2)*x).toFixed(2)+' · frozen base 2']],
['ai-agent-module','agent-tests','Tool regression suite','Run a scheduling assistant against timeout, rejection and duplicate-delivery fixtures.','Stop on rejection, verify ambiguous delivery and reuse a request ID on retries. Count confirmed invitations only.',
'Fixture:timeout,declined,duplicate|Approval:ignored,required|Retry:new ID,same ID,inspect','effect',
(f,a,r)=>f==='declined'?(a==='required'?'Blocked':'Unauthorized'):r==='inspect'?'Pending verification':r==='same ID'?'One invitation':'Duplicate sent',{project:true,goals:['Pending verification','Blocked','One invitation']}],
['ai-monitor-module','drift','Canary rollback','Decide whether to roll back a deployed model using saved baseline and canary measurements.','Roll back if accuracy drops more than five points or any privacy test fails. Otherwise investigate drift above ten points.',
'Baseline %:80,85,90|Canary %:75,80,88,95|Shift points:5,15|Privacy:fail,pass','release decision',
(b,c,d,p)=>p==='fail'?'Privacy rollback':b-c>5?'Quality rollback':d>10?'Investigate drift':'Promote',{project:true,goals:['Promote','Investigate drift','Quality rollback']}]
]
import {arithmetic} from './expressions.js'
function vector(start,source){
  const xs=[start,start+1,start+2].map(x=>arithmetic(source,x))
  return xs.every(Number.isFinite)?['['+xs.map(x=>+x.toFixed(3)).join(', ')+']','One result per input',xs]:
    ['Check expression','Use x, parentheses, numbers and arithmetic only.']
}
learning.push(['ai-monitor-module','rag-eval','Retrieval evaluation','Build a small index and test whether the top results support a cited answer.','Index current passages, rank by matching words and inspect the citation. If no passage supports both terms, abstain.',
'Query:rail fare,sick leave,child care|Collection:archive,handbook,combined|Top k:1,2,3|Citation:1,2,3','evidence check',
(q,c,k,i)=>{
  const terms=q.split(' '),texts=['rail pass','leave rules','care guide','rail fare','sick leave','child care']
  const rows=texts.map((text,j)=>({text,j,score:terms.filter(t=>text.split(' ').includes(t)).length}))
    .filter(x=>c==='combined'||(c==='archive')===(x.j<3)).sort((a,b)=>b.score-a.score).slice(0,k)
  return [!rows[0].score||rows[0].score<2?'Abstain':!rows[i-1]?'Outside top k':rows[i-1].score<2?'Unsupported':'Supported',
    'Retrieved · '+rows.map(x=>x.text+' ('+x.score+')').join(' / '),rows.map(x=>x.score)]
},{project:true,goals:Array(3).fill('Supported')}])
finance.push(['trade-backtest-module','pnl-code','Code a backtest','Implement a per-trade payoff function, then test it on three unseen changes.','For two units and a flat transaction fee, net profit is twice price change x minus the fee.',
'Fee:1,2,3|Payoff:x,2*x-1,2*x-2,2*x-3','net on changes −2 / 0 / 3',
(f,s)=>{const pnl=[-2,0,3].map(x=>arithmetic(s,x));return pnl.every(Number.isFinite)?[pnl.join(' / '),'Total '+sum(pnl)+' after fees',pnl]:['Syntax error','Use x and arithmetic.']},
{editor:true,project:true,goals:['-5 / -1 / 5','-6 / -2 / 4','-7 / -3 / 3']}])
