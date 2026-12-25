import {icon} from './art.js'
import {progress} from './core.js'
import {total} from './catalog.js'
import {milestones,crest,rank} from './game.js'

const metals=[
  ['#ffddb4','#b87449','#533123'],['#e9f7ff','#a2b4c9','#465667'],
  ['#fffac3','#edb54e','#835524'],['#fff6cd','#8cccb8','#417667']
]
let serial=0
function medal(item){
  const id='die'+serial++, [light,base,dark]=metals[item.grade]
  const [x,y]=[80,78],corners=[6,8,12,16][item.grade]
  const edge=(k,r)=>[x+Math.sin(2*Math.PI*k/corners)*r,y-Math.cos(2*Math.PI*k/corners)*r]
  const polygon=r=>Array.from({length:corners},(_,k)=>edge(k,r).join(',')).join(' ')
  const wreath=[-1,1].map(side=>`<g transform="translate(80 78) scale(${side} 1)">
    ${Array.from({length:8},(_,k)=>`<path transform="rotate(${-15*k-9})" d="M0 46q10 4 17-6Q6 37 0 46"/>`).join('')}</g>`).join('')
  return `<svg viewBox="0 0 160 176" class="medallion" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2=".84" y2="1">
      <stop stop-color="${base}"/><stop offset=".23" stop-color="${light}"/><stop offset=".48" stop-color="${base}"/><stop offset=".71" stop-color="${dark}"/><stop offset=".9" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
    <path d="M52 117 32 166l20-9 12 16 16-39 16 39 12-16 20 9-20-49Z" fill="${dark}" stroke="${base}"/>
    <path d="M59 119 45 153l10-4 6 8 10-32M101 119l14 34-10-4-6 8-10-32" fill="var(--accent)"/>
    <polygon points="${polygon(73)}" fill="${dark}" transform="translate(0 5)"/>
    <polygon points="${polygon(73)}" fill="url(#${id})" stroke="${light}"/>
    ${Array.from({length:corners},(_,k)=>`<polygon points="${edge(k,73)} ${edge(k+1,73)} ${edge(k+1,62)} ${edge(k,62)}" fill="${k%2?light:dark}" opacity=".33"/>`).join('')}
    <polygon points="${polygon(62)}" fill="${item.earned?'#253f40':'#faf1d9'}"  stroke="${dark}" stroke-width="3"/>
    <circle cx="80" cy="78" r="52" fill="${dark}" fill-opacity=".09" stroke="url(#${id})" stroke-dasharray="1 4" stroke-width="4"/>
    <g fill="url(#${id})">${wreath}</g>
    <g color="${item.earned?light:dark}" transform="translate(57 53)">${icon(item.glyph,46)}</g>
    <path d="M80 106l6 7-6 8-6-8Z" fill="${base}"/>
    <g transform="translate(67 20)" color="${item.earned?light:dark}">${icon(item.grade===3?'crown':'star',26,true)}</g>
  </svg>`
}
export function trophies(data,p,done){
  const paths=data.paths,all=paths.flatMap(s=>s.nodes)
  const days=new Set(p.days)
  const run=Math.max(0,...p.days.map(d=>1+Number(days.has(d-1))+Number(days.has(d-1)&&days.has(d-2))))
  const items=[
    ['First steps','Complete your first lesson.',Math.min(1,p.done.length),1,'bolt',0],
    ['On a roll','Practice on three consecutive days.',run,3,'flame',1],
    ['Explorer','Finish a lesson in every path.',paths.filter(s=>s.nodes.some(done)).length,paths.length,'map',1],
    ...paths.map(s=>[s.title,`Finish all ${s.modules.length} modules for ${total(s.nodes).toLocaleString()} XP.`,s.nodes.filter(done).length,s.nodes.length,s.icon,2,s]),
    ['Grid master',`Finish every lesson for ${total(all).toLocaleString()} XP.`,p.done.length,all.length,'trophy',3]
  ].map(([name,detail,count,total,glyph,grade,path])=>({name,detail,count,total,glyph,grade,path,earned:count===total}))
  return items.concat(milestones(data,done).map(b=>({...b,glyph:b.boss.icon,grade:data.levels.indexOf(b.level),
    detail:`${b.path.title} · ${b.level}. Complete every lesson in this tier to earn its study badge.`})))
}
function meter(b){
  return `<div class="meter"><i style="width:${100*b.count/b.total}%"></i></div>
    <small>${b.earned?icon('check',13)+' Unlocked':icon('lock',13)+' '+b.count+' / '+b.total}</small>`
}
export function vault(data,p,items){
  const {level,xp}=progress(data,p)
  const tile=(b,i)=>`<article class="collectible ${b.earned?b.boss?'unlocked':'earned':'sealed'}" style="--accent:${b.path?.color||'#ecbc62'}">
    <button data-tilt data-inspect="${i}" aria-label="Inspect ${b.name} · ${b.count} of ${b.total}">
      <span class="plinth">${medal(b)}</span>
      <strong>${b.name}</strong>${b.level?`<span class="grade">${b.level}</span>`:''}${meter(b)}
    </button></article>`
  const split=items.findIndex(i=>i.boss)
  return `<section class="vault">
    <div class="garden-bar"><button data-g="island">My Island</button><button data-g="radar">Knowledge Radar</button><button data-g="career">Careers</button><button data-g="bosses">Capstones</button><button data-g="portfolio">Portfolio</button></div>
    <div class="gallery-head"><div><small>${icon('trophy',17)} Achievements</small><h1>Trophy vault</h1></div>
      <div class="player">${crest(level)}<div><strong>${rank(level)}</strong><small>${xp.toLocaleString()} XP · ${items.filter(b=>b.earned).length} / ${items.length} collected</small></div></div>
    </div><div class="shelf">${items.slice(0,split).map(tile).join('')}</div>
    <h2 id="study-badges">Certification study badges</h2>
    <p>Finish a tier to earn its study badge. Only the exam provider can award certification.</p>
    <div class="shelf">${items.slice(split).map((b,i)=>tile(b,i+split)).join('')}</div></section>`
}
export function inspect(b,tags){
  return `<div class="modal-body exhibit ${b.earned?'':'sealed'}" style="--accent:${b.path?.color||'#ecbc62'}">
    <div class="plinth" data-tilt>${medal(b)}</div><div>${meter(b)}</div>
    <p>${b.detail}</p>${b.tags?tags({certifications:b.tags}):''}
    ${b.path?`<button class="primary" data-visit="${b.path.id}" data-level="${b.level||''}">Open skill tree ${icon('right',17)}</button>`:''}
  </div>`
}
