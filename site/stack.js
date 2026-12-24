// Projected plates share geometry, with separate cut edges and engraved traces.
// Unique paint IDs let a lesson and its underlying map render independently.
let serial=0
export function stack(labels,osi=false){
  const id='stack'+serial++
  const metal=osi?'#3b82f6':'#10b981',pale=osi?'#b7dcff':'#aaffdf'
  const face='M-137 -5 -10 -68Q0 -73 10 -68L137 -5Q147 0 137 5L10 68Q0 73 -10 68L-137 5Q-147 0 -137 -5Z'
  const side='M-142 0Q-142 3 -137 5L-10 68Q0 73 10 68L137 5Q142 3 142 0V12Q142 15 137 17L10 80Q0 85 -10 80L-137 17Q-142 15 -142 12Z'
  const bottom='M-142 12Q-142 15 -137 17L-10 80Q0 85 10 80L137 17Q142 15 142 12'
  const edge='M-142 0Q-142 3 -137 5L-10 68Q0 73 10 68L137 5Q142 3 142 0'
  const ticks=Array.from({length:19},(_,i)=>{
    const x=i*6+15,y=76-x*.496
    return `<path d="M${x} ${y}v${i%4?3:6}M${-x} ${y}v${i%4?3:6}" />`
  }).join('')
  const traces=Array.from({length:7},(_,i)=>{
    const x=14*i-56,y=270-i*7
    return `<path d="M${x} ${y}l-81 41h-${22+i*7}l-54 27m54-27h-${60-i*4}"/>
      <circle cx="${x-103-i*7}" cy="${y+41}" r="2"/>`
  }).join('')
  const lock=`<g transform="matrix(1 -.5 1 .5 0 -7)" fill="none" stroke-linejoin="round">
    ${[10,8,6,4,2,0].map(y=>`<g transform="translate(${-y} ${y})"><path d="M-17 -4v-11a17 17 0 0 1 34 0v11" stroke="${y?'#056447':pale}" stroke-width="8"/>
      <rect x="-29" y="-5" width="58" height="42" rx="7" fill="${y?'#07654e':'#defff1'}" stroke="${y?'#0c8965':'white'}" stroke-width="1.4"/></g>`).join('')}
    <path fill="#075642" d="M-3 17a6 6 0 1 1 6 0l1 10h-8Z"/></g>`
  function plate(i){
    const isTop=i===0,y=osi?78+i*30:84+i*76
    return `<g transform="translate(0 ${y})" data-plate="${i}">
      <g class="plate ${osi&&!isTop?'off':''}">
      <path d="${side}" fill="url(#${id}-rim)" stroke="${metal}"/>
      <path d="${bottom}" fill="none" stroke="${pale}" opacity=".75"/>
      <path d="${face}" fill="url(#${id}-${isTop?'top':'layer'})" stroke="${pale}" stroke-width="1.5"/>
      <path d="${face}" transform="scale(.92)" fill="none" stroke="${pale}" stroke-opacity=".6"/>
      <path d="${face}" transform="scale(.86)" fill="url(#${id}-grid)" stroke="${pale}" stroke-opacity=".35" stroke-dasharray="2 4"/>
      <path d="${edge}" fill="none" stroke="${pale}" stroke-width="2"/>
      <g stroke="${pale}" stroke-opacity=".64">${ticks}</g>
      <path d="M-46 28l46 23 46-23M-46 -28l46-23 46 23" fill="none" stroke="${pale}" opacity=".6"/>
      <g fill="${pale}">${[1,-1].map(s=>`<circle cx="${s*116}" r="3"/><path d="M${s*73} 14l${s*30} -15 -21 -10h-10l-5 2 20 11 -20 10z" opacity=".35"/>`).join('')}</g>
      ${isTop&&!osi?lock:''}
      ${!isTop&&!osi?`<path d="${i===1?'M-44 40l12 6 25-13':'M-54 31l10 5 6-3 2 8 9-6 2 9 8 4'}" stroke="${pale}" stroke-width="3" fill="none"/>`:''}
      </g></g>`
  }
  return `<div class="stack-scene ${osi?'osi-scene':''}">
    <div class="plates"><svg viewBox="-186 0 372 342" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-top" x2=".92" y2=".85">
        <stop stop-color="${metal}"/><stop offset=".4" stop-color="${metal}" stop-opacity=".88"/><stop offset="1" stop-color="${osi?'#123674':'#055a43'}"/>
      </linearGradient>
      <linearGradient id="${id}-layer" x2=".15" y2="1">
        <stop stop-color="#071818"/><stop offset=".5" stop-color="${osi?'#122f5a':'#0a4738'}" stop-opacity=".85"/><stop offset="1" stop-color="${metal}" stop-opacity=".67"/>
      </linearGradient>
      <linearGradient id="${id}-rim"><stop stop-color="${metal}"/><stop offset=".04" stop-color="#142622"/>
        <stop offset=".46" stop-color="${metal}"/><stop offset=".5" stop-color="${pale}"/><stop offset=".55" stop-color="${metal}"/>
        <stop offset=".94" stop-color="#102d28"/><stop offset="1" stop-color="${metal}"/></linearGradient>
      <pattern id="${id}-grid" width="24" height="12" patternUnits="userSpaceOnUse">
        <path d="M0 0 24 12M24 0 0 12" stroke="${pale}" stroke-opacity=".19" stroke-width=".65"/>
      </pattern>
    </defs>
    <g fill="none" stroke="${metal}" opacity=".3" stroke-width=".9">${traces}<g transform="scale(-1 1)">${traces}</g>
      <g transform="translate(0 456) scale(1 -1)">${traces}<g transform="scale(-1 1)">${traces}</g></g>
    </g>
    <g stroke="${metal}" stroke-dasharray="3 5" opacity=".54"><path d="M0 5V327M-142 65V268M142 65V268M-86 99V285M86 99V285"/></g>
    <g class="hovering">${labels.map((_,i)=>plate(i)).reverse().join('')}</g></svg>
    </div>
    <div class="switches">${labels.map(([title,sub],i)=>`<button data-layer="${i}" aria-pressed="${!osi||!i}">
      <span class="lead"></span><span>${osi?`<b>0${7-i}</b> `:''}${title}${osi?'':`<small>${sub}</small>`}</span>${osi?'':'<i></i>'}</button>`).join('')}</div>
  </div>`
}
