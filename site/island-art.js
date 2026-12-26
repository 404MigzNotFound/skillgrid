const districts={
  software:[['traffic bridge',24,49],['cache warehouse',40,23],['database silos',78,52],['API booth',50,75]],
  game:[['catapult',22,50],['sprite forge',36,23],['pendulum',79,30],['obstacle arena',52,67]],
  cloud:[['container dock',20,42],['server pods',53,20],['scaling turbine',80,30],['dispatch',51,69]]
}
export function islandArt(id,tier){
  if(id in districts)return './'+id+(id==='cloud'&&tier===3?'-3':'')+'.webp'
  return (id==='music'?'./':'./islands/')+id+(tier?'-'+tier:'')+'.webp'
}
// The map uses the same four industrial landmarks as the lesson artwork.
export function industrialSpots(id,tier){
  return id==='cloud'&&tier===3?[['warehouse',26,42],['server pods',33,21],['turbine',86,24],['container crane',61,35]]:districts[id]
}


// Each specimen is drawn around its root at (0, 0). The soil line and
// perspective stay fixed when the same art is enlarged in the field guide.
const ink='#1D3A3F',cream='#F7F3E8',mint='#a4e1bf',ice='#a6dddf',gold='#e8b74f'
const pine='#316753',grass='#96b761',blue='#42769f',rose='#d87573',lilac='#ac97c8'
const path=(d,fill,stroke='#1d3a3f33',w=.82)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const line=(d,color=ink,w=2.5)=>path(d,'none',color,w)
const oval=(x,y,a,b,fill,stroke='#1d3a3f29',w=.8)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const dot=(x,y,r,color,edge='#38203536')=>oval(x,y,r,r,color,edge)
const box=(x,y,w,h,color,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const at=(x,y,art,a=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${art}</g>`
const layer=(name,art)=>`<g class="${name}">${art}</g>`
const slope=Math.tan(Math.PI/6)
const polygon=(pts,color,edge='none',weight=.85)=>path('M'+pts.map(p=>p.join(' ')).join('L')+'Z',color,edge,weight)
const shifted=(pts,dy,dx=0)=>pts.map(([x,y])=>[x+dx,y+dy])
const rim=(pts,depth,left,right)=>pts.map(([x,y],i)=>{
 const [u,v]=pts[(i+1)%pts.length]
 if(u>=x)return ''
 return polygon([[x,y-.6],[x,y+depth],[u,v+depth],[u,v-.6]],v>y?right:left)
}).join('')
const diamond=(x,y,r)=>[[x,y-r*slope],[x+r,y],[x,y+r*slope],[x-r,y]]
const slab=(pts,d,top,left,right,edge)=>rim(pts,d,left,right)+polygon(pts,top,edge)
const motion=(type,art,delay=0)=>delay?
  `<g class="petal-${type}" style="animation-delay:calc(var(--phase) - ${delay}s)">${art}</g>`:
  layer('petal-'+type,art)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const mirror=art=>art+'<g transform="scale(-1 1)">'+art+'</g>'
const radial=(n,art,offset=0)=>repeat(n,i=>at(0,0,art,offset+360*i/n))
const leaf=(x,y,a,size,color=grass)=>at(x,y,
 path('M0 0L-9-9-11-20-6-29 3-36 10-23 10-12Z',color,'#2448326b',.9)+
 path('M0 0L-1-15 3-36 10-23 10-12Z','#123e5052','none')+
 path('M-11-20L-6-29 3-36-1-16Z','#fff99c50','none')+
 line('M0-2L-1-15 2-30M-1-15L-7-20','#f8efadad',1.1),a,size)
const spear=(x,y,a,size,color)=>at(x,y,path('M0 0Q-7-6-9-15L0-37 8-16Q7-7 0 0',color)+
 path('M0 0V-35L7-16Z','#3618513d','none')+line('M-6-16L-1-32','#fff4d8a5',1.5),a,size)
const shine=(x,y,r,color)=>at(x,y,path('M-9-3L-3-9H4L10-2 8 5 2 9-6 7-10 2Z',color)+
 path('M-8-3L-3-8H3L0-2-6 1Z','#fff9b99c','none')+path('M-6 7L3 2 9-2 8 5 2 9Z','#2b354b47','none'),0,r*.1)
const light=(x,y,r=4,color=mint)=>motion('light',shine(x,y,r,color),Math.abs(x)*.09)
const star=(x,y,s=1,color=gold)=>at(x,y,path('M0-10L3-3 9 0 3 3 0 10-3 3-9 0-3-3Z',color,'#fffbcb',1.3),0,s)
const coin=(x,y)=>shine(x,y,8,gold)+line(`M${x} ${y-4}v8`,'#b76c22',2.6)
const flower=(x,y,n,color,r=1)=>at(x,y,radial(n,oval(0,-9,5,8,color))+dot(0,0,6,gold),0,r)
const pixel=path('M-3-8H3V-3H8V3H3V8H-3V3H-8V-3H-3Z',gold)
const crown=path('M-14 0L-18-17-7-10 0-23 7-10 18-17 14 0Z',gold)+line('M-12-4H12','#fff4a5')+shine(0,-9,3,rose)
const halo=(x,y,w)=>oval(x,y,w,w*.28,'none',gold,3)
// Leaves are folded along their veins. The same lit, middle and shaded
// planes describe the woody crowns, flower heads and smaller seed pods.
const jade='#4E856B',sage='#7FA89E',fern='#6FA384',clayRed='#C96A42'
const coral='#df7956',ochre='#cc8d36',violet='#7665a5'
const facet=(x,y,r,color,aspect=.7)=>at(x,y,
  `<g transform="scale(1 ${aspect})">`+
  path('M-10-1L-5-9 4-10 10-3 8 6 0 10-8 6Z',color)+
  path('M-10-1L-5-9 4-10 10-3 0 0Z','#fff3c34a','none')+
  path('M0 0L10-3 8 6 0 10Z','#17384356','none')+
  path('M-10-1L0 0V10L-8 6Z','#2543391a','none')+'</g>',0,r/10)
const spray=(n,a,spread,size,color)=>repeat(n,i=>leaf(0,-4,a+(i-(n-1)/2)*spread,
  size*(1-.09*Math.abs(i-(n-1)/2)),color[i%color.length]))
const crownWood=d=>line(d,'#674e3d',8)+line(d,'#aa7951',6)+line(d,'#d2a173',1.5)
const branch=d=>line(d,'#315e4f',4.4)+line(d,fern,2)
const bud=(x,y,color,s=1)=>at(x,y,
  path('M0 0L-7-7-5-17 1-22 8-14 6-5Z',color)+
  path('M0 0L1-22 8-14 6-5Z','#24355547','none')+
  path('M-5-17L1-22 0-11-6-7Z','#fff3cb64','none')+
  path('M0 1L-11-10 0-5 10-12Z',jade),0,s)
const rosette=(n,color,inner,s=1)=>at(0,0,
  radial(n,leaf(0,-1,0,.94,color))+
  radial(n,leaf(0,0,0,.62,inner),180/n)+facet(0,0,8,gold,1),0,s)
const petalHead=(x,y,n,color,inner,s=1)=>at(x,y,rosette(n,color,inner,s))
const cluster=(x,y,color,s=1)=>at(x,y,facet(-10,0,13,color)+facet(10,-3,14,color)+
  facet(-3,-11,15,color)+facet(0,0,15,color),0,s)
const column=(x,y,width,height,color)=>at(x,y,
  box(-width/2,-height,width,height,color,1)+
  path(`M0 0l${width/2} -2v${-height}l${-width/2} 2Z`,'#1d3a3f52','none')+
  path(`M0 0l${-width/2} -2v${-height}l${width/2} 2Z`,'#f7f3e822','none')+
  polygon(diamond(0,-height-2,width*.5),color)+polygon(diamond(0,-height-2,width*.5),'#fff2c553'))
const torch=path('M0 0L-19-12-22-36-11-28-3-61 11-43 13-29 23-38 18-12Z',clayRed)+
  path('M0 0L-12-17 1-45 4-26 13-20Z','#ee9c46')+path('M0 0L-6-13 4-26 7-11Z',gold)
const pendant=path('M0-14L14-9 13 4 0 18-13 4-14-9Z','#3a746b')+
  path('M0-14L14-9 13 4 0 18Z','#255459')+
  line('M-9-5L0-9 9-5M-5 1L-1 5 7-3','#ecce86',1.9)
const padlock=line('M-4-2V-6Q0-13 4-6V-2','#956636',3)+line('M-4-2V-6Q0-13 4-6V-2','#ffdc87',1.7)+
  column(0,6,14,8,'#eeb855')+line('M0 0V3',ink,1.4)
const keyhole=dot(0,-2,2.9,ink)+path('M-1-1L-2 4 2 4 1-1Z',ink,'none')
const nimbus=cluster(0,0,'#ebf5e7',.95)+facet(-22,2,13,'#e4f3e9')+facet(20,3,14,'#f9f5db')
const pad=(x,y,color)=>at(x,y,path('M-27 0L-14-11 10-12 27-4 27 4 10 11-9 10-1 1-20 7Z',color)+
  path('M-27 0L-14-11 10-12 27-4 0 0Z','#fffad843','none')+line('M0 0L18-7M0 0L12 6M0 0L-12-9','#fff7bc80',1))
const stolon=(x,y,angle)=>at(x,y,branch('M0 0Q-8-35 0-61')+
  repeat(5,k=>mirror(leaf(-3,-6-10*k,55,.49-k*.037,k%2?fern:jade))),angle)
const seedpod=(x,y,a,s=1)=>at(x,y,path('M0 0L-13-11-14-33 1-56 4-40 12-25 9-10Z','#437e55')+
  path('M1-3L-8-16-10-30 0-48 7-26 7-16Z','#295944')+
  repeat(3,i=>facet(-1,-14-10*i,6.1,'#c7d86e',1))+
  line('M0-2L9-13 10-25 1-50','#97bb54',3),a,s)
const aster=(x,y,color,s=1)=>at(x,y,
  petalHead(0,0,6,color,'#f1db94',.37)+facet(0,0,3.6,ochre,1),0,s)
const designs={
 welcome:()=>branch('M0-1Q-19-32 5-62C21-84 43-70 32-57Q22-48 21-62')+
   leaf(-5,-25,-59,1.08,jade)+leaf(2,-34,62,1.06,grass)+
   motion('bow',seedpod(-1,-33,-39,.98))+leaf(4,-57,42,.73,fern)+
   motion('twinkle',aster(31,-53,cream,.79)+star(16,-83,.45)),
 'badge-bolt':()=>spray(5,0,28,1.45,[jade,sage])+branch('M0-3L-7-42 2-73')+
   motion('unfold',mirror(leaf(0,-24,33,1.6,violet))+leaf(0,-18,-5,1.97,lilac))+
   motion('spark',path('M7-82L-10-49H1L-5-31 14-57H4Z',gold)),
 'badge-flame':()=>spray(6,1,23,1.68,[pine,fern])+motion('flame',at(0,-18,torch,0,1.05))+
   mirror(bud(29,-19,coral,.78)+light(26,-46,2.3,gold)),
 'badge-map':()=>branch('M0-4L-2-55')+mirror(leaf(0,-12,60,1,fern))+
   at(0,-53,radial(4,spear(0,0,0,1.05,rose))+radial(4,leaf(0,0,0,.8,cream),45)+
   facet(0,0,14,'#437681',1)+motion('compass',path('M0-21L5 0 0 19-5 0Z',gold)+dot(0,0,3,cream))),
 'badge-trophy':()=>crownWood('M-2-2L4-32-7-58M1-23L-24-43M0-41L28-49')+
   cluster(-24,-42,jade,.91)+cluster(25,-49,ochre,.9)+cluster(-7,-67,fern,1.15)+
   motion('drift',at(25,-76,nimbus,0,.46))+aster(-27,-56,cream,.5),
 'speed-clock':()=>spray(5,-4,32,1.6,[jade,fern])+at(0,-47,
   radial(12,spear(0,0,0,1,'#8ab65b'))+facet(0,0,24,cream,1)+radial(12,line('M0-16V-20',ink,1.7))+
   motion('tick',line('M0-16V0L11 6',clayRed,2.3))+facet(0,0,3,ochre)),
 'first-cyber':()=>spray(4,0,34,1.84,[pine,jade])+leaf(-3,-18,10,1.84,'#42687a')+
   motion('peek',at(3,-47,padlock,0,1.4))+mirror(bud(25,-14,fern,.7)),
 'tier-cyber-0':()=>branch('M0 0L-7-33 1-52')+mirror(leaf(0,-9,61,1.23,pine))+
   path('M-38-50L-14-41 15-43 37-52 24-34 0-24-26-34Z','#287058')+
   path('M-34-48L-11-59 33-52 20-37-5-32Z','#602f40')+
   path('M-30-43L-20-50-16-38-7-47 0-35 9-46 16-39 24-49 27-43 6-30-15-35Z',mint)+
   motion('snap',path('M-41-53L-30-73-17-69-6-87 11-78 25-80 39-56 12-49-11-48Z','#328963')+
     path('M-41-53L-6-87-12-52Z','#6fa384')+path('M-12-52L11-78 39-56Z','#236f59')+
     path('M-32-54L-23-44-18-53-9-42-3-52 5-42 13-54 20-46 28-55Z','#93e4b6')+
     at(-1,-70,padlock)) +mirror(at(26,-20,pendant,32,.63)),
 'tier-cyber-1':()=>branch('M0 0L-32-43-21-72M-7-18L26-42 37-62M0-11L3-72')+
   repeat(5,i=>leaf((i-2)*12,-20-i%3*10,i%2?47:-47,.95,jade))+
   [[-28,-51],[3,-71],[29,-43]].map(([x,y],i)=>at(x,y,motion('chime',
     rosette(6,clayRed,rose,.52)+facet(0,0,7,cream,1)+keyhole,i*.45))).join(''),
 'tier-cyber-2':()=>spray(5,0,30,1.47,[pine,'#52678b'])+
   branch('M1 0L-4-58 6-80M-2-25L-28-54M0-15L30-48')+
   [[-27,-54],[3,-67],[29,-44]].map(([x,y],i)=>at(x,y,facet(0,0,14,'#544884',1)+
     motion('scan',line('M-6-4L0-7 6-4 6 4 0 7-6 4Z',mint,1.2)+light(0,0,2.6),i*.66))).join(''),
 'tier-cyber-3':()=>crownWood('M0 0L10-23-7-41 1-64M-6-37L-26-47M2-29L29-46')+
   cluster(-23,-47,pine,1.03)+cluster(25,-54,jade,.93)+cluster(-4,-69,fern,1.08)+
   motion('guard',at(1,-40,pendant,0,.87))+at(2,-22,pendant,0,.58),
 'master-cyber':()=>repeat(9,i=>spear(0,-6,i*16-64,1.2+i%2*.74,i%2?'#45908c':'#355d6b'))+
   motion('flash',spear(0,-19,0,1.89,coral))+mirror(spear(0,-9,40,1.16,mint)),
 'boss-cyber':()=>mirror(stolon(0,-9,26)+repeat(4,i=>leaf(10+i*6,-14-i*12,64,.6,i%2?gold:ochre)))+
   motion('hover',at(0,-55,pendant,0,1.34)+at(0,-67,crown,0,.51)),
 'first-net':()=>stolon(0,-4,-33)+stolon(3,-1,29)+branch('M-3-7Q-32-45-9-62Q12-84 6-41')+
   motion('link',at(-9,-51,oval(0,0,17,8,'none',ice,3),-43)+at(8,-51,oval(0,0,17,8,'none',ochre,3),-43)),
 'tier-net-0':()=>repeat(7,i=>at(0,-7,line('M0 0Q-8-41 0-74','#335b82',3.6)+
   repeat(5,k=>mirror(leaf(-3,-8-k*12,55,.55-k*.055,k%2?'#4b93ae':'#416bb4')))+
   line('M-2-5Q-7-41 0-73',ice,1.12)+motion('fiber',facet(-2,-11,3.3,cream,1),i*.41)+
   light(0,-74,3.4,ice),i*19-57,1.1-Math.abs(3-i)*.12)),
 'tier-net-1':()=>branch('M0-3L-26-41M0-5L22-54')+leaf(-1,-23,-8,1.8,pine)+
   [-1,1].map(i=>at(i*22,-13,path('M0 0L-12-12-10-34-17-44H17L10-34 13-14Z','#569eaf')+
     path('M0 0L-3-34 13-41 10-33 13-14Z','#28607c')+oval(0,-43,17,6,ice)+oval(0,-43,13,4,'#31556a')+
     leaf(-11,-45,-43,.59,sage)+motion('packet',box(-6,-18,10,6,gold),i*.6),i*15,1+i*.1)).join(''),
 'tier-net-2':()=>crownWood('M-9 0L-13-17 4-59M10 0L17-22-8-53')+
   repeat(5,i=>line(`M${i*16-32}-55l${i%2?6:-5} 21v23l5 6`,'#9a714b',2.4))+
   cluster(-24,-49,jade,.96)+cluster(20,-52,fern,1.13)+cluster(-5,-66,pine,1.03)+
   motion('signal',line('M-33-55L-9-72 24-65 35-55',ice,1.3)+light(-33,-55)+light(-9,-72)+light(24,-65)),
 'tier-net-3':()=>repeat(5,i=>at(i*13-26,-6,column(0,0,5,62,ink)+column(0,-28,11,29,blue)+
   light(0,-67,3,i%2?gold:mint)+motion('blink',box(-3,-43,5,7,ice),.5*i),i*10-20,[.73,.99,1.22,.88,.64][i]))+
   mirror(leaf(0,-7,63,.98,jade)),
 'master-net':()=>branch('M0 0L-40-44 0-83 40-44Z M-21-23L19-64M-20-64L21-23M-38-44H38M0-80V0')+
   repeat(6,i=>at(0,-44,leaf(0,-15,0,.7,jade)+light(0,-26),i*60))+
   motion('relay',at(0,-44,radial(4,box(-4,-34,7,7,ice)),45)),
 'boss-net':()=>repeat(3,i=>at(0,-10-i*17,spray(5,0,27,1.17,[jade,pine,fern]),0,1-i*.16))+
   column(0,-62,18,12,gold)+bud(0,-72,cream,.96)+motion('beam',path('M0-68L43-82V-54Z','#ffed7955','none'))+
   light(0,-68,4,gold)+mirror(leaf(0,-5,62,.94,gold)),
 'first-trade':()=>branch('M0-3L-3-40 5-61')+mirror(leaf(0,-14,63,1.25,fern)+
   leaf(1,-29,42,1.13,'#a8bd65')+leaf(0,-47,48,.84,grass))+motion('balance',coin(3,-71)),
 'tier-trade-0':()=>column(0,-1,23,64,ochre)+path('M-8-15L-33-22-39-31V-47H-24V-36L-8-32Z','#e2a447')+
   path('M8-10L32-14 39-21V-44H24V-29L8-24Z','#b36f31')+
   line('M-6-12V-61M1-10V-62M7-12V-62','#f3d58a',1.4)+line('M-31-26V-67M31-18V-74',ink,2)+
   column(-31,-36,16,17,'#c95448')+column(31,-30,16,31,'#328563')+
   motion('market',aster(0,-76,gold,.94)+facet(-31,-64,4,rose,1))+facet(31,-72,5,mint,1),
 'tier-trade-1':()=>motion('tide',pad(-15,-13,'#bc9d44')+pad(18,-22,'#85a35f'))+
   at(0,-21,spray(7,0,21,1.64,[gold,ochre,'#f6dc8a']))+mirror(leaf(0,-24,67,.92,cream))+facet(0,-31,9,ochre),
 'tier-trade-2':()=>mirror(spear(0,-5,65,1.1,pine)+spear(0,-6,34,1.45,grass))+
   motion('level',line('M-30-48H30','#735936',2)+mirror(spear(13,-12,16,1.86,fern)+oval(27,-56,15,5,ochre)+coin(27,-67))),
 'tier-trade-3':()=>mirror(leaf(0,-14,63,1.4,pine))+motion('ripen',facet(0,-46,29,'#ce5876',1.12)+
   spray(3,0,29,.8,[fern,pine])+at(0,-60,spray(3,0,42,.82,[jade,fern]))+
   repeat(5,i=>at([0,-14,15,-7,10][i],[-64,-50,-55,-36,-38][i],coin(0,0),0,.58))+
   mirror(leaf(12,-26,44,1.04,grass))),
 'master-trade':()=>leaf(0,-11,-59,1.5,grass)+leaf(0,-19,42,1.35,pine)+at(0,-58,spray(4,0,24,.62,[coral,rose]))+
   facet(0,-45,30,clayRed,1)+path('M-19-60L4-48-7-18 17-22 28-50 12-69Z',cream)+
   repeat(6,i=>light([2,12,9,19,8,13][i],[-56,-54,-42,-43,-29,-33][i],4,i%2?coral:ochre)),
 'boss-trade':()=>mirror(leaf(0,-9,56,1.42,gold)+leaf(0,-8,31,1.67,ochre))+
   motion('wheat',line('M0-5Q-12-38 7-87','#875929',3)+repeat(9,i=>leaf(-2,-18-i*7,i%2?-36:46,.62,i%2?gold:'#ebd193')))+
   at(0,-27,coin(0,0),0,1.16),
 'first-ai':()=>leaf(-4,-9,-55,1,pine)+branch('M0 0L7-41')+
   at(3,-49,rosette(5,lilac,violet,1.08)+motion('pattern',radial(5,spear(0,0,0,.51,'#624c83')))+facet(0,0,7,cream)),
 'tier-ai-0':()=>crownWood('M-5-1L8-20 7-30-8-44 4-68M5-30L28-46M3-33L-31-46')+
   [[-26,-47],[23,-43],[1,-68]].map(([x,y],i)=>at(x,y,cluster(0,0,i===0?clayRed:coral,.95)+
     line('M-16-3L0-14 15-5-16-3',cream,1.1)+motion('fire',light(-16,-3,3.3,gold)+light(1,-13,3.7,mint)+light(14,-4,3,cream),i*.58))).join(''),
 'tier-ai-1':()=>mirror(leaf(0,-7,51,1.48,sage))+branch('M0-3V-44')+
   motion('fold',path('M0-22L-30-45-27-80-13-67 2-86 17-67 34-80 27-42Z','#c585af')+
    path('M-30-45L-13-67 17-67 27-42 0-22Z','#9467af')+path('M-13-67L4-43 17-67Z','#eed1d7')+
    path('M4-43L27-42 0-22Z','#655581')+line('M-28-45L4-43 27-42M4-43L0-24',cream,1.1)),
 'tier-ai-2':()=>branch('M0-2Q18-32-5-51')+motion('fan',path('M-2-26L-45-51-42-63H-35V-71H-24V-80H-9L-3-60 4-84H19V-78H31V-69H40V-55Z',gold)+
   path('M-2-26L4-84 20-77 31-69 40-55Z',ochre)+
   repeat(7,i=>at(-1,-27,line('M0-3L0-46','#fce8ad',1.6),i*17-51)))+leaf(1,-8,66,.88,pine),
 'tier-ai-3':()=>crownWood('M0 0V-70M0-28L-26-42V-54M0-35L28-47V-59')+
   [[-28,-51],[0,-70],[29,-54]].map(([x,y],i)=>at(x,y,motion('listen',rosette(4,violet,lilac,.58)+facet(0,0,6,ice),i*.42))).join('')+
   line('M-28-51L0-70 29-54-28-51',cream,1),
 'master-ai':()=>mirror(leaf(0,-7,55,1.52,fern))+line('M0-7Q44-26 27-59',pine,6)+
   motion('coil',at(0,-53,repeat(11,i=>leaf(Math.cos(i*.7)*(33-i*2),Math.sin(i*.7)*(33-i*2),i*40,.55,i%2?violet:lilac))+facet(0,4,8,gold))),
 'boss-ai':()=>at(0,-48,rosette(7,gold,ochre,1.12)+
   path('M-27 0L0-15 27 0 0 15Z',cream)+motion('oracle',facet(0,0,10,violet,1)))+spray(3,0,57,.81,[jade,gold]),
 'first-music':()=>mirror(leaf(0,-5,65,1.2,fern))+column(0,0,7,37,jade)+
   motion('tune',mirror(spear(4,-28,19,1.53,'#537688')+spear(4,-28,19,1.07,sage))+light(0,-62,6,gold)),
 'tier-music-0':()=>mirror(leaf(0,-9,53,1.1,grass))+branch('M0-2V-45')+
   motion('beat',at(0,-53,radial(14,leaf(0,-8,0,.91,ochre),12)+radial(14,leaf(0,-10,0,.79,gold))+
     facet(0,0,22,'#4b4239',1)+dot(0,0,16,'none','#ac956a')+dot(0,0,12,'none','#977950')+
     facet(0,0,6,gold,1)+motion('pendulum',line('M0 8V28',gold,2.3)+facet(0,29,4,clayRed))))+
   motion('notes',at(37,-70,musicNote)),
 'tier-music-1':()=>branch('M1-1Q-6-85 25-76Q36-77 34-59M-1-27Q-19-88-32-54')+
   [[-31,-45],[31,-54],[2,-33]].map(([x,y],i)=>at(x,y,motion('bell',path('M-7-12H7L11 6 18 12H-18L-11 6Z',gold)+
     path('M1-12L6 12H18L11 6 7-12Z',ochre)+oval(0,12,18,5,'#a16536')+facet(0,15,4,cream),i*.5),i===1?-18:12)).join('')+leaf(0,-5,62,.97),
 'tier-music-2':()=>branch('M0 0Q-16-30 0-47')+at(0,-45,repeat(3,i=>at(0,0,motion('chord',
   path('M0 0L-17-18-12-31 0-26 14-31 20-17Z',fern)+path('M0 0L0-26 14-31 20-17Z',jade)+
   line('M0-2V-19',mint,1.5),i*.74),i*120,1.25))+facet(0,0,6,gold))+leaf(-4,-14,-71,.92),
 'tier-music-3':()=>repeat(6,i=>at(i*12-30,-9,column(0,0,10,62,i%2?ochre:clayRed)+facet(0,-55,1.8,ink)+
   motion('drum',facet(0,-66,5.5,cream),i*.18),0,.58+i*.1))+
   line('M-34-33H33M-34-20H33',pine,3)+mirror(leaf(0,-4,68,1,fern)),
 'master-music':()=>spray(5,0,22,1.46,[pine,fern])+path('M-8-9L-39-43-25-74 6-69 16-40 36-76 44-49 8-8Z',coral)+
   line('M20-51L-6-65-25-50-11-34 4-43-7-51',cream,3)+motion('echo',at(33,-65,facet(0,0,12,gold,1.84)+oval(2,0,6,18,'#893f35'),-22)),
 'boss-music':()=>mirror(stolon(0,-7,25)+leaf(1,-14,55,1.18,gold))+line('M-29-62H29',ochre,5)+
   repeat(7,i=>motion('harp',line(`M${i*6-18}-60v30`,i%2?gold:cream,1.8),i*.12)),
 'first-software':()=>mirror(leaf(0,-6,66,1.26,fern))+leaf(-4,-16,-18,1.82,blue)+
   path('M-17-34L-23-81 18-49 2-48 15-31 2-25-11-43Z','#6dc1c4')+
   path('M-23-81L2-48 15-31 2-25Z','#417d91')+motion('type',box(18,-38,18,4,cream)),
 'tier-software-0':()=>[-1,1,0].map(i=>at(i*7,-5,column(0,0,12,74,i?'#477b8e':'#57b5ba')+
   repeat(3,n=>column(0,-19-22*n,16,3,ice))+
   at(0,-48,path('M0 0L-26-10-32-34-5-24Z','#367691')+line('M-9-3L-15-27M-17-8L-24-30M-2-10L-28-20M-4-18L-30-27',ice,1.3),0,.76)+
   motion('bracket',line('M15-44H22V-28H15M-15-44H-22V-28H-15',mint,2),i*.5),i*24,i?.8:1)).join(''),
 'tier-software-1':()=>crownWood('M-1 0V-71M1-33L-31-64V-76M0-46L29-72')+
   [[-31,-70],[0,-72],[28,-68]].map(([x,y],i)=>at(x,y,leaf(0,0,72,.66)+
     motion('trail',line('M0 0V37',pine,2)+repeat(5,k=>facet(k%2?4:-4,7+k*7,9-k*1.4,k%2?violet:lilac,1.14)),i*.73)+light(0,0,3,mint))).join(''),
 'tier-software-2':()=>crownWood('M0 0V-57')+repeat(3,i=>at(0,-13-20*i,path('M-42 0L-22-19-31-17 0-43 31-17 22-19 42 0 0 9Z',[pine,jade,fern][i])+
   path('M0-43L31-17 22-19 42 0 0 9Z','#1d3a3f52')+motion('indent',mirror(line('M12-25L20-17 12-11',cream,2)),i*.6),0,1-i*.16)),
 'tier-software-3':()=>repeat(7,i=>at(0,-8,spear(0,0,0,1.75,i%2?blue:'#5ab2af')+
   repeat(i%3+1,k=>line(`M-4 ${-37+k*6}h8`,cream,1.5))+
   motion('lookup',box(-3,-66,6,6,gold),i*.33),i*19-57,[.72,.85,1,1.2,.89,.8,.7][i])),
 'master-software':()=>crownWood('M0 0V-71')+repeat(4,i=>at(0,-18-i*18,motion('stack',
   slab(diamond(0,0,32),6,fern,jade,pine)+line('M-18 0H18',mint,1.7)),0,1-i*.14)),
 'boss-software':()=>mirror(stolon(10,-7,9)+spear(9,0,17,1.69,ochre))+
   motion('keystone',bud(0,-54,gold,1.61)+aster(0,-62,cream,.61)),
 'first-game':()=>cluster(0,-25,lilac)+column(-5,-25,4,56,jade)+
   motion('flag',path('M-4-84L32-72-4-56Z',clayRed)+star(6,-72,.52))+mirror(leaf(0,-7,66,.96)),
 'tier-game-0':()=>branch('M0 0V-50')+mirror(leaf(0,-12,67,1.03,'#537d98'))+
   at(0,-50,radial(5,path('M0 0L-15-12-13-29-1-39 11-34 17-20Z',violet)+
     path('M0 0L-1-39 11-34 17-20Z','#594d91')+facet(-3,-29,3,lilac)+dot(-8,-21,1.8,ice)+dot(7,-15,1.4,cream))+
     radial(5,leaf(0,0,0,.58,lilac),36)+facet(0,0,7,gold)+motion('orbit',radial(3,at(0,-42,pixel,0,.4)))),
 'tier-game-1':()=>column(0,-2,17,29,'#ead6ae')+halo(0,-31,20)+
   motion('gravity',path('M-42-49L-26-73-4-85 17-81 39-52 9-43Z',violet)+
     path('M-42-49L-4-85 9-43Z',lilac)+oval(0,-49,40,9,'#e4bfcd')+
     line('M-20-50H20',ice,2)+facet(-16,-67,6,cream)+facet(13,-67,5,rose)+facet(0,-62,3,ice)),
 'tier-game-2':()=>crownWood('M0-1V-48')+[[-23,-27],[20,-37],[0,-61]].map(([x,y],i)=>at(x,y,
   slab(diamond(0,-10,20),20,grass,jade,pine)+motion('outline',line('M-19-11L0 0 19-11M0 0V18M-19 8L0-2 19 8',mint,1.4),i*.5))).join(''),
 'tier-game-3':()=>at(0,-44,rosette(8,blue,sage,1.29)+motion('prism',radial(6,spear(0,0,0,.6,lilac))+facet(0,0,7,ice))),
 'master-game':()=>branch('M-35-4Q-48-91 0-78Q41-86 34-4')+
   repeat(7,i=>at(0,-44,aster(0,-35,rose,.51),i*25-75))+
   motion('swing',line('M0-73V-28',ink,2)+facet(0,-28,10,blue,1)),
 'boss-game':()=>mirror(leaf(10,-26,42,1.36,gold)+leaf(6,-20,66,1.06,ochre))+
   bud(0,-9,ochre,2.98)+motion('victory',at(0,-59,pixel,0,1.09)),
 'first-cloud':()=>motion('rain',mirror(facet(14,-40,3.2,ice,1.6)))+
   at(0,-58,nimbus)+mirror(leaf(0,-8,51,1.26,fern))+pad(0,-13,jade),
 'tier-cloud-0':()=>motion('mist',at(0,-20,nimbus,0,1.25))+pad(0,-25,'#3d9b90')+
   at(0,-29,spray(7,0,21,1.61,[cream,ice,'#def3ec']))+mirror(leaf(0,-25,66,1.26,'#dcefe3'))+
   at(0,-49,motion('turbine',radial(6,path('M0 0L-5-16 6-20 10-13Z','#6fb6bc')))+facet(0,0,6,gold,1)),
 'tier-cloud-1':()=>mirror(leaf(0,-5,60,1.28,pine))+[[0,-25],[-21,-45],[21,-45],[0,-68]].map(([x,y],i)=>at(x,y,
   motion('dock',slab(diamond(0,-6,19),15,i%2?sage:coral,i%2?blue:clayRed,i%2?'#36536c':'#984832')+
     line('M-12-2V9M-6 1V13M6 1V13M12-2V9',cream,1.3)+spray(3,0,35,.48,[coral,rose]),i*.48),i%2?9:-7)).join(''),
 'tier-cloud-2':()=>crownWood('M-6-1Q-16-33 4-63')+repeat(4,i=>line(`M-11 ${-13-i*10}h10`,gold,2))+
   at(3,-60,repeat(6,i=>at(0,0,path('M0 0L14-23 34-25 46-13 29-12 22-16 22-8Z',i%2?jade:fern)+
     line('M2-1L22-19 37-18',grass,1.3)+motion('convey',box(9,-16,5,5,cream),i*.28),i*60-35,[1,.99,.74,.93,.89,.68][i]))),
 'tier-cloud-3':()=>spray(6,0,27,1.26,[pine,jade])+repeat(5,i=>at(0,-26,spear(0,0,0,1.43,i%2?violet:ice)+
   motion('facet',star(0,-41,.4),i*.38),i*24-48)),
 'master-cloud':()=>branch('M0 0V-50')+at(0,-50,motion('wind',radial(4,leaf(0,-6,9,1.11,ice)))+
   facet(0,0,9,blue))+at(-18,-25,nimbus,0,.67),
 'boss-cloud':()=>branch('M0-5L-25-54M0-5L23-50M0-5V-73')+
   [-1,1,0].map((v,i)=>at(v*27,v?-49:-67,motion('float',facet(0,0,14,v?ochre:gold,1.36)+
     path('M0-16L5-2 1 17-5-2Z',cream)+box(-5,17,10,6,blue),i*.82))),
 'phoenix-0':()=>branch('M-34-5Q-37-83 0-54Q27-20 37-72')+
   spray(5,0,31,1.26,[blue,violet])+repeat(4,i=>at(-37+i*24,[-34,-62,-45,-53][i],
     motion('lantern',facet(0,12,8,ice,1.42)+light(0,12,3.4,cream),i*.5))),
 'phoenix-1':()=>mirror(spear(0,-15,20,2,'#495991')+leaf(0,-25,47,1.21,blue))+
   at(0,-47,rosette(6,violet,lilac,.96)+motion('iris',facet(0,0,13,ice)+star(0,0,.54))),
 'phoenix-2':()=>column(0,0,6,79,ice)+repeat(3,i=>at(0,-23-i*24,
   motion('lift',slab(diamond(0,0,32),6,'#7581ba','#575683','#384d81',ice)+facet(0,-6,5,ice),i*.75),0,1-i*.12)),
 'phoenix-3':()=>crownWood('M0-2Q-24-55 6-69')+repeat(7,i=>at(0,-68,motion('ribbon',
   path('M0 0L20-16 37-8 45 20 24-2Z',i%2?lilac:'#67b6bb')+light(45,20,3,ice),i*.46),i*22-33,i%2?.74:1)),
 'phoenix-4':()=>path('M15-84L-18-52-14-32 6-28 36-54 26-16-7-6-37-24-41-50-15-76Z','#8999cf',ice)+
   spray(4,0,34,1.06,[violet,blue])+motion('moon',at(10,-51,coin(0,0),0,1.45)+star(27,-64,.52)),
 'phoenix-5':()=>mirror(motion('wings',spray(4,48,11,2.22,[violet,blue,lilac])+
   path('M-39-61L-20-47-6-25Z',gold,'none')))+at(0,-25,torch)+
   repeat(3,i=>column(14*i-14,-5,12,i===1?35:23,gold)+line(`M${14*i-16}-12v-9`,cream,1.5))
}

// Nine ceramic profiles. Each achievement gets a distinct profile and trim
// pairing, including separate pots for the six night-blooming rewards.
// Width of the foot and the chamfer of the top lip by discipline.
const pots=[[25,14],[21,20],[26,18],[23,13],[19,19],[27,10],[20,9],[22,23],[24,16]]
const trims=[
 line('M-22 9Q0 27 22 9',cream,3),
 repeat(5,i=>dot(8*i-16,13+3*(i%2),2.3,cream,'none')),
 mirror(path('M-22 9L-8 13-14 19Z',cream,'none'))+dot(0,17,3,gold),
 mirror(line('M-25 8L-12 18-4 10',cream,3)),
 repeat(5,i=>line(`M${i*8-16} 11v8`,cream,3)),
 at(0,16,pixel,0,.56)+mirror(line('M9 14H24',cream,2)),
 mirror(oval(30,8,9,8,'none',gold,4))+star(0,15,.64),
 mirror(line('M-22 12Q-15 20-8 11',mint,3))+star(0,16,.6,ice)
]
const families=['cyber','net','trade','ai','music','software','game','cloud']
const bands=[pine,blue,ochre,coral,'#9a643f',jade,violet,sage,clayRed]
const specials=['welcome','badge-bolt','badge-flame','badge-map','badge-trophy','speed-clock']

// A pair of small markings sits on a folded bract at the stem, leaving
// the full crown and its discipline-specific silhouette visible.
function bract(tone,tilt){
 const eyes=mirror(oval(4,-2,1.3,2.1,ink,'none'))
 return at(0,-5,
   path('M-13-8L-2-12 12-7 8 1 1 5-9 2Z',tone)+
   path('M-13-8L-2-12 12-7 1-5Z','#f7f3e854','none')+
   path('M1-5L12-7 8 1 1 5Z','#1d3a3f21','none')+
   layer('face-content',layer('bot-blink',eyes))+
   layer('face-thirsty',mirror(line('M2-2L6-1',ink,1.4)))+
   layer('face-bug',eyes+mirror(line('M2-4L6-6',ink,1.1)))+
   layer('face-happy',mirror(line('M2-1Q4-5 6-1',ink,1.5))),tilt)
}
function planter(id){
 const [type,family,tier]=id.split('-'),rare=type==='boss',night=type==='phoenix'
 const profile=night?+family:families.includes(family)?families.indexOf(family):8
 const trim=night?7:rare?6:({first:0,tier:1+Number(tier),master:5})[type]??specials.indexOf(id)
 const band=night?ice:rare?gold:bands[profile]
 const [foot,cut]=pots[profile]
 const oct=(radius,y)=>[[-radius,y],[-cut*.48,y-radius*.4],[cut*.48,y-radius*.4],[radius,y],
    [radius*.77,y+radius*.25],[cut*.63,y+radius*.41],[-cut*.63,y+radius*.41],[-radius*.77,y+radius*.25]]
 const top=oct(33,-3),base=oct(foot,17)
 const pot=oval(1,22,foot+5,8,'#3f2e3240','none')+
   ['#884735','#a45037',clayRed,'#df8859','#eba376'].map((color,i)=>{
     const k=i+3,l=(k+1)%8
     return polygon([top[k],top[l],base[l],base[k]],color,'#934e392e',.8)
   }).join('')+
   at(0,6,trims[trim],0,.76)+
   slab(oct(37,-8),7,'#eda676',clayRed,'#af5939','#934d35')+
   rim(oct(37,-5),3,band,band)+
   polygon(oct(32,-8),'#814732','#f6c794',1.05)+
   polygon(oct(29,-7),'#5b3931')+
   oval(2,-6,20,8,'#2a252890','none')+
   repeat(9,i=>oval(-23+i*5.6,-5+Math.sin(i*4)*3.2,1.9,1.08,i%2?'#956148':'#bd8854','none'))
 return {pot,rare,night,profile,trim}
}
export function plantArt({id},stage){
 const {pot,rare,night,profile,trim}=planter(id)
 const tone=night?'#87b8bd':rare?'#dcb358':[fern,'#70a7b2','#b0bd76','#8eb18c',grass,sage,'#a3acb5',fern,grass][profile]
 const span=[.62,.77,.95,1][stage],lean=(profile*3+trim*5)%9-4
 const side=leaf(1,-7,66,stage===0?.69:.88,stage===3?gold:fern)+
   (stage>0?leaf(2,-8,42,stage===1?.63:1.07,jade):'')
 const leaves=layer('bot-foliage',layer('bot-leaf',side)+
   `<g transform="scale(-1 1)">${layer('bot-leaf bot-far',side)}</g>`)
 const shoots=stage===0?'':mirror(bud(20,-12,night?ice:rare?gold:bands[profile],stage===1?.62:.77))
 const crest=at(0,-6,designs[id](),lean,span)
 const award=rare||night?at(0,-6-93*span,crown,0,.52*span):''
 const radiance=stage===3?mirror(leaf(8,-12,53,1.07,gold)+
   motion('spark',star(39,-43,.47,night?ice:gold)+star(24,-84,.38))):''
 const stem=layer('bot-stem',layer('bot-fan',layer('bot-flutter',crest+award)))
 const shoot=layer('bot-shoot',leaves+stem+shoots+layer('bot-face',bract(tone,lean)))
 const song=layer('bot-song',at(30,-49,layer('note-a',musicNote))+
   at(-37,-40,layer('note-b',at(0,0,musicNote,-22,.86))))
 const art=layer('bot-pot',pot)+radiance+layer('bot-spring',at(0,-3,shoot))+song
 const phase=-((profile*17+trim*31)%49)/11
 const tempo=(2.64+profile*.19+trim*.087).toFixed(3)
 return `<svg class="botanical${night?' nocturne':rare?' gilt':''}" data-stage="${stage}" data-species="${id}"
    viewBox="-59 -115 118 147" aria-hidden="true" style="--cycle:${tempo}s;--phase:${phase}s;--bio:${tone}" stroke-linejoin="round" stroke-linecap="round">
   ${art}</svg>`
}

// Motion is attached to individual parts, so a mite, pot or tap target
// never moves with the flower. Pauses and pivots follow the plant's form.
const movements={
  light:'opacity:.58;transform:scale(.77)',
  twinkle:'transform:translateY(-5px);opacity:.56',bow:'transform:rotate(-8deg)',
  unfold:'transform:scaleX(1.1) scaleY(.96)',spark:'transform:translateY(-4px) scale(1.09)',
  flame:'transform:scale(.86,1.09) skewX(-5deg)',compass:'transform:rotate(26deg)',
  drift:'transform:translate(9px,1px)',tick:'transform:rotate(360deg)',
  peek:'transform:translate(3px,-4px)',snap:'transform:translateY(10px) rotate(4deg)',
  chime:'transform:rotate(13deg) scale(.95)',scan:'transform:translateX(5px)',
  guard:'transform:translateY(-5px) scaleX(1.08)',flash:'filter:brightness(1.38);transform:scaleY(1.07)',
  hover:'transform:translateY(-6px) rotate(4deg)',
  link:'transform:scaleX(.78) rotate(8deg)',fiber:'transform:translateY(-54px);opacity:.22',
  packet:'transform:translateY(-20px)',signal:'opacity:.27;transform:scale(.98)',
  blink:'opacity:.18;transform:scaleY(.46)',relay:'transform:rotate(90deg)',beam:'transform:rotate(-17deg);opacity:.45',
  balance:'transform:rotateY(58deg)',market:'transform:translateY(-6px) rotate(6deg)',
  tide:'transform:scaleX(1.09) translateY(3px)',level:'transform:rotate(-6deg)',
  ripen:'transform:rotate(3deg) scale(1.05)',wheat:'transform:skewX(-8deg)',
  pattern:'transform:rotate(36deg)',fire:'filter:brightness(1.45);transform:scale(1.12)',
  fold:'transform:scaleX(.83) skewY(-4deg)',fan:'transform:rotate(8deg) scaleX(1.04)',
  listen:'transform:scaleY(.83) rotate(-11deg)',coil:'transform:rotate(-23deg) scale(.92)',
  oracle:'transform:translate(-7px,1px) scale(.86)',
  tune:'transform:scaleX(.89)',beat:'transform:translateY(4px) rotate(-3deg)',pendulum:'transform:rotate(20deg)',
  notes:'transform:translateY(-8px);opacity:.36',bell:'transform:rotate(-15deg)',
  chord:'filter:brightness(1.35);transform:scale(1.08)',drum:'transform:translateY(-8px)',
  echo:'transform:scale(1.14,.91)',harp:'transform:skewX(6deg);opacity:.7',
  type:'opacity:.1',bracket:'transform:scaleX(1.19);opacity:.72',trail:'transform:rotate(9deg)',
  indent:'transform:scaleX(.74)',lookup:'transform:translateY(11px) rotate(45deg)',
  stack:'transform:translateY(-5px) scaleX(.94)',keystone:'transform:translateY(4px);filter:brightness(1.24)',
  flag:'transform:skewY(12deg) scaleX(.89)',orbit:'transform:rotate(360deg)',
  gravity:'transform:translateY(-10px) rotate(2deg)',outline:'opacity:.45;transform:scale(1.1)',
  prism:'transform:rotate(31deg);filter:hue-rotate(42deg)',swing:'transform:rotate(-22deg)',
  victory:'transform:translateY(-4px) rotate(90deg)',
  rain:'transform:translateY(24px);opacity:0',mist:'transform:translate(-4px,-4px) scaleX(1.15)',
  turbine:'transform:rotate(360deg)',dock:'transform:translateX(4px) rotate(4deg)',
  convey:'transform:translate(20px,-5px)',facet:'transform:scale(1.5) rotate(25deg);opacity:.57',
  wind:'transform:rotate(-360deg)',float:'transform:translateY(-6px) scaleY(1.06)',
  lantern:'transform:rotate(-12deg);filter:brightness(1.2)',iris:'transform:scaleY(.64)',
  lift:'transform:translateY(-7px) scale(.97)',ribbon:'transform:skewY(9deg) translateY(-2px)',
  moon:'transform:translate(5px,-5px) rotate(-8deg)',wings:'transform:rotate(-7deg) scaleY(1.12)'
}
export function botanicalStyles(){
  const parts=Object.entries(movements).map(([name,to])=>{
    const cycle=['orbit','wind','tick','turbine','rain','fiber','convey','packet'].includes(name)
    const skip=name==='snap'?84:0
    const origin=['bell','pendulum','swing','trail','lantern'].includes(name)?'center top':
      ['bow','chime','wings','fan','wheat','flame','beam','flag'].includes(name)?'left bottom':'center'
    const time=({orbit:2,wind:2.4,turbine:1.5,tick:3,beat:.25,pendulum:.25,blink:.2,fiber:.62,light:.4,drum:.23,tune:.28})[name]||.71
    const ease=name==='tick'?'steps(12)':cycle?'linear':'ease-in-out'
    return `.botanical .petal-${name}{transform-box:fill-box;transform-origin:${origin};animation:bot-${name} calc(var(--cycle)*${time}) ${ease} infinite ${cycle?'normal':'alternate'};animation-delay:var(--phase)}
      @keyframes bot-${name}{${skip}%{transform:none}100%{${to}}}`
  }).join('')
  return parts+plantMotion+toolMotion
}

// Project the two ground axes at ±30°. Each row climbs slightly toward
// the back, so a mature canopy never covers the pot in the row behind it.
export function gardenPlan(count){
 const grid=[],extent=Math.ceil(Math.sqrt(count)*1.55)
 for(let v=-extent;v<=extent;v++)for(let u=-extent;u<=extent;u++){
   if((u+v)%2)continue
   const a=Math.abs(u),b=Math.abs(v)
   grid.push({u,v,d:Math.max(a,b*1.54,.78*(a+1.24*b))+.01*(a+b)})
 }
 const inner=grid.sort((a,b)=>a.d-b.d).slice(0,count)
 const pitch=count<=5?102:91
 const size=count===1?1.12:pitch/101
 const plots=inner.map(({u,v})=>({
   x:u*pitch,y:v*(pitch*slope+9)+12,size
 }))
 const w=Math.max(346,...plots.map(p=>Math.abs(p.x)+228))
 const h=Math.ceil(Math.max(169,...plots.map(p=>Math.abs(p.y)+133)))
 const cut=Math.floor(Math.min(w*.68,(h-32)/slope,...plots.map(p=>
    w-Math.abs(p.x)+(h-Math.abs(p.y))/slope-236)))
 const cx=w+210,cy=h+122
 return {w,h,cut,cx,cy,width:2*cx,height:cy+h+96,
   plots:plots.map(p=>({...p,x:p.x+cx,y:p.y+cy}))}
}
const ref=(id,x,y,s=1)=>at(x,y,`<use href="#isle-${id}"/>`,0,s)
const trail=pts=>pts.map(p=>p.join(' ')).join('L')
const sunShade=(x,y,r)=>at(x,y,
  oval(0,0,r,r*.34,'#1d3a3f28','none')+
  layer('isle-shadow',polygon([[-r,0],[r*.33,-r*.44],[r*2.4,-r*.05],[r*2.05,r*.32],[0,r*.33]],'#163b393b')))
function coast(w,h,c){
 const y=h-c*slope,b=w-c
 // Recessed coves and split strata break up the silhouette at sea level.
 return [[-w,-y],[-w+c*.18,-h+c*.82*slope],[-w+c*.23,-h+c*.83*slope],
   [-w+c*.39,-h+c*.67*slope],[-w+c*.39,-h+c*.59*slope],[-b,-h],
   [-b*.37,-h-3],[-b*.28,-h-11],[b*.23,-h-11],[b*.39,-h],[b,-h],
   [w-c*.59,-h+c*.41*slope],[w-c*.52,-h+c*.4*slope],[w-c*.32,-h+c*.6*slope],
   [w-c*.3,-h+c*.7*slope],[w,-y],[w+5,y*.24],[w,y],
   [w-c*.19,y+c*.19*slope],[w-c*.25,y+c*.17*slope],[w-c*.45,y+c*.37*slope],
   [w-c*.46,y+c*.46*slope],[b,h],[b*.45,h],[b*.32,h-9],[-b*.11,h-9],
   [-b*.19,h],[-b*.83,h],[-b,h-5],[-b-c*.28,h-c*.28*slope],
   [-b-c*.38,h-c*.28*slope],[-b-c*.58,h-c*.48*slope],[-b-c*.59,h-c*.59*slope],
   [-w,y],[-w-9,y*.16],[-w-8,-y*.42]]
}
function shore(points,depth){
 const waterline=shifted(points,depth+5)
 const loop='M'+trail(waterline)+'Z'
 const reflection=polygon(shifted(waterline,5,6),'#285f6d40','#a7f6e95c',7)+
   line(loop,'#ebfff689',2)+
   `<path d="${loop}" fill="none" stroke="#effff6" stroke-width="2.6" stroke-dasharray="22 7 4 12 40 18"/>`+
   waterline.map(([x,y],i)=>i%2?'':line(`M${x-15} ${y+10}h16m4 3h9`,'#ecfff8b0',1.6)).join('')
 const cliff=points.map(([x,y],i)=>{
   const [u,v]=points[(i+1)%points.length]
   if(u>=x)return ''
   const n=Math.ceil((x-u)/24),dx=(u-x)/n,dy=(v-y)/n
   return repeat(n,k=>{
     const a=x+k*dx,b=y+k*dy,j=(i+k*7)%3
     const stone=(dy>0?['#856950','#786456','#796958']:['#b38762','#be946b','#a77b59'])[j]
     const edge=[[a,b],[a+dx,b+dy]]
     return rim(edge,depth,stone,stone)+
       polygon([[a,b+depth],[a+dx,b+dy+depth],[a+dx,b+dy+depth*.64]],'#24473f30')+
       line(`M${a} ${b+9}v${depth-10}`,'#563f3726',1)
   })
 }).join('')
 return reflection+cliff+rim(points,depth*.40,'#e2bb83','#b38d61')+
   rim(points,6,'#669260','#4e7860')+polygon(points,'var(--lawn)','#dbdf9d',1.1)+
   polygon(points,'url(#isle-sward)')
}
function stone(x,y,k){
 return at(x,y,oval(2,1,14,5,'#253f393d','none')+
  path('M-13 0L-8-10 1-14 12-8 14 0 4 4-7 3Z','#849389','none')+
  path('M-13 0L-8-10 1-14 4-4-6 2Z','#adc0ac','none')+
  path('M-8-10L1-14 12-8 4-4Z','#d7d9b6','none')+
  path('M4-4L12-8 14 0 4 4Z','#5a746d','none'),0,k)
}
function groveTree(){
 const fronds=repeat(3,i=>at(0,-14-i*22,
   path('M-34-4L0-58 34-4 12 6-12 6Z','#367258','none')+
   path('M-34-4L0-58-10-7-12 6Z','#76a86c','none')+
   path('M0-58L-12 6 12 6Z','#4e856b','none')+
   path('M0-58L34-4 12 6Z','#295a50','none')+
   path('M-34-4L-12 6H12L34-4 12 0-12 0Z','#23483941','none'),0,1-i*.15))
 return sunShade(0,0,20)+box(-4,-30,8,31,'#805638',1)+box(-4,-30,3,31,'#af8150',0)+fronds
}
function shrubs(){
 return oval(1,1,27,8,'#395c4930','none')+repeat(7,i=>at((i%3-1)*13,-i%2*6,
   leaf(0,0,i*29-84,.47+i%4*.084,i%2?'#4E856B':'#78a45a')))+
   repeat(5,i=>at(-19+i*9,-9-(i*11)%15,flower(0,0,5,i%2?'#ea8e56':'#fff2cb',.27)))
}
function beacon(){
 return sunShade(0,0,7)+box(-5,-8,10,10,ink,1)+box(-2,-46,4,43,'#2d5050')+
   path('M-8-53H8L5-38H-5Z','#f9d585',ink,1.5)+line('M0-51V-39','#84682b',1)+
   path('M-11-51L0-60 11-51Z',ink)+path('M-10-52L0-60-2-52Z','#62897c','none')+
   dot(0,-61,2.4,gold)+layer('isle-halo',dot(0,-46,46,'url(#isle-light)','none'))
}
function footbridge(x,y,length){
 const axis=(u,v,z=0)=>[x+u+v,y+(v-u)*slope-z]
 const edge=(u,v)=>axis(u,v,6*Math.sin(Math.PI*u/length))
 const n=Math.ceil(length/10),step=length/n
 const piles=v=>repeat(4,i=>{
   const u=i*length/3,[a,b]=edge(u,v)
   const foot=axis(u,v,-18)
   return line(`M${a} ${b-11}V${foot[1]}`,'#694835',7)+line(`M${a-1.5} ${b-12}V${foot[1]}`,'#b97d4a',2)+
     oval(a,b-12,4.6,2.6,'#f7d38d')+line(`M${a-3} ${b-6}h6`,'#e2b16b',2)
 })
 const rail=v=>line('M'+trail(Array.from({length:4},(_,i)=>{
   const [a,b]=edge(i*length/3,v);return [a,b-8]
 })),'#84593e',3)
 return polygon([axis(0,-14,-24),axis(length,-14,-24),axis(length,24,-24),axis(0,24,-24)],'#17464b45')+
   piles(-19)+rail(-19)+repeat(n,i=>{
     const a=i*step,b=a+step
     return slab([edge(a,-18),edge(b,-18),edge(b,18),edge(a,18)],5,
       ['#e4b675','#d79b5e','#edbc7d','#dca667'][i%4],'#97663f','#754d35','#895635')
   })+rail(19)+piles(19)
}
// A small seed house is set into the far grove. Its footprint, walls and roof
// share a local pair of 30 degree axes with the bridges and the planting rows.
function seedHouse(){
 const point=(u,v,z)=>[u-v,(u+v)*slope-z]
 const face=(ps,color,edge)=>polygon(ps.map(p=>point(...p)),color,edge)
 const rib=(a,b,c=ink,r=2)=>line('M'+trail([point(...a),point(...b)]),c,r)
 const base=[[-44,-30],[44,-30],[44,30],[-44,30]].map(([a,b])=>point(a,b,0))
 const wall=(x,y)=>face([[-44,30,x],[44,30,x],[44,30,y],[-44,30,y]],'#ebba80')+
   face([[44,30,x],[44,-30,x],[44,-30,y],[44,30,y]],'#ad674b')
 return polygon(shifted(base,9,28),'#2d493e42')+
   slab(base,5,'#ece2c7','#c09573','#8e7058')+wall(1,13)+
   face([[-44,30,13],[44,30,13],[44,30,53],[-44,30,53]],'var(--panes)')+
   face([[44,30,13],[44,-30,13],[44,-30,53],[44,0,83],[44,30,53]],'#488078')+
   repeat(7,i=>rib([-43+i*14.4,30,13],[-43+i*14.4,30,53],'#345b52',2.4))+
   repeat(5,i=>rib([44,i*15-30,13],[44,i*15-30,53],ink,2.3))+
   rib([-44,30,40],[44,30,40],'#47735e')+rib([44,30,40],[44,-30,40])+
   face([[-35,30,14],[-28,30,14],[-18,30,51],[-27,30,51]],'#f7fff452')+
   face([[44,12,1],[44,-12,1],[44,-12,34],[44,12,34]],'#284c45')+
   face([[44,9,15],[44,-9,15],[44,-9,32],[44,9,32]],'var(--panes)')+
   rib([44,0,1],[44,0,32])+
   face([[-48,0,85],[48,0,85],[48,-34,51],[-48,-34,51]],'#4d9287',ink)+
   face([[-48,0,85],[48,0,85],[48,34,51],[-48,34,51]],'#b5dfcf',ink)+
   face([[-48,4,81],[48,4,81],[48,17,68],[-48,17,68]],'#d6f2dc')+
   repeat(7,i=>{
     const u=i*16-48
     return rib([u,0,85],[u,34,51],'#3f7161',2.6)+rib([u,0,85],[u,-34,51],'#366056',2.4)
   })+rib([-48,0,85],[48,0,85],'#986635',4)+rib([-48,34,51],[48,34,51],ink,4)+
   rib([48,-34,51],[48,0,85],ink,3)+rib([48,34,51],[48,0,85],ink,3)+
   at(44,-32,dot(0,0,9,'#eec374',ink)+leaf(0,4,29,.34,pine))+
   line('M-32-105V-136','#375954',2.4)+path('M-32-135L-7-128-32-120Z','#C96A42')+
   dot(-32,-137,3,'#f4d284')
}
function herbBeds(points,single){
 const rows=new Map()
 for(const p of points){
   if(!rows.has(p.y))rows.set(p.y,[])
   rows.get(p.y).push(p)
 }
 return [...rows].sort(([a],[b])=>a-b).map(([y,row],i)=>{
   const xs=row.map(p=>p.x),lo=Math.min(...xs),hi=Math.max(...xs)
   const r=single?94:62,d=r*slope
   const bed=[[lo-r,y+2],[lo-r*.46,y-d*.55],[lo+r*.09,y-d*.69],[hi+r*.62,y-d*.38],
     [hi+r,y+2],[hi+r*.46,y+d*.52],[hi-r*.15,y+d*.63],[lo-r*.56,y+d*.38]]
   const soil=bed.map(([a,b])=>[a+(a===lo-r?7:a===hi+r?-7:0),y+(b-y)*.79])
   return polygon(shifted(bed,10,4),'#394e4236')+
     slab(bed,single?3:7,'#d5ba8d','#ad8057','#89674d')+
     polygon(soil,'#90644d','#e2cb9e')+
     polygon(soil,'url(#isle-loam)')+
     ref('flowers',lo-r+14,y+5,.78)+ref('flowers',hi+r-13,y+2,.64)+
     row.map(({x,size},k)=>sunShade(x,y,31*size)+
       oval(x,y,24*size,9*size,'#432b254d','none')+
       (k?ref('flowers',x-88,y-2,.91)+stone(x-72,y+6,.6):'')+
       ref('grass',x+31,y+9,.47)+stone(x-37,y+5,.37)).join('')
 }).join('')
}
function paths(w,h,c){
 const x=w-104,y=h-66,b=w-c+10,f=y-(x-b)*slope
 const loop=`M${-x} 0Q${-x} ${-f} ${-x+31} ${-f-18}L${-b} ${-y}L${b} ${-y}L${x} ${-f}V${f}L${b} ${y}H${-b}L${-x} ${f}Z`
 const track=loop+`M${-x} 0L${-w+48} ${56*slope}M${x} 0L${w-48} ${-56*slope}`
 return line(track,'#527757',36)+line(track,'#dfcc9d',33)+line(track,'url(#isle-cobble)',29)
}
// A short rill runs under the east path and spills over the cliff.
// The bridge crosses at the path's inset on the same two axes as the bank.
function runnel(w,h,c){
 const x=w-c*.56,y=h-c*.44*slope
 const stream=path('M-91-43Q-97-67-70-60L-50-48-18-21 16-10-16 10-44-14Z','#446e5a')+
   path('M-88-45Q-88-64-71-56L-48-43-12-19 15-9-15 9-38-13Z','#77c4ba')+
   line('M-80-47h10M-18-9h14m-5 4h9','#d3f1cf',1.6)+
   polygon([[-15,8],[15,-10],[18,26],[-18,44]],'#519b97')+
   path('M-15 8L-6 3-8 36-17 44ZM0 0L15-10 18 26 8 31Z','#99d9c8')+
   line('M-14 9L15-8M-9 6l-2 24M6-2l2 17M12 1l2 21','#e8fae6',2)+
   repeat(5,i=>oval(-14+i*8,44-i*4.6,9,3.6,i%2?'#e0f7e7':'#b5efdf','none'))+
   line('M-18 50h8m5-3h8m13-14h11','#f3fff2',1.8)
 return at(x,y,stream+stone(-22,7,.76)+stone(19,-12,.92)+ref('grass',27,-14,.72)+
   ref('flowers',-57,-65,.68)+stone(-77,-37,.63)+
   footbridge(-91,-13*slope,78))
}
function gardenSeat(x,y){
 const plank=(v,z)=>[[-24,v],[24,v],[24,v+5],[-24,v+5]].map(([a,b])=>[a-b,(a+b)*slope-z])
 const legs=repeat(2,i=>{
   const a=i?18:-18
   return line(`M${a-6} ${(a+6)*slope}v-11l12 -7v-12m0 12v11`,'#345c52',4)
 })
 return at(x,y,oval(2,0,31,10,'#24483b3b','none')+legs+
   slab(plank(-8,22),5,'#ecbe7b','#9c5c35','#825236')+
   repeat(3,i=>slab(plank(-8+i*6,11),2,'#d7985a','#965332','#724732')))
}
function landscape(plan){
 const {w,h,cut}=plan,b=w-cut,x=w-62,y=h-32
 const house=[-b-43,-h+73]
 const shorePlants=repeat(10,i=>{
   const a=b*(i/4.5-1)
   const herb=i%3?'flowers':'grass',k=.54+(i*7%5)*.1
   return (Math.abs(a)>42?ref(herb,a,y+8*Math.sin(i*4),k):'')+
     ref(i%4?'grass':'flowers',a+8,-y+Math.cos(i*7)*8,.52+i%3*.17)+
     (i%2?stone(a-13,y+9,.39+i%3*.13):'')
 })
 return paths(w,h,cut)+shorePlants+
   ref('pine',house[0]-66,house[1]-7,1.12)+ref('pine',house[0]-91,house[1]+15,.73)+
   ref('glass',...house)+ref('flowers',house[0]-41,house[1]+28)+
   ref('lightpost',house[0]+65,house[1]+38,.88)+
   ref('pine',b-15,-y+1,1.24)+ref('pine',b+23,-y+27,.85)+
   ref('pine',b+75,-y+43,1.03)+ref('flowers',b-10,-y+20,1.1)+
   ref('pine',-x,-21,.88)+ref('pine',-x+34,-6,.65)+
   ref('lightpost',-x+45,47)+ref('lightpost',x-5,-34)+
   runnel(w,h,cut)+gardenSeat(-8,y+1)+
   ref('flowers',b-17,y-11)+ref('lightpost',b-30,y-12,.75)+
   ref('flowers',-b-27,y-22)+stone(-b-49,y-28,.74)+
   ref('grass',x+14,-17,.9)+stone(x+30,-7,.85)
}
function rocks(x,y,s){
 return at(x,y,oval(2,2,29,10,'#23576247','#d9fff3b3',2)+
   stone(-4,0,1.43)+stone(12,4,.63)+stone(-20,4,.43)+
   line('M-34 5h10M5 14h18','#e1f8ef',1.7),0,s)
}
function islets(w,h){
 const offset=134,dy=(56+offset)*slope
 const left=at(-w-86,dy,shore(coast(94,52,66),21)+ref('pine',-32,-9,1.08)+
    ref('pine',-55,9,.75)+ref('flowers',-14,18)+ref('grass',47,9)+stone(18,22,.81))
 const right=at(w+86,-dy,shore(coast(96,53,73),24)+
    ref('pine',9,-8,1.27)+ref('pine',40,7,.83)+ref('lightpost',-21,4)+ref('flowers',10,15)+stone(-43,-4,.77))
 return right+left+rocks(-w-87,-52,.76)+rocks(w+72,86,1.04)+
    rocks(-w*.55,h+40,.71)+rocks(w*.74,-h+6,.88)+
    footbridge(-w-67,dy-19*slope,offset-17)+footbridge(w-48,-56*slope,offset-20)
}
function materials(){
 return `<defs>
   <pattern id="isle-sward" patternUnits="userSpaceOnUse" width="103" height="61">
    <path d="M3 34l19-11 14 8-19 11Zm62-12 24-14 8 5-24 14Z" fill="#fff6b21c"/>
    <path d="M12 43l20-12 17 10-21 12ZM47 11l11-6 9 6-11 6Z" fill="#38775912"/>
    <path d="M48 30l3-6 1 6 5-4-4 6ZM77 56l1-5 3 4 3-3-2 5Z" fill="#4e856b55"/>
   </pattern>
   <pattern id="isle-cobble" width="32" height="18.48" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
    <rect width="32" height="18.48" fill="#b2aa86"/>
    <path d="M.6.4h14.8v8H.6Zm16 0h14.8v8H16.6Zm-16 9H7v8H.6Zm24 0h7v8h-7Z" fill="#e6d6ae"/>
    <rect x="8.5" y="9.5" width="15" height="8" rx="1" fill="#f7e9c4"/>
   </pattern>
   <pattern id="isle-loam" patternUnits="userSpaceOnUse" width="24" height="14">
    <path d="M1 6l4-2 5 3-4 2ZM19 3l2-1 2 2-2 2Z" fill="#623f3361"/>
    <path d="M13 12l3-2 4 2-4 1ZM9 2l3-2 2 2-2 1Z" fill="#f2b57973"/>
   </pattern>
   <radialGradient id="isle-light"><stop stop-color="#ffdf78" stop-opacity=".84"/><stop offset="1" stop-color="#ffe095" stop-opacity="0"/></radialGradient>
   <g id="isle-flowers">${shrubs()}</g>
   <g id="isle-grass">${repeat(5,i=>spear(0,0,i*29-58,.58+i%2*.22,i%2?'#87b773':'#50876c'))}</g>
   <g id="isle-pine">${groveTree()}</g>
   <g id="isle-lightpost">${beacon()}</g>
   <g id="isle-glass">${seedHouse()}</g>
 </defs>`
}
export function botanicalIsland(plan){
 const {w,h,cut,cx,cy,width,height,plots}=plan
 const garden=plots.map(p=>({...p,x:p.x-cx,y:p.y-cy}))
 const land=shore(coast(w,h,cut),30)+landscape(plan)+islets(w,h)+herbBeds(garden,plots.length===1)
 return `<svg class="isle-ground" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
   ${materials()}${at(cx,cy,land)}
 </svg>`
}

const plantMotion=`
.botanical :is(.face-thirsty,.face-bug,.face-happy),
:is([data-mood=thirsty],[data-mood=happy],[data-mood=bug]) .face-content{display:none}
[data-mood=thirsty] .botanical .face-thirsty,
[data-mood=bug] .botanical .face-bug,
[data-mood=happy] .botanical .face-happy{display:inline}
[data-mood=thirsty] .bot-foliage{filter:saturate(.64)}
[data-mood=thirsty] .bot-stem{filter:saturate(.74)}
.botanical :is(.bot-pot,.bot-shoot,.bot-stem,.bot-leaf,.bot-face,.bot-spring,.bot-flutter,.bot-blink){
 transform-box:fill-box;transform-origin:50% 100%
}
.botanical :is(.bot-pot,.bot-shoot,.bot-stem,.bot-leaf,.bot-face,.bot-fan){
 animation-delay:var(--phase);animation-timing-function:ease-in-out;animation-iteration-count:infinite
}
.botanical .bot-shoot{animation-name:stem-breathe;animation-duration:var(--cycle);animation-direction:normal}
.botanical .bot-stem{animation-name:stem-flex;animation-duration:calc(var(--cycle)*1.54)}
.botanical .bot-fan{animation-delay:calc(var(--phase) - .43s)}
.botanical .bot-leaf{transform-origin:0 100%;animation-name:leaf-lift;animation-duration:calc(var(--cycle)*.87)}
.botanical .bot-far{animation-delay:calc(var(--phase) - .66s);animation-direction:reverse}
.botanical .bot-face{animation-name:head-nod;animation-duration:calc(var(--cycle)*1.16)}
.botanical .bot-blink{transform-origin:center;animation:eye-blink calc(var(--cycle)*1.57) var(--phase) ease-in-out infinite}
.botanical .petal-snap{transform-origin:50% 90%}
.botanical .petal-orbit{transform-origin:50% 64%}
.botanical .petal-fiber{animation-name:fiber-rise}
.botanical .petal-beat{animation-name:vinyl-beat;animation-duration:1.05s;animation-direction:normal}
[data-mood=bug] .botanical .bot-shoot{animation:mite-shudder 1.48s var(--phase) ease-in-out infinite}
[data-mood=happy] .botanical .bot-shoot{animation:music-sway 1.32s var(--phase) ease-in-out infinite}
[data-mood=happy] .botanical .bot-leaf{animation-duration:.66s}
[data-mood=happy] .botanical .bot-face{animation-duration:1.32s}
@keyframes stem-breathe{0%,100%{transform:scale(1.012,.977)}47%{transform:scale(.986,1.032)}}
@keyframes stem-flex{0%,100%{transform:rotate(-2deg)}55%{transform:rotate(2.6deg)}}
@keyframes leaf-lift{0%,100%{transform:rotate(4deg)}49%{transform:rotate(-10deg) scale(1.04,.96)}}
@keyframes head-nod{0%,100%{transform:rotate(-2.4deg)}52%{transform:translateY(-3%) rotate(2.7deg)}}
@keyframes eye-blink{0%,34%,38%,91%,95%,100%{transform:scaleY(1)}36%,93%{transform:scaleY(.07)}}
@keyframes vinyl-beat{0%,50%,100%{transform:rotate(-4deg)}22%,76%{transform:translateY(4px) rotate(4deg) scaleY(.96)}}
@keyframes fiber-rise{0%{opacity:0}15%,72%{opacity:1}100%{opacity:0;transform:translateY(-54px)}}
@keyframes mite-shudder{0%,20%,44%,100%{transform:rotate(0)}24%,32%,40%{transform:translateX(-1.3px) rotate(-3deg)}28%,36%{transform:translateX(1.4px) rotate(3deg)}}
@keyframes music-sway{0%,100%{transform:rotate(-8deg)}25%,75%{transform:scale(1.06,.92)}50%{transform:rotate(8deg) scale(.98,1.04)}}
.conservatory .zen-slot .zen-thirst{
 position:absolute;right:0;top:13%;width:17%;aspect-ratio:1;pointer-events:none;
 background:#f2ffff;border:1.5px solid #608b85;border-radius:50%;
 box-shadow:0 2px 2px #20465750;animation:want-water 2.65s ease-in-out infinite
}
.zen-thirst:before,.zen-thirst:after{content:"";position:absolute}
.zen-thirst:before{inset:21% 25% 19%;border-radius:2px 78% 78% 78%;rotate:45deg;background:#40a8cb;box-shadow:inset -2px 1px #277aa9}
.zen-thirst:after{width:22%;height:22%;top:89%;left:0;border-radius:50%;background:white;box-shadow:-.32em .32em 0 -1px #fff}
.zen-slot:is([data-mood=happy],[data-mood=bug]) .zen-thirst{display:none}
@keyframes want-water{0%,100%{transform:scale(.94)}50%{transform:translateY(-10%) scale(1.06)}}
.conservatory .zen-drop:is([data-zen=catch],.pest-pop){
 top:auto;bottom:35%;left:33%;translate:-50% 50%;animation:none;width:34%;max-width:60px
}
.conservatory .zen-drop:is([data-zen=catch],.pest-pop) svg{
 width:64%;margin:auto;overflow:visible;filter:none;animation:mite-pulse 2.4s ease-in-out infinite
}
.mite-dust{animation:mite-drift 1.85s ease-in-out infinite}
@keyframes mite-pulse{50%{transform:translateY(-4%) rotate(4deg)}}
@keyframes mite-drift{0%{opacity:0}45%{opacity:.8}100%{transform:translate(3px,-9px);opacity:0}}
.conservatory .zen-drop.pest-pop{pointer-events:none}
.conservatory .zen-drop[data-zen=coin] svg{animation:coin-arrive .65s cubic-bezier(.18,.74,.42,1.25)}
@keyframes coin-arrive{0%{transform:translate(-70%,50%) scale(.1)}45%{transform:translateY(-42%) scale(1.22)}75%{transform:scaleX(.46)}}
`

// Bevels use the same sunlit top, warm left and cool right faces as the beds.
const metal='#69432d',ivory='#fff4c4',brass='#f2b74d'
const musicNote=path('M-2 1V-11L6-9V-5L1-7V3C0 8-8 8-8 4Q-8 1-2 1',brass,'#fff2bc',1.3)
const careTools={
 water:line('M24 37C19 17 50 9 49 28M53 29C73 14 75 47 53 49','#205453',7)+
   line('M25 35C18 16 50 7 49 27M53 28C73 13 75 46 53 47','#75bea1',3.6)+
   path('M27 47L9 24 3 27 21 59 33 56Z','#348580','#18443f',2)+
   path('M8 29L27 50 22 54Z','#a2e3c8','none')+
   at(9,25,oval(0,0,11,5,brass,metal,1.8)+oval(0,-1,8,3,'#9b5737','none')+
    repeat(4,i=>dot(-5+i*3.3,-1,1,ivory,'none')),-32)+
   path('M18 27L55 23 57 54 48 62 30 64 16 56Z','#408d80','#21483f',2)+
   path('M18 28L28 35 30 63 17 55Z','#8dcfa3','none')+path('M47 34L55 24 56 53 48 61Z','#275e5a','none')+
   path('M18 27L27 19 46 16 55 23 47 34 28 36Z','#ffda7a',metal,1.8)+
   path('M22 27L29 21 45 19 51 24 46 31 30 33Z','#174544','none')+
   line('M27 27C22 2 47-2 47 24','#295d52',5)+line('M26 25C21 1 46-2 46 20','#75b79b',2.5)+
   path('M38 39Q25 56 38 56Q51 56 38 39','#bff7e8','#286e6c',1.3),
 feed:path('M26 21L16 9 26 6 33 9 42 4 56 8 47 24Z','#f6c777',metal,2)+
   path('M44 22L56 8 44 13 37 23Z','#b96237','none')+
   path('M26 21L12 36 7 55 14 63 38 68 61 61 65 46 56 32 44 20Z','#e39243',metal,2)+
   path('M27 24L13 37 9 54 14 61 17 46 35 24Z','#ffd17a','none')+
   path('M43 24L51 41 47 58 37 67 60 60 64 46 55 33Z','#af5336','none')+
   path('M23 18L39 19 50 16V23L38 26 23 24Z','#4a7d5b','#365039',1.6)+
   oval(32,45,15,14,'#fff0be','#a04722',1.6)+
   path('M32 52Q18 49 20 39Q30 39 32 52M32 52Q29 37 45 36Q45 49 32 52','#699a44','#336042',1.3)+
   line('M33 56L31 49 40 42','#33553c',2)+star(54,31,.65),
 music:path('M4 39L65 36V53L28 69 4 55Z','#b46537',metal,2)+
   path('M28 52L64 36V53L28 68Z','#7b422c','none')+path('M4 39L41 24 65 36 28 53Z','#f0b25e',metal,1.6)+
   line('M6 52L28 64 62 50','#ffc76b',2)+dot(45,54,3.8,brass,metal)+
   '<g transform="translate(33 38) scale(1 .49)">'+layer('gram-disc',dot(0,0,21,'#283841',ink)+
     dot(0,0,14,'none','#ab925d')+dot(0,0,7,brass)+path('M0 0L-20-8 -9-18Z','#a6ceca77','none')+dot(0,0,2,ivory))+'</g>'+
   line('M52 34Q66 26 45 20',metal,7)+line('M52 33Q65 25 44 19',brass,4)+
   layer('gram-horn',path('M49 29L14 31 36 4 42 15 55 22Z',brass,metal,1.8)+
     path('M17 30L40 21 51 28Z','#bf6a2f','none')+
     at(24,17,oval(0,0,21,10,'#ffdf7b',metal,1.8)+oval(0,0,17,7,'#bc672e',metal)+
       path('M-13 2Q-1-10 15 0L2 5Z','#7d402d','none'),-41))+
   layer('gram-note',at(18,12,musicNote,-6,.9)),
 bug:line('M33 34L62 63','#573a2d',9)+line('M33 33L62 62','#e1a458',5)+line('M53 53L62 62','#307569',7)+
   path('M8 12L9 39 19 53 33 54 49 30Z','#b0e9dfc9','#29655d',2)+
   line('M10 24L31 53M12 42L38 47M19 25L40 43M29 31L18 49M19 26L11 37M41 32L28 52','#54998c',1.55)+
   at(29,21,oval(0,0,25,13,'#dcf8eba1','#28564a',6)+oval(0,-1,25,13,'none',brass,3)+
    line('M-22-6Q-7-17 13-11',ivory,2),24)
}
export const toolIcon=tool=>`<svg class="care-icon" viewBox="0 0 72 72" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${careTools[tool]}</svg>`

const actionGroup=(name,art,delay=0)=>`<g class="fx-${name}" style="animation-delay:${delay}ms">${art}</g>`
function pour(){
 const drops=repeat(10,i=>actionGroup('pour',
   at(17+i%3*2,-63,dot(0,0,2.35,'#43c2e6','#dbfffb')+dot(-.6,-.7,.73,'#fff','none')),195+i*38))
 const ripples=repeat(3,i=>actionGroup('ring',oval(0,-4,33,9,'none','#bafcff',1.65),490+i*124))
 return actionGroup('stream',line('M19-63Q1-54 2-32','#96f4ffb8',2.5),210)+drops+ripples
}
function sprinkle(){
 return repeat(15,i=>at(16+i%4*2,-61,actionGroup(i%2?'spiral':'tumble',
   i%3===0?star(0,0,.35):dot(0,0,1.8,brass,'#fffaaf'),250+i*28)))
}
function waves(){
 return repeat(3,i=>actionGroup('ring',oval(0,-37,44,21,'none','#ffdf81',2.4),i*163)+
   at(i%2?39:-39,-40,actionGroup('note',at(0,0,musicNote,12*i,1.5),i*160)))
}
// This layer shares the plant's viewBox. Zoom, terrace height and stage changes
// never require pointer coordinates or per-frame layout measurements.
export function careEffect(tool,growth,count){
 const sweep=tool==='bug',offset=sweep?340:tool==='coin'?0:480
 const prop=sweep?actionGroup('bug',at(-42,-47,careTools.bug,0,.78)):
   tool==='music'?'':careTools[tool]?at(36,-75,actionGroup(tool,at(-36,-36,careTools[tool])),0,.75):''
 const art=tool==='water'?pour():tool==='feed'?sprinkle():tool==='music'?waves():''
 const burst=repeat(count,i=>{
   const leaflet=path('M0 0Q-9-5 0-13Q9-4 0 0',brass,'#ffffac',.9)
   const particle=growth&&i%2?leaflet:star(0,0,.3+i%3*.1,sweep?mint:gold)
   return at(0,0,actionGroup('burst',particle,offset+i%3*40),i*360/count,i%2?.8:1)
 })
 return `<svg class="care-fx" data-effect="${tool}" viewBox="-59 -115 118 147" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
  ${prop+art+at(sweep?-29:0,sweep?-24:-33,burst)}
 </svg>`
}

const toolMotion=`
.zen-tools .care-icon{overflow:visible;pointer-events:none}
.gram-disc,.gram-horn,.gram-note{transform-box:fill-box;transform-origin:center}
.gram-horn{transform-origin:right bottom}
.gram-note,.bot-song{display:none}
[data-mood=happy] .bot-song,.zen-tools [aria-pressed=true] .gram-note{display:inline}
.zen-tools [aria-pressed=true] .gram-disc{animation:gram-spin 1.15s linear infinite}
.zen-tools [aria-pressed=true] .gram-horn{animation:gram-play .33s ease-in-out infinite alternate}
.zen-tools [aria-pressed=true] .gram-note{animation:horn-song 1.32s ease-out infinite}
[data-mood=happy] .bot-song :is(.note-a,.note-b){animation:float-song 2.64s var(--phase) ease-out infinite}
[data-mood=happy] .bot-song .note-b{animation-delay:calc(var(--phase) - 1.32s)}
@keyframes gram-spin{to{transform:rotate(360deg)}}
@keyframes gram-play{to{transform:rotate(5deg) scale(1.08)}}
@keyframes horn-song{0%{opacity:0;transform:translate(-22px,10px) scale(.6)}30%{opacity:1}100%{transform:translateY(-21px) rotate(17deg);opacity:0}}
@keyframes float-song{0%{opacity:0;transform:translate(0,0)}25%,64%{opacity:1}55%{transform:translate(12px,-24px)}100%{transform:translate(-2px,-57px);opacity:0}}
.conservatory .care-fx{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:4}
.care-fx [class^="fx-"]{animation-fill-mode:both;animation-timing-function:ease-in-out}
.care-fx :is(.fx-water,.fx-feed,.fx-bug){transform-box:fill-box;transform-origin:center;animation-duration:1.05s}
.fx-water{animation-name:water-tip}
.fx-feed{animation-name:bag-tip}
.fx-bug{animation-name:net-sweep}
.fx-stream{animation-name:stream-flash;animation-duration:.52s}
.fx-pour{animation-name:rain-drop;animation-duration:.38s}
.fx-ring{transform-box:fill-box;transform-origin:center;animation-name:splash;animation-duration:.49s}
.fx-spiral,.fx-tumble{animation-name:granule;animation-duration:.51s}
.fx-tumble{animation-name:granule-back}
.fx-note{animation-name:float-song;animation-duration:.78s}
.fx-burst{animation-name:petal-pop;animation-duration:.65s}
@keyframes water-tip{
 0%,100%{opacity:0;transform:translate(14px,-13px) scale(.65)}
 18%,62%{opacity:1;transform:rotate(-45deg)}80%{opacity:1;transform:rotate(-6deg)}
}
@keyframes bag-tip{
 0%,100%{opacity:0;transform:translateY(-12px) scale(.6)}
 24%,44%,64%{opacity:1;transform:rotate(-136deg)}
 34%,54%{transform:translateY(4px) rotate(-111deg)}
}
@keyframes net-sweep{
 0%{opacity:0;transform:translate(72px,-35px) rotate(34deg)}
 30%{opacity:1;transform:translate(-8px,9px) rotate(-24deg)}
 58%{opacity:1;transform:translate(-14px,3px) rotate(-8deg)}
 100%{opacity:0;transform:translate(22px,-71px) rotate(42deg)}
}
@keyframes stream-flash{0%,100%{opacity:0}25%,65%{opacity:1}}
@keyframes rain-drop{0%{opacity:0}18%{opacity:1;transform:translate(-10px,4px)}85%{opacity:1}100%{transform:translate(-23px,58px);opacity:0}}
@keyframes splash{0%{opacity:0;transform:scale(.25)}24%{opacity:1}100%{opacity:0;transform:scale(1.28)}}
@keyframes granule{0%{opacity:0}25%{opacity:1;transform:translate(-30px,11px)}66%{transform:translate(3px,32px)}100%{transform:translate(-30px,58px);opacity:0}}
@keyframes granule-back{0%{opacity:0}25%{opacity:1;transform:translate(7px,12px)}66%{transform:translate(-40px,37px)}100%{transform:translate(-8px,58px);opacity:0}}
@keyframes petal-pop{0%{opacity:0;transform:scale(.5)}24%{opacity:1}100%{opacity:0;transform:translateY(-54px) rotate(128deg) scale(1.4)}}
@media(prefers-reduced-motion:reduce){
 .conservatory :is(.botanical,.zen-tools,.zen-drop,.zen-thirst) *,.conservatory .zen-thirst{animation:none!important}
}
`
