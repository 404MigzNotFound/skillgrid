// Isometric instruments share a projection with the canvas packet trajectories.
export function stack(labels,osi=false){
  const finishes=osi?['#4280a6','#5995ae','#7cb5bb','#8aaf96','#dcac63','#d58650','#c96645']:['#cc5636','#418271','#3a6180']
  const outline='M-131 -7 -13 -64Q0 -70 13 -64L131 -7Q146 0 131 7L13 64Q0 70 -13 64L-131 7Q-146 0 -131 -7Z'
  const thickness=osi?16:32
  function plate(i){
    const y=osi?68+i*30:91+i*76
    const h=thickness,col=finishes[i]
    return `<g transform="translate(0 ${y})" data-plate="${i}">
      <g class="plate ${osi&&i?'off':''}">
        <path fill="${col}" d="M-138 0H138v${h}q0 4-7 7L13 ${64+h}q-13 6-26 0L-131 ${7+h}q-7-4-7-7Z"/>
        <path fill="#291c2038" d="M0 25 138 0v${h}q0 4-7 7L13 ${64+h}q-6 3-13 3Z"/>
        <path d="${outline}" stroke="${col}" stroke-width="3" fill="${osi?col:'#fff6dd'}"/>
        <path d="${outline}" transform="scale(.92)" fill="none" stroke="${osi?'#fffa':'#b49c78'}" stroke-width="1.25"/>
        ${osi?'':`<g transform="matrix(1 .48 0 1 -121 18)" fill="#45271c" opacity=".65">
          ${Array.from({length:7},(_,k)=>`<rect x="${k*7}" y="0" width="3.6" height="13" rx="1.8"/>`).join('')}
          <rect x="65" width="41" height="13" rx="4" fill="#fff2c8"/>
        </g><g transform="matrix(1 -.48 0 1 27 71)">
          <rect x="0" y="-8" width="65" height="16" fill="#1a2728" rx="6"/>
          ${['#73d69c','#fcbe63','#faece0'].map((c,j)=>`<circle cx="${13+18*j}" cy="0" r="4.3" fill="${c}"/>`).join('')}
        </g>`}
        ${!osi&&!i?'<image href="./islands/lock.webp" x="-67" y="-94" width="134" height="107"/>':''}
      </g></g>`
  }
  return `<div class="stack-scene ${osi?'osi-scene':''}">
    <div class="plates"><svg viewBox="-186 0 372 342" aria-hidden="true">
      <path d="${outline}" transform="translate(0 276)" fill="#a7947299"/>
      ${labels.map((_,i)=>plate(i)).reverse().join('')}</svg></div>
    <div class="switches">${labels.map(([title,sub],i)=>`<button data-layer="${i}" aria-pressed="${!osi||!i}" style="--finish:${finishes[i]}">
      <span class="lead"></span><span>${osi?`<b>0${7-i}</b> `:''}${title}${osi?'':`<small>${sub}</small>`}</span>${osi?'':'<i></i>'}</button>`).join('')}</div>
  </div>`
}
