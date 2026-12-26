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

// Use the diagonal axes for both the planting positions and the timber
// surrounds. Leave the crossing open for the birdbath and its two walks.
export function gardenPlan(count,aspect=2){
 const slots=[],radius=Math.ceil(Math.sqrt(count))+1
 const pitch=118,size=1.18
 const ratio=Math.max(.76,Math.min(2.25,aspect))
 for(let i=1;i<=radius;i++)for(let j=1;j<=radius;j++){
   for(const a of [-i,i])for(const b of [j,-j]){
     const u=(a+Math.sign(a)*.14)*pitch,v=(b+Math.sign(b)*.14)*pitch
     const x=u-v,y=(u+v)*slope
     const d=Math.hypot(x/ratio,y)
     slots.push({a,b,x,y,d,size})
   }
 }
 let beds=slots.sort((a,b)=>a.d-b.d).slice(0,count)
 if(count===1)beds=[{x:-195,y:39,a:-1,b:1,size:1.45}]
 if(count===2)beds=[-1,1].map(i=>({x:200*i,y:5,a:i,b:-i,size:1.32}))
 if(count===3)beds=[{x:-211,y:20,a:-1,b:1,size},{x:211,y:20,a:1,b:-1,size},{x:0,y:-156,a:-1,b:-1,size}]
 const west=Math.min(-86,...beds.map(p=>p.x-75*p.size))
 const east=Math.max(86,...beds.map(p=>p.x+75*p.size))
 const north=Math.min(-112,...beds.map(p=>p.y-142*p.size))
 const south=Math.max(80,...beds.map(p=>p.y+46*p.size))
 const width=Math.max(820,east-west+96),height=Math.max(393,south-north+42)
 const cx=(width-east-west)/2,cy=(height-south-north)/2
 return {cx,cy,width,height,span:east-west+24,
   plots:beds.map(p=>({...p,x:p.x+cx,y:p.y+cy}))}
}
const ref=(id,x,y,s=1)=>at(x,y,`<use href="#garden-${id}"/>`,0,s)
const sunShade=(x,y,r)=>at(x,y,
  oval(0,0,r,r*.34,'#1d3a3f28','none')+
  layer('garden-shadow',polygon([[-r,0],[r*.33,-r*.44],[r*2.4,-r*.05],[r*2.05,r*.32],[0,r*.33]],'#163b393b')))
const facing=(x,y,dir,art)=>`<g transform="translate(${x} ${y}) scale(${dir} 1)">${art}</g>`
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
 // A small shared wildflower clump for the sleepers and verges.
 return oval(1,1,27,8,'#395c4930','none')+
   path('M-26-8L-15-9-17-23-6-16 2-24 8-11 19-19 17-7 28-10 17 1 3 4-12 2Z','#457652')+
   path('M-26-8L-11-6-17-23-4-6 2-24 5-6 19-19 12-4 28-10 17 1 3 0-12 2Z','#75a159','none')+
   path('M-19-3L-6-7 1 1 5-7 23-6 11 4-7 4Z','#a5bb65')+
   repeat(5,i=>at(-17+i*9,-10-(i*11)%13,
     path('M0-2Q-4-7-5-1L-2 1Q-6 6-1 5L1 2Q6 5 6 1L3-1Q6-6 1-6Z',i%2?'#ef9561':'#fff3d1','none')+
     dot(0,0,1.8,'#edb23c','none')))
}
function oak(){
 const crown=(x,y,r,lit,mid,shade)=>at(x,y,
    path('M-48-3L-36-26-9-40 24-36 44-17 49 9 24 30-9 34-38 23Z',mid)+
    path('M-48-3L-36-26-9-40 24-36 12-17-10-10-15 4Z',lit,'none')+
    path('M12-17L24-36 44-17 49 9 24 30-9 34 11 18Z',shade,'none')+
    path('M-48-3L-15 4 11 18-9 34-38 23Z','#244c4036','none')+
    path('M-31-15l8-9 7 3-5 6Zm17-13 8-5 7 2-9 7ZM2-9l8-4-2 7-7 2Z','#f8efad71','none'),0,r)
 return crownWood('M-3 0L3-35-3-85M0-36L-27-68M-2-26L27-50 30-76')+
   path('M-12 0L-4-18 0-41 5-42 3-16 10 0 0 3Z','#885833')+
   path('M-12 0L-4-18 0-41-2-11-2 1Z','#bd8751','none')+
   crown(-10,-76,1.1,'#96b961','#658e56','#416e58')+
   crown(30,-63,.8,'#86b362','#598854','#346b57')+
   crown(-36,-64,.76,'#acd36b','#7da253','#517e58')+
   crown(2,-100,.98,'#c1d979','#88b75d','#5c9356')
}
function lamp(){
 return sunShade(0,0,9)+
   layer('garden-halo',oval(0,0,65,39,'url(#garden-light)','none'))+
   slab(diamond(0,-5,11),7,'#637974','#364e49',ink)+
   box(-3,-60,6,56,'#25413e')+box(-2,-59,1.6,52,'#799574')+
   line('M-8-52Q-7-44 0-43Q7-44 8-52','#294341',2.1)+
   box(-5,-15,10,4,'#c99356')+box(-5,-47,10,3,'#b98b4f')+
   path('M-11-69H11L7-51H-7Z','var(--lamp)',ink,1.6)+
   line('M-2-68L-1-51','#496358',1.7)+
   path('M-14-68L0-78 14-68 0-65Z',ink)+path('M-14-68L0-78-2-66Z','#648579','none')+
   dot(0,-79,2.6,gold)+layer('garden-halo',dot(0,-59,53,'url(#garden-light)','none'))
}
function birdbath(){
 const oct=(r,y)=>[[-r,y],[-.7*r,y-.39*r],[0,y-r*slope],[.7*r,y-.39*r],[r,y],
   [.7*r,y+.39*r],[0,y+r*slope],[-.7*r,y+.39*r]]
 const limestone=(r,y,h)=>slab(oct(r,y),h,'#f7ebc8','#cbbe9c','#978f7c','#8b85665c')
 const pool=polygon(oct(35,-45),'#548d88')+polygon(oct(32,-43),'#85c2b3')+
   line('M-24-41h12M14-46h15M-7-32h11M-19-51h6','#e0f9d9',1.8)+
   oval(0,-43,18,8,'none','#d4f4d8',1.3)
 const finch=path('M-2-2L10-1 19-6 12 3 4 6-4 4-8 0-6-7-1-8Z','#b24e2f')+
   path('M-6-2L1-2 8 4-3 5Z','#eda447')+path('M1 0L13-3 9 2 3 3Z','#824832')+
   path('M-7-6L-12-4-7-3Z',gold)+dot(-4,-5,1.2,ink)
 return sunShade(0,0,33)+limestone(32,-7,8)+limestone(24,-13,6)+
   limestone(14,-32,19)+limestone(21,-37,7)+
   limestone(37,-40,7)+limestone(42,-46,7)+pool+
   limestone(10,-46,6)+limestone(6,-55,9)+
   path('M-1-54Q-13-79-20-46M1-54Q14-75 21-41M0-55Q5-76-6-77','none','#c4f4e5',2.2)+
   dot(-6,-77,2.4,cream)+dot(-20,-45,2,cream)+at(32,-57,finch)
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
// A bed follows one diagonal, with hand-cut sleepers and an inset soil plane.
// Joining neighbors keeps the whole bed continuous as more plants unlock.
function timberBed(length,wide){
 const corner=(u,v)=>[u-v,(u+v)*slope]
 const frame=(a,b,r)=>[corner(a,-r),corner(b,-r),corner(b,r),corner(a,r)]
 const a=-wide,b=length+wide
 const base=frame(a,b,wide)
 const timber=slab(base,13,'#edbf7f','#b87744','#7e4e35','#98643e')+
   polygon(frame(a+5,b-5,wide-5),'#835638','#ffd992',1)+
   polygon(frame(a+8,b-8,wide-8),'#906247')+
   polygon(frame(a+8,b-8,wide-8),'url(#garden-loam)')+
   line(`M${a-wide} ${(a+wide)*slope+7}l${b-a} ${(b-a)*slope}l${wide*2} ${-wide*2*slope}`,'#5b342b6e',1.2)
 const spans=1+Math.round(length/110)
 const posts=repeat(spans+1,i=>{
   const u=a+i*(b-a)/spans
   const [x,y]=corner(u,wide)
   return slab(diamond(x,y-3,5),18,'#f5cf91','#c88b55','#925d3d')+dot(x,y+5,1.2,'#755037')
 })
 return polygon(shifted(base,18,9),'#31554040')+timber+posts+
   slab(diamond(b+wide,length*slope-3,5),18,'#f5cf91','#c88b55','#925d3d')
}
function herbBeds(points){
 const rows=new Map()
 for(const p of points){
   const key=p.a>0?p.b+'-east':p.b+'-west'
   if(!rows.has(key))rows.set(key,[])
   rows.get(key).push(p)
 }
 const beds=[...rows.values()].map(row=>{
   row.sort((a,b)=>a.x-b.x)
   const first=row[0],last=row.at(-1),length=last.x-first.x
   const margin=points.length===1?29:0,wide=points.length<3?51:46
   const border=at(first.x-margin,first.y-margin*slope,timberBed(length+2*margin,wide))
   const herbs=row.map(({x,y,size},i)=>
     sunShade(x,y,31*size)+oval(x,y,26*size,10*size,'#432b254d','none')+
     (i?ref('flowers',x-56,y-29,.8):'')+
     ref('grass',x-39,y+4,.48)+stone(x+38,y+5,.42)).join('')
   const fringe=repeat(margin?5:1,i=>{
     const k=margin?i*8:0
     return ref(i%2?'grass':'flowers',first.x-49-k,first.y-7-k*slope,.58+i%3*.15)+
       ref(i%2?'flowers':'grass',last.x+49+k,last.y+7+k*slope,.67+i%2*.22)
   })
   return {y:first.y,art:border+fringe+herbs}
 })
 return beds.sort((a,b)=>a.y-b.y).map(b=>b.art).join('')
}
function walks(single){
 // The paths curve away from the axes after they pass the raised beds.
 const branch=(dx,dy,turn)=>{
   const start=single&&dx<0&&dy>0?'M0 0C-28 203-238 252-374 222':
     `M0 0C${dx*140} ${dy*(80+turn*45)} ${dx*218} ${dy*(122-turn*52)} ${dx*374} ${dy*222}`
   const d=start+`c${dx*178} ${dy*151} ${dx*305} ${dy*112} ${dx*505} ${dy*295}s${dx*238} ${dy*71} ${dx*421} ${dy*233}l${dx*760} ${dy*439}`
   return line(d,'#365d4236',64)+line(d,'#98825f',54)+line(d,'#fae2ae',51)+
     line(d,'url(#garden-cobble)',44)
 }
 const mosaic=oval(0,0,99,56,'#52683c47','none')+oval(0,-2,94,54,'#f3d9a4','#947b57',1.4)+
   oval(0,-2,87,50,'url(#garden-cobble)','#b99668',1.4)+
   oval(0,-2,55,32,'#c3b894','#ffedc3',2.5)+oval(0,-3,49,28,'#e4d6ad','#957256',1)
 return branch(-1,-1,1)+branch(-1,1,-1)+branch(1,-1,-1)+branch(1,1,1)+mosaic
}
function steppingStones(x,y,side){
 return facing(x,y,side,repeat(6,i=>{
   const dx=i*30+Math.sin(i*2)*3,dy=i*8+Math.sin(i*.74)*14
   return at(dx,dy,slab([[-14,0],[-5,-7],[9,-6],[15,1],[4,7],[-10,6]],3,
     i%2?'#e8d9ac':'#d6c69e','#afa47c','#8a8668','#9887687a')+
     line('M-10-1l7-4h6','#fff0cc',1.3),0,.8+(i%3)*.08)
 }))
}
// Clusters sit outside the tending area, leaving clear sight lines even
// when the back row contains a tall Masterwork.
function borders(plan,plants){
 const single=plants.length===1
 const left=Math.min(-368,...plants.map(p=>p.x-150)),right=Math.max(single?242:368,...plants.map(p=>p.x+150))
 const rear=Math.min(-178,...plants.map(p=>p.y-157))
 const front=Math.max(175,...plants.map(p=>p.y+164))
 const grove=[],floor=[],lights=[]
 const tree=(x,y,k,kind)=>{
   const size=kind==='oak'?47:35
   floor.push(sunShade(x,y,size*k)+
     at(x,y,layer('garden-shadow',polygon([[0,0],[65*k,13*k],[104*k,0],[58*k,-14*k]],'#23484233')))+
     ref('grass',x-21*k,y+5,.94)+stone(x+30*k,y+2,.72))
   grove.push({x,y,k,kind})
 }
 const thicket=(x,y,side,scale)=>{
   tree(x+side*54*scale,y-44*scale,scale*1.45,'pine')
   tree(x,y,scale,'oak')
   tree(x+side*78*scale,y+14*scale,.95*scale,'pine')
   floor.push(ref('flowers',x-side*38,y+12,1.13)+ref('flowers',x+side*19,y+18,.72))
 }
 const lampAt=(x,y)=>{
   floor.push(ref('flowers',x+14,y+8,.76))
   lights.push(ref('lamp',x,y))
 }
 thicket(left,9,-1,1.07)
 thicket(right,-12,1,1.06)
 thicket(-65,rear,-1,.97)
 tree(62,rear+3,1.31,'pine')
 tree(103,rear+16,.79,'pine')
 // Keep the outer woods clear of the winding walks when zoomed out.
 const back=Math.min(rear-105,-Math.abs(left)*slope-192)
 const far=Math.max(front+130,right*slope+194)
 thicket(left-49,back,-1,1.2)
 thicket(right+31,back+46,1,1.24)
 thicket(left-22,far+31,-1,1.28)
 thicket(right+32,far+49,1,1.15)
 thicket(-61,front+131,-1,1.2)
 tree(48,front+106,1.32,'pine')
 tree(114,front+135,1.2,'oak')
 for(const side of [-1,1]){
   const x=side===1?right:left
   const edge=x+side*122
   floor.push(steppingStones(x-side*56,single&&side>0?35:68,side)+
     steppingStones(edge,-143,side)+
     ref('grass',x-side*54,54,.88)+ref('flowers',x+17,124,.85)+
     stone(x+42,130,.78)+ref('grass',side*57,rear+30,.72))
   if(single&&side>0)lampAt(149,-35)
   if(!single){
     const offset=Math.abs(x)*.53
     let y=offset*slope+93
     // Move the seating bays around the nearest mature plant.
     while(plants.some(p=>Math.abs(p.x-side*offset)<158&&Math.abs(p.y-y)<126))y+=40
     floor.push(facing(side*offset,y,side,gardenSeat(0,0))+
       ref('flowers',side*(offset+29),y+22,.92)+ref('grass',side*(offset-39),y-9,.8))
     lampAt(side*(offset+60),y+12)
     lampAt(side*(offset+34),-y-8)
   }
   lampAt(edge+side*70,85)
   thicket(edge+side*238,-27,side,1.35)
   if(Math.abs(x)>450){
     thicket(x+side*69,-153,side,.94)
     tree(x+side*16,164,.94,'pine')
   }
   for(let a=215;a<Math.abs(x)-80;a+=169){
     const y=rear+((a*(side+7))%97)-55
     if(Math.abs(y+a*slope)>77)tree(side*a,y,1+(a%3)*.1,(a+side)%3?'oak':'pine')
   }
 }
 floor.push(facing(42,rear+56,-1,gardenSeat(0,0))+
   gardenSeat(-39,front-28)+ref('flowers',-88,front-51,.93)+
   ref('grass',58,front-47,.9)+stone(77,front-42,.77))
 if(single){
   floor.push(steppingStones(-306,-28,1)+
     facing(130,30,-1,gardenSeat(0,0))+ref('flowers',166,10,.83))
   lampAt(-272,-50)
 }
 lampAt(-91,rear+56)
 lampAt(11,front-38)
 const trees=grove.sort((a,b)=>a.y-b.y).map(({x,y,k,kind},i)=>{
   const baseX=plan.cx+x,baseY=plan.cy+y
   // Keep the distant groves on the static ground layer.
   if(Math.abs(x)>plan.width/2+135||Math.abs(y)>plan.height/2+110){
     floor.push(ref(kind,x,y,k))
     return ''
   }
   return `<svg class="garden-tree" aria-hidden="true" viewBox="-78 -160 156 168"
     style="left:${baseX-78*k}px;top:${baseY-160*k}px;width:${156*k}px;height:${168*k}px;animation-delay:-${(i*17)%37/6}s;animation-duration:${5+(i%5)*.76}s">
      <use href="#garden-${kind}"/>
    </svg>`
 }).join('')
 return {ground:floor.join(''),lamps:lights.join(''),trees}
}
function meadow(){
 // All details are inset into the repeat. The pattern shares the garden
 // transform, so the turf stays planted under the moving camera.
 return `<pattern id="garden-meadow" width="604" height="362" patternUnits="userSpaceOnUse">
    <rect width="604" height="362" fill="var(--lawn)"/>
    <path d="M13 89l93-57 84 15 76 41-115 56-73-16ZM280 268l119-72 68 12 78 47-72 38-92 26Z" fill="#fff39910"/>
    <path d="M68 262l52-27 57-6 51 23-39 33-78 9ZM354 61l72-30 61 16 54 40-75 42-74-21Z" fill="#1867470c"/>
    ${repeat(65,i=>{
     const x=18+i*173%568,y=14+(i*67+i*i*13)%332
     return polygon(diamond(x,y,6+(i*17)%12),i%3?'#ffffc017':'#2d755016')
    })}
    ${repeat(50,i=>at(12+(i*71+i*i*9)%580,11+i*83%340,
     path('M-6-3L-2-1 0-7 1-1 6-4 3 1-4 1Z','#326d4c52','none')+
     line('M2-5l2-2','#fffbc17d',1.4),0,.48+(i%7)*.11))}
    ${repeat(14,i=>at(20+(i*83)%564,15+(i*79+i*i*17)%324,
     flower(0,0,5,i%2?'#fff4c5':'#ffd065',.18)+flower(8,4,5,cream,.12)))}
    ${ref('flowers',90,172,.57)+ref('grass',68,179,.46)+ref('grass',358,296,.65)+
       ref('flowers',423,64,.61)+stone(459,77,.45)+ref('grass',288,130,.56)}
  </pattern>`
}
function materials(){
 return `<defs>
   ${meadow()}
   <pattern id="garden-cobble" width="32" height="18.48" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
    <rect width="32" height="18.48" fill="#b2aa86"/>
    <path d="M.6.4h14.8v8H.6Zm16 0h14.8v8H16.6Zm-16 9H7v8H.6Zm24 0h7v8h-7Z" fill="#e6d6ae"/>
    <rect x="8.5" y="9.5" width="15" height="8" rx="1" fill="#f7e9c4"/>
   </pattern>
   <pattern id="garden-loam" patternUnits="userSpaceOnUse" width="24" height="14">
    <path d="M1 6l4-2 5 3-4 2ZM19 3l2-1 2 2-2 2Z" fill="#623f3361"/>
    <path d="M13 12l3-2 4 2-4 1ZM9 2l3-2 2 2-2 1Z" fill="#f2b57973"/>
   </pattern>
   <radialGradient id="garden-light"><stop stop-color="#ffed9e" stop-opacity=".96"/><stop offset=".42" stop-color="#ffc04a" stop-opacity=".35"/><stop offset="1" stop-color="#ffe095" stop-opacity="0"/></radialGradient>
   <g id="garden-flowers">${shrubs()}</g>
   <g id="garden-grass">${repeat(5,i=>spear(0,0,i*29-58,.58+i%2*.22,i%2?'#87b773':'#50876c'))}</g>
   <g id="garden-pine">${groveTree()}</g>
   <g id="garden-oak">${oak()}</g>
   <g id="garden-lamp">${lamp()}</g>
 </defs>`
}
export function outdoorGarden(plan){
 const {cx,cy,width,height,plots}=plan
 const local=plots.map(p=>({...p,x:p.x-cx,y:p.y-cy}))
 const {ground,lamps,trees}=borders(plan,local)
 const landscape=walks(local.length===1)+ground+birdbath()+herbBeds(local)
 const fireflies=repeat(17,i=>{
   const x=(i*137+83)%width,y=(i*211+59)%height
   return `<i class="garden-firefly" aria-hidden="true" style="left:${x}px;top:${y}px;animation-duration:${4+i%7}s;animation-delay:-${i*.83}s"></i>`
 })
 return `<svg class="garden-ground" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
   ${materials()}
   <defs><rect id="garden-turf" class="garden-grass"/></defs>
   <use href="#garden-turf" fill="url(#garden-meadow)"/>
   ${at(cx,cy,landscape)}
   <use href="#garden-turf" fill="var(--sky-tint)"/>
   ${at(cx,cy,lamps)}
 </svg>${trees}${fireflies}`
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
