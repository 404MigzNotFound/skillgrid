import {pads} from './music.js'
import {reduced} from './game.js'

// Each mounted workbench has its own paint servers. The lesson dialog can
// sit above a second kit on the map without cross-linking SVG gradients.
let serial=0
const zones={kick:[261,207],snare:[131,174],hat:[84,73],tom:[389,147]}
const stops=colors=>colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')
const palette={
  steel:['#262d39','#778797','#f9fbfc','#a7b8c3','#435262','#dbe2dc','#566777','#263345'],
  brass:['#935124','#e09a39','#ffda77','#fff6b4','#eeb653','#bd792f','#ffe481','#af6428'],
  shell:['#0d2936','#205265','#39a192','#79d8b7','#257e7d','#1f686b','#154655','#0d2634'],
  maple:['#652e24','#c77035','#ffcf80','#c87c48','#8e4825','#ffd081','#a3532a'],
  head:['#fef8dc','#f2e6c9','#bbc4c1'],
  black:['#455267','#273041','#141b2b']
}
export function drumPads(){
  const id='kit'+(++serial)
  const ink='#253342',paint=name=>'url(#'+id+name+')'
  const steel=paint('steel'),brass=paint('brass'),skin=paint('head')
  const ellipse=(x,y,rx,ry,color,edge='none',width=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" stroke="${edge}" stroke-width="${width}"/>`
  const path=(p,color,w)=>`<path d="${p}" fill="none" stroke="${color}" stroke-width="${w}"/>`
  const tube=(p,w=6)=>path(p,ink,w+2)+path(p,'#8597a8',w)+path(p,'#ecf3ee',w*.33)
  const foot=(x,y)=>ellipse(x,y,8,4,'#273340')
  function stand(x,y,h){
    return `<g transform="translate(${x} ${y})">
      ${tube('M0 0V'+(-h)+' M-41 20 0-23 39 20 M0-18 8-30')}
      ${foot(-41,20)+foot(39,20)+foot(8,-30)}
      <rect x="-7" y="-30" width="14" height="11" rx="3" fill="${steel}" stroke="${ink}"/>
      ${tube('M-22 0 0 -6 20 0',3)}</g>`
  }
  function drum(key,x,y,r,h,angle){
    const b=r*.36
    const metal=key==='snare'
    const arc=(v,color,w)=>path('M'+(-r)+' '+v+'a'+r+' '+b+' 0 0 0 '+r*2+' 0',color,w)
    let lugs=''
    for(const a of [-1.29,-.69,0,.69,1.29]){
      const u=Math.sin(a)*r,v=Math.cos(a)*b
      lugs+=`<g transform="translate(${u} ${v})">${tube('M0 2V'+h,3)}
        <rect x="-4.5" y="${h*.32}" width="9" height="${h*.39}" rx="2" fill="${steel}" stroke="${ink}"/>
        ${ellipse(0,1,4,2.8,'#e8ede8',ink)}${ellipse(0,h,4,2.4,'#e8ede8',ink)}</g>`
    }
    return `<g transform="translate(${x} ${y}) rotate(${angle})"><g data-piece="${key}">
      <path d="M-${r} 0H${r}v${h}a${r} ${b} 0 0 1 -${2*r} 0Z" fill="${metal?steel:paint('shell')}" stroke="${ink}" stroke-width="3"/>
      ${arc(h,ink,9)+arc(h,steel,6)+arc(h-7,metal?ink:'#96d8c7',1.6)}
      ${arc(5,ink,7)+arc(4,steel,4)}
      ${ellipse(0,0,r+1,b+2,steel,ink,2)}
      ${ellipse(0,0,r-4,b-2,skin,'#6f797c',2)}
      ${ellipse(0,0,r-10,b-5,'none','#fff7da',1.5)}
      ${lugs}
      ${ellipse(-r*.45,-b*.86,3,1.8,ink)+ellipse(r*.45,-b*.86,3,1.8,ink)}
    </g></g>`
  }
  function kick(){
    let bolts=''
    for(let i=0;i<10;i++){
      const a=i*36
      bolts+=`<g transform="rotate(${a})">${tube('M0 -76V-65',5)}${ellipse(0,-67,4.2,4.2,'#c5cfd2',ink,2)}${ellipse(0,-67,1.6,1.6,ink)}</g>`
    }
    return `<g transform="translate(261 200)">
      ${tube('M-67-5 -97 53 M67-5 97 53',7)}
      ${foot(-97,53)+foot(97,53)}
      <g data-piece="kick">
        <rect x="-80" y="-110" rx="80" width="160" height="180" fill="${paint('shell')}" stroke="${ink}" stroke-width="4"/>
        ${ellipse(0,-29,79,79,'none',steel,6)}
        ${ellipse(0,0,80,80,paint('maple'),ink,3)}
        ${ellipse(0,0,72,72,paint('black'),'#f6cc87',3)}
        ${ellipse(0,0,61,61,'none','#697580',1.5)}
        ${bolts}
        <path d="m-20-26 20-11 20 11-20 11Z M-20-21 0-10 20-21v5L0-5l-20-11Z" fill="#ffd792"/>
        ${ellipse(29,33,11,11,'#090f19','#97a1a1',2)}
      </g>
      ${tube('M-22 76H22 M0 75V33',5)}
      <rect x="-9" y="25" width="18" height="13" rx="4" fill="#fdf1d9" stroke="${ink}" stroke-width="2"/>
      <path d="M-11 74H11L7 100H-7Z" fill="${steel}" stroke="${ink}" stroke-width="3"/>
      ${path('M-7 79H7M-6 84H6M-5 89H5',ink,2)}
    </g>`
  }
  function hats(){
    return `<g transform="translate(84 68) rotate(-5)"><g data-piece="hat">
      ${[16,0].map(y=>`<g transform="translate(0 ${y})">
        ${ellipse(0,0,69,19,'#a35c27','#6e4322',2)}
        ${ellipse(0,-4,69,19,brass,'#844822',1.8)}
        ${[.4,.57,.7,.83,.92].map(k=>ellipse(0,-4,69*k,19*k,'none','#b776326e',1.2)).join('')}
        <path d="M-18-7Q0-31 18-7Q0 0-18-7" fill="${brass}"/>
        ${path('M-61 3Q-24 19 40 10','#fff2a6',2)}
      </g>`).join('')}
      ${tube('M0 -12V-34',4)}
      ${ellipse(0,-18,8,4,ink)+ellipse(0,-22,8,4,steel,ink)}
    </g></g>`
  }
  return `<div class="drums" role="group" aria-label="Drum kit">
    <svg viewBox="0 0 520 314" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
      <defs>${Object.entries(palette).map(([key,colors])=>['black','head'].includes(key)?
        `<radialGradient id="${id+key}" cx=".37" cy=".25" r=".76">${stops(colors)}</radialGradient>`:
        `<linearGradient id="${id+key}">${stops(colors)}</linearGradient>`).join('')}</defs>
      ${ellipse(262,233,244,78,'#24314324')}
      ${ellipse(259,224,244,79,'#394658','#1b293b',3)}
      ${ellipse(259,224,233,72,'none','#ad9375',2)}
      ${ellipse(257,228,205,58,'#182435')}
      ${stand(84,203,135)+stand(133,232,43)}
      ${tube('M173 134 228 123H299V65 M237 119V74 M326 159 341 236 M448 164 465 230 M390 172V255',7)}
      ${foot(341,236)+foot(465,230)+foot(390,255)}
      ${drum('tom',389,145,70,64,-3)}
      ${kick()}
      ${drum('tom',251,55,62,44,-5)}
      ${drum('snare',131,167,65,32,6)}
      ${hats()}
    </svg>
    ${Object.entries(pads).map(([key,label],i)=>{
      const [x,y]=zones[key]
      return `<button type="button" data-play="${key}" aria-label="${label}, ${i+1}" aria-keyshortcuts="${i+1}" style="left:${x/5.2}%;top:${y/3.14}%"><small>${i+1}</small>${label}</button>`
    }).join('')}
  </div>`
}
export function strikeDrum(root,key,target){
  if(reduced())return
  // Both toms use the existing Tom voice. Only the struck head should move.
  const piece=target||root.querySelector('.drums [data-piece="'+key+'"]')
  if(!piece?.animate)return
  piece.hit?.cancel()
  const wobble=key==='hat'
  piece.hit=piece.animate(wobble?
    [{transform:'rotate(-7deg)'},{transform:'rotate(4deg)'},{transform:'rotate(-2deg)'},{transform:'none'}]:
    [{transform:'scale(.96,.9)'},{transform:'scale(1.015,1.03)'},{transform:'none'}],
    {duration:wobble?380:175,easing:'ease-out'})
}
