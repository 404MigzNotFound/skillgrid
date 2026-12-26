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
const path=(d,fill,stroke='none',w=.82)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const line=(d,color=ink,w=2.5)=>path(d,'none',color,w)
const oval=(x,y,a,b,fill,stroke='none',w=.8)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const dot=(x,y,r,color,edge='none')=>oval(x,y,r,r,color,edge)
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
 path('M0 0C-8-4-13-14-9-23Q-6-31 2-36C13-26 15-10 0 0',color)+
 path('M0 0Q-4-14 2-35C13-26 15-10 0 0','#183a4930')+
 path('M-7-11Q-12-24 2-35Q-2-22-7-11','#ffe89733')+
 line('M-8-18Q-9-26 1-34M0-3Q-2-13 1-29M-1-15L-6-21','#fff8c881',.94),a,size)
const spear=(x,y,a,size,color)=>at(x,y,path('M0 0Q-15-9 0-37Q15-9 0 0',color)+
 path('M0 0Q15-9 0-37Q5-10 0 0','#16394230')+
 line('M-6-14Q-5-23-1-32','#fff5bb9c',1.17),a,size)
const shine=(x,y,r,color)=>at(x,y,path('M-9-3L-3-9H4L10-2 8 5 2 9-6 7-10 2Z',color)+
 path('M-8-3L-3-8H3L0-2-6 1Z','#fff9b99c','none')+path('M-6 7L3 2 9-2 8 5 2 9Z','#2b354b47','none'),0,r*.1)
const light=(x,y,r=4,color=mint)=>motion('light',shine(x,y,r,color),Math.abs(x)*.09)
const star=(x,y,s=1,color=gold)=>at(x,y,path('M0-10L3-3 9 0 3 3 0 10-3 3-9 0-3-3Z',color,'#fffbcb',1.3),0,s)
const coin=(x,y)=>shine(x,y,8,gold)+line(`M${x} ${y-4}v8`,'#b76c22',2.6)
const flower=(x,y,n,color,r=1)=>at(x,y,radial(n,oval(0,-9,5,8,color))+dot(0,0,6,gold),0,r)
const pixel=path('M-3-8H3V-3H8V3H3V8H-3V3H-8V-3H-3Z',gold)
const crown=path('M-14 0L-18-17-7-10 0-23 7-10 18-17 14 0Z',gold)+line('M-12-4H12','#fff4a5')+shine(0,-9,3,rose)
const halo=(x,y,w)=>oval(x,y,w,w*.28,'none',gold,3)
const jade='#4E856B',sage='#7FA89E',fern='#6FA384',clayRed='#C96A42'
const coral='#df7956',ochre='#cc8d36',violet='#7665a5'
const facet=(x,y,r,color,aspect=.7)=>oval(x,y,r,r*aspect,color)
const spray=(n,a,spread,size,color)=>repeat(n,i=>leaf(0,-4,a+(i-(n-1)/2)*spread,
  size*(1-.09*Math.abs(i-(n-1)/2)),color[i%color.length]))
const crownWood=d=>line(d,'#674e3d',8)+line(d,'#aa7951',6)+line(d,'#d2a173',1.5)
const branch=d=>line(d,'#365f43',4.4)+at(-.48,-.35,line(d,'#86ad59',2.7))+at(-1,-.65,line(d,'#fff0a47d',.85))
const bud=(x,y,color,s=1)=>at(x,y,path('M0 0C-8-4-11-15 0-23C11-17 9-5 0 0',color)+path('M0 1Q-6 0-9-11L0-5 9-11Q6 0 0 1',jade),0,s)
const rosette=(n,color,inner,s=1)=>at(0,0,
  radial(n,leaf(0,-1,0,.94,color))+
  radial(n,leaf(0,0,0,.62,inner),180/n)+facet(0,0,8,gold,1),0,s)
const petalHead=(x,y,n,color,inner,s=1)=>at(x,y,rosette(n,color,inner,s))
const cluster=(x,y,color,s=1)=>at(x,y,facet(-10,0,13,color)+facet(10,-3,14,color)+
  facet(-3,-11,15,color)+facet(0,0,15,color),0,s)
const column=(x,y,width,height,color)=>at(x,y,box(-width/2,-height,width,height,color,width*.32)+oval(0,-height+width*.12,width*.45,width*.167,'#fff5c652'))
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
const seedpod=(x,y,a,s=1)=>at(x,y,path('M0 0C-17-16-16-38 1-56C16-34 15-14 0 0','#83a93b')+
 path('M1-3C-11-15-11-33 0-48Q19-21 1-3','#43702c')+
 repeat(3,i=>facet(-1,-14-10*i,5.75,'#c7d86e',1))+
 line('M0-2Q17-19 1-50','#97bb54',3),a,s)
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
   path('M-38-50Q0-29 37-52Q2 2-38-50','#44934c')+
   oval(0,-47,36,12,'#ae4733')+
   path('M-30-43L-20-50-16-38-7-47 0-35 9-46 16-39 24-49 27-43Q0-22-30-43',cream)+
   motion('snap',path('M-40-53C-32-95 28-101 39-56Q0-44-40-53','#5ea539')+
     path('M-32-54L-23-44-18-53-9-42-3-52 5-42 13-54 20-46 28-55Z',cream)+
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
 'tier-trade-0':()=>path('M-7-18Q-41-17-40-44Q-33-53-24-47Q-26-31-7-31','#73a851')+
   path('M8-11Q40-8 40-36L24-38Q25-23 8-25','#649845')+column(0,-1,27,68,'#84af3f')+
   line('M-7-12V-57M1-11V-63M7-12V-59','#eff1aa96',1.4)+line('M-31-30V-67M31-19V-74','#755137',2)+
   column(-31,-36,16,17,'#d85743')+column(31,-30,16,31,'#328563')+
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

const families=['cyber','net','trade','ai','music','software','game','cloud']
const bands=[pine,blue,ochre,coral,'#9a643f',jade,violet,sage,clayRed]
const specials=['welcome','badge-bolt','badge-flame','badge-map','badge-trophy','speed-clock']

// The same clay profile and soil line are used in the guide and on the model.
function bract(tone,tilt){
 const eyes=mirror(oval(4.6,-2,1.55,2.3,'#352d25')+dot(4.2,-2.94,.49,ivory))
 return at(0,-7,
   path('M-12-3Q-11-13 0-12C15-13 16 5 1 6Q-11 6-12-3',tone)+
   layer('face-content',layer('bot-blink',eyes))+
   layer('face-thirsty',mirror(oval(4.5,-1,1.5,1.85,'#352d25')))+
   layer('face-bug',eyes+mirror(line('M2-4L6-6',ink,1.1)))+
   layer('face-happy',mirror(line('M2-1Q4-5 6-1',ink,1.5))),tilt)
}
function potPortrait(pot){
 const rim=pot===1?'#e2d4bf':pot===0?'#ad6b3b':'#eb883c'
 const body=[
   path('M-32-8Q-39 9-28 20Q0 35 28 20Q39 9 32-8Z','#a76a39')+
     repeat(6,i=>line(`M${i*10-25}-3v24`,'#5e342a66',1))+
     line('M-32 0Q0 19 32 0M-30 13Q0 31 30 13','#665548',4),
   path('M-38-6L-23 19Q0 32 23 19L38-6Z','#c8b69d')+
     path('M16 3L38-6 23 19 9 24Z','#84736470'),
   oval(0,21,28,8,'#bba48b')+oval(0,18,28,7,'#e2d4bf')+
     path('M-31-8L-22 14Q0 26 22 14L31-8Z','#c46332'),
   slab(diamond(0,-4,41),16,'#ca8746','#be7138','#804329')+
     polygon(diamond(0,-4,34),'#84462c')
 ][pot]
 return body+(pot===3?'':oval(0,-3,36,14,rim)+oval(0,-8,36,14,rim)+oval(0,-8,30,11,'#834b2b'))
}
function soilLine(pot,field){
 const r=field?[23,26,23,30][pot]:29
 const surface=pot===3?polygon(diamond(0,-6,r),'#361e19bf'):oval(0,-7,r,r*(field?.61:.38),'#361e19a8')
 return (field?'':potPortrait(pot))+layer('moist-soil',surface)+
   oval(3,-5,r*.74,6,'#301b1a51')+oval(1,-6,12,4,'#301b1a66')
}

// Each original species keeps its own silhouette. Soft highlights, leaf
// undersides and sky reflections share the illumination of its planting spot.
function clayFinish(art,prefix){
 const colors=new Map()
 const body=art.replace(/fill="(#[0-9a-f]{6})"/gi,(_,color)=>{
   if(!colors.has(color))colors.set(color,prefix+'-'+colors.size)
   return 'fill="url(#'+colors.get(color)+')"'
 })
 const defs=Array.from(colors,([color,id])=>
   `<radialGradient id="${id}" cx="36%" cy="24%" fx="26%" fy="18%" r="83%" color="${color}" style="color:color-mix(in srgb,${color},#929775 var(--dry-tone,0%))">
     <stop class="bud-glint" stop-color="currentColor"/>
     <stop class="bud-light" offset=".29" stop-color="currentColor"/>
     <stop offset=".49" stop-color="currentColor"/>
     <stop class="bud-shade" offset=".83" stop-color="currentColor"/>
     <stop class="bud-bounce" offset="1" stop-color="currentColor"/>
   </radialGradient>`).join('')
 const glaze=`<linearGradient id="${prefix}-rim" x2="44%" y2="100%">
   <stop stop-color="#fff5b6" stop-opacity=".8"/>
   <stop offset=".53" stop-color="#fffbc2" stop-opacity="0"/>
   <stop offset="1" stop-color="#8cdae2" stop-opacity=".38"/>
 </linearGradient>`
 return '<defs>'+defs+glaze+'</defs>'+body.replaceAll('stroke="none" stroke-width="0.82"',
   `stroke="url(#${prefix}-rim)" stroke-width=".83"`)
}
export function plantArt({id},stage,pot=2,field=false){
 const [type,family,tier]=id.split('-'),rare=type==='boss',night=type==='phoenix'
 const profile=night?+family:families.includes(family)?families.indexOf(family):8
 const trim=night?7:rare?6:({first:0,tier:1+Number(tier),master:5})[type]??specials.indexOf(id)
 const tone=night?'#87b8bd':rare?'#dcb358':['#8cb766','#6ebdb9','#bac958','#98be60','#a3bc45','#7ac496','#a7a6d6','#8accba','#a1bc48'][profile]
 const span=[.61,.78,.98,1.1][stage],lean=(profile*3+trim*5)%9-4
 const side=leaf(1,-7,66,stage===0?.53:.8,stage===3?gold:'#8aa835')+
   (stage>0?leaf(2,-8,42,stage===1?.45:.79,'#649435'):'')
 const leaves=layer('bot-foliage',layer('bot-leaf',side)+
   `<g transform="scale(-1 1)">${layer('bot-leaf bot-far',side)}</g>`)
 const shoots=stage===0?'':mirror(bud(18,-10,night?ice:rare?gold:bands[profile],stage===1?.48:.68))
 const crest=at(0,-6,designs[id](),lean,span)
 const award=rare||night?at(0,-6-93*span,crown,0,.52*span):''
 const radiance=stage===3?mirror(leaf(8,-12,53,1.07,gold)+
   motion('spark',star(39,-43,.47,night?ice:gold)+star(24,-84,.38))):''
 const stem=layer('bot-stem',layer('bot-fan',layer('bot-flutter',crest+award)))
 const shoot=layer('bot-shoot',leaves+stem+shoots+layer('bot-face',bract(tone,lean)))
 const song=layer('bot-song',at(30,-49,layer('note-a',musicNote))+
   at(-37,-40,layer('note-b',at(0,0,musicNote,-22,.86))))
 const art=layer('bot-pot',soilLine(pot,field))+radiance+layer('bot-spring',at(0,-3,shoot))+song
 const phase=-((profile*17+trim*31)%49)/11
 const tempo=(2.64+profile*.19+trim*.087).toFixed(3)
 return `<svg class="botanical${night?' nocturne':rare?' gilt':''}" data-stage="${stage}" data-species="${id}" data-planter="${pot}"
    viewBox="-59 -115 118 147" aria-hidden="true" style="--cycle:${tempo}s;--phase:${phase}s" stroke-linejoin="round" stroke-linecap="round">
   ${clayFinish(art,'clay-'+id+(field?'-bed':'-guide'))}</svg>`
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
const gardenLighting=`
.botanical stop{transition:stop-color .48s}
.botanical .bud-glint{stop-color:color-mix(in srgb,currentColor,#fff4b9 var(--sun-kiss,49%))}
.botanical .bud-light{stop-color:color-mix(in srgb,currentColor,#ffda69 19%)}
.botanical .bud-shade{stop-color:color-mix(in srgb,currentColor,#102f3d 43%)}
.botanical .bud-bounce{stop-color:color-mix(in srgb,currentColor,#abd6ca 33%)}
[data-raining] .botanical .bud-glint{stop-color:color-mix(in srgb,currentColor,#d7f8ee 36%)}
:root[data-theme=night] .botanical .bud-glint{stop-color:color-mix(in srgb,currentColor,#ffdb7b var(--lamp-kiss,36%))}
:root[data-theme=night] .botanical .bud-light{stop-color:color-mix(in srgb,currentColor,#ffae4e calc(var(--lamp-kiss,36%)*.54))}
:root[data-theme=night] .botanical .bud-shade{stop-color:color-mix(in srgb,currentColor,#142945 57%)}
:root[data-theme=night] .botanical .bud-bounce{stop-color:color-mix(in srgb,currentColor,#82bdde 36%)}
.conservatory:not([data-raining]) .basin-ring{
 animation:pond-glint 4.7s ease-out infinite;
 width:34px;height:16px;border:1.5px solid #d9fffa;border-left-color:transparent;border-right-color:transparent
}
@keyframes pond-glint{
 0%{transform:scale(.14);opacity:0}
 16%{opacity:.64}
 68%,100%{transform:scale(1.23);opacity:0}
}
`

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
  return parts+plantMotion+toolMotion+gardenLighting
}

// A tile measures one unit along each of the two diagonal axes. The camera,
// hit targets, lanterns and water rings share this orthographic projection.
const X=78,Y=48,Z=87
const project=([u,v,h])=>[(u-v)*X,(u+v)*Y-h*Z]
const potHeight=[.39,.31,.52,.19]
export function gardenPlan(count){
 const n=count<=8?6:Math.max(7,Math.ceil(Math.sqrt(count*1.75+23)))
 const tiles=[],plots=[],lights=[],pools=[]
 const inset=n-6,mid=Math.floor(n/2)
 const layout=[
   'tsgftr',
   'cdgwjs',
   'tlpppg',
   'gppppd',
   'gjwpld',
   'wbbwag'
 ]
 for(let v=0;v<n;v++)for(let u=0;u<n;u++){
   const i=u>=mid?u-inset:u,j=v>=mid?v-inset:v
   let code=layout[j]?.[i]
   if((u>=3&&u<3+inset)||(v>=3&&v<3+inset))
     code=v===0||u===0?((u+v)%4?'r':'t'):v===n-1||u===n-1?((u+v)%5?'g':'w'):
       (u+2*v)%7===0?'d':(u+v)%5===0?'s':(u+v)%3?'p':'g'
   const kind=({c:'s',t:'g',f:'g',r:'s',l:'d',b:'g',a:'g',j:'g'})[code]||code
   let h=.44+Math.max(0,Math.floor((n-1-u-v)/3))*.23
   if(code==='t')h+=.31
   if(code==='w')h=.22
   if(u===2&&v===0)h+=.56
   if(u===1&&v===1)h+=.2
   if(u===mid&&v===mid)h+=.28
   if(u===n-1&&v===n-3)h=.44
   const tile={u,v,h,code,kind}
   tiles.push(tile)
   if(code==='l'||code==='j'||code==='c')lights.push([u,v,h+(code==='l'?.29:code==='c'?.51:.22)])
   if(code==='w')pools.push([u,v,h])
 }
 const cell=(u,v)=>tiles[v*n+u]
 const preferred=[[mid,mid],[0,n-2],[n-2,2],[mid,n-2],[1,1],[n-1,n-2],[n-1,1],[1,mid]]
 const candidates=tiles.filter(t=>'psdg'.includes(t.code)&&!(t.u===2&&t.v===0)&&!(t.u===n-1&&t.v===n-3))
 // Spread large collections over successive terraces. Prefer empty sight
 // lines in screen space to prevent pots from obscuring shorter specimens.
 const order=preferred.map(([u,v])=>cell(u,v))
 const size=n===6?1.28:n<=8?1.15:1.02
 for(let k=0;k<count;k++){
   const pot=[2,2,1,0,3,1,0,3][k%8]
   const position=t=>{
     const [x,y]=project([t.u,t.v,t.h+potHeight[pot]])
     return {x,y:y+32*size,size,pot}
   }
   let t=order[k]
   if(n>6&&k){
     let best=-1
     for(const tile of candidates){
       const {x,y}=position(tile)
       let nearest=Infinity
       for(const p of plots)nearest=Math.min(nearest,((p.x-x)/105)**2+((p.y-y)/133)**2)
       if(nearest>best){t=tile;best=nearest}
     }
   }
   candidates.splice(candidates.indexOf(t),1)
   t.plot=k
   plots.push(position(t))
 }
 const left=-n*X-12,right=n*X+12
 const top=Math.min(...tiles.map(t=>project([t.u,t.v,t.h])[1]-(t.code==='t'?204:92)),
   ...plots.map(p=>p.y-143*p.size))-6
 const bottom=(2*n-1)*Y+18
 const place=point=>{const [x,y]=project(point);return [x-left,y-top]}
 return {n,mid,tiles,lights,cx:-left,cy:-top,width:right-left,height:Math.ceil(bottom-top),
   plots:plots.map(p=>({...p,x:p.x-left,y:p.y-top})),pools:pools.map(place),lamps:lights.map(place)}
}

export function outdoorGarden(plan){
 const {width,height,pools,lamps}=plan
 const pin=(cls,x,y,style='')=>`<i class="${cls}" style="left:${x}px;top:${y}px;${style}"></i>`
 return `<div class="garden-ground" style="width:${width}px;height:${height}px" aria-hidden="true">
   <div class="garden-shadow" style="top:${plan.cy-46}px"></div>
   <canvas class="clay-terrain"></canvas>
   ${pools.map(([x,y])=>repeat(3,i=>pin('basin-ring',x+[6,-26,25][i],y+[-10,3,6][i],`animation-delay:-${i*.73}s`))).join('')}
   ${lamps.map(([x,y],i)=>pin('lantern-glow',x,y,`animation-delay:-${i*.34}s`)).join('')}
   ${repeat(16,i=>{
     const [x,y]=lamps[i%lamps.length]
     return pin('garden-firefly',x+Math.cos(i*2)*58,y-27+Math.sin(i*3)*62,`animation-duration:${4+i%5}s;animation-delay:-${i*1.23}s`)
   })}
 </div>`
}

// Model the static clay once per exposure, independently of camera movement.
// All surfaces use actual height, including the inside of each basin.
function sculpture(plan,wet){
 const mesh=[]
 let state=19937
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const pick=colors=>colors[Math.floor(rand()*colors.length)]
 const tri=(a,b,c,color)=>mesh.push([a,b,c,color])
 const quad=(a,b,c,d,color)=>{tri(a,b,c,color);tri(a,c,d,color)}
 const ring=(x,y,z,r,sides,start=0,ry=r)=>Array.from({length:sides},(_,i)=>{
   const a=i*2*Math.PI/sides+start
   return [x+r*Math.cos(a),y+ry*Math.sin(a),z]
 })
 function join(a,b,color){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     quad(a[i],a[j],b[j],b[i],Array.isArray(color)?color[i%color.length]:color)
   }
 }
 function lid(r,color){
   for(let i=2;i<r.length;i++)tri(r[0],r[i-1],r[i],color)
 }
 function turn(x,y,z,sides,profile){
   let last
   for(const [h,r,color] of profile){
     const next=ring(x,y,z+h,r,sides,Math.PI/sides)
     if(last)join(last,next,color)
     last=next
   }
   lid(last,profile.at(-1)[2])
 }
 function brick(x,y,z,w,d,h,color,bevel=.015,top=color){
   const a=w/2,b=d/2,s=Math.min(a/2,b/2,h/2,bevel)
   const rect=(u,v,H)=>[[x-u,y-v,H],[x+u,y-v,H],[x+u,y+v,H],[x-u,y+v,H]]
   const edge=rect(a,b,z+h-s),cap=rect(a-s,b-s,z+h)
   join(rect(a,b,z),edge,color)
   join(edge,cap,top)
   lid(cap,top)
 }
 // Tapered, oriented lengths for branches, stems and carved needles.
 function shoot(x,y,z,dx,dy,dz,r,end,color,sides=7){
   const l=Math.hypot(dx,dy,dz),a=Math.atan2(dy,dx)
   const c=Math.cos(a),s=Math.sin(a),k=dz/l,t=Math.hypot(dx,dy)/l
   const make=(f,r)=>Array.from({length:sides},(_,i)=>{
     const q=i*2*Math.PI/sides,u=r*Math.cos(q),v=r*Math.sin(q)
     return [x+dx*f+u*c*k-s*v,y+dy*f+u*s*k+c*v,z+dz*f-u*t]
   })
   const tip=make(1,end)
   join(make(0,r),tip,color)
   if(end)lid(tip,color)
 }
 function ball(x,y,z,rx,ry,rz,color,N=10){
   let last
   for(let i=0;i<=6;i++){
     const a=(i/6-.5)*Math.PI
     const row=ring(x,y,z+rz*Math.sin(a),rx*Math.cos(a),N,0,ry*Math.cos(a))
     if(i)join(last,row,color)
     last=row
   }
 }
 const stone=0xebd9b9,rock=0xc7b69d,oak=0xd38a40,honey=0xe7ad57,wood=0x985631
 const ivory=0xffedc9,iron=0x423731,brass=0xb87c37
 const soil=wet?0x684231:0xad6742,loam=wet?0x4e3226:0x8b5036
 function turf(x,y,z,density){
   for(let i=0;i<density;i++){
     const u=x+(rand()-.5)*.94,v=y+(rand()-.5)*.94
     if(density<54&&Math.hypot(u-x,v-y)<.33)continue
     const h=.052+rand()**2*.089
     shoot(u,v,z-.017,.012+rand()*.028,rand()*.03,h,.049+rand()*.036,.023,
       pick([0xc8d54c,0xc3d14d,0xb5c540,0xd5db56,0xabbf42]),5)
   }
 }
 function patch(x,y,z,s=1){
   for(let i=0;i<13;i++){
     const a=2.4*i,d=(.25-.01*i)*s,h=(.13+.022*i)*s
     const u=Math.cos(a)*d,v=Math.sin(a)*d,r=.067*s
     const color=pick([0x729331,0xa4bf31,0x89aa26,0xa7c136,0x608539])
     shoot(x,y,z,u,v,h,.025,r,color)
     shoot(x+u,y+v,z+h,.4*u,.4*v,.35*h,r,.004,color)
   }
 }
 function fir(x,y,z,s){
   turn(x,y,z,9,[[0,.081*s],[1.2*s,.052*s,wood]])
   for(let k=0;k<4;k++){
     const radius=(.419-.057*k)*s,base=z+(.43+k*.32)*s
     const colors=[[0x5b692e,0x55622c],[0x6b793b,0x627434],[0x7c8940,0x6d7d35],[0x85923c,0x738433]][k]
     turn(x,y,base,10,[[0,radius*.74],[.63*s,.012,colors[1]]])
     for(let i=0;i<7;i++){
       const a=i*2*Math.PI/7+k*.35,u=radius*Math.cos(a),v=radius*Math.sin(a)
       const h=.53*s
       shoot(x,y,base+h,u*.71,v*.71,-h*.78,.036*s,.41*radius,colors[i%2])
       shoot(x+u*.71,y+v*.71,base+h*.22,u*.27,v*.27,-s*(.24+rand()*.12),radius*.41,0,colors[i%2])
     }
   }
   shoot(x,y,z+1.54*s,0,0,s*.61,s*.177,0,0x83943e,11)
 }
 function mushrooms(x,y,z,s){
   for(const [a,b,k] of [[-.16,.08,.73],[.02,-.08,1],[.19,.12,.54]]){
     const r=k*s
     turn(x+a,y+b,z,9,[[0,.041*r],[.26*r,.027*r,ivory],[.26*r,.143*r,stone],[.345*r,.091*r,0xffcb7e],[.37*r,.03*r,0xffd590]])
   }
 }
 function candle(x,y,z){
   turn(x,y,z,12,[[0,.18],[.165,.302,0xb5471e],[.37,.267,0xde681c],[.44,.244,0xf4a128],[.44,.18,0xffc137],[.348,.156,0x953c1e]])
   shoot(x,y,z+.35,0,0,.11,.018,.014,iron)
   ball(x,y,z+.498,.058,.059,.099,0xffe978)
   shoot(x,y,z+.53,.071,0,.151,.059,0,0xffe978)
   for(let i=0;i<10;i++){
     const a=i*.628
     ball(x+.33*Math.cos(a),y+.33*Math.sin(a),z+.063,.086,.08,.092,i%3?ivory:stone,7)
   }
 }
 function lamp(x,y,z,jar){
   if(jar){
     turn(x,y,z,14,[[0,.135],[.035,.177,stone],[.28,.177,0xffdaa0],[.345,.149,ivory],[.38,.158,brass],[.4,.138,0xe7bd74]])
     ball(x+.121,y+.132,z+.171,.039,.039,.058,0xffe978)
     shoot(x+.121,y+.132,z+.183,0,.024,.084,.038,0,0xffe978)
     return
   }
   brick(x,y,z,.327,.327,.06,iron)
   brick(x,y,z+.059,.246,.246,.328,0xffeb81)
   for(const a of [-.14,.14])for(const b of [-.14,.14])brick(x+a,y+b,z+.05,.034,.034,.383,iron,.005)
   brick(x,y,z+.397,.38,.38,.048,iron)
   turn(x,y,z+.445,4,[[0,.267],[.164,.05,iron],[.186,.05,brass]])
   ball(x,y,z+.67,.046,.046,.05,brass)
 }
 function gnome(x,y,z){
   for(const side of [-1,1]){
     ball(x+.11+side*.109,y+.11-side*.109,z+.055,.097,.085,.062,0x724a33)
     ball(x+side*.17,y-side*.17,z+.225,.08,.08,.141,0x6d848a)
   }
   ball(x,y,z+.23,.244,.237,.246,0x59737d)
   ball(x+.092,y+.105,z+.302,.178,.178,.182,ivory)
   ball(x,y,z+.43,.187,.187,.162,0xf7ba87)
   ball(x+.15,y+.155,z+.401,.072,.072,.068,0xe99c6e)
   turn(x,y,z+.452,14,[[0,.215],[.066,.233,0xac3427],[.265,.139,0xd64831]])
   shoot(x,y,z+.717,-.04,.065,.218,.139,.038,0xd64831,12)
   ball(x-.04,y+.065,z+.932,.04,.04,.04,0xe65c41)
 }
 function rail(x,y,z){
   brick(x,y,z,.999,.232,.102,rock)
   for(let i=0;i<3;i++)turn(x-.333+i/3,y,z+.1,8,
     [[0,.119],[.052,.125,stone],[.155,.063,stone],[.247,.11,stone],[.33,.06,stone],[.405,.112,stone]])
   brick(x,y,z+.486,1,.238,.11,stone)
   if(x===1||x===2){
     const u=x===1?x-.4:x+.4
     brick(u,y,z,.261,.277,.612,rock)
     brick(u,y,z+.556,.32,.32,.112,stone)
     brick(u,y,z,.32,.32,.099,stone)
   }
 }
 function deck(x,y,z){
   for(let j=0;j<4;j++)brick(x,y-.375+j*.25,z-.128,.998,.247,.128,oak,.012,j%2?honey:0xedb457)
 }
 function seat(x,y,z){
   for(const s of [-1,1])for(const t of [-1,1])brick(x+.164*s,y+.164*t,z,.072,.072,.225,wood)
   brick(x,y,z+.202,.58,.571,.103,wood)
   brick(x,y,z+.3,.567,.563,.141,0xedaa22,.065,0xffc339)
   for(let i=-1;i<2;i++)brick(x+.132*i,y,z+.437,.059,.41,.011,ivory)
   for(let i=0;i<3;i++)brick(x+.662+.29*i,y,0,.293,.956,.38-.136*i,oak,.018,honey)
 }
 function planter(x,y,z,type){
   if(type===0){
     const staves=[0xa96131,0xbf7c41,0x975334,0xb26a38]
     turn(x,y,z,16,[[0,.292],[.138,.354,staves],[.249,.36,staves],[.401,.323,staves],[.401,.282,honey],[.39,.281,loam]])
     for(const h of [.095,.261])turn(x,y,z+h,16,[[0,.355],[.013,.367,iron],[.053,.366,0x6a5c4c],[.062,.354,iron],[.062,.348,iron]])
   }else if(type===1){
     turn(x,y,z,6,[[0,.218],[.247,.398,rock],[.306,.405,stone],[.334,.39,stone],[.334,.334,ivory],[.31,.319,loam]])
   }else if(type===2){
     turn(x,y,z,10,[[0,.317],[.05,.34,stone],[.101,.234,rock],[.145,.299,stone],[.184,.299,stone]])
     turn(x,y,z+.184,14,[[0,.182],[.036,.205,0xbe572c],[.241,.292,0xcd622e],[.252,.337,0xb75427],[.345,.342,0xe98135],[.37,.325,0xf19641],[.37,.29,0xf9aa58],[.336,.285,loam]])
   }else{
     brick(x,y,z,.787,.787,.19,wood,.016,loam)
     for(const s of [-1,1]){
       brick(x+s*.397,y,z,.073,.868,.224,oak)
       brick(x,y+s*.397,z,.72,.073,.224,oak)
     }
   }
   // The last lid is soil, so the barrel hoops never cover its opening.
   if(type!==3)lid(ring(x,y,z+potHeight[type]+.001,[.282,.319,.285][type],type===1?6:16,Math.PI/(type===1?6:16)),loam)
   for(let i=0;i<11;i++){
     const a=i*2.4,r=.06+rand()*.18
     shoot(x+Math.cos(a)*r,y+Math.sin(a)*r,z+potHeight[type],0,0,.025,.031,.01,i%2?loam:soil,5)
   }
   return z+potHeight[type]
 }
 function pond(x,y,z){
   brick(x,y,0,1,1,z,0x78aca2,.003,0x83bdb6)
   for(const [a,b] of [[-.471,0],[0,-.471]])
      brick(x+a,y+b,z-.01,a?.058:.998,b?.058:.998,.16,0xa9b3a3,.008,stone)
   for(let i=0;i<4;i++){
     const u=x-.25+rand()*.24,v=y+.2+rand()*.18
     ball(u,v,z+.002,.045+rand()*.052,.064,.011,i%2?0x7ea437:0x99bd54,8)
   }
   for(let i=0;i<5;i++)brick(x+rand()*.47-.1,y+rand()*.5-.32,z,.051+rand()*.091,.013,.004,0xc3dfc9)
 }
 for(const {u:x,v:y,h:z,kind,code,plot} of plan.tiles){
   if(kind==='w'){pond(x,y,z);continue}
   if(kind==='d'){
     brick(x,y,0,1,1,z-.121,wood)
     deck(x,y,z)
   }else if(kind==='g'){
     brick(x,y,0,1,1,z,0xa1b33a,.006,pick([0xc1cf47,0xb8cb47,0xbdcc44]))
     turf(x,y,z,plot==null?89:46)
   }else if(kind==='s'){
     brick(x,y,0,1,1,z,loam,.008,soil)
     for(let i=0;i<28;i++)brick(x+rand()*.91-.46,y+rand()*.91-.46,z-.012,.025+rand()*.083,.07,.01+.03*rand(),i%3?soil:loam)
   }else{
     brick(x,y,0,1,1,z-.062,0x92684f)
     brick(x,y,z-.063,.995,.995,.063,rock,.012,pick([0xe4d2ba,0xe8d7c0,0xe7d4be,0xe3cdb6]))
   }
   if(plot!=null){
     planter(x,y,z,plan.plots[plot].pot)
   }else if(code==='t')fir(x,y,z,x===0&&y===0?1.04:.89)
   else if(code==='c')candle(x,y,z)
   else if(code==='l'||code==='j')lamp(x,y,z,code==='j')
   else if(code==='b')rail(x,y+.24,z)
   else if(x===2&&y===0)gnome(x,y,z)
   else if(x===plan.n-1&&y===plan.n-3)seat(x,y,z)
   else if(x===0&&y===plan.n-2){
     turn(x,y,z,9,[[0,.29],[.11,.32,stone],[.19,.224,rock],[.54,.213,stone],[.606,.308,stone],[.668,.31,stone]])
     patch(x,y,planter(x,y,z+.67,2),.92)
   }else if(x===1&&y===1)mushrooms(x,y,planter(x,y,z,1),.93)
   else if(x===plan.n-1&&y===plan.n-2)patch(x,y,planter(x,y,z,1),.76)
   else if(x===plan.mid&&y===plan.n-2){
     const root=planter(x,y,z,0)
     patch(x,y,root,.75)
     shoot(x,y,root,0,0,.44,.033,.022,0x76972c)
     for(let i=0;i<5;i++){
       const a=1.257*i
       shoot(x,y,root+.35,.105*Math.cos(a),.105*Math.sin(a),.21,.049,.068,i%2?0xe35362:0xfc8287)
     }
   }
   else if(code==='s'&&x===1)mushrooms(x,y,z,1.16)
   else if(code==='f'||code==='r'||code==='a'||code==='s')patch(x,y,z,1.08)
   else if(code==='g'&&y!==plan.n-1)patch(x-.12,y+.12,z,.68)
 }
 return mesh
}

// Orthographic height buffers from the sun and the viewer. Rasterizing only
// on mount, weather change or settled zoom keeps this off the animation path.
function triangle(buffer,stride,ids,id,ax,ay,az,bx,by,bz,cx,cy,cz){
 const dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,area=dx*ey-dy*ex
 if(Math.abs(area)<.00001)return
 const xmin=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),xmax=Math.min(stride-1,Math.floor(Math.max(ax,bx,cx)))
 const ymin=Math.max(0,Math.ceil(Math.min(ay,by,cy))),ymax=Math.min(buffer.length/stride-1,Math.floor(Math.max(ay,by,cy)))
 const ds=ey/area,dt=-dy/area
 for(let j=ymin;j<=ymax;j++){
   let s=(xmin-ax)*ds-(j-ay)*ex/area,t=(xmin-ax)*dt+(j-ay)*dx/area
   let index=j*stride+xmin
   for(let i=xmin;i<=xmax;i++,index++,s+=ds,t+=dt){
     if(s<-.00001||t<-.00001||s+t>1.00001)continue
     const z=az+s*(bz-az)+t*(cz-az)
     if(z>=buffer[index]){
       buffer[index]=z
       if(ids)ids[index]=id
     }
   }
 }
}

// Surface response is independent of the model. Project the same brush
// marks into world space at each resolution so they stay put during zoom.
const material=new Map()
for(const [name,colors] of Object.entries({
 flame:[0xffeb81,0xffe978],glass:[0xffdaa0],
 stone:[0xebd9b9,0xc7b69d,0xe4d2ba,0xe8d7c0,0xe7d4be,0xe3cdb6,0xa9b3a3],
 soil:[0x684231,0xad6742,0x4e3226,0x8b5036,0x92684f],
 grass:[0xc8d54c,0xc3d14d,0xb5c540,0xd5db56,0xabbf42,0xc1cf47,0xb8cb47,0xbdcc44,0xa1b33a],
 leaves:[0x729331,0xa4bf31,0x89aa26,0xa7c136,0x608539,0x5b692e,0x55622c,0x6b793b,0x627434,
   0x7c8940,0x6d7d35,0x85923c,0x738433,0x83943e,0x76972c,0x7ea437,0x99bd54],
 wood:[0x985631,0xd38a40,0xe7ad57,0xedb457,0xa96131,0xbf7c41,0x975334,0xb26a38],
 water:[0x83bdb6,0x78aca2,0xc3dfc9]
}))for(const color of colors)material.set(color,name)

let pigment
function preparePigment(){
 if(pigment)return
 pigment=Float32Array.from({length:65536},(_,i)=>{
   const n=Math.imul(i^0x516b,0x45d9f3b)
   return (Math.imul(n^n>>>16,0x45d9f3b)>>>0)/2147483648-1
 })
}
function brush(x,y){
 const a=Math.floor(x),b=Math.floor(y)
 const u=x-a,v=y-b
 const k=(a&255)+((b&255)<<8),l=((a+1)&255)+((b&255)<<8)
 const s=pigment[k]*(1-u)+pigment[l]*u
 const t=pigment[(k+256)&65535]*(1-u)+pigment[(l+256)&65535]*u
 return s+(t-s)*v
}
function patina(kind,u,v,z){
 const x=u+.37*z,y=v-.72*z
 const wash=brush(3.3*x,3.3*y)
 if(kind==='stone'){
   const vein=brush(9*x+wash,17*y)
   const fleck=brush(47*x,72*y)
   return wash*14+vein*8+fleck*4+(fleck>.69?7:0)
 }
 if(kind==='soil')return wash*14+brush(21*x,25*y)*18+brush(59*x,77*y)*8
 if(kind==='wood')return wash*6+brush(4*x,65*y+wash*2)*11
 if(kind==='leaves'||kind==='grass')
   return wash*17+brush(32*(x-y),9*z+5*y)*10+brush(x*41,y*31)*6
 return wash*4
}

// Soft shafts from upper left to lower right, sampled by the foliage too.
function shaft(x,y){
 const d=x-.74*y
 const beam=(center,width)=>{
   const t=Math.max(0,1-Math.abs(d-center)/width)
   return t*t*(3-2*t)
 }
 return Math.min(1,beam(-306,98)*.73+beam(-245,21)*.32+beam(-68,150)*.81+
   beam(-8,32)*.27+beam(174,63)*.68+beam(202,17)*.24+beam(396,142)*.54)
}
export function plantLight(plan,p){
 const x=p.x-plan.cx,y=p.y-p.size*65-plan.cy
 const light=shaft(x,y-(plan.n-2)*Y)
 let glow=0
 for(const [a,b] of plan.lamps){
   const dx=a-p.x,dy=b-y-plan.cy
   const power=1/(1+(dx*dx+dy*dy)/13000)
   glow=Math.max(glow,power)
 }
 return `--sun-kiss:${Math.round(28+light*32)}%;--lamp-kiss:${Math.round(7+glow*83)}%`
}

function clayImage(plan,night,wet,scale,region){
 const {n,lights}=plan
 const {x=0,y=0,width,height}=region||plan
 const cx=plan.cx-x,cy=plan.cy-y
 const w=Math.ceil(width*scale),h=Math.ceil(height*scale)
 const stride=Math.ceil(plan.width*scale),origin=Math.round(y*scale)*stride+Math.round(x*scale)
 const pixels=new Uint8ClampedArray(w*h*4)
 const depth=new Float32Array(w*h).fill(-1),ids=new Uint32Array(w*h)
 const res=Math.min(150,Math.round(1440/(n+4))),span=res*(n+4)
 const sun=night?null:new Float32Array(span*span).fill(-1)
 const mesh=sculpture(plan,wet),faces=new Float32Array(mesh.length*7)
 preparePigment()
 const types=new Array(mesh.length)
 const sunX=wet?.44:.86,sunY=-.25
 const beamOffset=Math.ceil(height*.74)
 const beams=night?null:Float32Array.from({length:Math.ceil(width)+beamOffset+2},
   (_,i)=>shaft(i-beamOffset-cx,-cy-(n-2)*Y))
 for(let id=0;id<mesh.length;id++){
   const [[x,y,z],[u,v,r],[a,b,c],color]=mesh[id]
   const A=(v-y)*(c-z)-(r-z)*(b-y),B=(r-z)*(a-x)-(u-x)*(c-z),C=(u-x)*(b-y)-(v-y)*(a-x)
   const len=Math.hypot(A,B,C)
   if(len<1e-8)continue
   const sign=A+B+C*2*Y/Z<0?-1:1
   const nx=A*sign/len,ny=B*sign/len,nz=C*sign/len
   const k=id*7
   faces[k]=nx;faces[k+1]=ny;faces[k+2]=nz
   faces[k+3]=color>>16;faces[k+4]=(color>>8)&255;faces[k+5]=color&255
   faces[k+6]=Math.max(0,(-sunX*nx-sunY*ny+nz)/Math.hypot(sunX,sunY,1))
   types[id]=material.get(color)
   triangle(depth,w,ids,id,
     ((x-y)*X+cx)*scale,((x+y)*Y-z*Z+cy)*scale,z,
     ((u-v)*X+cx)*scale,((u+v)*Y-r*Z+cy)*scale,r,
     ((a-b)*X+cx)*scale,((a+b)*Y-c*Z+cy)*scale,c)
   if(!night)triangle(sun,span,null,0,
     (x+sunX*z+1)*res,(y+sunY*z+2)*res,z,
     (u+sunX*r+1)*res,(v+sunY*r+2)*res,r,
     (a+sunX*c+1)*res,(b+sunY*c+2)*res,c)
 }
 const samples=[]
 for(let i=0;i<12;i++){
   const radius=(i%2?6:18)*scale,dx=Math.round(Math.cos(i*2.4)*radius),dy=Math.round(Math.sin(i*2.4)*radius)
   const u=dx/(2*X*scale),v=dy/(2*Y*scale)
   samples.push([dx+dy*w,v+u,v-u])
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const index=j*w+i,z=depth[index]
   if(z<0)continue
   const k=ids[index]*7,nx=faces[k],ny=faces[k+1],nz=faces[k+2]
   const side=(i/scale-cx)/(2*X),forward=(j/scale-cy+z*Z)/(2*Y)
   const u=forward+side,v=forward-side
   // Creases, contact shadows and the soft occlusion under overhangs.
   let ao=0
   for(let s=0;s<samples.length;s++){
     const sample=samples[s],near=depth[index+sample[0]]
     if(!(near>=0))continue
     const dz=near-z,du=sample[1]+dz*Z/(2*Y),dv=sample[2]+dz*Z/(2*Y)
     const d2=du*du+dv*dv+dz*dz
     const dot=du*nx+dv*ny+dz*nz
     if(dot>.002&&d2<.56)ao+=dot/(Math.sqrt(d2)*(1+10*d2))
   }
   const kind=types[ids[index]],grass=kind==='grass',leaf=kind==='leaves'
   const ambient=Math.max(.45,1-(grass?.055:.1)*ao)
   const paint=patina(kind,u,v,z)
   const redBase=faces[k+3]+paint,greenBase=faces[k+4]+paint*.88,blueBase=faces[k+5]+paint*.66
   const facing=Math.max(0,1-(nx+ny+nz*2*Y/Z)*.558)
   const edge=facing*facing*(leaf||grass?1:.42)
   let red,green,blue,glow=0,lit=0
   if(night){
     // Cool sky bounce remains visible between the overlapping lamp pools.
     const moon=(.36+.103*nz+.098*nx-.037*ny)*ambient
     for(let l=0;l<lights.length;l++){
       const p=lights[l],dx=p[0]-u,dy=p[1]-v,dz=p[2]-z,d2=dx*dx+dy*dy+dz*dz
       if(d2>5.2)continue
       const diffuse=Math.max(0,(dx*nx+dy*ny+dz*nz)/Math.sqrt(.003+d2))
       glow+=((1.5*diffuse+.34)/(1+3.3*d2))*(1-d2/5.2)
     }
     glow*=ambient
     red=redBase*(moon*.68+glow*1.59)+glow*61+8+edge*14
     green=greenBase*(moon*.97+glow*1.02)+glow*18+12+edge*29
     blue=blueBase*(moon*1.18+glow*.31)+20+edge*45+11*moon
   }else{
     const offset=Math.floor((v+sunY*z+2)*res)*span+Math.floor((u+sunX*z+1)*res)
     const bias=z+.029
     // A small central kernel keeps contacts crisp. Distant casters
     // get a wider penumbra on the walks and lower terraces.
     let shadow=0
     const spread=sun[offset]-z>.25?3:1
     for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
       if(sun[offset+(a*span+b)*spread]>bias)shadow++
     }
     const direct=faces[k+6]*(1-shadow*(wet?.055:.103))
     const beam=beams[Math.round(i/scale-.74*(j/scale)+beamOffset)]
     lit=Math.min(1,direct*(.93+.22*beam))
     const cool=(1-lit)*ambient
     const key=(grass?.29:.545)*lit*ambient
     const fill=(grass?.656:.467+.065*nz+.045*ny)*ambient
     const rim=edge*(.18+direct)*(wet?21:55)
     const haze=beam*(wet?.14:1)*(.45+.55*ambient)
     red=redBase*(fill+key*(wet?.9:1.11))+12+rim+37*haze
     green=greenBase*(fill+key*(wet?.93:1.01))+14+rim*.88+29*haze+5*cool
     blue=blueBase*(fill+key*(wet?.99:.63))+11+rim*.53+9*haze+29*cool
     if(leaf||grass){
       red-=cool*11;green+=lit*8;blue+=cool*5
     }
     // Soft compression retains the brushwork on pale, sun-facing limestone.
     if(red>234)red=234+21*(red-234)/(red-213)
     if(green>231)green=231+24*(green-231)/(green-207)
   }
   if(kind==='water'){
     const x=u-Math.round(u),y=v-Math.round(v)
     const distance=Math.max(0,Math.min(.5-Math.abs(x),.5-Math.abs(y)))
     const warp=brush(9*u+z*3,9*v-z*5)
     const shore=Math.max(0,1-distance*6+warp*.16)
     const wave=brush(16*(u+v)+warp,4*(u-v)+12*z)
     const sparkle=Math.max(0,wave-.36)*65+(z>.221?27:0)
     const depthLight=(night?.52+glow*.21:.88+.12*lit)*(.72+.28*ambient)*(nz>.5?1:.47+z*1.18)
     const foam=shore*shore*(nz>.5?108:35)+sparkle
     red=(23+foam+21*wave)*depthLight+glow*42
     green=(179+foam*.78+32*wave+12*warp)*depthLight+glow*29
     blue=(198+foam*.62+19*wave+14*warp)*depthLight+(night?29:0)
   }
   if(night&&kind==='glass'){
     red+=65;green+=41;blue+=8
   }
   if(kind==='flame'){
     red=255;green=night?234:215;blue=night?154:108
   }
   const p=index*4,grain=((Math.imul(origin+j*stride+i,0x9e3779b1)>>>28)-7.5)*.19
   pixels[p]=red+grain;pixels[p+1]=green+grain;pixels[p+2]=blue+grain;pixels[p+3]=255
 }
 return {pixels,w,h}
}

// Keep the live canvas composited while a higher detail bake is in flight.
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope&&self.name==='skillgrid-garden'){
 self.onmessage=({data})=>{
   const result=clayImage(...data)
   self.postMessage(result,[result.pixels.buffer])
 }
}
export function renderGarden(bed,plan){
 const layer=bed.querySelector('.garden-ground')
 const sheet=bed.parentElement.querySelector('.zen-rain')
 const streaks=repeat(18,i=>{
   const x=(i*137)%371,y=(i*87+i*i*31+17)%337
   return `<path d="M${x} ${y}v${6+i%6*2}" stroke-width="${1+i%3*.46}"/>`
 })
 const tile=`<svg xmlns="http://www.w3.org/2000/svg" width="375" height="360" stroke="#c5e4df" stroke-linecap="round">${streaks}</svg>`
 sheet.style.setProperty('--rain-sheet','url("data:image/svg+xml,'+encodeURIComponent(tile)+'")')
 let worker,disposed=false,active,timer,overview,detail,view,zoom=1,density=1.5
 let night=false,wet=false
 const sameLight=job=>job&&job.night===night&&job.wet===wet
 function start(scale,region){
   active={scale,region,night,wet}
   const args=[plan,night,wet,scale,region]
   if(worker)worker.postMessage(args)
   else timer=setTimeout(()=>finish(clayImage(...args)),0)
 }
 function finish({pixels,w,h}){
   if(disposed)return
   const job=active
   active=null
   if(!sameLight(job))return refresh()
   const next=document.createElement('canvas')
   next.className='clay-terrain'
   next.width=w;next.height=h
   const ctx=next.getContext('2d')
   ctx.imageSmoothingEnabled=true
   ctx.imageSmoothingQuality='high'
   ctx.putImageData(new ImageData(pixels,w,h),0,0)
   job.canvas=next
   if(job.region){
     const {x,y,width,height}=job.region
     // The extra border supplies the shader's 18-unit occlusion samples.
     Object.assign(next.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px',
       clipPath:`inset(${y?20:0}px ${x+width<plan.width?20:0}px ${y+height<plan.height?20:0}px ${x?20:0}px)`})
     detail?.canvas.remove()
     overview.canvas.className='clay-overview'
     overview.canvas.after(next)
     detail=job
   }else{
     detail?.canvas.remove()
     detail=null
     const old=overview?.canvas||layer.querySelector('canvas')
     old.before(next)
     if(overview&&!sameLight(overview)&&old.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
       const fade=old.animate([{opacity:1},{opacity:0}],{duration:480,fill:'forwards'})
       fade.onfinish=fade.oncancel=()=>old.remove()
     }else old.remove()
     overview=job
     bed.setAttribute('data-ready','')
   }
   refresh()
 }
 try{
   worker=new Worker(new URL('./island-art.js',import.meta.url),{type:'module',name:'skillgrid-garden'})
   worker.onmessage=e=>finish(e.data)
   worker.onerror=e=>{
     e.preventDefault()
     worker.terminate()
     worker=null
     if(active){active=null;refresh()}
   }
 }catch{}
 function refresh(){
   if(active||disposed)return
   const scale=Math.max(density,Math.ceil(zoom*density*4)/4)
   const {width,height}=plan
   // Retain the whole garden for immediate pans. At close zoom, supersample
   // just the visible beds instead of allocating a 70-megapixel depth buffer.
   const cropped=view&&scale>density&&width*height*scale*scale>6000000
   const base=cropped?density:scale
   if(!sameLight(overview)||overview.scale!==base)return start(base)
   if(!cropped){
     overview.canvas.className='clay-terrain'
     detail?.canvas.remove()
     detail=null
     return
   }
   const x=Math.max(0,Math.floor((view.left-24)/64)*64)
   const y=Math.max(0,Math.floor((view.top-24)/64)*64)
   const w=Math.min(width,Math.ceil((view.right+24)/64)*64)-x
   const h=Math.min(height,Math.ceil((view.bottom+24)/64)*64)-y
   const r=detail?.region
   if(w>0&&h>0&&(!r||detail.scale!==scale||x!==r.x||y!==r.y||w!==r.width||h!==r.height))
     start(scale,{x,y,width:w,height:h})
 }
 return {
   light(dark,rain){night=dark;wet=rain;refresh()},
   detail(factor,bounds,ratio){
     zoom=factor
     view=bounds
     density=ratio
     if(overview)refresh()
   },
   dispose(){disposed=true;worker?.terminate();clearTimeout(timer)}
 }
}

const plantMotion=`
.botanical :is(.face-thirsty,.face-bug,.face-happy),
:is([data-mood=thirsty],[data-mood=happy],[data-mood=bug]) .face-content{display:none}
[data-mood=thirsty] .botanical .face-thirsty,
[data-mood=bug] .botanical .face-bug,
[data-mood=happy] .botanical .face-happy{display:inline}
/* Shade the paint stops directly. Filtering animated SVG groups produces
   a soft bitmap of the leaves even when the SVG itself is full size. */
[data-mood=thirsty] .botanical{--dry-tone:16%}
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
 const mist=()=>repeat(9,i=>actionGroup('mist',oval(16-i*6,-37+i%3*4,10,6,'#dbfff8a1'),145+i*34))
 const art=tool==='water'?pour():tool==='feed'?sprinkle():tool==='music'?waves():sweep?mist():''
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
.fx-note{animation-name:float-song;animation-duration:.78s;filter:drop-shadow(0 0 4px #ffce50)}
.fx-mist{transform-box:fill-box;transform-origin:center;animation-name:mist-sweep;animation-duration:.59s}
@keyframes mist-sweep{0%{opacity:0;transform:translate(32px,-15px) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(-20px,9px) scale(1.6)}}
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
