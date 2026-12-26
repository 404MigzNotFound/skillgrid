import {icon} from './art.js'
import {plantSprite,gardenPot} from './island-art.js'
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
  // Match gardenSeeds' welcome plant and first-lesson rewards without
  // constructing the whole diorama or reading the care ledger.
  let plot=1+items.filter(b=>b.path&&b.count>0).length
  return items.concat(milestones(data,done).map(b=>({...b,glyph:b.boss.icon,grade:data.levels.indexOf(b.level),
    detail:`${b.path.title} · ${b.level}. Complete every lesson in this tier to earn its study badge.`}))).map(b=>{
    const id=b.boss?'tier-'+b.path.id+'-'+b.grade:b.path?'master-'+b.path.id:'badge-'+b.glyph
    return {...b,id,seed:seed(id,b.name),pot:b.earned?gardenPot(plot++):2}
  })
}
function meter(b){
  return `<div class="meter"><i style="width:${100*b.count/b.total}%"></i></div>
    <small>${b.earned?icon('check',13)+' Unlocked':icon('lock',13)+' '+b.count+' / '+b.total}</small>`
}
// The Garden reads this once, on arrival. No navigation or preview state
// belongs in the player's care history.
let requestedSeed
export function takeVaultSeed(){
  const id=requestedSeed
  requestedSeed=undefined
  return id
}

function rewardPrint({earned,seed,pot=2},detail=false){
  const {id,name}=seed
  const flower=earned?'<span class="bloom-tag">'+icon('star',12,true)+'Bloom</span>':'<span class="unlock-tag">Unlocks:</span>'
  const caption=`<span class="specimen-label">${flower}<b>${name}</b>${earned&&detail?'<span>See in Garden</span>':''}</span>`
  const image='<span class="specimen-frame" aria-hidden="true"><span class="specimen-pot"><span></span></span></span>'
  const content=image+caption+(earned?icon('right',16):'')
  const label=`aria-label="${detail?'See in Garden':'View '+name+' in Garden'}" title="${name} · Bloom preview · See in Garden"`
  const action=detail?
    `<button type="button" data-page="garden" data-seed="${id}" ${label}>${content}</button>`:
    `<a href="#/garden" data-seed="${id}" ${label}>${content}</a>`
  return `<sg-specimen data-species="${id}" data-stage="${earned?2:0}" data-planter="${pot}">${earned?action:'<span>'+content+'</span>'}</sg-specimen>`
}

// One small raster surface and one lazy queue for the whole album. Every
// strip contains a fixed pot, the shoot and its softly lit edge.
function createAlbum(){
  const visible=new Set(),moving=new Set(),cache=new Map()
  const surface=document.createElement('canvas')
  const ctx=surface.getContext('2d')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const root=document.documentElement
  const ratio=Math.min(window.devicePixelRatio||1,1.5)
  const w=Math.round(72*ratio),h=Math.round(90*ratio)
  surface.width=w*3
  surface.height=h
  const sheen=ctx.createRadialGradient(w*2.32,h*.24,0,w*2.32,h*.24,h*.43)
  sheen.addColorStop(0,'#fffbe6')
  sheen.addColorStop(1,'#fffbe600')
  let count=0,busy=false,frame=0,last=0
  const frameTime=1000/30

  async function snapshot(el){
    const {species:id,stage,planter}=el.dataset
    const source=plantSprite({id},+stage,+planter,w,h)
    const image=new Image()
    image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source)
    await image.decode()
    ctx.clearRect(0,0,3*w,h)
    ctx.drawImage(image,0,0)
    if(stage!=='0'){
      ctx.drawImage(image,w,0,w,h,2*w,0,w,h)
      ctx.globalCompositeOperation='source-atop'
      ctx.fillStyle=sheen
      ctx.fillRect(w*2,0,w,h)
      ctx.globalCompositeOperation='source-over'
    }
    return surface.toDataURL()
  }

  async function populate(){
    if(busy)return
    busy=true
    // Recheck visibility between decodes so fast scrolling skips stale work.
    for(;;){
      const el=Array.from(visible).find(item=>!item.ready)
      if(!el||document.hidden)break
      const {species,stage,planter}=el.dataset
      const key=species+':'+stage+':'+planter
      if(!cache.has(key)){
        try{cache.set(key,await snapshot(el))}
        catch{cache.set(key,null)}
      }
      if(!visible.has(el))continue
      const url=cache.get(key)
      el.ready=true
      if(!url)continue
      const base=el.querySelector('.specimen-pot')
      base.style.backgroundImage='url('+url+')'
      if(stage!=='0'){
        el.shoot=base.firstElementChild
        el.phase=(species.length*1.47+species.charCodeAt(species.length-1))%6.28
        moving.add(el)
      }
    }
    busy=false
    schedule()
  }

  function animate(now){
    frame=0
    if(now-last>=frameTime-.1){
      const dt=Math.min(now-last,50)/1000
      last=now
      for(const item of moving){
        item.phase+=dt*1.52
        const t=item.phase
        item.shoot.style.transform='rotate('+(2.7*Math.sin(t)+.55*Math.sin(t*2.1)).toFixed(2)+'deg)'
        item.shoot.style.setProperty('--glint',(.18*Math.max(0,Math.cos(t*.64))**4).toFixed(3))
      }
    }
    frame=requestAnimationFrame(animate)
  }
  function schedule(){
    const still=motion.matches||root.dataset.quality==='low'
    if(document.hidden||still||!moving.size){
      cancelAnimationFrame(frame)
      frame=0
      if(still)for(const item of moving)item.shoot.removeAttribute('style')
    }else if(!frame){
      last=performance.now()
      frame=requestAnimationFrame(animate)
    }
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target:el,isIntersecting,intersectionRatio} of entries){
      if(isIntersecting&&intersectionRatio>0&&el.isConnected){
        visible.add(el)
        if(el.shoot)moving.add(el)
      }else{
        visible.delete(el)
        moving.delete(el)
      }
    }
    schedule()
    populate()
  },{threshold:.001})
  const settings=new MutationObserver(schedule)
  settings.observe(root,{attributes:true,attributeFilter:['data-quality']})
  function visibility(){schedule();populate()}
  document.addEventListener('visibilitychange',visibility)
  motion.addEventListener('change',schedule)
  return {
    add(el){count++;observer.observe(el)},
    remove(el){
      observer.unobserve(el)
      moving.delete(el)
      visible.delete(el)
      schedule()
      if(--count)return
      observer.disconnect()
      settings.disconnect()
      motion.removeEventListener('change',schedule)
      document.removeEventListener('visibilitychange',visibility)
      album=null
    }
  }
}

let album
if(typeof customElements!=='undefined'&&!customElements.get('sg-specimen')){
  customElements.define('sg-specimen',class extends HTMLElement{
    connectedCallback(){
      if(!album)album=createAlbum()
      album.add(this)
      this.onclick=e=>{
        if(this.dataset.stage!=='0'&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)
          requestedSeed=this.dataset.species
      }
    }
    disconnectedCallback(){album.remove(this)}
  })
}

export function vault(data,p,items){
  const {level,xp}=progress(data,p)
  const tile=(b,i)=>`<article class="collectible ${b.earned?b.boss?'unlocked':'earned':'sealed'}" style="--accent:${b.path?.color||'#ecbc62'}">
    <button data-tilt data-inspect="${i}" aria-label="Inspect ${b.name} · ${b.count} of ${b.total}">
      <span class="plinth">${medal(b)}</span>
      <strong>${b.name}</strong>${b.level?`<span class="grade">${b.level}</span>`:''}${meter(b)}
    </button>${rewardPrint(b)}</article>`
  const split=items.findIndex(i=>i.boss)
  return `<section class="vault">
    <div class="garden-bar"><button data-g="radar">Knowledge Radar</button><button data-g="career">Careers</button><button data-g="bosses">Capstones</button><button data-g="portfolio">Portfolio</button></div>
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
    ${rewardPrint(b,true)}
    ${b.path?`<button class="primary" data-visit="${b.path.id}" data-level="${b.level||''}">Open skill tree ${icon('right',17)}</button>`:''}
  </div>`
}


// Stable reward IDs also key the existing SG4 care records. Every row has
// its own illustration in island-art, independent of display order or title.
const disciplines={
  cyber:'Cybersecurity',net:'Networking',trade:'Trading',ai:'Artificial Intelligence',
  music:'Music',software:'Software Engineering',game:'Game Dev & Physics',cloud:'Cloud & DevOps'
}
const plants={
  'welcome':['Starling Pea','A single pearl in a pea pod waits for the garden’s first sunrise.'],
  'badge-bolt':['Firstlight Crocus','A tiny lightning fork splits the husk the moment a learner finishes a lesson.'],
  'badge-flame':['Streak Flame-Lily','Three days of care kindle a flame that even the watering can cannot put out.'],
  'badge-map':['Atlas Compass Rose','Eight leaves point toward the eight shores its seeds have visited.'],
  'badge-trophy':['Polymath World-Sapling','A forest, a desert and a snowy peak share the same little canopy.'],
  'speed-clock':['Chrono Sundial Succulent','Each timer petal catches one second of daylight saved during a timed challenge.'],

  'first-cyber':['Privacy Peapod','A hood of dark leaves keeps the first secret seed tucked safely inside.'],
  'tier-cyber-0':['Firewall Flytrap','A lock on its crest opens just long enough for its emerald teeth to catch a spark.'],
  'tier-cyber-1':['Cipher Thornbush','Each keyhole blossom hides its nectar behind a different arrangement of thorns.'],
  'tier-cyber-2':['Zero-Day Nightshade','Three watchful berries sweep the garden for unfamiliar movements.'],
  'tier-cyber-3':['Bastion Ironwood','Overlapping shields grow into its bark as each new branch takes on guard duty.'],
  'master-cyber':['Citadel Agave','Its leaf walls close in concentric rings to protect a single ruby seed.'],
  'boss-cyber':['Golden Sentinel Laurel','Its twin gilded branches guard the capstone crest through the longest night.'],

  'first-net':['Linkling Vine','Two curled tendrils form a tiny bridge when they find one another.'],
  'tier-net-0':['Fiber-Optic Fern','Cobalt fronds guide dots of light from the roots to their glass tips.'],
  'tier-net-1':['Packet Pitcher Plant','Each glass pitcher carries a parcel of nectar in a rising capsule.'],
  'tier-net-2':['BGP Banyan','Aerial roots reconnect distant branches whenever a familiar route disappears.'],
  'tier-net-3':['Router Reed','The order of its blinking lights tells passing seeds which way to turn.'],
  'master-net':['Mesh Mangrove','Its diamond lattice keeps every bud connected by more than one path.'],
  'boss-net':['Golden Beacon Cypress','A lighthouse cone sends golden signals across the harbor.'],

  'first-trade':['Ledger Lentil','Twin ledger leaves keep a tidy record of every drop they receive.'],
  'tier-trade-0':['Candlestick Cactus','Green and red arms follow the market while coin blossoms mark the day’s range.'],
  'tier-trade-1':['Liquidity Lotus','Fine ripples carry gold dust from one floating pad to the next.'],
  'tier-trade-2':['Arbitrage Aloe','Its two balanced spires bend toward whichever side holds less dew.'],
  'tier-trade-3':['Dividend Dragonfruit','Each harvest leaves little coins embedded in the next fruit’s scales.'],
  'master-trade':['Portfolio Pomegranate','A split rind reveals a mix of seeds that ripen in different seasons.'],
  'boss-trade':['Golden Reserve Wheat','Gilded grain grows in a tight spiral around a treasury seal.'],

  'first-ai':['Pattern Pansy','It learns the pattern of nearby petals and stitches a copy into its own.'],
  'tier-ai-0':['Synapse Bonsai','A coral canopy lights up one connection at a time as the berries exchange signals.'],
  'tier-ai-1':['Tensor Tulip','Each fold of its faceted cup catches sunlight along a different axis.'],
  'tier-ai-2':['Gradient Ginkgo','The stepped fan guides droplets downhill until they settle at its lowest point.'],
  'tier-ai-3':['Transformer Tree','Each listening blossom picks out a different detail in the same breeze.'],
  'master-ai':['Latent Spiral Sage','A folded spiral unfurls into shapes the seed has never seen.'],
  'boss-ai':['Golden Oracle Magnolia','A suspended pupil reads the shifting light in a crown of gold petals.'],

  'first-music':['Tuning Fork Thyme','Two silver tips hum together when a new note takes root.'],
  'tier-music-0':['Metronome Sunflower','Its vinyl heart keeps time while eighth notes drift away like pollen.'],
  'tier-music-1':['Treble Bellflower','Brass bells hang from a curved staff and ring in the morning air.'],
  'tier-music-2':['Chord Progression Clover','Three heart-shaped leaves light up together like the notes of a chord.'],
  'tier-music-3':['Rhythm Reed','Marimba stalks of different lengths trade short rhythms with the rain.'],
  'master-music':['Crescendo Conch','Its curled trumpet amplifies the quietest whispers from the soil.'],
  'boss-music':['Golden Lyre Willow','The longest branch bends into a harp strung with filaments of sunlight.'],

  'first-software':['Cursor Cress','A little caret blinks at the end of the newest leaf.'],
  'tier-software-0':['Blueprint Bamboo','Each joint holds a tiny plan for the next pair of grid-lined leaves.'],
  'tier-software-1':['Git-Branch Wisteria','Forks in its trailing vines reunite beneath clusters of violet blossoms.'],
  'tier-software-2':['Compiler Cedar','Paired brackets hold the needles in neat, nested layers.'],
  'tier-software-3':['Query Quillwort','Indexed crystal shoots point directly to the droplet you ask for.'],
  'master-software':['Stack Pagoda Pine','Each new tier rests on the one below until its work is done.'],
  'boss-software':['Golden Keystone Ivy','Two vines meet at a golden keystone that holds their arch together.'],

  'first-game':['Spawnpoint Puff','A bright little pennant marks where every new adventure begins.'],
  'tier-game-0':['Nebula Orchid','Spotted indigo wings cradle a small orbit of pixel stars.'],
  'tier-game-1':['Gravity Mushroom','Its cap hovers above the stem in a pocket of upside-down gravity.'],
  'tier-game-2':['Hitbox Hedgerow','Fine wire edges trace the exact corners of its angular crown.'],
  'tier-game-3':['Shader Succulent','Prismatic leaves change sheen as their surfaces turn toward the sky.'],
  'master-game':['Pendulum Passionflower','A weighted seed swings under an arch of speckled petals.'],
  'boss-game':['Golden Trophy Snapdragon','A winged golden bloom holds a star won in the final arena.'],

  'first-cloud':['Drizzle Dropwort','A tiny cloud catches rising mist and returns it to a waiting leaf.'],
  'tier-cloud-0':['Cumulus Lotus','Turbine petals keep this white lotus afloat on a cushion of mist.'],
  'tier-cloud-1':['Container Carnation','Its ruffled crates carry the same little nursery wherever they travel.'],
  'tier-cloud-2':['Pipeline Palm','Nectar moves along its conveyor fronds in a precise sequence.'],
  'tier-cloud-3':['Terraform Thistle','A blueprint in the root repeats itself in every crystal cluster.'],
  'master-cloud':['Nimbus Windmill','A ring of wind vanes shares the work of lifting the tallest cloud.'],
  'boss-cloud':['Golden Skyport Mimosa','Gold balloon blossoms rise together above a launch platform.'],

  'phoenix-0':['Moonwire Lantern Vine','The first streetlights of the rebuilt city shine through a cable of vines.'],
  'phoenix-1':['Midnight Ward Iris','A luminous iris seals the night gate with a ring of protective petals.'],
  'phoenix-2':['Starlift Aerophyte','Three luminous seed platforms carry the city’s services back into the clouds.'],
  'phoenix-3':['Aurora Whisper Willow','Wisps of light listen for questions from the city’s residents.'],
  'phoenix-4':['Lunar Mint Moneyplant','A crescent of silver leaves shelters the first coins of the new market.'],
  'phoenix-5':['Phoenix Ember-Tree','Golden towers rise from the ashes beneath wings of blue fire.']
}
function seed(id,source,kind){
  const [name,lore]=plants[id]
  const tag=disciplines[kind||id.split('-')[1]]||({
    welcome:'Garden','badge-bolt':'First steps','badge-flame':'Streak',
    'badge-map':'Exploration','badge-trophy':'All disciplines','speed-clock':'Speed'
  })[id]
  return {id,name,lore,tag,source}
}
export const trackSeed=path=>seed('first-'+path.id,path.title+' · First lesson')
export const speedSeed=()=>seed('speed-clock','First timed XP bonus')
export function gardenSeeds(c,tracks,phases){
  const seeds=[seed('welcome','Welcome gift')]
  for(const path of c.data.paths)if(path.nodes.some(c.done))seeds.push(trackSeed(path))
  for(const b of c.collection())if(b.earned)seeds.push(b.seed)
  if(Object.values(c.p().speed||{}).some(v=>v>0))seeds.push(speedSeed())
  tracks.forEach((id,i)=>{
    if(c.j.get('boss.'+i))seeds.push(seed('boss-'+id,'Capstone · '+c.data.paths.find(p=>p.id===id).title))
  })
  for(const {index,title,kind} of phases)seeds.push(seed('phoenix-'+index,'Project Phoenix · '+title,kind))
  return seeds
}
