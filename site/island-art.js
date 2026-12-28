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
const pine='#316753',grass='#9ad242',blue='#459bc2',rose='#f56a90',lilac='#c19deb'
const path=(d,fill,stroke='none',w=.82)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const line=(d,color=ink,w=2.5)=>path(d,'none',color,w)
const oval=(x,y,a,b,fill,stroke='none',w=.8)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const dot=(x,y,r,color,edge='none')=>oval(x,y,r,r,color,edge)
const box=(x,y,w,h,color,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const at=(x,y,art,a=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${art}</g>`
const layer=(name,art)=>`<g class="${name}">${art}</g>`
const slope=Math.tan(Math.PI/6)
const polygon=(pts,color,edge='none',weight=.85)=>path('M'+pts.map(p=>p.join(' ')).join('L')+'Z',color,edge,weight)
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
// The rounded lobes overlap at their bases. A recessed crease turns with
// each leaf, while the broad matte highlight follows the terrace lighting.
const leaf=(x,y,a,size,color=grass)=>at(x,y,
 path('M0 0C-11-2-16-19-9-29C-4-36 4-39 9-30C16-18 11-3 0 0Z',color)+
 path('M0-1Q-3-10 2-28Q.4-14 0-1','#2b5d4826')+
 line('M-1-5Q-2-12 1-23','#ffffcb59',.92),a,size)
const spear=(x,y,a,size,color)=>at(x,y,
 path('M0 0C-10-2-9-23-3-34Q0-40 4-33C11-20 9-1 0 0Z',color)+
 line('M-2-7Q-5-19-1-29','#fffbd133',1.4),a,size)
const petal=(color,s=1)=>at(0,0,path('M0 0C-6 0-14-14-13-24C-12-39 10-40 13-26C15-16 6 0 0 0Z',color),0,s)
const shine=(x,y,r,color)=>dot(x,y,r,color)
const light=(x,y,r=4,color=mint)=>motion('light',shine(x,y,r,color),Math.abs(x)*.09)
const star=(x,y,s=1,color=gold)=>at(x,y,path('M0-11Q1-1 10 0Q1 1 0 11Q-1 1-10 0Q-1-1 0-11Z',color,'#fffbcd',.9),0,s)
const coin=(x,y)=>shine(x,y,8,gold)+star(x,y,.48,'#ffe68c')
const pixel=box(-3,-8,6,16,gold,2)+box(-8,-3,16,6,gold,2)
const crown=path('M-14 0Q-24-25-13-14Q-6-5-4-16Q0-30 4-16Q6-5 13-14Q24-25 14 0Q0 6-14 0Z',gold)+shine(0,-6,3,rose)
const halo=(x,y,w)=>oval(x,y,w,w*.28,'none',gold,3)
const jade='#45a35e',sage='#89c598',fern='#71bb59',clayRed='#e36547'
const coral='#ff865c',ochre='#ea932a',violet='#9163c8'
const facet=(x,y,r,color,aspect=.7)=>oval(x,y,r,r*aspect,color)
const spray=(n,a,spread,size,color)=>repeat(n,i=>leaf(0,-4,a+(i-(n-1)/2)*spread,
  size*(1-.09*Math.abs(i-(n-1)/2)),color[i%color.length]))
const tube=(d,width,base,lit)=>line(d,base,width)+at(-width*.11,-width*.08,line(d,lit,width*.67))+
 at(-width*.24,-width*.15,line(d,'#fff6bb55',width*.19))
const crownWood=d=>tube(d,8.5,'#784735','#bb7944')
const branch=d=>tube(d,5.9,'#398044','#8bc944')
const bud=(x,y,color,s=1)=>at(x,y,
 path('M0 0C-11 0-14-21-2-25C10-27 14-3 0 0Z',color)+
 mirror(leaf(0,0,36,.44,jade)),0,s)
const pollen=(x,y,size=1)=>at(x,y,dot(0,1,10,'#ce701f')+dot(-.3,-1,9,'#ffc436')+
  repeat(6,i=>at(0,0,dot(0,-5,1.7,'#ffdf64'),i*60))+dot(0,0,2.1,'#ffdd4d'),0,size)
const rosette=(n,color,inner,s=1)=>at(0,0,radial(n,petal(color))+
  radial(n,petal(inner,.68),180/n)+pollen(0,0,.96),0,s)
const petalHead=(x,y,n,color,inner,s=1)=>at(x,y,rosette(n,color,inner,s))
const cluster=(x,y,color,s=1)=>at(x,y,
  facet(-11,-3,14,color,.94)+facet(10,-4,15,color,.9)+facet(-3,-15,13,color,.94)+
  facet(1,-4,13,color,.93)+leaf(-7,4,-66,.4,fern)+leaf(1,5,49,.44,grass),0,s)
const column=(x,y,width,height,color)=>at(x,y,box(-width/2,-height,width,height,color,width/2))
const torch=spray(3,0,28,1.32,[clayRed,coral,clayRed])+at(0,-4,petal('#ffb42d',1.38))+
  bud(0,-3,'#fff29b',.98)
const pendant=path('M0-14Q17-12 14-6Q14 9 0 18Q-14 9-14-6Q-17-12 0-14Z','#389478')+
  line('M-6 1L-1 6 8-4','#ffdf85',2.8)
const padlock=line('M-4-2V-6Q0-13 4-6V-2','#956636',3)+line('M-4-2V-6Q0-13 4-6V-2','#ffdc87',1.7)+
  box(-7,-3,14,10,'#ffbe32',3)+line('M0 0V3','#974b27',1.6)
const keyhole=dot(0,-2,2.9,'#7c4738')+box(-1.7,-2,3.4,6,'#8e5633')
const nimbus=facet(-18,0,15,'#d2ecf2',.85)+facet(16,-2,16,'#e6f5fc',.91)+
  facet(-2,-10,18,'#f5f8ff',.88)+facet(1,0,13,'#ebf9fc',.93)
const pad=(x,y,color)=>at(x,y,path('M0 1L-17 10C-49-6-1-21 20-10C42 1 13 17-9 12Z',color))
const stolon=(x,y,angle)=>at(x,y,branch('M0 0Q-8-35 0-61')+
  repeat(5,k=>mirror(leaf(-3,-6-10*k,55,.49-k*.037,k%2?fern:jade))),angle)
const seedpod=(x,y,a,s=1)=>at(x,y,
 path('M1 0C-18-3-21-40-2-52C11-59 21-6 1 0Z','#91cc42')+
 oval(-1,-25,10.5,22,'#498136')+repeat(3,i=>dot(-1,-12-12*i,6.8,'#b9e74b'))+
 line('M2-3Q18-19 1-49','#8ed337',3.5),a,s)
const aster=(x,y,color,s=1)=>at(x,y,radial(7,petal(color,.48))+pollen(0,0,.56),0,s)
// Cushion-shaped leaves retain the stacked profiles of the technical species.
const cushion=(width,depth,top,base)=>at(0,0,
 path(`M-20 0Q-21-6-4-10Q0-12 5-10Q21-6 20 0V${depth-5}Q20 ${depth} 14 ${depth+3}Q0 ${depth+11} -14 ${depth+3}Q-20 ${depth}-20 ${depth-5}Z`,base)+
 path('M-20-1Q-20-5-5-10Q0-12 5-10Q20-5 20-1Q20 4 5 8Q0 10-5 8Q-20 4-20-1Z',top),0,width/20)
const designs={
 welcome:()=>branch('M0-2C-8-27-12-61 12-64M-5-20Q15-26 25-45M-4-9Q-30-24-25-58')+
   leaf(-5,-23,-58,1.04,jade)+leaf(2,-23,53,1.03,grass)+
   motion('bow',seedpod(-16,-23,-27,.94))+bud(27,-38,'#ff788e',.72)+
   motion('twinkle',at(9,-68,radial(8,petal('#fa6692',.82),20)+radial(7,petal('#ff90ac',.62))+pollen(0,0,1.16),9)),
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
 'tier-cyber-0':()=>branch('M0 0Q-7-26 0-45')+mirror(leaf(0,-8,60,1.13,jade))+
   path('M-40-48C-34-21 25-9 40-48Q5-20-40-48Z','#7ac337')+
   oval(0,-48,40,14,'#a6d849')+oval(0,-48,35,10,'#d43350')+
   repeat(9,i=>at((i-4)*8,-36-(i-4)**2*.52,spear(0,0,0,.31,cream),(i-4)*4))+
   motion('snap',path('M-41-59C-34-103 32-101 41-59Q0-47-41-59Z','#7dcf46')+
     oval(0,-57,40,9,'#ff7982')+oval(0,-57,35,6,'#b72c54')+
     repeat(10,i=>at((i-4.5)*7.6,-49-(i-4.5)**2*.36,spear(0,0,0,.34,ivory),180+(i-4.5)*3))+
     at(0,-73,padlock,0,1.15)),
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
   motion('hover',at(0,-55,pendant,0,1.34)),
 'first-net':()=>stolon(0,-4,-33)+stolon(3,-1,29)+branch('M-3-7Q-32-45-9-62Q12-84 6-41')+
   motion('link',at(-9,-51,oval(0,0,17,8,'none',ice,3),-43)+at(8,-51,oval(0,0,17,8,'none',ochre,3),-43)),
 'tier-net-0':()=>repeat(7,i=>at(0,-3,
   tube('M0 0Q-11-46 1-78',4,'#217181','#64ddd0')+
   repeat(5,k=>at(-4,-11-12*k,mirror(leaf(0,0,51,.55-k*.058,k%2?'#2fa99c':'#5bcab2'))))+
   motion('fiber',dot(-3,-14,3,cream),i*.41)+light(1,-77,5.2,ice),
   i*19-57,1.06-Math.abs(3-i)*.12)),
 'tier-net-1':()=>branch('M0-3Q-16-13-26-41M0-5Q6-34 22-54')+leaf(-1,-23,-8,1.8,pine)+
   [-1,1].map(i=>at(i*21,-13,path('M0 0C-21 0-9-24-17-42Q0-34 17-42C10-27 22 0 0 0Z','#40abb8')+
     oval(0,-42,19,8,ice)+oval(0,-42,14,5,'#277088')+leaf(-8,-44,-43,.61,sage)+
     motion('packet',box(-6,-18,11,7,gold,3),i*.6),i*15,1+i*.1)).join(''),
 'tier-net-2':()=>crownWood('M-9 0L-13-17 4-59M10 0L17-22-8-53')+
   repeat(5,i=>line(`M${i*16-32}-55l${i%2?6:-5} 21v23l5 6`,'#9a714b',2.4))+
   cluster(-24,-49,jade,.96)+cluster(20,-52,fern,1.13)+cluster(-5,-66,pine,1.03)+
   motion('signal',line('M-33-55L-9-72 24-65 35-55',ice,1.3)+light(-33,-55)+light(-9,-72)+light(24,-65)),
 'tier-net-3':()=>repeat(5,i=>at(i*13-26,-6,column(0,0,5,62,ink)+column(0,-28,11,29,blue)+
   light(0,-67,3,i%2?gold:mint)+motion('pulse',box(-3,-43,5,7,ice),.5*i),i*10-20,[.73,.99,1.22,.88,.64][i]))+
   mirror(leaf(0,-7,63,.98,jade)),
 'master-net':()=>branch('M0 0L-40-44 0-83 40-44Z M-21-23L19-64M-20-64L21-23M-38-44H38M0-80V0')+
   repeat(6,i=>at(0,-44,leaf(0,-15,0,.7,jade)+light(0,-26),i*60))+
   motion('relay',at(0,-44,radial(4,box(-4,-34,7,7,ice)),45)),
 'boss-net':()=>repeat(3,i=>at(0,-10-i*17,spray(5,0,27,1.17,[jade,pine,fern]),0,1-i*.16))+
   column(0,-62,18,12,gold)+bud(0,-72,cream,.96)+motion('beam',path('M0-68L43-82V-54Z','#ffed7955','none'))+
   light(0,-68,4,gold)+mirror(leaf(0,-5,62,.94,gold)),
 'first-trade':()=>branch('M0-3L-3-40 5-61')+mirror(leaf(0,-14,63,1.25,fern)+
   leaf(1,-29,42,1.13,'#a8bd65')+leaf(0,-47,48,.84,grass))+motion('balance',coin(3,-71)),
 'tier-trade-0':()=>tube('M1-24Q-32-20-32-44M2-16Q30-12 31-32',16,'#568835','#91c94f')+
   column(0,0,29,74,'#91cd48')+repeat(3,i=>at(7*i-7,-10,line('M0 0Q-3-29 0-50','#d0ef847a',1.6)))+
   line('M-32-34V-70M31-26V-76','#b87c46',2.7)+column(-32,-36,17,23,'#f46954')+column(31,-28,17,37,'#31af79')+
   motion('market',aster(-3,-75,'#ff8c85',.96)+bud(-32,-65,rose,.48)+bud(31,-70,mint,.49)),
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
 'tier-ai-0':()=>crownWood('M-5 0C26-34-25-24 5-70M1-24Q15-30 27-47M0-35Q-19-33-29-45')+
   [[-26,-44],[25,-39],[1,-66]].map(([x,y],i)=>at(x,y,cluster(0,0,[clayRed,coral,'#ff9960'][i],i===2?1.19:.94)+
     motion('fire',line('M-14-5Q-2-25 13-4L-1 0Z','#ffd486',1.25)+light(-14,-5,3.3,gold)+light(0,-14,3.8,mint)+light(13,-4,3,cream),i*.58))).join(''),
 'tier-ai-1':()=>mirror(leaf(0,-7,51,1.49,jade))+branch('M0-3Q16-19 0-42')+
   motion('fold',at(0,-29,spray(3,0,27,1.58,['#bd60ad','#f796c6','#db6397'])+
     mirror(leaf(0,0,34,1.4,'#f585b8'))+petal('#f6a8d3',1.19))),
 'tier-ai-2':()=>branch('M0-2Q18-32-5-51')+motion('fan',at(-3,-28,spray(9,0,13,1.81,[gold,ochre,'#f4c639'])+
   spray(5,0,22,1.07,['#f9cd45','#ffe284'])))+leaf(1,-8,66,.96,pine),
 'tier-ai-3':()=>crownWood('M0 0V-70M0-28L-26-42V-54M0-35L28-47V-59')+
   [[-28,-51],[0,-70],[29,-54]].map(([x,y],i)=>at(x,y,motion('listen',rosette(4,violet,lilac,.58)+facet(0,0,6,ice),i*.42))).join('')+
   line('M-28-51L0-70 29-54-28-51',cream,1),
 'master-ai':()=>mirror(leaf(0,-7,55,1.52,fern))+line('M0-7Q44-26 27-59',pine,6)+
   motion('coil',at(0,-53,repeat(11,i=>leaf(Math.cos(i*.7)*(33-i*2),Math.sin(i*.7)*(33-i*2),i*40,.55,i%2?violet:lilac))+aster(0,4,'#fff1b5',.76))),
 'boss-ai':()=>branch('M0 0Q-8-36 0-47')+spray(3,0,57,1.13,[jade,gold])+
   at(0,-52,rosette(7,gold,ochre,1.13)+motion('oracle',aster(0,0,violet,.86))),
 'first-music':()=>mirror(leaf(0,-5,65,1.2,fern))+column(0,0,7,37,jade)+
   motion('tune',mirror(spear(4,-28,19,1.53,'#537688')+spear(4,-28,19,1.07,sage))+light(0,-62,6,gold)),
 'tier-music-0':()=>mirror(leaf(0,-8,56,1.24,fern))+branch('M0-2Q-10-29 0-53')+
   motion('beat',at(0,-55,radial(13,at(0,-11,petal(ochre,.88)),12)+radial(12,at(0,-10,petal('#ffce29',.83)))+
    dot(0,0,21,'#8a5031')+dot(0,0,16,'#ae6331')+radial(10,dot(0,-13,2.15,'#e69e38'))+
    motion('pendulum',line('M0-5V24',gold,2.7)+dot(0,25,5,clayRed))+dot(0,-5,5,gold)))+
   motion('notes',at(38,-80,musicNote)),
 'tier-music-1':()=>branch('M1-1Q-6-85 25-76Q36-77 34-59M-1-27Q-19-88-32-54')+
   [[-31,-45],[31,-54],[2,-33]].map(([x,y],i)=>at(x,y,motion('bell',
     path('M-17 11C-10 6-13-14 0-14C14-14 9 6 17 11Z',gold)+oval(0,11,18,6,ochre)+
     oval(0,12,14,4,'#ac5133')+dot(0,14,5,cream),i*.5),i===1?-18:12)).join('')+leaf(0,-5,62,.97),
 'tier-music-2':()=>branch('M0 0Q-16-30 0-47')+at(0,-45,repeat(3,i=>at(0,0,motion('chord',
   leaf(0,0,-13,1,fern)+leaf(0,0,16,1,jade),i*.74),i*120,1.24))+pollen(0,0,.77))+leaf(-4,-14,-71,.92),
 'tier-music-3':()=>repeat(6,i=>at(i*12-30,-9,column(0,0,10,62,i%2?ochre:clayRed)+facet(0,-55,1.8,ink)+
   motion('drum',facet(0,-66,5.5,cream),i*.18),0,.58+i*.1))+
   line('M-34-33H33M-34-20H33',pine,3)+mirror(leaf(0,-4,68,1,fern)),
 'master-music':()=>spray(5,0,22,1.46,[pine,fern])+tube('M2-10Q-5-40 21-53',20,'#b94a47',coral)+
   dot(-11,-55,29,coral)+motion('echo',at(28,-60,oval(0,0,16,25,coral)+oval(1,0,11,20,'#ad4740'),-22))+
   line('M9-44C-10-15-50-63-16-73C9-79 6-41-14-46Q-25-54-12-58',cream,3),
 'boss-music':()=>mirror(stolon(0,-7,25)+leaf(1,-14,55,1.18,gold))+line('M-29-62H29',ochre,5)+
   repeat(7,i=>motion('harp',line(`M${i*6-18}-60v30`,i%2?gold:cream,1.8),i*.12)),
 'first-software':()=>mirror(leaf(0,-6,66,1.26,fern))+leaf(-4,-16,-18,1.82,blue)+
   path('M-17-34Q-31-92-15-78Q35-46 7-47Q-1-47 12-32Q15-26 3-24Q-2-24-10-41Q-16-25-17-34Z','#6dc1c4')+motion('type',box(18,-38,18,4,cream)),
 'tier-software-0':()=>[-1,1,0].map(i=>at(i*8,-4,column(0,0,13,78,i?'#298885':'#40bca0')+
    repeat(3,n=>column(0,-19-22*n,17,5,ice))+leaf(0,-47,-45,.91,'#4c9fbd')+
    leaf(0,-58,47,.73,mint)+leaf(0,-65,-15,.7,'#82d682')+
    motion('bracket',line('M12-41H18V-27H12M-12-41H-18V-27H-12',mint,2),i*.5),i*24,i?.8:1)).join(''),
 'tier-software-1':()=>crownWood('M-1 0V-71M1-33L-31-64V-76M0-46L29-72')+
   [[-31,-70],[0,-72],[28,-68]].map(([x,y],i)=>at(x,y,leaf(0,0,72,.66)+
     motion('trail',line('M0 0V37',pine,2)+repeat(5,k=>facet(k%2?4:-4,7+k*7,9-k*1.4,k%2?violet:lilac,1.14)),i*.73)+light(0,0,3,mint))).join(''),
 'tier-software-2':()=>crownWood('M0 0V-57')+repeat(3,i=>at(0,-10-21*i,
    spray(5,0,29,1.39,[pine,jade,fern])+motion('indent',mirror(line('M12-25L20-17 12-11',cream,2)),i*.6),0,1-i*.16)),
 'tier-software-3':()=>repeat(7,i=>at(0,-8,spear(0,0,0,1.75,i%2?blue:'#5ab2af')+
   repeat(i%3+1,k=>line(`M-4 ${-37+k*6}h8`,cream,1.5))+
   motion('lookup',box(-3,-66,6,6,gold),i*.33),i*19-57,[.72,.85,1,1.2,.89,.8,.7][i])),
 'master-software':()=>crownWood('M0 0V-71')+repeat(4,i=>at(0,-18-i*18,motion('stack',
   cushion(31,4,fern,jade)+line('M-13 0H13',mint,1.7)),0,1-i*.14)),
 'boss-software':()=>mirror(stolon(10,-7,9)+spear(9,0,17,1.69,ochre))+
   motion('keystone',bud(0,-54,gold,1.61)+aster(0,-62,cream,.61)),
 'first-game':()=>cluster(0,-25,lilac)+column(-5,-25,4,56,jade)+
   motion('flag',path('M-4-84L32-72-4-56Z',clayRed)+star(6,-72,.52))+mirror(leaf(0,-7,66,.96)),
 'tier-game-0':()=>branch('M0 0Q-14-38 0-51')+mirror(leaf(0,-11,65,1.13,'#61b697'))+
   at(0,-53,radial(5,at(0,0,petal('#9252c3',1.24)+dot(-4,-31,2,lilac)+dot(3,-25,1.2,cream)))+
    radial(5,petal('#d796e8',.81),36)+radial(5,petal('#eac1fa',.56))+
    pollen(0,0,1)+motion('orbit',radial(3,at(0,-41,pixel,0,.39)))),
 'tier-game-1':()=>column(0,-2,20,40,'#f1dab6')+halo(0,-31,20)+
   motion('gravity',path('M-42-49C-42-94 37-107 41-49Q-8-39-42-49Z','#ab65d2')+
     oval(0,-49,41,10,'#f5c3d0')+oval(0,-48,34,6,'#ffe3b9')+
     facet(-19,-70,6,cream)+facet(12,-78,5,'#ffd7f2')+facet(7,-61,4,cream)+facet(28,-63,4,rose)),
 'tier-game-2':()=>crownWood('M0-1V-48')+[[-23,-27],[20,-37],[0,-61]].map(([x,y],i)=>at(x,y,
   at(0,-10,cushion(20,19,grass,jade)+leaf(0,0,37,.47,fern)+leaf(0,0,-43,.33,grass))+
     motion('outline',line('M-16-8Q0 2 16-8M0-3V12',mint,1.4),i*.5))).join(''),
 'tier-game-3':()=>at(0,-44,rosette(8,blue,sage,1.29)+motion('prism',radial(6,spear(0,0,0,.6,lilac))+facet(0,0,7,ice))),
 'master-game':()=>branch('M-35-4Q-48-91 0-78Q41-86 34-4')+
   repeat(7,i=>at(0,-44,aster(0,-35,rose,.51),i*25-75))+
   motion('swing',line('M0-73V-28',ink,2)+facet(0,-28,10,blue,1)),
 'boss-game':()=>mirror(leaf(10,-26,42,1.36,gold)+leaf(6,-20,66,1.06,ochre))+
   bud(0,-9,ochre,2.98)+motion('victory',at(0,-59,pixel,0,1.09)),
 'first-cloud':()=>motion('rain',mirror(facet(14,-40,3.2,ice,1.6)))+
   at(0,-58,nimbus)+mirror(leaf(0,-8,51,1.26,fern))+pad(0,-13,jade),
 'tier-cloud-0':()=>motion('mist',at(0,-20,nimbus,0,1.12))+pad(0,-24,'#3d9b90')+
   at(0,-29,spray(7,0,21,1.75,['#b2e2ed',ice,'#f6faff'])+
    mirror(leaf(0,0,68,1.32,'#e4f7fc'))+spray(5,0,27,1.17,['#f4cbe6',cream,'#ffaac5'])+
    motion('turbine',pollen(0,-16,1.03))),
 'tier-cloud-1':()=>mirror(leaf(0,-5,60,1.28,pine))+[[0,-25],[-21,-45],[21,-45],[0,-68]].map(([x,y],i)=>at(x,y,
   motion('dock',at(0,-6,cushion(19,15,i%2?sage:coral,i%2?blue:clayRed))+
     line('M-12-2V9M-6 1V13M6 1V13M12-2V9',cream,1.3)+spray(3,0,35,.48,[coral,rose]),i*.48),i%2?9:-7)).join(''),
 'tier-cloud-2':()=>crownWood('M-6-1Q-16-33 4-63')+repeat(4,i=>line(`M-11 ${-13-i*10}h10`,gold,2))+
   at(3,-57,repeat(6,i=>at(0,0,path('M0 0C9-28 46-32 47-7Q29-20 25-6Q10-9 0 0Z',i%2?jade:fern)+
     motion('convey',box(9,-16,5,5,cream),i*.28),i*60-35,[1,.99,.74,.93,.89,.68][i]))),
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
   at(0,-47,rosette(6,violet,lilac,.96)+motion('starshine',facet(0,0,13,ice)+star(0,0,.54))),
 'phoenix-2':()=>column(0,0,6,79,ice)+repeat(3,i=>at(0,-23-i*24,
   motion('lift',cushion(32,4,'#939cdb','#58508e')+facet(0,-3,5,ice),i*.75),0,1-i*.12)),
 'phoenix-3':()=>crownWood('M0-2Q-24-55 6-69')+repeat(7,i=>at(0,-68,motion('ribbon',
    path('M0 0C20-35 43-17 45 20Q33-9 0 0Z',i%2?lilac:'#67b6bb')+light(45,20,3,ice),i*.46),i*22-33,i%2?.74:1)),
 'phoenix-4':()=>tube('M12-81C-47-61-28-12 14-30Q32-37 33-53',21,'#7867b2','#a997da')+
   spray(4,0,34,1.06,[violet,blue])+motion('moon',at(10,-51,coin(0,0),0,1.45)+star(27,-64,.52)),
 'phoenix-5':()=>mirror(motion('wings',spray(4,48,11,2.22,[violet,blue,lilac])+
   path('M-39-61L-20-47-6-25Z',gold,'none')))+at(0,-25,torch)+
   repeat(3,i=>column(14*i-14,-5,12,i===1?35:23,gold)+line(`M${14*i-16}-12v-9`,cream,1.5))
}

const families=['cyber','net','trade','ai','music','software','game','cloud']
const bands=[pine,blue,ochre,coral,'#9a643f',jade,violet,sage,clayRed]
const specials=['welcome','badge-bolt','badge-flame','badge-map','badge-trophy','speed-clock']

// The same clay profile and soil line are used in the guide and on the model.
export const glazes=[
 {name:'Classic Terracotta',cost:0,clay:0xce6539,rim:0xf19b58,base:0xa84524},
 {name:'Sage Celadon',cost:2,clay:0x69b7a1,rim:0xb7e5bf,base:0x347968},
 {name:'Twilight Cobalt',cost:4,clay:0x355ab4,rim:0x809fef,base:0x23326c},
 {name:'Gold-Trimmed Ivory',cost:6,clay:0xfff1cf,rim:0xf5b533,base:0xb8751e}
]
function potPortrait(pot,glaze){
 const color=(part,original)=>glaze?'#'+glaze[part].toString(16):original
 const rim=color('rim',pot===1?'#e2d4bf':pot===0?'#ad6b3b':'#eb883c')
 const body=[
   path('M-32-8Q-39 9-28 20Q0 35 28 20Q39 9 32-8Z',color('clay','#a76a39'))+
     repeat(6,i=>line(`M${i*10-25}-3v24`,'#5e342a66',1))+
     line('M-32 0Q0 19 32 0M-30 13Q0 31 30 13',color('rim','#665548'),4),
   path('M-38-6L-23 19Q0 32 23 19L38-6Z',color('clay','#c8b69d'))+
     path('M16 3L38-6 23 19 9 24Z','#84736470'),
   oval(0,21,28,8,color('base','#bba48b'))+oval(0,18,28,7,color('rim','#e2d4bf'))+
     path('M-31-8L-22 14Q0 26 22 14L31-8Z',color('clay','#c46332')),
   slab(diamond(0,-4,41),16,color('rim','#ca8746'),color('clay','#be7138'),color('base','#804329'))+
     polygon(diamond(0,-4,34),'#84462c')
 ][pot]
 return body+(pot===3?'':oval(0,-3,36,14,rim)+oval(0,-8,36,14,rim)+oval(0,-8,30,11,'#834b2b'))
}
function soilLine(pot,field,glaze){
 const r=field?[23,26,23,30][pot]:29
 const surface=pot===3?polygon(diamond(0,-6,r),'#361e19bf'):oval(0,-7,r,r*(field?.61:.38),'#361e19a8')
 return (field?vessel(pot,glaze||glazes[0]):potPortrait(pot,glaze))+layer('moist-soil',surface)+
   oval(3,-5,r*.74,6,'#301b1a51')+oval(1,-6,12,4,'#301b1a66')
}

// Each clay color has a broad diffuse highlight, a cool terminator and
// a thin band of reflected light. The field and inspector have separate IDs.
function clayFinish(art,prefix){
 const colors=new Map()
 const body=art.replace(/fill="(#[0-9a-f]{6})"/gi,(_,color)=>{
   if(!colors.has(color))colors.set(color,prefix+'-'+colors.size)
   return 'fill="url(#'+colors.get(color)+')"'
 })
 const defs=Array.from(colors,([color,id])=>
   `<radialGradient id="${id}" cx="39%" cy="31%" fx="30%" fy="18%" r="70%" color="${color}" style="color:color-mix(in srgb,${color},#ab9559 var(--dry-tone,0%))">
     <stop class="bud-glint" stop-color="color-mix(in srgb,currentColor,#fff8cf 54%)"/>
     <stop class="bud-light" offset=".26" stop-color="color-mix(in srgb,currentColor,#ffeba8 22%)"/>
     <stop offset=".51" stop-color="currentColor"/>
     <stop offset=".75" stop-color="color-mix(in srgb,currentColor,#46283c 19%)"/>
     <stop class="bud-shade" offset=".91" stop-color="color-mix(in srgb,currentColor,#352039 45%)"/>
     <stop class="bud-bounce" offset="1" stop-color="color-mix(in srgb,currentColor,#ffe8ae 15%)"/>
   </radialGradient>`).join('')
 return '<defs>'+defs+'</defs>'+body
}
function specimen({id},stage,pot,field,glaze){
 const [type,family,tier]=id.split('-'),rare=type==='boss',night=type==='phoenix'
 const profile=night?+family:families.includes(family)?families.indexOf(family):8
 const trim=night?7:rare?6:({first:0,tier:1+Number(tier),master:5})[type]??specials.indexOf(id)
 const span=[.61,.78,.97,1.08][stage],lean=(profile*3+trim*5)%9-4
 const side=leaf(1,-6,61,stage===0?.59:.86,stage===3?gold:'#8dc837')+
   (stage>0?leaf(2,-7,37,stage===1?.54:.79,jade):'')
 const leaves=layer('bot-foliage',layer('bot-leaf',side)+
   `<g transform="scale(-1 1)">${layer('bot-leaf bot-far',side)}</g>`)
 const shoots=stage===0?'':at(0,0,bud(16,-8,night?ice:rare?gold:bands[profile],stage===1?.57:.74)+
   leaf(-6,-4,-48,stage===1?.48:.66,fern),lean)
 const crest=at(0,-4,designs[id](),lean,span)
 const award=rare||night?at(0,-4-91*span,crown,0,.52*span):''
 const radiance=stage===3?mirror(leaf(8,-12,53,1.07,gold)+
   motion('spark',star(39,-43,.47,night?ice:gold)+star(24,-84,.38))):''
 const stem=layer('bot-stem',layer('bot-fan',layer('bot-flutter',crest+award)))
 const base=at(0,-3,leaf(0,0,-65,.57,pine)+leaf(0,0,57,.62,fern)+leaf(0,1,-18,.45,grass),0,span)
 const shoot=layer('bot-shoot',leaves+stem+shoots+base)
 const dew=layer('bot-dew',at(15,-12,dot(0,0,3.5,'#81dbe7')+dot(-1,-1.3,1.15,'#ffffe4'),0,span))
 const song=layer('bot-song',at(30,-49,layer('note-a',musicNote))+
   at(-37,-40,layer('note-b',at(0,0,musicNote,-22,.86)))+
   motion('spark',star(37,-33,.47)+star(-27,-63,.55)))
 return {profile,trim,rare,night,radiance,shoot,dew,song,planter:layer('bot-pot',soilLine(pot,field,glaze))}
}

export function plantArt(seed,stage,pot=2,field=false,glaze){
 const {id}=seed
 const {profile,trim,rare,night,radiance,shoot,dew,song,planter}=specimen(seed,stage,pot,field,glaze)
 const art=planter+radiance+layer('bot-spring',at(0,-4,shoot+dew))+song
 const phase=-((profile*17+trim*31)%49)/11
 const tempo=(2.64+profile*.19+trim*.087).toFixed(3)
 return `<svg class="botanical${night?' nocturne':rare?' gilt':''}" data-stage="${stage}" data-species="${id}" data-planter="${pot}"
    viewBox="-59 -115 118 147" aria-hidden="true" style="--cycle:${tempo}s;--phase:${phase}s" stroke-linejoin="round" stroke-linecap="round">
   ${clayFinish(art,'clay-'+id+(field?'-bed':'-guide'))}</svg>`
}

// Two frames of the same portrait, separated at the root for the Vault.
export function plantSprite(seed,stage,pot,width,height){
 const {planter,radiance,shoot}=specimen(seed,stage,pot,false)
 const art=planter+at(118,0,radiance+at(0,-4,shoot))
 return `<svg xmlns="http://www.w3.org/2000/svg" class="botanical" width="${2*width}" height="${height}"
   viewBox="-59 -115 236 147" stroke-linejoin="round" stroke-linecap="round">
   <style>${portraitLighting}.moist-soil{opacity:0}</style>
   ${clayFinish(art,'preview')}</svg>`
}

// Motion is attached to individual parts, so a mite, pot or tap target
// never moves with the flower. Pauses and pivots follow the plant's form.
const movements={
  light:'transform:scale(.77)',
  twinkle:'transform:translateY(-5px) scale(1.025)',bow:'transform:rotate(-8deg)',
  unfold:'transform:scaleX(1.1) scaleY(.96)',spark:'transform:translateY(-4px) scale(1.09)',
  flame:'transform:scale(.86,1.09) skewX(-5deg)',compass:'transform:rotate(26deg)',
  drift:'transform:translate(9px,1px)',tick:'transform:rotate(360deg)',
  peek:'transform:translate(3px,-4px)',snap:'transform:translateY(10px) rotate(4deg)',
  chime:'transform:rotate(13deg) scale(.95)',scan:'transform:translateX(5px)',
  guard:'transform:translateY(-5px) scaleX(1.08)',flash:'filter:brightness(1.38);transform:scaleY(1.07)',
  hover:'transform:translateY(-6px) rotate(4deg)',
  link:'transform:scaleX(.78) rotate(8deg)',fiber:'transform:translateY(-54px);opacity:.22',
  packet:'transform:translateY(-20px)',signal:'transform:scale(.98)',
  pulse:'transform:scaleY(.46)',relay:'transform:rotate(90deg)',beam:'transform:rotate(-17deg);opacity:.45',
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
  echo:'transform:scale(1.14,.91)',harp:'transform:skewX(6deg)',
  type:'transform:scaleX(.22)',bracket:'transform:scaleX(1.19)',trail:'transform:rotate(9deg)',
  indent:'transform:scaleX(.74)',lookup:'transform:translateY(11px) rotate(45deg)',
  stack:'transform:translateY(-5px) scaleX(.94)',keystone:'transform:translateY(4px);filter:brightness(1.24)',
  flag:'transform:skewY(12deg) scaleX(.89)',orbit:'transform:rotate(360deg)',
  gravity:'transform:translateY(-10px) rotate(2deg)',outline:'transform:scale(1.1)',
  prism:'transform:rotate(31deg);filter:hue-rotate(42deg)',swing:'transform:rotate(-22deg)',
  victory:'transform:translateY(-4px) rotate(90deg)',
  rain:'transform:translateY(24px);opacity:0',mist:'transform:translate(-4px,-4px) scaleX(1.15)',
  turbine:'transform:rotate(360deg)',dock:'transform:translateX(4px) rotate(4deg)',
  convey:'transform:translate(20px,-5px)',facet:'transform:scale(1.5) rotate(25deg)',
  wind:'transform:rotate(-360deg)',float:'transform:translateY(-6px) scaleY(1.06)',
  lantern:'transform:rotate(-12deg);filter:brightness(1.2)',starshine:'transform:scaleY(.64)',
  lift:'transform:translateY(-7px) scale(.97)',ribbon:'transform:skewY(9deg) translateY(-2px)',
  moon:'transform:translate(5px,-5px) rotate(-8deg)',wings:'transform:rotate(-7deg) scaleY(1.12)'
}
const portraitLighting=`
.botanical .bud-glint{stop-color:color-mix(in srgb,currentColor,#fff4b9 var(--sun-kiss,49%))}
.botanical .bud-light{stop-color:color-mix(in srgb,currentColor,#ffda69 19%)}
.botanical .bud-shade{stop-color:color-mix(in srgb,currentColor,#35283b 45%)}
.botanical .bud-bounce{stop-color:color-mix(in srgb,currentColor,#c3db9e 19%)}
`
const gardenLighting=portraitLighting+`
/* The SVG plant and clay pot stay opaque even while being carried.
   Dew, soil tint, notes and sparks fade independently. */
.conservatory .zen-bed[data-ready],
.conservatory .zen-position,
.conservatory :is(.zen-planter,.zen-slot,.plant-portrait,.botanical),
.conservatory .botanical :is(.bot-pot,.bot-spring,.bot-shoot,.bot-foliage,.bot-leaf,.bot-stem,.bot-fan,.bot-flutter){
 opacity:1!important
}
.conservatory :is(.botanical,.care-fx,.garden-spark,.placement-ring,.basin-surface){isolation:isolate}
.conservatory .zen-viewport{touch-action:none;overscroll-behavior:none;user-select:none}
.conservatory .zen-bed{transform-origin:0 0;transition:none!important}
.conservatory .zen-bed .garden-ground{overflow:visible;pointer-events:none}
.conservatory .zen-bed [data-culled]{visibility:hidden;content-visibility:hidden;pointer-events:none}
.conservatory[data-sleep] *,.conservatory[data-sleep] *::before,.conservatory[data-sleep] *::after,
.conservatory .zen-bed [data-culled],.conservatory .zen-bed [data-culled] *{animation-play-state:paused!important}
.conservatory .zen-bed [data-culled] button{pointer-events:none}
.conservatory[data-raining] .zen-rain{background-color:#497e9e21}
.conservatory[data-garden-quality=low] .garden-firefly:nth-child(even){display:none}
.conservatory[data-garden-quality=low] .garden-breeze i:nth-child(even){display:none}
.conservatory[data-garden-quality=low] .zen-bed .botanical stop{transition:none}
.botanical stop{transition:stop-color .48s}
[data-raining] .botanical .bud-glint{stop-color:color-mix(in srgb,currentColor,#d7f8ee 36%)}
:root[data-theme=night] .botanical .bud-glint{stop-color:color-mix(in srgb,currentColor,#ffdb7b var(--lamp-kiss,36%))}
:root[data-theme=night] .botanical .bud-light{stop-color:color-mix(in srgb,currentColor,#ffae4e calc(var(--lamp-kiss,36%)*.54))}
:root[data-theme=night] .botanical .bud-shade{stop-color:color-mix(in srgb,currentColor,#142945 57%)}
:root[data-theme=night] .botanical .bud-bounce{stop-color:color-mix(in srgb,currentColor,#82bdde 36%)}
.garden-ground .sanctuary-part,.garden-ground .basin-surface,.garden-ground .pond-swimmer{
 position:absolute;display:block;overflow:visible;pointer-events:none;transform:translate(-50%,-50%)
}
.zen-bed:not([data-ready]) :is(.sanctuary-part,.basin-surface,.chime-target){visibility:hidden}
.garden-ground .basin-surface{overflow:hidden;mask-size:100% 100%;mask-repeat:no-repeat}
.garden-ground .sanctuary-part.channel-sheen{
 overflow:hidden;mask-image:radial-gradient(ellipse closest-side,#000 25%,transparent)
}
:root[data-theme=night] .channel-sheen{opacity:.55}
.koi-swim{animation:sanctuary-spin linear infinite;transform-origin:0 0}
.koi-tail{animation:koi-stroke .67s ease-in-out infinite alternate;transform-origin:-10px 0}
.garden-ground .stream path,.garden-ground .falls path{stroke-dasharray:18 61 4 16 34 108;animation:water-travel 6.8s linear infinite}
.garden-ground .falls path{opacity:.38;animation-duration:1.36s}
.garden-ground .falls g g{opacity:0;animation:fall-spray 2.55s ease-out infinite}
@keyframes water-travel{to{stroke-dashoffset:-241}}
@keyframes koi-stroke{from{transform:rotate(-21deg)}to{transform:rotate(21deg)}}
@keyframes fall-spray{0%{transform:translateY(-30px)}32%{opacity:.9}100%{transform:translateY(68px);opacity:0}}
.basin-surface>.basin-impacts{position:absolute;inset:0;width:100%;height:100%}
.basin-waves{position:absolute;inset:-56px 0 0;background:var(--waves) 0 0/160px 56px;opacity:.48;
 animation:basin-flow 7.4s linear infinite;transition:opacity .65s}
.conservatory:not([data-raining]) .basin-impacts{display:none}
.basin-surface .basin-ring{opacity:0;transform-origin:0 0;translate:none;animation:none}
[data-raining] .basin-waves{opacity:.24}
[data-raining] .basin-impacts{animation:shower-in .45s ease-out}
[data-raining] .basin-surface .basin-ring{animation:drop-impact 1.9s ease-out infinite}
@keyframes basin-flow{to{transform:translate3d(0,56px,0)}}
@keyframes shower-in{from{opacity:0}}
@keyframes drop-impact{0%{opacity:.08;transform:scale(.08)}10%{opacity:.93}74%,100%{opacity:0;transform:scale(1.48)}}
.sanctuary-part{transition:filter .48s}
:root[data-theme=night] .sanctuary-part{filter:brightness(.77) saturate(.86)}
:root[data-theme=night] .garden-ground :is(.falls,.stream){filter:none;opacity:.62}
:root[data-theme=night] .basin-surface{opacity:.65}
.orrery-orbit,.wind-rotor{transform-origin:0 0;animation:sanctuary-spin 28s linear infinite}
.orrery-inner{animation-duration:18s;animation-direction:reverse}
.orrery-counter{animation:sanctuary-spin 28s linear infinite reverse;transform-origin:0 0}
.orrery-inner .orrery-counter{animation-direction:normal;animation-duration:18s}
.wind-rotor{animation-duration:5.4s}
.wind-spin,.vane-arrow{transform-origin:0 0}
.conservatory .zen-viewport :is(.zen-slot,.landmark){touch-action:none}
.conservatory[data-carry=move] .zen-bed .landmark{pointer-events:none}
.chime-pipe{transform-origin:0 0;animation:brass-sway 3.7s ease-in-out infinite alternate}
.fountain-current{animation:spout-flow .76s linear infinite}
@keyframes sanctuary-spin{to{transform:rotate(360deg)}}
@keyframes brass-sway{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}
@keyframes spout-flow{to{stroke-dashoffset:-46}}
.conservatory .zen-bed .landmark{
 position:absolute;translate:-50% -50%;transform:none;border:0;background:none;box-shadow:none;padding:0;
 width:max(var(--w),var(--chime-hit,44px));height:max(var(--h),var(--chime-hit,44px));
 min-height:0;min-width:0;z-index:1;border-radius:50%;pointer-events:auto;touch-action:manipulation;cursor:pointer
}
.conservatory .zen-bed:not([data-ready]) .landmark{visibility:hidden}
 .conservatory .zen-bed .lantern-target{z-index:2}
.conservatory .zen-bed .landmark:is(:focus-visible,:hover){outline:3px solid #fff3a9ab;outline-offset:2px}
.conservatory .garden-ground .lantern-glow{
 width:256px;height:224px;background:radial-gradient(ellipse closest-side,#fffab957,transparent 48%);display:block;opacity:1;animation:none;
 transform:translate(-50%,-50%);translate:none;pointer-events:none;filter:none;mix-blend-mode:screen
}
.conservatory .garden-ground .lantern-glow[hidden]{display:none}
.zen-position.drag-pot{z-index:4000!important;cursor:grabbing}
.zen-position.drag-pot .zen-slot,.zen-position.drag-pot .zen-drop{pointer-events:none}
.zen-position.drag-pot .botanical{translate:-50% 0!important}
.prop-fx,.garden-spark{position:absolute;pointer-events:none;opacity:0;overflow:visible}
.prop-fx{z-index:2}
.prop-fx:is(.wind-streak,.signal){translate:-50% -50%}
.prop-fx.signal path{stroke-dasharray:32 145}
.bloom-wave,.splash-wave{
 width:120px;height:74px;translate:-50% -50%;border-radius:50%;border:2px solid #fff0a7;
 background:radial-gradient(ellipse,transparent 54%,#ffe78d50 68%,transparent 72%)
}
.splash-wave{width:86px;height:38px;border-color:#edfffe;background:none}
.conservatory:not([data-raining]) .splash-wave{
 border:none;border-radius:0;transform-origin:50% 100%;translate:-50% -100%;
 background:linear-gradient(#efffff,#86eff4);
 clip-path:polygon(26% 100%,0 39%,35% 67%,40% 0,57% 59%,100% 23%,73% 100%)
}
.prop-fx.toss-coin{
 display:grid;place-items:center;width:31px;height:31px;translate:-50% -50%;
 border-radius:50%;background:radial-gradient(circle at 28% 19%,#fff7a6,#fabc2e 54%,#bc5a19);
 border:2px solid #ffed9a;box-shadow:0 3px #af5c17;color:#562809;font:bold 18px system-ui
}
.garden-spark{width:9px;height:9px;z-index:2500;border-radius:50%;background:#fff095}
.garden-spark[data-color=water]{background:#a1eeff;width:6px;height:11px}
.garden-spark[data-color=music]{background:#feb8ac}
.garden-spark[data-color=coin]{background:#ffc336;border:2px solid #fff1a3;width:14px;height:14px}
.conservatory .glaze-picker{margin-top:10px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
.glaze-picker .glaze-title{grid-column:1/-1;font-weight:800;font-size:12px}
.conservatory .glaze-picker button{
 display:grid;justify-items:center;align-content:center;gap:3px;padding:5px 1px;font-size:10px;font-weight:750;
 min-width:0;min-height:54px;border:1px solid #95714b45;border-radius:12px;color:inherit;background:#a57b4010;box-shadow:none
}
.glaze-picker i{display:block;width:28px;height:19px;border-radius:6px 6px 11px 11px;
 background:linear-gradient(110deg,#ffffff52,transparent 45%,#22162145),var(--body);
 border-top:5px solid var(--lip);box-shadow:inset 0 -3px #311e2422}
.conservatory .glaze-picker button[aria-pressed=true]{outline:2px solid #39977e;background:#69b7a123}
.conservatory .glaze-picker button small{font-size:10px;color:inherit;opacity:.9}
@media(max-width:720px){.conservatory .plant-info{flex-wrap:wrap}.glaze-picker{flex:1 0 100%}}
@media(prefers-reduced-motion:reduce){
 .garden-ground :is(.sanctuary-part,.basin-surface) *{animation:none!important;transition:none}
 [data-raining] .basin-surface .basin-ring{opacity:.55}
}
`

export function botanicalStyles(){
  const parts=Object.entries(movements).map(([name,to])=>{
    const cycle=['orbit','wind','tick','turbine','rain','fiber','convey','packet'].includes(name)
    const skip=name==='snap'?84:0
    const origin=['bell','pendulum','swing','trail','lantern'].includes(name)?'center top':
      ['bow','chime','wings','fan','wheat','flame','beam','flag'].includes(name)?'left bottom':'center'
    const time=({orbit:2,wind:2.4,turbine:1.5,tick:3,beat:.25,pendulum:.25,pulse:.2,fiber:.62,light:.4,drum:.23,tune:.28})[name]||.71
    const ease=name==='tick'?'steps(12)':cycle?'linear':'ease-in-out'
    return `.botanical .petal-${name}{transform-box:fill-box;transform-origin:${origin};animation:bot-${name} calc(var(--cycle)*${time}) ${ease} infinite ${cycle?'normal':'alternate'};animation-delay:var(--phase)}
      @keyframes bot-${name}{${skip}%{transform:none}100%{${to}}}`
  }).join('')
  return parts+plantMotion+toolMotion+gardenLighting
}

// A tile measures one unit along each of the two diagonal axes. The camera,
// hit targets, lanterns and animated parts share this orthographic projection.
const X=78,Y=48,Z=87
// The shell, bore, jet and splash share one horizontal axis in tile space.
const nozzle={u:-.307,v:.203,z:.79,du:.315,dv:.003,run:.64}
const project=([u,v,h])=>[(u-v)*X,(u+v)*Y-h*Z]
const potHeight=[.39,.31,.52,.19],plantSize=1.8,vesselScale=1/1.28
export const gardenPot=index=>[2,2,1,0,3,1,0,3][index%8]
// Project the visible floor at its actual height. Inlays are flush with
// the limestone. The vertical lip of a recessed bed joins its two planes.
function surfaceAt(plan,x,y,site={}){
 if(!Number.isFinite(x)||!Number.isFinite(y))return null
 const side=(x-plan.cx)/(2*X)
 const paving=(y-plan.cy+floorHeight*Z)/(2*Y)
 const lawn=(y-plan.cy+lawnHeight*Z)/(2*Y)
 const tileAt=f=>plan.rows.get(Math.round(f-side))?.get(Math.round(f+side))
 let tile=tileAt(paving),f=paving
 if(tile?.h!==floorHeight){
   const lower=tileAt(lawn)
   if(lower?.h===lawnHeight){
     tile=lower
     f=lawn
   }else if(tile&&lower){
     // The pointer is on the low stone lip between a walk and a bed.
     f=Math.max(tile.u-.5-side,tile.v-.5+side)
   }else return null
 }
 const u=f+side,v=f-side
 if(pondDistance(u,v)<.4)return null
 // The fixed pedestals and visible mechanisms occupy space, not their
 // expanded touch targets or the row of open ground in front of them.
 if(!'pmrb'.includes(tile.code))return null
 for(const [,,[tx,ty],w,height] of plan.targets){
   if(((x-tx)/(.46*w))**2+((y-ty)/(.46*height))**2<1)return null
 }
 site.x=x;site.y=y;site.u=u;site.v=v
 site.h=f===paving?floorHeight:f===lawn?lawnHeight:(2*f*Y+plan.cy-y)/Z
 return site
}
// Round pots cast an elliptical footprint. The widest square planter
// also needs room for the two long corners of its isometric base.
function overlapsPot(p,x,y,pot){
 const dx=Math.abs(p.site.x-x),dy=Math.abs(p.site.y-y)
 if((dx/138)**2+(dy/115)**2<1)return true
 const corners=(p.pot===3?1:0)+(pot===3?1:0)
 return corners>0&&dx/X+dy/Y<(corners===2?2.35:1.86)
}
function spaced(plots,x,y,ignore,swap=-1){
 const pot=gardenPot(ignore)
 return !plots.some((p,i)=>p&&i!==ignore&&i!==swap&&overlapsPot(p,x,y,pot))
}
function canSwap(plots,i,j){
 const a=plots[i].site,b=plots[j].site
 return spaced(plots,b.x,b.y,i,j)&&spaced(plots,a.x,a.y,j,i)
}

export function placementAt(plan,index,x,y){
 if(!spaced(plan.plots,x,y,index))return null
 return surfaceAt(plan,x,y)
}

function planted(site,pot,size){
 return {x:site.x,y:site.y-potHeight[pot]*Z*size*vesselScale+32*size,site,pot,size}
}

// A deliberate tap on another pot exchanges two already occupied positions.
export function movePlant(plan,index,to){
 const plots=plan.plots,from=plots[index]?.site
 if(!from||!to||from===to)return []
 const other=plots.findIndex(p=>p.site===to)
 if(other>=0&&!canSwap(plots,index,other))return []
 const target=other<0?placementAt(plan,index,to.x,to.y):to
 if(!target)return []
 plots[index]=planted(target,plots[index].pot,plots[index].size)
 if(other<0)return [index]
 plots[other]=planted(from,plots[other].pot,plots[other].size)
 return [index,other]
}

// Keep saved garden coordinates. When a pot lands on a prop or pool,
// find the nearest open paving without rewriting the saved layout.
function populate(plan,count,saved){
 const plots=plan.plots
 const put=(i,site)=>{plots[i]=planted(site,gardenPot(i),plantSize)}
 const displaced=new Map()
 for(let i=0;i<count;i++){
   const item=saved[i]
   if(!item)continue
   const old=typeof item==='string'?plan.tiles.find(t=>t.key===item):item
   if(!Number.isFinite(old?.x)||!Number.isFinite(old?.y))continue
   const site=placementAt(plan,i,old.x,old.y)
   if(site)put(i,site)
   else displaced.set(i,old)
 }
 if(!displaced.size&&plots.length===count&&Object.keys(plots).length===count)return true
 const places=[]
 for(const tile of plan.tiles){
   const site=surfaceAt(plan,tile.x,tile.y)
   // Suggest clear views of the landmarks first without reserving the ground.
   if(site&&!plan.targets.some(([,,[x,y]])=>Math.abs(site.x-x)<126&&site.y-y>-80&&site.y-y<251))places.push(site)
 }
 // Open the collection beside the water, then spread new plants out.
 const preferred=[[480,728],[815,674],[119,703],[865,411],[42,456]]
 const rank=p=>{
   const u=Math.round(p.u),v=Math.round(p.v)
   return (u-2.5)**2+(v-2.5)**2+((u+v)&1)*12
 }
 places.sort((a,b)=>rank(a)-rank(b))
 function vacant(i,old){
   let best=null,dist=Infinity
   for(const site of places){
     if(!spaced(plots,site.x,site.y,i))continue
     if(!old&&plots.some(p=>p&&((site.x-p.x)/198)**2+((site.y-p.site.y)/243)**2<1))continue
     if(!old)return site
     const d=Math.hypot(site.x-old.x,site.y-old.y)
     if(d<dist){dist=d;best=site}
   }
   return best
 }
 for(const [i,old] of displaced){
   const site=vacant(i,old)
   if(!site)return false
   put(i,site)
 }
 for(let i=0;i<count;i++)if(!plots[i]){
   const aim=preferred[i]
   const site=aim&&placementAt(plan,i,...aim)||vacant(i)
   if(!site)return false
   put(i,site)
 }
 return true
}

// The main plaza and its four wings share the original save coordinates.
const floorHeight=.54,lawnHeight=.30
const pondLevel=lawnHeight+.02,pondWidth=700,pondHeight=436
// Join the four pairs of outer terrace tips. Water sits below the bridge
// arches and stays out of the tile index used for placement and panning.
const channelLevel=.12
function waterline(plan,z){
 // Recess the submerged sides slightly to avoid fighting the stone faces.
 const end=plan.margin+3-.03,side=12+.03
 return [[-end,-side],[-side,-end],[side,-end],[end,-side],[end,side],[side,end],[-side,end],[-end,side]]
   .map(([u,v])=>[2.5+u,2.5+v,z])
}
// Only the two south-facing canal mouths overflow. The cut in the
// parapet, water sheet, foam and animated highlights share each interval.
const outlets=[[.16,.32],[.68,.84]]
function spillPoint(rim,[from,to],t,f){
 const [x,y]=rim[4],[u,v]=rim[5]
 const k=from+(to-from)*(t+(.5-t)*.14*f)
 const jet=(1-(1-f)**3)*1.12
 return [x+(u-x)*k+jet,y+(v-y)*k+jet,channelLevel-9*f*f]
}
const pondRadius=a=>2.45+.24*Math.sin(3*a+.45)+.14*Math.sin(5*a-1.2)+.08*Math.cos(7*a)
function pondPoint(a,padding=0){
 const r=pondRadius(a)+padding
 return [2.5+1.12*r*Math.cos(a),2.5+.94*r*Math.sin(a)]
}
function pondDistance(u,v){
 const x=(u-2.5)/1.12,y=(v-2.5)/.94
 return Math.hypot(x,y)-pondRadius(Math.atan2(y,x))
}
// Preserve the order of all fifteen saved switches as the floor changes.
const lampSites=[
 [-3,0],[7,-1],[-3,4],[1,7],[5,7],[7,1],[7,4],
 [-7,-2],[-7,7],[-2,-7],[7,-7],[12,-2],[12,7],[-2,12],[7,12]
]
const landmarks=[['o',0,0],['v',2,-2],['t',5,-2],['h',-2,2]]
export function gardenPlan(count,saved=[]){
 let margin=24,plan
 do{
   plan=sanctuary(margin++)
 }while(!populate(plan,count,saved))
 return plan
}
function sanctuary(margin){
 const n=6,mid=3,lo=-margin,hi=n-1+margin
 const cx=n*X+12,cy=210+.98*Z
 const tiles=[],rows=new Map(),circuits=[]
 function place(u,v,z=floorHeight){
   const [x,y]=project([u,v,z])
   return [cx+x,cy+y]
 }
 const axis=k=>k>=n-3?k-n:k
 // Keep the original 22-by-22 cross at its saved origin. Each causeway
 // spans four rows to an independent 24-wide court with a recessed lawn.
 // Rectangles are inclusive tile coordinates, transposed for the other axis.
 function strip(from,to,left,right,kind){
   for(const across of [true,false]){
     const rect=across?[from,to,left,right]:[left,right,from,to]
     const [u0,u1,v0,v1]=rect
     for(let v=v0;v<=v1;v++){
       let row=rows.get(v)
       if(!row)rows.set(v,row=new Map())
       for(let u=u0;u<=u1;u++){
         if(row.has(u))continue
         const du=Math.abs(u-2.5),dv=Math.abs(v-2.5)
         const near=Math.min(du,dv),far=Math.max(du,dv)
         let code='p'
         if(kind==='bridge')code='b'
         else if(kind==='wing'){
           if(u===lo||v===lo||u===-9||v===-9)code='a'
           else if(near<=6.5&&far>=18.5&&far<=hi-5.5)code='m'
         }else{
           const wall=(u===-8||v===-8)&&near>2.5||u<=-3&&v<=-3
           const bed=near>=1.5&&near<=4.5&&far>=6.5&&far<=8.5
           if(wall)code='a'
           else if(bed||far<=3.5)code='m'
         }
         const h=code==='m'?lawnHeight:floorHeight,[x,y]=place(u,v,h)
         const tile={u,v,x,y,h,code}
         if(u>=0&&u<n&&v>=0&&v<n)tile.key=axis(u)+','+axis(v)
         tiles.push(tile)
         row.set(u,tile)
       }
     }
   }
 }
 strip(-8,13,-3,8,'core')
 strip(-12,-9,0,5,'bridge')
 strip(14,17,0,5,'bridge')
 strip(lo,-13,-9,14,'wing')
 strip(18,hi,-9,14,'wing')
 const mark=(u,v,code)=>{
   const tile=rows.get(v).get(u)
   tile.code=code
   tile.h=floorHeight
   tile.y=place(u,v)[1]
 }
 for(const [code,u,v] of landmarks)mark(u,v,code)
 for(const [u,v] of [[-4,2],[2,-4],[9,3],[3,9],[-2,-2],[8,8],[-3,8],[8,-3]]){
   mark(u,v,'r')
   circuits.push(place(u,v,floorHeight+.016))
 }
 const lamps=lampSites.map(([u,v],i)=>{
   const tall=i===2||i===4
   mark(u,v,tall?'L':'l')
   return place(u,v,floorHeight+(tall?.47:.35))
 })
 const anchor=(i,dz,du=0,dv=0)=>place(landmarks[i][1]+du,landmarks[i][2]+dv,floorHeight+dz)
 const orrery=anchor(0,1.39),vane=anchor(1,.82),rotor=anchor(2,1.46,.1,.1),chime=anchor(3,1.04,.08,.08)
 const [fu,fv]=pondPoint(2.45,.10)
 const outlet=(t,z)=>place(fu+t*nozzle.du,fv+t*nozzle.dv,pondLevel+z)
 const spout=outlet(1,nozzle.z+.13),splash=outlet(1+nozzle.run,0)
 const pools=[place(2.5,2.5,pondLevel)]
 const bounds={left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity}
 for(const t of tiles){
   bounds.left=Math.min(bounds.left,t.x-X-28)
   bounds.right=Math.max(bounds.right,t.x+X+28)
   bounds.top=Math.min(bounds.top,Math.floor(t.y)-(t.code==='a'?356:176))
   bounds.bottom=Math.max(bounds.bottom,Math.ceil(t.y+t.h*Z)+Y+22)
 }
 // Only the zoomed-out bounds include the cliffs. The entry
 // camera and all saved positions stay anchored to the planting surface.
 const home={x:(bounds.left+bounds.right)/2,y:(bounds.top+bounds.bottom)/2}
 bounds.left-=230
 bounds.right+=230
 bounds.bottom+=942
 // Project the octagonal shoreline onto the camera axes. The canals
 // and tapered cliff face are explorable, but not the empty corners.
 const waterY=place(2.5,2.5,channelLevel)[1]
 function groundAt(px,py,out){
   const span=margin+15
   const side=Math.min(span,Math.abs(px-cx)/X)
   const depth=Math.min(span,2*(margin+3)-side)*Y
   const cliff=810*Math.min(1,(span-side)/14)
   out.x=cx+Math.sign(px-cx)*side*X
   out.y=Math.max(waterY-depth,Math.min(waterY+depth+cliff,py))
 }
 const plan={n,mid,margin,tiles,rows,plots:[],orrery,rotor,vane,chime,spout,splash,circuits,bounds,home,
   groundAt,cx,cy,width:bounds.right-bounds.left,height:bounds.bottom-bounds.top,pools,lamps}
 plan.targets=mechanismTargets(plan)
 return plan
}

// Animate the small moving parts independently of the terrain.
function movingPart(name,[x,y],w,h,art){
 return `<svg class="${name}" aria-hidden="true" viewBox="0 0 ${w} ${h}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" stroke-linecap="round" stroke-linejoin="round">${at(w/2,h/2,art)}</svg>`
}
// A vector wave stamp avoids pixel readback and PNG encoding on entry.
function waveTexture(){
 const ripple=path('M-32 0Q-23 -3 -13 0T6 0T25 0L32 0Q24 3 8 1T-10 1T-32 0','#befff5ba')+
   path('M-14 -2Q-4 1 0 -5Q-2 0 10 3Q0 0 -5 5Q-2 0 -14 -2','#befff5ba')+
   line('M-31 6Q-19 3-11 6','#efffffb0',1.15)
 return cssSprite(160,56,[[43,8],[123,16],[72,36],[118,46]].map(([x,y])=>at(x,y,ripple)).join(''))
}
// Only the tail flexes. Each shoal shares one of two opaque body stamps.
function koi(index,radius,x,y,pond=false){
 const size=1.13+(index%3)*.18
 const tail=path('M-10-4Q-21-3-31-12Q-31-4-26 0Q-31 4-31 12Q-21 3-10 4Z','#ffedbabe')+
   path('M-7-6Q-15-4-23 0Q-15 4-7 6Z',index%4===1?'#fff2ac':'#ed582b')
 return `<div class="${pond?'pond-swimmer':'sanctuary-part'} koi" style="left:${x}px;top:${y}px;width:${radius*2+100}px;height:${radius+70}px">
   <div style="position:absolute;left:50%;top:50%;transform:scaleY(.53) rotate(${index*133}deg)">
     <div class="koi-swim" style="animation-duration:${14+index%5*2}s">
       <div style="transform:translateY(-${radius}px) scale(${size})">
         <svg style="position:absolute;overflow:visible;width:1px;height:1px">${layer('koi-tail',tail)}</svg>
         <canvas data-koi="${index%4===1?'goldKoi':'koi'}" style="position:absolute;left:-28px;top:-18px;width:56px;height:36px"></canvas>
       </div>
     </div>
   </div>
 </div>`
}
// Glints and fish share the same clearings and viewport culling.
function channelSheen(plan){
 let art='',phase=0
 const spots=[[10.25,10.5],[17.3,16],[13.4,6.7],[8.4,13.1]]
 for(const a of [-1,1])for(const b of [-1,1]){
   for(const [u,v] of spots){
     if(a<0&&b<0&&Math.min(u,v)<9)continue // behind the rear colonnade
     const [x,y]=project([2.5+a*u,2.5+b*v,channelLevel])
     if(u<12||u>16){
       const radius=u<9?82:(a<0&&b<0||u>16?94:168)
       art+=koi(phase,radius,plan.cx+x,plan.cy+y)
     }
     art+=`<div class="sanctuary-part channel-sheen" style="left:${plan.cx+x}px;top:${plan.cy+y}px;width:168px;height:68px">
       <div class="basin-waves" style="animation-delay:-${phase++*1.37}s"></div>
     </div>`
   }
 }
 return art
}
function bridgeCurrents(plan){
 let art=''
 for(const span of [-13,13])for(const cross of [false,true])for(const bank of [-1,1]){
   const water=(d,s)=>project([2.5+(cross?s:span+d),2.5+(cross?span+d:s),channelLevel])
   const [x,y]=water(-.32,bank*4.88)
   // Split each streamline at the deck. The rear arches obscure the
   // left bank earlier than the other three bridge approaches.
   let curves=''
   for(const [i,d] of [-.68,-.36,.04].entries()){
     const start=bank<0?[3.92,4.15,3.72][i]:[3.07,3.65,3.58][i]
     const end=span<0&&bank<0?[6.4,5.56,5.12][i]:[6.7,5.87,7.2][i]
     const points=[0,.33,.66,1].map((f,k)=>{
       const [u,v]=water(d+[0,.1,-.13,0][k],bank*(start+f*(end-start)))
       return Math.round(u-x)+' '+Math.round(v-y)
     })
     if((cross?1:-1)*span*bank>0)points.reverse()
     curves+='M'+points[0]+'C'+points.slice(1).join(' ')
   }
   art+=movingPart('sanctuary-part stream',[plan.cx+x,plan.cy+y],450,300,line(curves,'#dcfff7a6',3))
 }
 return art
}

function waterfalls(plan){
 const rim=waterline(plan,channelLevel)
 return outlets.map((mouth,g)=>{
   const sample=(t,f)=>project(spillPoint(rim,mouth,t,f))
   const [x,y]=sample(.5,.67)
   const fog='fall-mist-'+g
   let paths='',spray='',foam=''
   for(let j=0;j<27;j++){
     const t=(j+.5+.28*Math.sin(42*j+g))/27,start=(j*.618+g*.27)%1*.32
     const length=.74+.14*Math.cos(j*1.7)
     for(let k=0;k<=9;k++){
       const [u,v]=sample(t,start+k*(length-start)/9)
       paths+=(k?'L':'M')+Math.round(u-x)+' '+Math.round(v-y)
     }
     const [a,b]=sample(t,0)
     foam+=oval(a-x,b-y+Math.sin(j)*4,9+j%7,4+j%5,'#eeffffb5')
     if(j%2===0){
       const [u,v]=sample(t,.8+.082*Math.sin(j+g))
       spray+=dot(Math.round(u-x),Math.round(v-y),48+j%5*9,'url(#'+fog+')')
     }
   }
   const streaks=`<path d="${paths}" fill="none" stroke="#edffff" stroke-width="3.5" style="animation-delay:-${g*.53}s"/>`
   const mist=`<defs><radialGradient id="${fog}">
     <stop stop-color="#f0ffff" stop-opacity=".76"/><stop offset="1" stop-color="#defcff" stop-opacity="0"/>
   </radialGradient></defs><g style="animation-delay:-${g*.47}s">${spray}</g>`
   return movingPart('sanctuary-part falls',[plan.cx+x,plan.cy+y],Math.abs(sample(1,0)[0]-sample(0,0)[0])+180,1040,foam+streaks+mist)
 }).join('')
}

function basinSurface([px,py]){
 const impacts=repeat(30,i=>{
   const a=i*2.4,r=Math.sqrt((i+.5)/30)*2.26
   const [x,y]=project([r*Math.cos(a),r*Math.sin(a),0])
   return at(x,y,`<g class="basin-ring" style="animation-delay:-${i*.71%1.9}s">
     ${oval(0,0,15,9,'none','#d1fffa',1.55)+oval(0,0,8.4,5,'none','#f4ffff',1.1)}
   </g>`)
 })
 return `<div class="basin-surface" style="left:${px}px;top:${py}px;width:${pondWidth}px;height:${pondHeight}px">
   ${koi(0,130,pondWidth/2+4,pondHeight/2-41,true)}
   <div class="basin-waves"></div>
   <svg class="basin-impacts" viewBox="0 0 ${pondWidth} ${pondHeight}">${at(pondWidth/2,pondHeight/2,impacts)}</svg>
 </div>`
}
function mechanisms(plan){
 const bead=(x,y,r,base,lit)=>dot(x,y+1,r+.8,'#754031')+dot(x,y,r,base)+dot(x-r*.22,y-r*.28,r*.63,lit)+dot(x-r*.44,y-r*.5,r*.19,ivory)
 // Counter-rotate before undoing the projection so the planets stay round.
 const planet=(x,r,base,lit)=>at(x,0,layer('orrery-counter',
   `<g transform="scale(1 2.222)">${bead(0,0,r,base,lit)}</g>`))
 const orbit=(angle,r,inner)=>at(0,0,
   oval(0,1,r,r*.45,'none','#854828',5)+oval(0,-1,r,r*.45,'none','#ffc852',3)+
   `<g transform="scale(1 .45)"><g class="orrery-orbit${inner?' orrery-inner':''}">
     <circle r="${r}" fill="none" stroke="#fff3ac" stroke-width="3" stroke-dasharray="17 29 2 16"/>
     ${planet(r,inner?7:9,inner?'#b95127':'#147171',inner?'#ff9a4a':'#55daca')+
       planet(-r,4,'#c46a25','#ffde78')}</g></g>`,angle)
 const blade=path('M-6-6Q-14-22-1-54Q2-62 6-54L8-20Q7-10 3-5Z','#96673c')+
   path('M-6-6Q-13-22-1-54Q2-61 5-54L6-21L2-6Z','#fff0c2')+
   path('M-6-6Q-12-18-4-43L5-47L5-40L-4-36L2-7Z','#6bb6a6')+
   line('M-6-18Q-7-33 1-52','#ffffdf',1.8)
 const pipes=repeat(5,i=>{
   const h=[45,58,69,53,41][i]
   return at((i-2)*16,-43,`<g class="chime-pipe" style="animation-delay:-${i*.76}s;animation-duration:${3.15+i*.26}s">`+
     line('M0 0V16','#633e29',2.6)+box(-6,13,12,h,'#90512a',5)+box(-5,12,9,h,'#e69c39',4)+
     box(-3,15,4,h-6,'#ffe794',2)+box(-6,17,12,3,'#297672',1)+
     oval(0,h+11,6,3,'#ffcf65')+oval(0,h+11,4,1.6,'#81492a')+'</g>')
 })
 const [sx,sy]=plan.spout,dx=plan.splash[0]-sx,dy=plan.splash[1]-sy
 // Horizontal exit velocity follows the pipe's projected axis. Gravity
 // supplies the remaining vertical displacement at the water line.
 const flow=`M0 0Q${dx/2} ${(dy-(nozzle.z+.13)*Z)/2} ${dx} ${dy}`
 return movingPart('sanctuary-part astrolabe',plan.orrery,146,136,orbit(34,44,true)+orbit(-24,57,false))+
   movingPart('sanctuary-part turbine',plan.rotor,130,130,
     layer('wind-spin',layer('wind-rotor',radial(3,blade,23)))+bead(0,0,10,'#a85029','#ffc14c'))+
   movingPart('sanctuary-part solar-vane',[plan.vane[0],plan.vane[1]-20],112,40,
     layer('vane-arrow',line('M-43 0H37','#a15b27',5)+line('M-43-1H37','#ffd46c',2)+
       path('M26-10L52 0 26 10Z','#e19533')+path('M26-10L52 0 26 0Z','#ffe187')+
       path('M-23 0L-45-11L-39 0L-45 11Z','#408c7d')+path('M-23 0L-45-11L-39 0Z','#87c8a4')+
       bead(0,0,5,'#a85029','#ffc14c')))+
   movingPart('sanctuary-part wind-chimes',plan.chime,115,112,pipes)+
   movingPart('sanctuary-part fountain-jet',[sx+dx/2,sy+dy/2],48,104,
     at(-dx/2,-dy/2,line(flow,'#288d9fd9',7.8)+line(flow,'#6bdded',5.7)+
       at(-.9,0,line(flow,'#c8fff7a8',2.35))+
       `<path class="fountain-current" d="${flow}" stroke="#f2fffe" fill="none" stroke-dasharray="8 15" stroke-width="2.2"/>`+
       at(dx,dy,oval(0,0,11,4,'#92f8ff59','#d9ffffc2',1.2)+line('M-6 -2Q-3 1 0 0T6 -1','#d4fff6',2.7))))
}

function mechanismTargets(plan){
 const {orrery,rotor,vane,chime,spout,lamps}=plan
 return [
   ['orrery','Spin the brass orrery',[orrery[0],orrery[1]+26],135,168],
   ['vane','Spin the solar weather-vane',vane,105,105],
   ['turbine','Spin the wind turbine',[rotor[0],rotor[1]+30],112,171],
   ['chime','Play brass wind chimes',chime,105,115],
   ['fountain','Toss a Skill Coin into the fountain',[spout[0]-16,spout[1]+19],86,106],
   ...lamps.map((p,i)=>['lantern','Toggle copper lantern '+(i+1),p,62,78,'data-lamp="'+i+'"'])
 ]
}

function landmarkTargets({targets}){
 // Split expanded touch targets at the midpoint of adjacent mechanisms.
 // Bed coordinates stay valid through zoom, without measuring each frame.
 return targets.map(([id,name,at,w,h,extra=''])=>{
   const [x,y]=at,edges=[Infinity,Infinity,Infinity,Infinity]
   for(const [,,point] of targets){
     if(point===at)continue
     const dx=point[0]-x,dy=point[1]-y
     const side=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0)
     edges[side]=Math.min(edges[side],Math.max(Math.abs(dx),Math.abs(dy))/2)
   }
   const clip=edges.map(d=>isFinite(d)?'max(0px, 50% - '+d+'px)':'0').join(' ')
   return `<button type="button" data-zen="${id}" class="landmark ${id}-target" ${extra}
     title="${name}" aria-label="${name}" style="left:${x}px;top:${y}px;--w:${w}px;--h:${h}px;clip-path:inset(${clip})"></button>`
 }).join('')
}

function landmarkArt(plan){
 const {orrery,rotor,vane,lamps,spout,chime}=plan
 const stars=[chime,orrery,vane,rotor,lamps[6],plan.pools[0],lamps[0],chime]
 const sky=stars.map(([x,y])=>x+','+y).join(' ')
 const gust=repeat(3,i=>line('M-91 '+(i*17-17)+'q40 -14 92 -4t57 -7q4 -19 -15 -13','#e3fff7',3-i*.5))
 // Project the same elbows as the recessed brass tracks in the terrain.
 const trace=[-1,1].map(s=>[[-.5,.24],[.085,.24],[.085,.055]].map(([u,v],i)=>
   (i?'L':'M')+project([u*s,v*s,0]).join(' ')).join('')).join('')
 const pin=(name,[x,y],body='')=>`<i class="prop-fx ${name}" style="left:${x}px;top:${y}px">${body}</i>`
 return `<svg class="star-map prop-fx" width="${plan.width}" height="${plan.height}" style="left:0;top:0">
   <polyline points="${sky}" fill="none" stroke="#ffdf79" stroke-width="3" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/>
   ${stars.slice(0,-1).map(([x,y])=>star(x,y,.82,'#ffec9b')).join('')}</svg>`+
   [vane,rotor].map(pt=>movingPart('prop-fx wind-streak',pt,220,108,gust)).join('')+
   plan.circuits.map(pt=>movingPart('prop-fx signal',pt,140,90,line(trace,'#fff098',6))).join('')+
   pin('bloom-wave',chime)+pin('toss-coin',spout,'✦')+
   pin('splash-wave',plan.splash)
}

export function outdoorGarden(plan){
 const {width,height,pools,lamps}=plan
 const pin=(cls,x,y,style='')=>`<i class="${cls}" style="left:${x}px;top:${y}px;${style}"></i>`
 return `<div class="garden-ground" style="width:${width}px;height:${height}px" aria-hidden="true">
   <canvas class="clay-terrain"></canvas>
   ${channelSheen(plan)}
   ${bridgeCurrents(plan)}
   ${waterfalls(plan)}
   ${basinSurface(pools[0])}
   ${mechanisms(plan)}
   ${lamps.map(([x,y],i)=>pin('lantern-glow',x,y,`animation-delay:-${i*.34}s`)).join('')}
   ${landmarkArt(plan)}
   ${repeat(8,i=>{
     const [x,y]=lamps[i%lamps.length]
     return pin('garden-firefly',x+Math.cos(i*2)*58,y-27+Math.sin(i*3)*62,`animation-duration:${4+i%5}s;animation-delay:-${i*1.23}s`)
   })}
 </div>
 <canvas class="clay-plants" aria-hidden="true"></canvas>
 ${landmarkTargets(plan)}`
}

const crossings=[[1.34,4.19,.24],[1.91,4.02,.29],[2.47,3.58,.31],[3.12,3.42,.28],[3.66,3.04,.29],[4.27,2.75,.27],[4.87,2.66,.24]]
// Clip animated reflections to the pond, subtracting the stepping stones.
function pondClip(){
 const point=(u,v)=>[pondWidth/2+(u-v)*X,pondHeight/2+(u+v-5)*Y]
 const outline='M'+Array.from({length:84},(_,i)=>point(...pondPoint(i*Math.PI/42,-.21)).map(Math.round)).join('L')+'Z'
 // Union the holes in a vector mask so intersecting stones stay dry.
 const holes=crossings.map(([a,b,r])=>oval(...point(a,b),r*110,r*70+8,'black')).join('')
 const [x,y]=point(...pondPoint(2.45,.1))
 const mask='<defs><mask id="shore">'+box(0,0,pondWidth,pondHeight,'white',0)+holes+box(x-27,y-110,54,114,'black',12)+'</mask></defs>'
 return cssSprite(pondWidth,pondHeight,mask+'<path d="'+outline+'" fill="white" mask="url(#shore)"/>')
}
function cssSprite(w,h,art){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${art}</svg>`
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'
}
// Both the rim and the root use the same ground anchor for every glaze.
function vessel(type,g){
  const clay='#'+g.clay.toString(16),rim='#'+g.rim.toString(16),base='#'+g.base.toString(16)
  const tub=path('M-36 0Q-44 18-32 34Q0 65 32 34Q44 18 36 0Z',clay)+
    repeat(7,i=>line('M'+(i*10-30)+' 10v24',base,1.5))+
    line('M-39 7C-36 37 36 37 39 7M-38 21C-32 49 32 49 38 21',rim,5)
  const hex=path('M-42 0L-22 29 6 40 34 23 42-5Z',clay)+
    path('M6 40L5 16 42-6 34 23Z','#44223255')+
    path('M-42 0L-26-19 7-25 42-8 27 17-6 24Z',rim)
  const pedestal=oval(0,44,37,21,'#c0a587')+oval(0,36,33,20,'#ead9b2')+
    oval(0,30,33,17,'#c8a885')+oval(0,28,25,14,base)+
    path('M-36 0L-22 27Q0 49 22 27L36 0Z',clay)
  const bed=slab(diamond(0,0,59),13,rim,clay,base)+polygon(diamond(0,0,51),'#7b432e')
  const soil=type===3?'':(type===1?'':oval(0,1,37,23,rim)+oval(0,-3,37,22,rim))+
    oval(0,0,32,18,'#82422d')
  const grains=repeat(12,i=>dot(Math.cos(i*2.4)*24,Math.sin(i*2.4)*13,2.35,i%2?'#af704b':'#653525'))
  return at(0,-8,[tub,hex,pedestal,bed][type]+soil+grains,0,vesselScale)
}

// The backing store is always the size of the screen. Keep the drawings
// independent of the size of the island, zoom and individual lamp states.
function paintLayer(canvas,draw){
 const ctx=canvas.getContext('2d')
 ctx.imageSmoothingEnabled=true
 ctx.imageSmoothingQuality='high'
 ctx.globalAlpha=1
 ctx.save()
 try{draw(ctx)}finally{ctx.restore()}
}

function gradient(g,...colors){
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
}
function fill(c,path,color,stroke,width=1){
 if(typeof path==='string')path=new Path2D(path)
 c.fillStyle=color
 c.fill(path)
 if(stroke){
   c.lineWidth=width
   c.strokeStyle=stroke
   c.stroke(path)
 }
}
function stroke(c,path,color,width=1){
 c.strokeStyle=color
 c.lineWidth=width
 c.stroke(typeof path==='string'?new Path2D(path):path)
}
function disc(c,x,y,w,h,color,edge,width=1){
 const p=new Path2D()
 p.ellipse(x,y,w,h,0,0,Math.PI*2)
 fill(c,p,color,edge,width)
}
function randomStream(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// Keep the common paving and wildlife on one small texture. Separate sheets
// for edge details, props and arches avoid a large contiguous allocation.
// A transparent gutter isolates neighbouring bevels during minification.
let cachedStamps
function gardenStamps(scale,night){
 if(cachedStamps?.scale===scale&&cachedStamps.night===night)return cachedStamps.images
 const images={},ground=[],trim=[],props=[],arches=[]
 function add(batch,name,w,h,x,y,draw){
   batch.push({name,w,h,x,y,draw})
 }
 let c
 const tone=(day,moon)=>night?moon:day
 const linear=(x,y,u,v,...colors)=>gradient(c.createLinearGradient(x,y,u,v),...colors)
 const vertical=(a,b,...colors)=>linear(0,a,0,b,...colors)
 const metal=(r,a,b,d)=>linear(-r,0,r,0,a,b,d,a)
 const light=tone('#fff4cb','#bdd7e1'),shade=tone('#926952','#344252')
 const rim=tone('#ecbb7b','#a59277'),deep=tone('#745243','#232e40')
 const teal=tone('#287972','#1e5059'),brass=tone('#dda153','#b08151')
 const rand=randomStream(6841)
 const diamond='M-78 0L0 -48 78 0 0 48Z'
 // A hair of overdraw below the bevel prevents pinholes at fractional zoom.
 const under='M-79 0L0 -48.7 79 0 0 49Z'
 const seam='M-77 0L0 47.3 77 0'
 function grain(turf){
   for(let j=0;j<4;j++){
     const flecks=new Path2D()
     for(let k=0;k<(turf?75:46);k++){
       const a=rand()-.5,b=rand()-.5
       const x=(a-b)*73,y=(a+b)*44
       flecks.moveTo(x,y)
       if(turf)flecks.lineTo(x+rand()*3-1,y-rand()*4)
       else flecks.lineTo(x+rand()*2+.2,y-.4)
     }
     stroke(c,flecks,j%2?'#fffcd640':'#42291d28',j<2?.67:1.25)
   }
 }
 for(let i=0;i<3;i++)add(i?trim:ground,'p'+i,160,100,80,50,()=>{
   fill(c,under,deep)
   fill(c,diamond,linear(-42,-26,51,32,
     tone(['#f5deba','#ecd0a6','#ffe5c5'][i],['#829399','#78888f','#889a9e'][i]),
     tone(['#e7c598','#f1d7a9','#ead1ab'][i],'#697b88'),tone('#dcb990','#606e7e')))
   c.save()
   c.clip(new Path2D(diamond))
   c.transform(1,-Y/X,1,Y/X,0,0)
   for(let j=0;j<12;j++){
     const x=rand()*84-42,y=rand()*96-48
     c.beginPath()
     c.moveTo(x-35,y)
     c.bezierCurveTo(x-17,y-5,x+7,y+6,x+46,y-3)
     c.strokeStyle=j%2?'#fff6cc25':'#87523415'
     c.lineWidth=.45+rand()**3*6
     c.stroke()
   }
   c.restore()
   grain(false)
   stroke(c,'M-76.3 0L0 -46.9 76.3 0',light,1.6)
   stroke(c,seam,shade,1.85)
   stroke(c,'M-74 0L0 45.5 74 0',tone('#ffebba','#99b4bb'),.9)
   if(i){
     c.scale(i===1?1:-1,1)
     stroke(c,'M-38.6 23.5L38.6 -23.5',shade,1.65)
     stroke(c,'M-37 24L39 -22.6',light,.88)
   }
 })
 add(ground,'m',160,106,80,56,()=>{
   fill(c,under,tone('#90b74e','#45695a'))
   for(let j=0;j<14;j++){
     const a=rand()-.5,b=rand()-.5
     disc(c,(a-b)*56,(a+b)*32,5+rand()*9,3+rand()*5,j%2?'#ffe37721':'#39753e25')
   }
   grain(true)
 })
 add(ground,'mosaic',148,94,74,47,()=>{
   c.scale(1,Y/X)
   for(let i=0;i<4;i++){
     c.rotate(Math.PI/2)
     stroke(c,'M-71 0L0 -71',deep,6)
     stroke(c,'M-71 0L0 -71',teal,4)
     stroke(c,'M-66 0L0 -66',light,1.5)
     for(let j=0;j<5;j++){
       c.save()
       c.translate(-55+j*11,-j*11)
       fill(c,'M0 2L9 -7 14 -2 5 7Z',j%2?tone('#bd6840','#935b4e'):brass,shade,.72)
       c.restore()
     }
   }
   fill(c,'M-30 0L-21 -21 0 -30 21 -21 30 0 21 21 0 30 -21 21Z',teal,brass,3)
   for(let j=0;j<8;j++){
     c.rotate(Math.PI/4)
     fill(c,'M0 -25L5 -12 0 -4 -5 -12Z',j%2?light:brass,deep,.7)
   }
   disc(c,0,0,4,4,light)
 })
 add(trim,'r',144,80,72,40,()=>{
   for(let j=0;j<2;j++){
     c.rotate(Math.PI)
     const track='M-58 -12.5L-12 15.6 2.3 6.7'
     stroke(c,track,deep,5)
     stroke(c,track,brass,3.2)
     stroke(c,track,light,.9)
     disc(c,2.3,6.7,6.5,4,teal,brass,2)
   }
 })
 // One edge faces screen right. Mirror it to make the left-hand course.
 add(trim,'wall',82,99,2,2,()=>{
   fill(c,'M-1 47L78 -1V46L-1 95Z',vertical(0,91,tone('#ba825d','#415166'),tone('#84543b','#302f40')))
   fill(c,'M-1 47L78 -1V10L-1 59Z',tone('#b19076','#536071'))
   stroke(c,'M0 60L78 12',deep,1.4)
 })
 add(ground,'curb',96,88,48,44,()=>{
   c.transform(1,-Y/X,0,1,0,0)
   fill(c,'M-45 -11H34V12H-45Z',tone('#b26440','#664a44'))
   fill(c,'M-45 -12H34L45 1H-34Z',rim,light,.85)
   fill(c,'M-34 1H45V23H-34Z',vertical(1,23,tone('#da8853','#805745'),deep))
   fill(c,'M-45 -12L-34 1V23L-45 10Z',shade)
   stroke(c,'M-34 5H45M-34 18H45',brass,2.4)
   for(const k of [-23,4,31])fill(c,'M'+k+' 8l5 3 -5 3 -5 -3Z',rim)
 })
 add(trim,'water',160,104,80,52,()=>{
   fill(c,under,vertical(-48,48,tone('#2fb3c1','#206579'),tone('#1c9fb7','#185369'),tone('#1facc1','#255e70')))
   for(let j=0;j<46;j++){
     const a=rand()-.5,b=rand()-.5,x=(a-b)*67,y=(a+b)*42
     stroke(c,'M'+x+' '+y+'q6 -1.8 11 0',j%3?'#a1fdfd2b':'#00608925',.7+rand()*3)
   }
   stroke(c,'M-52 5Q-31 -3 -11 4T25 4M-20 -18Q3 -26 26 -19M-19 24Q-9 19 6 23','#87faff47',1.4)
 })
 add(trim,'bank',124,102,62,51,()=>{
   c.transform(1,-Y/X,0,1,0,0)
   fill(c,'M-39 -1H40V26H-39Z',vertical(-1,26,'#cafff9c9','#56f4e695','#5df1e300'))
   stroke(c,'M-38 4Q-30 8 -16 4T9 5M16 5Q24 8 31 5','#ffffff8a',1.5)
 })
 function halo(name,w,h,...colors){
   add(name==='glow'?ground:props,name,w,h,w/2,h/2,()=>{
     c.scale(w/2,h/2)
     c.fillStyle=gradient(c.createRadialGradient(0,0,0,0,0,1),...colors)
     c.fillRect(-1,-1,2,2)
   })
 }
 halo('contact',120,68,'#241622d4','#331e2489','#37242d00')
 halo('sunShadow',124,70,'#35263674','#3e303b61','#3b2a3900')
 halo('glow',144,144,'#fffddb','#ffcf58c0','#ffa42552','#ff981600')
 halo('spill',192,98,'#ffbf55eb','#ffa53482','#f9811800')
 add(trim,'stone',72,54,36,27,()=>{
   fill(c,'M-33 -2L-19 -14 5 -16 27 -10 33 1 27 13 6 21 -21 17 -32 10Z',shade,deep)
   fill(c,'M-33 -6L-19 -17 5 -20 27 -13 33 -3 25 9 5 15 -21 12 -32 6Z',
     linear(-23,-11,22,12,light,tone('#c4b396','#697981'),tone('#959485','#51606e')),rim,1.2)
   stroke(c,'M-28 -5L-18 -14 1 -17M-18 8L5 12 22 6',light,1.45)
   stroke(c,'M14 -14L11 -9 16 -7','#79564577',.9)
 })
 for(const gold of [false,true])add(ground,gold?'goldKoi':'koi',56,36,28,18,()=>{
   const mark=gold?'#fff3ac':'#ec5427'
   disc(c,-2,6,23,9,'#04496160')
   fill(c,'M9 -6Q3 -18 -6 -16L-2 -6M9 6Q3 18 -6 16L-2 6','#ffe9b4cf')
   fill(c,'M-17 0Q-4 -13 15 -7Q29 0 15 7Q-4 13 -17 0Z',
     vertical(-8,9,'#fffce5',gold?'#ffb129':'#fff4cf',gold?'#c56621':'#c3b995'))
   disc(c,11,-1,6,6,mark)
   disc(c,-6,1,5,5,mark)
   disc(c,1,-4,3,3,gold?'#74372d':mark)
   for(const y of [-4,4])disc(c,16,y,1.3,1.3,ink)
   stroke(c,'M-10 -2Q3 -7 12 -4','#fffdebba',1.8)
 })
 // Turned brass parts share the same raking key light. The exposed
 // sockets below line up with the live SVG mechanisms in garden space.
 const goldMetal=r=>metal(r,'#98502e','#ffdd7b','#b16631')
 const verdigris=r=>metal(r,'#145159','#66ba9e','#226065')
 function drum(y,r,h,body,cap){
   fill(c,'M-'+r+' '+y+'v-'+h+'h'+2*r+'v'+h+'q-'+r+' '+r*.97+' -'+2*r+' 0Z',body)
   disc(c,0,y-h,r,r*.48,cap,light,.76)
 }
 function pedestal(r){
   drum(0,r,8,metal(r,shade,light,shade),rim)
   drum(-8,r*.88,6,goldMetal(r),brass)
   drum(-14,r*.79,9,verdigris(r),teal)
 }
 const sphere=(x,y,r)=>disc(c,x,y,r,r,gradient(c.createRadialGradient(x-r*.31,y-r*.46,.1,x,y,r),
   '#fffad5','#ffce50','#dd8127','#8f4028'),brass)
 function lantern(){
   for(const [y,w,d,color] of [[-9,31,10,shade],[-17,28,8,teal],[-22,30,5,brass],[-59,25,37,tone('#f8cc87','#b5845a')],[-65,33,7,teal]]){
     c.save()
     c.translate(0,y)
     fill(c,'M-'+w+' 0L0 14 '+w+' 0v'+d+'L0 '+(14+d)+' -'+w+' '+d+'Z',color)
     fill(c,'M0 14L'+w+' 0v'+d+'L0 '+(14+d)+'Z','#36223066')
     fill(c,'M-'+w+' 0L0 -14 '+w+' 0 0 14Z',rim)
     c.restore()
   }
   stroke(c,'M-25 -56V-21M0 -43V-8M25 -56V-21',deep,4.3)
   stroke(c,'M-26 -56V-23M-1 -43V-10M24 -56V-23',brass,1.4)
   fill(c,'M-33 -65L0 -85 33 -65 0 -51Z',verdigris(33),brass,1.6)
   fill(c,'M0 -85L33 -65 0 -51Z','#14273860')
   stroke(c,'M0 -81V-52',brass,1.8)
   sphere(0,-85,6)
 }
 add(props,'plinth',142,98,71,42,()=>{
   drum(16,66,15,metal(65,shade,light,shade),rim)
   for(let j=1;j<14;j++){
     const a=j*Math.PI/14,x=65*Math.cos(a),y=31*Math.sin(a)
     stroke(c,'M'+x+' '+(y+4)+'v10',shade,1.4)
     stroke(c,'M'+(x+1.7)+' '+(y+4)+'v9',light,1)
   }
   drum(2,67,6,metal(67,shade,rim,deep),light)
   disc(c,0,-3,61,28,tone('#d1b287','#798691'),shade,1.3)
   disc(c,0,-3,53,24,metal(52,'#985433','#deb379','#87462b'),brass,2)
   disc(c,0,-3,48,22,'#49282560',deep,1.6)
   for(let j=0;j<20;j++){
     const a=j*Math.PI/10
     disc(c,57*Math.cos(a),-3+26*Math.sin(a),2.4,1.45,j%2?teal:light)
   }
 })
 add(props,'lamp',72,110,36,94,lantern)
 add(props,'o',136,180,68,154,()=>{
   pedestal(46)
   drum(-25,24,19,verdigris(24),teal)
   drum(-44,20,9,goldMetal(20),brass)
   drum(-55,16,16,verdigris(16),teal)
   drum(-70,35,5,goldMetal(35),teal)
   for(let i=0;i<12;i++)disc(c,27*Math.cos(i*Math.PI/6),-75+12*Math.sin(i*Math.PI/6),2.3,1.9,light)
   stroke(c,'M0 -75V-120',goldMetal(7),13)
   const cradle='M-58 -121C-57 -49 57 -49 58 -121'
   stroke(c,cradle,'#974625',8)
   stroke(c,cradle,rim,3)
   for(const x of [-58,58])sphere(x,-121,6)
   sphere(0,-121,25)
 })
 add(props,'t',88,170,44,147,()=>{
   pedestal(39)
   fill(c,'M-20 -22L-8 -126H8L20 -22Q0 -6 -20 -22',metal(15,shade,light,shade),deep)
   drum(-23,21,20,verdigris(21),teal)
   drum(-43,21,7,goldMetal(21),brass)
   drum(-118,14,14,verdigris(14),brass)
 })
 add(props,'h',146,174,73,151,()=>{
   c.translate(-52,8)
   pedestal(19)
   stroke(c,'M0 -20V-139',goldMetal(7),13)
   stroke(c,'M0 -101L36 -135',brass,6)
   stroke(c,'M-10 -135H114',deep,10)
   stroke(c,'M-10 -137H114',brass,6)
   for(const x of [-10,114])disc(c,x,-135,7,7,verdigris(8),brass)
   sphere(0,-145,7)
 })
 add(props,'v',100,136,50,117,()=>{
   pedestal(31)
   stroke(c,'M0 -18V-106',goldMetal(6),9)
   sphere(0,-106,8)
   fill(c,'M-45 -76H45V-13H-45Z',goldMetal(45),deep,2)
   for(let i=0;i<8;i++){
     const x=-42+21*(i%4),y=-74+30*Math.floor(i/4)
     c.fillStyle=linear(x,y,x+19,y+28,'#7ab5bc','#286386','#1b3f58')
     c.fillRect(x,y,19.5,28)
     stroke(c,'M'+(x+2)+' '+(y+16)+'l13 -13','#b1eff276')
   }
 })
 add(props,'f',68,122,30,107,()=>{
   pedestal(23)
   drum(-24,15,11,goldMetal(15),brass)
   drum(-35,25,8,verdigris(25),brass)
   drum(-43,15,14,verdigris(15),teal)
   drum(-57,21,6,goldMetal(21),brass)
   drum(-63,14,13,metal(15,'#8d3827','#ef9052','#98472d'),teal)
   sphere(0,-86,8)
   const dx=(nozzle.du-nozzle.dv)*X,dy=(nozzle.du+nozzle.dv)*Y-nozzle.z*Z
   stroke(c,'M0 '+(-nozzle.z*Z)+'L'+dx+' '+dy,'#ae5734',13)
   stroke(c,'M0 '+(-nozzle.z*Z-3)+'L'+dx+' '+(dy-3),rim,4)
   disc(c,dx,dy,6.5,8.7,teal,'#ffc56b',3)
 })
 add(trim,'pier',64,100,32,77,()=>{
   drum(0,22,54,metal(20,shade,light,shade),light)
   drum(-53,26,8,goldMetal(22),light)
   sphere(0,-65,9)
 })
 add(arches,'column',108,219,54,182,()=>{
   const marble=metal(24,shade,light,tone('#b08c70','#536678'))
   drum(0,46,12,marble,rim)
   drum(-12,37,19,marble,light)
   drum(-31,31,9,marble,rim)
   fill(c,'M-23 -42L-17 -142H17L23 -42Q0 -19 -23 -42Z',marble)
   for(let i=-2;i<=2;i++){
     const x=i*7,y=-42-i*i*1.5
     stroke(c,'M'+x+' '+y+'L'+x*.83+' -132','#76544456',3.5)
     stroke(c,'M'+(x+2)+' '+y+'L'+(x*.83+2)+' -132','#fff8dc62',1.15)
   }
   drum(-136,24,10,marble,brass)
   drum(-145,29,8,marble,light)
   drum(-153,42,10,marble,light)
   disc(c,0,-144,4,4,teal,rim,2)
 })
 add(arches,'arch',224,340,112,273,()=>{
   c.transform(1,Y/X,0,1,0,0)
   c.fillStyle=deep
   c.fillRect(-90,-126,180,125)
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     const x=-90+i*60-(j%2)*30,a=Math.max(x,-90),b=Math.min(90,x+60)
     if(a>=b)continue
     const y=-29*(j+1)-3
     c.fillStyle=tone(['#c68361','#bd755c','#dc9771'][(i+j)%3],['#805456','#724856','#8d615a'][(i+j)%3])
     c.fillRect(a,y,b-a-1.5,27)
     c.fillStyle='#fff2bd50'
     c.fillRect(a,y,b-a-1.5,2)
   }
   c.fillStyle=rim
   c.fillRect(-90,-126,180,7)
   // Individual voussoirs, carved inner fillet and a projecting keystone.
   for(let i=0;i<13;i++){
     const point=(j,r)=>[r*Math.cos(j*Math.PI/13),-160-r*Math.sin(j*Math.PI/13)]
     const key=i===6
     const a=point(i,key?59:66),b=point(i+1,key?59:66),d=point(i,key?98:90),e=point(i+1,key?98:90)
     fill(c,'M'+a+'L'+b+'l14 -17L'+[a[0]+14,a[1]-17]+'Z',shade)
     fill(c,'M'+d+'L'+e+'l14 -17L'+[d[0]+14,d[1]-17]+'Z',light,shade,.7)
     fill(c,'M'+a+'L'+b+' '+e+' '+d+'Z',key?brass:i%2?rim:tone('#ecd3ab','#879ca7'),shade,1.1)
     stroke(c,'M'+point(i,70)+'L'+point(i+1,70),light,2.2)
     stroke(c,'M'+point(i,84)+'L'+point(i+1,84),shade,.9)
   }
   fill(c,'M0 -245L6 -237 0 -228 -6 -237Z',teal,light,1.25)
 })
 // Sort within each sheet by height and reuse the first row that fits.
 for(const batch of [ground,trim,props,arches]){
   const atlas=document.createElement('canvas'),rows=[]
   let height=1
   for(const {name,w,h,x,y} of batch.sort((a,b)=>b.h-a.h)){
     let row=rows.find(r=>r.x+w<480)
     if(!row){
       row={x:1,y:height}
       rows.push(row)
       height+=h+3
     }
     images[name]={atlas,sx:row.x*scale,sy:row.y*scale,sw:w*scale,sh:h*scale,w,h,x,y}
     row.x+=w+3
   }
   atlas.width=scale*Math.max(...rows.map(r=>r.x))
   atlas.height=height*scale
   paintLayer(atlas,context=>{
     c=context
     c.lineJoin='round'
     c.lineCap='round'
     for(const {name,draw} of batch){
       const a=images[name]
       c.save()
       c.setTransform(scale,0,0,scale,a.sx+a.x*scale,a.sy+a.y*scale)
       draw()
       c.restore()
     }
   })
 }
 cachedStamps={images,scale,night}
 return images
}

// Store world-space bounds with each painted part. The camera indexes these
// alongside plants and moving mechanisms, including overhanging arches.
function gardenScene(plan,images,night,ctx){
 const items=[]
 const add=(left,top,right,bottom,paint)=>{
   items.push({left,top,right,bottom,paint,order:items.length,seen:0})
 }
 function put(name,x,y,s=1,h=Math.abs(s),lamp=-1){
   const a=images[name]
   const x0=x-a.x*s,y0=y-a.y*h,w=s*a.w,height=h*a.h
   add(Math.min(x0,x0+w),y0,Math.max(x0,x0+w),y0+height,c=>{
     if(lamp>=0&&!plan.lit[lamp])return
     if(s<0){
       c.save()
       c.scale(-1,1)
       c.drawImage(a.atlas,a.sx,a.sy,a.sw,a.sh,-x0,y0,-w,height)
       c.restore()
     }else c.drawImage(a.atlas,a.sx,a.sy,a.sw,a.sh,x0,y0,w,height)
   })
 }
 const place=(u,v,h=floorHeight)=>[plan.cx+(u-v)*X,plan.cy+(u+v)*Y-h*Z]
 function trace(points){
   const path=new Path2D()
   for(let i=0;i<points.length;i++)path.lineTo(points[i][0],points[i][1])
   path.closePath()
   return path
 }
 const tone=(day,moon)=>night?moon:day
 const rand=randomStream(90421)
 const rim=waterline(plan,channelLevel)
 const coast=rim.map(p=>place(...p))
 const sea=trace(coast)
 const [cx,cy]=place(2.5,2.5,channelLevel)
 const extent=(plan.margin+15)
 const left=cx-extent*X,right=cx+extent*X,back=cy-extent*Y,front=cy+extent*Y
 put('sunShadow',plan.home.x,plan.bounds.bottom-172,plan.width/143,5.6)

 // Connect all eight sides with staggered courses of limestone and slate.
 // Behind the water plane only the crown projects above the surface.
 const colors=night?['#827d80','#554857','#5c6372','#424452','#384050','#2f3648','#222737']:
   ['#d7ae85','#995c40','#bda187','#936f61','#908075','#66606a','#4b4557']
 const layers=[0,30,73,186,300,436,625,910]
 const taper=[1,1,.994,.988,.963,.949,.89,.78]
 const ridge=[0,19,42,86,110,88,40,0]
 let prev,first
 for(let edge=0;edge<8;edge++){
   const a=coast[edge],b=coast[(edge+1)%8],n=edge%2?24:18
   const rear=edge===0||edge===1||edge===7
   for(let i=edge?1:0;i<=n;i++){
     const f=(i+(i===0||i===n?0:rand()*.6-.3))/n
     const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f
     const side=(x-cx)/(extent*X),frontage=(y-cy)/(extent*Y)
     const next=edge===7&&i===n?first:layers.map((z,j)=>[
       cx+(x-cx)*taper[j]+side**9*ridge[j]*2.7+(rand()-.5)*j*9,
       cy+(y-cy)*taper[j]+z+(rand()-.5)*j*j*2.4+Math.min(0,frontage)**7*(j<2?60:0)])
     if(!first)first=next
     if(prev){
       for(let j=0;j<(rear?2:colors.length);j++){
         const a=prev[j],b=next[j],d=prev[j+1],e=next[j+1]
         const tip=j===6?[(d[0]+e[0])/2,(d[1]+e[1])/2+7+rand()**3*108]:d
         const rock=trace([a,b,e,tip,d]),facet=trace([a,e,d])
         const inset=new Path2D()
         inset.moveTo(...b);inset.lineTo(...a);inset.lineTo(...d)
         const color=colors[j],shade=rand()<.48?'#ffdb9e29':'#211b3452'
         const edgeColor=night?'#65779159':'#ffebbe72'
         add(Math.min(a[0],b[0],d[0],e[0])-2,Math.min(a[1],b[1])-2,
           Math.max(a[0],b[0],d[0],e[0])+2,Math.max(d[1],e[1],tip[1])+2,c=>{
             fill(c,rock,color,color,2)
             fill(c,facet,shade)
             stroke(c,inset,edgeColor,1.65)
           })
       }
     }
     prev=next
   }
 }
 // A small repeating texture covers the water in a single clipped fill.
 const water=document.createElement('canvas')
 water.width=images.water.sw
 water.height=images.water.sh
 paintLayer(water,c=>{
   const a=images.water
   c.setTransform(water.width/(2*X),0,0,water.height/(2*Y),0,0)
   for(const x of [0,X,2*X])for(const y of x===X?[Y]:[0,2*Y])
     c.drawImage(a.atlas,a.sx,a.sy,a.sw,a.sh,x-a.x,y-a.y,a.w,a.h)
 })
 const blue=ctx.createPattern(water,'repeat')
 blue.setTransform(new DOMMatrix().scale(2*X/water.width,2*Y/water.height))
 add(left,back,right,front,c=>fill(c,sea,blue))
 // Stone coping encloses each canal. Leave the spillways open all the
 // way to the waterline, including the darker masonry below the lip.
 function parapet(edge,start,end){
   const [x,y]=coast[edge],[u,v]=coast[edge+1]
   const n=Math.ceil(Math.hypot(u-x,v-y)*(end-start)/97),horizontal=edge%4===0
   const point=(t,d,h)=>[x+(u-x)*t+(edge===2?d:edge===6?-d:0),y+(v-y)*t+(edge===4?d:edge===0?-d:0)-h]
   const cap=tone('#e6c9a4','#879598'),face=tone('#a97959','#4b5364')
   const joint=tone('#795343','#302e3e'),shine=tone('#fff0c6','#a0bdc3')
   for(let j=0;j<n;j++){
     const lo=start+(end-start)*j/n,hi=start+(end-start)*(j+1)/n
     const d=horizontal?30:43,h=38+(j%5===0?6:0)
     const a=point(lo,-d,h),b=point(hi,-d,h),p=point(hi,d,h),q=point(lo,d,h)
     const top=trace([a,b,p,q]),lip=new Path2D()
     lip.moveTo(...b);lip.lineTo(...a);lip.lineTo(...q)
     const front=edge===0?-d:d
     const wall=trace([point(lo,front,h),point(hi,front,h),point(hi,front,-36),point(lo,front,-36)])
     const under=trace([point(lo,front,-19),point(hi,front,-19),point(hi,front,-36),point(lo,front,-36)])
     const minX=Math.min(a[0],b[0],p[0],q[0]),maxX=Math.max(a[0],b[0],p[0],q[0])
     const minY=Math.min(a[1],b[1],p[1],q[1]),maxY=Math.max(a[1],b[1],p[1],q[1])+h
     add(minX-2,minY-2,maxX+2,maxY+38,c=>{
       fill(c,wall,face,joint,2)
       fill(c,under,joint)
       fill(c,top,cap,joint,1.8)
       stroke(c,lip,shine,2.6)
     })
   }
 }
 for(const edge of [0,2,6])parapet(edge,0,1)
 let bank=0
 for(const mouth of outlets){
   parapet(4,bank,mouth[0])
   bank=mouth[1]
   const sample=(t,f)=>place(...spillPoint(rim,mouth,t,f))
   const p=sample(0,0),q=sample(1,0),a=sample(0,1)
   const waterColor=gradient(ctx.createLinearGradient(p[0],p[1],p[0],a[1]),
     tone('#cefdf7','#82d2d5'),tone('#22b9cd','#257896'),tone('#239abc','#22536f'),'#baf8ff9c','#bffaff00')
   const steps=44
   const ribbons=[new Path2D(),new Path2D(),new Path2D()]
   // Quadratic ribbons follow the highlights without hundreds of tiny paths.
   for(let j=0;j<steps;j++){
     const t=j/steps,w=rand()*.98/steps,f=.42+rand()*.49
     const path=ribbons[j%3],x=sample(t,0),m=sample(t,f/2),y=sample(t,f)
     const u=2*m[0]-(x[0]+y[0])/2,v=2*m[1]-(x[1]+y[1])/2
     path.moveTo(...x)
     path.quadraticCurveTo(u,v,...y)
     path.quadraticCurveTo(u-3*w*X,v,...sample(t+w,0))
     path.closePath()
   }
   const ribbonBody=new Path2D()
   for(let j=0;j<=16;j++)ribbonBody.lineTo(...sample(0,j/16))
   for(let j=1;j<steps;j++)ribbonBody.lineTo(...sample(j/steps,.92+.08*rand()))
   for(let j=16;j>=0;j--)ribbonBody.lineTo(...sample(1,j/16))
   ribbonBody.closePath()
   const crest=new Path2D('M'+p+'L'+q)
   add(Math.min(p[0],a[0],q[0]),Math.min(p[1],q[1])-6,
     Math.max(p[0],a[0],q[0]),Math.max(a[1],sample(1,1)[1]),c=>{
       fill(c,ribbonBody,waterColor)
       fill(c,ribbons[0],'#03628e36')
       fill(c,ribbons[1],'#f1ffff4a')
       fill(c,ribbons[2],'#bdffff38')
       stroke(c,crest,'#dcfffaab',8)
     })
 }

 parapet(4,bank,1)

 // Paint back to front. Exposed edges alone need retaining walls.
 const tiles=plan.tiles.slice().sort((a,b)=>a.u+a.v-b.u-b.v)
 for(const {x,y,u,v,h,code} of tiles){
   const along=u<0||u>5
   for(let k=0;k<4;k++){
     const du=k===0?1:k===1?-1:0,dv=k===2?1:k===3?-1:0
     const neighbor=plan.rows.get(v+dv)?.get(u+du)
     const flip=du?1:-1
     if(!neighbor&&code!=='b'&&du+dv>0&&Math.max(Math.abs(u-2.5),Math.abs(v-2.5))<15)
       put('bank',x+(du-dv)*X/2,y+Y/2+(h-channelLevel)*Z,flip,1)
     if(du+dv>0&&(!neighbor||neighbor.h<h)&&code!=='b')put('wall',x,y,flip,1)
   }
   put(code==='m'?'m':code==='p'&&(u+v)%3===0?(u&1?'p1':'p2'):'p0',x,y)
   const border=Math.abs(u-2.5)===7.5||Math.abs(v-2.5)===7.5
   const approach=u===2||u===3||v===2||v===3
   if(code==='p'&&(approach||border&&Math.max(Math.abs(u-2.5),Math.abs(v-2.5))>16)&&
      pondDistance(u,v)>1.4&&(u+v)%4===0)put('mosaic',x,y)
   if(code==='r')put('r',x,y)
   if(code==='b'){
     const side=along?v:u
     if(side===0||side===5){
       const d=side===0?-.26:.26
       const stripe=new Path2D()
       stripe.moveTo(...place(u+(along?-.5:d),v+(along?d:-.5)))
       stripe.lineTo(...place(u+(along?.5:d),v+(along?d:.5)))
       add(x-X,y-Y,x+X,y+Y,c=>stroke(c,stripe,'#287269',6))
     }
   }
 }
 for(const {x,y,u,v,code} of tiles)if(code==='m'){
   for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]]){
     if(plan.rows.get(v+b)?.get(u+a)?.code==='m')continue
     put('curb',x+(a-b)*X*.43,y+(a+b)*Y*.43-13,a?1:-1)
   }
 }

 // Low stone bridge vaults with a continuous cap and turned end posts.
 for(const across of [true,false])for(const start of [-12.5,13.5]){
   for(const d of [-.5,5.5]){
     const point=(t,h)=>across?place(start+t,d,h):place(d,start+t,h)
     const a=point(0,.54),b=point(4,.54)
     const cap=new Path2D('M'+a+'L'+b)
     const vault=new Path2D()
     if(d>0)for(const bay of [1,3]){
       for(let j=0;j<=16;j++){
         const angle=j*Math.PI/16
         vault.lineTo(...point(bay+.93*Math.cos(angle),.36*Math.sin(angle)))
       }
       vault.lineTo(...point(bay-1,.54));vault.lineTo(...point(bay+1,.54))
       vault.closePath()
     }
     add(Math.min(a[0],b[0])-14,a[1]-14,Math.max(a[0],b[0])+14,b[1]+50,c=>{
       fill(c,vault,tone('#b9916b','#556574'),'#745140',1.4)
       stroke(c,cap,tone('#925f41','#4b4550'),16)
       stroke(c,cap,tone('#fae6b5','#9eabb0'),9)
       stroke(c,cap,'#d6a04e',2)
     })
     for(const t of [0,2,4])put('pier',...point(t,.06),.84,.99)
   }
 }
 function contact(x,y,size){
   if(!night)put('sunShadow',x+size*37,y+size*18,size*1.46,size*.77)
   put('contact',x,y+4,size*1.23,size*1.27)
 }
 function arcade(across,fixed,start,end,bays){
   const step=(end-start)/bays
   const anchor=t=>across?place(t,fixed):place(fixed,t)
   for(let j=0;j<bays;j++){
     const [x,y]=anchor(start+(j+.5)*step)
     if(!night)put('sunShadow',x+80,y+68,2.25,1.82)
     put('arch',x,y,(across?1:-1)*step*X/178,1)
   }
   for(let j=0;j<=bays;j++){
     const [x,y]=anchor(start+j*step)
     contact(x,y,.98)
     put('column',x,y)
   }
 }
 for(const across of [false,true]){
   const rear=-plan.margin,bays=Math.round((-13-rear)/2.25)
   arcade(across,-8,-3.22,-.82,1)
   arcade(across,-8,5.82,8.15,1)
   arcade(across,-3.22,-8,-3.22,2)
   arcade(across,rear,-9,14,10)
   arcade(across,-9,rear,-13,bays)
   arcade(across,-9,18,5-rear,bays)
 }
 const [px,py]=plan.pools[0]
 const pond=trace(Array.from({length:84},(_,i)=>place(...pondPoint(i*Math.PI/42,.04),pondLevel)))
 const depths=gradient(ctx.createRadialGradient(px,py,0,px,py,274),
   tone('#1dc3de','#237898'),tone('#22ade1','#175474'),tone('#63eee2','#3b8a97'))
 add(px-350,py-218,px+350,py+218,c=>{
   fill(c,pond,depths,'#255c64a1',14)
   c.save()
   c.globalAlpha=.21
   fill(c,pond,blue)
   c.restore()
   stroke(c,pond,'#bafff1aa',8)
 })
 for(let i=0;i<42;i++){
   const a=i*Math.PI/21
   const [x,y]=place(...pondPoint(a,a>2.21&&a<2.62?.27:.12),pondLevel)
   put('contact',x,y,.76,.77)
   put('stone',x,y-5,.71+rand()*.37,.7+rand()*.39)
 }
 for(const [a,b,r] of crossings){
   const [x,y]=place(a,b,pondLevel)
   put('contact',x,y,r*2.58,r*2.27)
   put('stone',x,y-7,r*3.14,r*2.8)
 }
 const [fx,fy]=place(...pondPoint(2.45,.10),pondLevel+.13)
 function plinth(x,y,s){
   contact(x,y+16*s,1.34*s)
   put('plinth',x,y,s)
   put('contact',x,y,s*.91,s*.93)
 }
 plinth(fx,fy,.57)
 put('f',fx,fy)
 for(const [code,u,v] of landmarks){
   const [x,y]=place(u,v)
   if(code==='h')plinth(x-52,y+8,.68)
   else plinth(x,y,code==='o'?1:.86)
   put(code,x,y)
 }
 plan.lamps.forEach(([x,y],i)=>{
   const tall=i===2||i===4,base=y+(tall?.47:.35)*Z
   put('spill',x,base,1.34,1.55,i)
   contact(x,base,tall?.84:.68)
   put('lamp',x,base,tall?1:.75,tall?1:.75)
   put('glow',x,y,1,1,i)
 })
 return items
}

// Soft shafts from upper left to lower right, sampled by the foliage too.
// World-space afternoon light stays fixed across detail levels.
const sunSlope=.71
function shaft(x,y){
 const d=x-sunSlope*(y-4*Y)
 const beam=(center,width)=>{
   const delta=d-center
   const t=Math.max(0,1-Math.abs(delta-Math.round(delta/(10*X))*(10*X))/width)
   return t*t*(3-2*t)
 }
 return Math.min(1,beam(-306,98)*.73+beam(-245,21)*.32+beam(-68,150)*.81+
   beam(-8,32)*.27+beam(174,63)*.68+beam(202,17)*.24+beam(396,142)*.54)
}
function lampKiss(plan,p){
 const y=p.y-p.size*65
 let glow=0
 for(let i=0;i<plan.lamps.length;i++){
   if(!plan.lit?.[i])continue
   const [a,b]=plan.lamps[i]
   const dx=a-p.x,dy=b-y
   const power=1/(1+(dx*dx+dy*dy)/13000)
   glow=Math.max(glow,power)
 }
 return Math.round(7+glow*83)+'%'
}
export function plantLight(plan,p){
 const light=shaft(p.x-plan.cx,p.y-p.size*65-plan.cy)
 return '--sun-kiss:'+Math.round(28+light*32)+'%;--lamp-kiss:'+lampKiss(plan,p)
}

// The main live canvas paints paths, never a scaled plant bitmap. The SVG
// owns the species geometry and animated joints, just as in the inspector.
// Compile each shape once, keeping only its joint matrix live during sway.
function plantPaths(svg,ctx,night,dry,kiss){
 const colors=new Map()
 for(const def of svg.querySelectorAll('radialGradient')){
   const hex=def.getAttribute('color')
   const shade=ctx.createRadialGradient(.30,.18,0,.39,.31,.70)
   const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
   const tint=(color,t)=>rgb.map((v,i)=>Math.round(v+(color[i]-v)*t))
   if(dry)rgb.splice(0,3,...tint([171,149,89],.23))
   if(night)rgb.splice(0,3,...tint([34,60,86],.25))
   const stop=(p,color,t)=>shade.addColorStop(p,'rgb('+tint(color,t).join(',')+')')
   stop(0,night?[255,219,123]:[255,246,192],night?kiss:.58)
   stop(.26,[255,209,122],night?kiss*.55:.20)
   stop(.51,rgb,0)
   stop(.75,[70,40,60],.19)
   stop(.91,night?[20,41,69]:[53,35,59],night?.57:.45)
   stop(1,night?[130,189,222]:[234,231,165],night?.36:.2)
   colors.set('url(#'+def.id+')',shade)
 }
 const batches=[]
 let batch,base
 for(const node of svg.querySelectorAll(':is(.bot-pot,.bot-shoot) :is(path,ellipse,rect)')){
   const joint=node.closest('.bot-pot,.bot-leaf,.bot-shoot,.bot-flutter,[class^="petal-"]')
   if(joint!==batch?.joint){
     batch={joint,shapes:[]}
     batches.push(batch)
     base=joint.getCTM().inverse()
   }
   const transform=base.multiply(node.getCTM())
   const shape=new Path2D(node.getAttribute('d')||'')
   const box=node.getBBox()
   if(node.localName==='ellipse')shape.ellipse(box.x+box.width/2,box.y+box.height/2,
     box.width/2,box.height/2,0,0,Math.PI*2)
   if(node.localName==='rect')shape.roundRect(box.x,box.y,box.width,box.height,+node.getAttribute('rx'))
   const ink=node.getAttribute('fill'),edge=node.getAttribute('stroke')
   const color=colors.get(ink)
   const wet=!!node.closest('.moist-soil')
   const add=(path,m,fill,stroke,width)=>batch.shapes.push({path,m,fill,stroke,width,wet})
   if(color&&box.width&&box.height){
     // Match the SVG's objectBoundingBox gradient in the leaf's own axes.
     const unit=new DOMMatrix().translate(box.x,box.y).scale(box.width,box.height)
     const normalized=new Path2D()
     normalized.addPath(shape,unit.inverse())
     add(normalized,DOMMatrix.fromMatrix(transform).multiplySelf(unit),color)
   }else if(ink&&ink!=='none')add(shape,transform,ink)
   if(edge&&edge!=='none')add(shape,transform,null,edge,+node.getAttribute('stroke-width'))
 }
 return batches
}

function liveBotany(bed,plan,reduce,paced){
 const canvas=bed.querySelector('.clay-plants')
 const ctx=canvas.getContext('2d')
 const shadow=gradient(ctx.createRadialGradient(0,0,0,0,0,1),'#291924cb','#381f248f','#33182700')
 const ordered=[]
 let dpr=1,unit=1,zoom=0,left=0,top=0,night=false,raf=0,last=-Infinity,disposed=false
 let held=-1,dragX=0,dragY=0,activeUntil=0
 function resolution(layoutScale){
   unit=layoutScale
   dpr=window.devicePixelRatio||1
   const w=Math.ceil(innerWidth*dpr),h=Math.ceil(innerHeight*dpr)
   if(canvas.width!==w)canvas.width=w
   if(canvas.height!==h)canvas.height=h
   Object.assign(canvas.style,{width:w/dpr+'px',height:h/dpr+'px',zoom:String(1/unit)})
 }
 function paint(c,item){
   const {button,i}=item,plot=plan.plots[i],svg=button.firstElementChild
   if(!svg||!svg.getCTM)return
   const dry=button.dataset.mood==='thirsty'||button.dataset.mood==='bug'
   const kiss=night?parseFloat(item.el.style.getPropertyValue('--lamp-kiss'))/100:0
   if(item.svg!==svg||item.dry!==dry||item.night!==night||item.kiss!==kiss){
     item.art=plantPaths(svg,c,night,dry,kiss)
     item.svg=svg;item.dry=dry;item.night=night;item.kiss=kiss
   }
   const factor=zoom*dpr,size=plot.size*factor
   const x=(plot.x-left+(held===i?dragX:0))*factor
   const y=(plot.y-top+(held===i?dragY:0))*factor
   const wet=button.hasAttribute('data-watered')
   const root=svg.getCTM().inverse()
   c.save()
   c.globalAlpha=1
   c.setTransform(42*size,0,0,19*size,x+3*factor,y+(plot.site.y-plot.y+4)*factor)
   c.fillStyle=shadow
   c.fillRect(-1,-1,2,2)
   for(const group of item.art){
     const t=root.multiply(group.joint.getCTM())
     for(const shape of group.shapes){
       if(shape.wet&&!wet)continue
       const m=shape.m
       c.setTransform(size*(t.a*m.a+t.c*m.b),size*(t.b*m.a+t.d*m.b),
         size*(t.a*m.c+t.c*m.d),size*(t.b*m.c+t.d*m.d),
         x+size*(t.a*m.e+t.c*m.f+t.e),y+size*(t.b*m.e+t.d*m.f+t.f-24))
       c.globalAlpha=1
       if(shape.fill){
         c.fillStyle=shape.fill
         c.fill(shape.path)
       }else{
         c.strokeStyle=shape.stroke
         c.lineWidth=shape.width
         c.stroke(shape.path)
       }
     }
   }
   c.restore()
 }
 function draw(){
   if(disposed||document.hidden||!zoom)return
   paintLayer(canvas,c=>{
     c.clearRect(0,0,canvas.width,canvas.height)
     c.lineJoin=c.lineCap='round'
     let carried
     for(const item of ordered){
       if(item.i===held)carried=item
       else paint(c,item)
     }
     if(carried)paint(c,carried)
   })
   last=performance.now()
   if(!reduce.matches&&ordered.length&&(ordered.length<=10||last<activeUntil))queue()
 }
 function tick(time){
   raf=0
   if(disposed||document.hidden||!bed.isConnected)return
   if(time-last<(ordered.length>10?65:paced()||ordered.length>5?30:12))queue()
   else draw()
 }
 function queue(){
   if(!raf&&!disposed&&!document.hidden)raf=requestAnimationFrame(tick)
 }
 function refresh(){
   last=-Infinity
   queue()
 }
 function camera(factor,view,visible,dark){
   night=dark
   zoom=factor
   left=view.left+X;top=view.top+Y
   canvas.style.transform='translate3d('+left*unit+'px,'+top*unit+'px,0) scale('+unit/zoom+')'
   ordered.length=0
   for(const item of visible)if(item.button)ordered.push(item)
   ordered.sort((a,b)=>plan.plots[a.i].site.y-plan.plots[b.i].site.y)
   draw()
 }
 function sleep(){
   cancelAnimationFrame(raf)
   raf=0
   if(!document.hidden)refresh()
 }
 document.addEventListener('visibilitychange',sleep)
 reduce.addEventListener('change',refresh)
 return {
   resolution,camera,refresh,
   react(duration){
     activeUntil=Math.max(activeUntil,performance.now()+duration)
     refresh()
   },
   drag(i,x,y){held=i;dragX=x;dragY=y;if(i>=0)draw()},
   dispose(){
     disposed=true
     cancelAnimationFrame(raf)
     document.removeEventListener('visibilitychange',sleep)
     reduce.removeEventListener('change',refresh)
   }
 }
}

export function renderGarden(bed,plan,quality,enter,preference,scope){
 const layer=bed.querySelector('.garden-ground')
 const sheet=bed.parentElement.querySelector('.zen-rain')
 const host=bed.closest('.conservatory')||bed.parentElement
 const low=quality==='low'||!!navigator.connection?.saveData
 layer.style.setProperty('--waves',waveTexture())
 layer.querySelector('.basin-surface').style.maskImage=pondClip()
 host.dataset.gardenQuality=quality
 let paced=false,night=false
 // Quantize animation time without a JS loop over leaves every frame.
 // Newly sprouted parts and rain impacts join the same 30 Hz budget.
 function pace(animation,rate=animation.playbackRate){
   const effect=animation.effect
   if(!effect||!animation.animationName)return
   const {duration,iterations}=effect.getTiming()
   if(iterations!==Infinity||!Number.isFinite(duration))return
   const steps=Math.max(1,Math.floor(duration*.03/Math.max(1,rate)))
   effect.updateTiming({easing:'steps('+steps+',end)'})
 }
 function started(e){
   for(const a of e.target.getAnimations())if(a.animationName===e.animationName)pace(a)
 }
 function throttle(){
   if(paced)return
   paced=true
   host.dataset.gardenQuality='low'
   paceTimer=setTimeout(()=>{
     host.addEventListener('animationstart',started)
     for(const a of host.getAnimations({subtree:true}))pace(a)
   },0)
 }
 // Reserve two slots for collectibles. Fireflies and breeze share the
 // remaining 22 with feedback sparks, even across weather transitions.
 const activeSparks=new Set()
 const sparks=Array.from({length:22},()=>{
   const el=document.createElement('i')
   el.className='garden-spark'
   el.setAttribute('aria-hidden','true')
   bed.append(el)
   const spark={el,x:0,y:0,animation:null}
   spark.done=()=>activeSparks.delete(spark)
   return spark
 })
 let cursor=0,orbitTimer,paceTimer,capacity=22
 function budget(){
   capacity=sparks.length-(night?(paced?4:8):0)-(host.dataset.climate==='leaves'?(paced?3:6):0)
   for(const s of activeSparks){
     if(activeSparks.size<=capacity)break
     s.animation.cancel()
     activeSparks.delete(s)
   }
 }
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
 const botanical=liveBotany(bed,plan,reducedMotion,()=>paced)
 const inView=(x,y,pad=0)=>!view||x>=view.left-pad&&x<=view.right+pad&&y>=view.top-pad&&y<=view.bottom+pad
 function animate(el,frames,ms,delay=0){
   if(!el||reducedMotion.matches||document.hidden||el.closest('[data-culled]'))return
   for(const a of el.getAnimations())if(a.id==='sanctuary-action')a.cancel()
   return el.animate(frames,{id:'sanctuary-action',duration:ms,delay,
     easing:paced?'steps('+Math.max(1,Math.floor(ms*.03))+',end)':'ease-out'})
 }
 function scatter([x,y],color,count,delay=0){
   if(reducedMotion.matches||document.hidden||!inView(x,y))return
   for(let i=0;i<(paced?Math.ceil(count/2):count);i++){
     const s=sparks[cursor++%sparks.length],{el}=s
     if(!activeSparks.has(s)&&activeSparks.size>=capacity){
       const oldest=activeSparks.values().next().value
       oldest.animation.cancel()
       activeSparks.delete(oldest)
     }
     if(s.animation){
       s.animation.onfinish=s.animation.oncancel=null
       s.animation.cancel()
       activeSparks.delete(s)
     }
     s.x=x;s.y=y
     el.dataset.color=color
     el.style.left=x+'px';el.style.top=y+'px'
     const dx=Math.cos(i*2.4)*(color==='water'?35:68)
     const dy=-(36+i%4*14)
     s.animation=animate(el,[{transform:'scale(.35)',opacity:0},
       {transform:'translate('+dx*.55+'px,'+dy+'px)',opacity:1,offset:.38},
       {transform:'translate('+dx+'px,15px) scale(.6)',opacity:0}],680,delay+i*14)
     if(s.animation){
       activeSparks.add(s)
       s.animation.onfinish=s.animation.oncancel=s.done
     }
   }
 }
 const lamps=Array.from(layer.querySelectorAll('.lantern-glow'))
 const lanterns=Array.from(bed.querySelectorAll('[data-lamp]'))
 const all=host.querySelector('[data-zen="lanterns"]')
 const lightKey='skillgrid.garden.lanterns.'+scope
 // Unset beacons follow daylight. Explicit choices survive a reload or
 // theme change, including a deliberate choice to turn every lamp off.
 const switches=Array(lamps.length).fill(null)
 try{
   const saved=JSON.parse(localStorage.getItem(lightKey))
   if(Array.isArray(saved))switches.forEach((_,i)=>{
     if(typeof saved[i]==='boolean')switches[i]=saved[i]
   })
 }catch{}
 plan.lit=Array(lamps.length).fill(false)
 function illuminate(save=false){
   let count=0
   for(let i=0;i<lamps.length;i++){
     const on=switches[i]??night
     plan.lit[i]=on
     const button=lanterns[i]
     button.setAttribute('aria-pressed',String(on))
     button.title=button.getAttribute('aria-label')+' · '+(on?'On':'Off')
     lamps[i].hidden=!on
     if(on)count++
   }
   const lit=count===lamps.length
   all.setAttribute('aria-pressed',count&&!lit?'mixed':String(lit))
   all.querySelector('span').textContent='Lanterns: '+(lit?'On':count?'Mixed':'Off')
   all.title='Toggle All Lanterns · '+count+' of '+lamps.length+' lit'
   for(const button of visiblePots)lightPlant(+button.dataset.pot,button.parentElement)
   if(save){repaint();botanical.refresh()}
   if(save)try{localStorage.setItem(lightKey,JSON.stringify(switches))}catch{}
 }
 function lightPlant(index,el){
   el.style.setProperty('--lamp-kiss',lampKiss(plan,plan.plots[index]))
 }
 function toggleAll(){
   const on=!plan.lit.every(Boolean)
   switches.fill(on)
   illuminate(true)
   return on
 }
 function beacon(index){
   const [x,y]=plan.lamps[index]
   const on=!plan.lit[index]
   switches[index]=on
   illuminate(true)
   layer.querySelectorAll('.signal').forEach((el,k)=>{
     const [u,v]=plan.circuits[k]
     if(!inView(u,v))return
     const delay=Math.min(400,Math.hypot(u-x,v-y)*.53)
     animate(el,[{opacity:0},{opacity:1,offset:.17},{opacity:0}],540,delay)
     animate(el.querySelector('path'),[{strokeDashoffset:32},{strokeDashoffset:-140}],540,delay)
   })
   scatter([x,y],'gold',4)
   return on
 }
 // Separate functions interpolate through edge-on turns without decomposing
 // a nearly singular matrix into an enormous skew and raster surface.
 const vaneTurn=Array.from({length:27},(_,i)=>{
   const a=i*4*Math.PI/26
   return {transform:'scaleX('+Math.cos(a)+') skewY('+Math.atan(.61*Math.sin(a))+'rad)'}
 })
 function action(kind){
   if(reducedMotion.matches)return
   if(kind==='orrery'){
     const rings=layer.querySelectorAll('.orrery-orbit,.orrery-counter')
     const spin=rate=>rings.forEach(el=>el.getAnimations().forEach(a=>{
       a.updatePlaybackRate(rate)
       if(paced)pace(a,rate)
     }))
     spin(10)
     clearTimeout(orbitTimer)
     orbitTimer=setTimeout(()=>spin(1),2750)
     const sky=layer.querySelector('.star-map')
     animate(sky,[{opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.7},{opacity:0}],2800)
     animate(sky.querySelector('polyline'),[{strokeDashoffset:1},{strokeDashoffset:0}],1150)
     scatter(plan.orrery,'gold',10)
   }else if(kind==='gust'){
     animate(layer.querySelector('.wind-spin'),[{transform:'rotate(0deg)'},{transform:'rotate(720deg)'}],1220)
     animate(layer.querySelector('.vane-arrow'),vaneTurn,1060)
     for(const el of layer.querySelectorAll('.wind-streak')){
       if(!inView(parseFloat(el.style.left),parseFloat(el.style.top)))continue
       animate(el,[{opacity:0,transform:'translateX(-70px)'},{opacity:1,offset:.34},
         {opacity:0,transform:'translateX(105px)'}],710)
     }
   }else if(kind==='bloom'){
     animate(layer.querySelector('.bloom-wave'),[{opacity:1,scale:.3},{opacity:.75,offset:.6},{opacity:0,scale:10}],1260)
     scatter(plan.chime,'music',12)
   }else if(kind==='fountain'){
     animate(layer.querySelector('.toss-coin'),[{opacity:0,transform:'translate(-65px,15px)'},
       {opacity:1,transform:'translate(-33px,-70px) rotate(180deg)',offset:.38},
       {opacity:1,transform:`translate(${plan.splash[0]-plan.spout[0]}px,${plan.splash[1]-plan.spout[1]}px) rotate(360deg) scaleY(.4)`}],580)
     animate(layer.querySelector('.splash-wave'),[{opacity:1,scale:.15},{opacity:0,scale:1.25}],520,560)
     scatter(plan.splash,'water',8,540)
   }
 }
 const windRates={clear:.73,mist:.42,leaves:2.35,rain:1.86,drizzle:1.36,snow:1.12,flies:.59,calm:.35,off:.35}
 const rotor=layer.querySelector('.wind-rotor')
 const pipes=layer.querySelectorAll('.chime-pipe')
 function wind(){
   budget()
   const speed=windRates[host.dataset.climate]??windRates.clear
   for(const turn of rotor.getAnimations()){
     turn.updatePlaybackRate(speed)
     if(paced)pace(turn,speed)
   }
   for(const pipe of pipes)for(const swing of pipe.getAnimations())
     if(swing.animationName==='brass-sway')swing.updatePlaybackRate(.65+.44*speed)
 }
 const climate=new MutationObserver(wind)
 climate.observe(host,{attributes:true,attributeFilter:['data-climate']})
 wind()
 const streaks=repeat(low?10:18,i=>{
   const x=(i*137)%371,y=(i*87+i*i*31+17)%337
   return '<path d="M'+x+' '+y+'v'+(6+i%6*2)+'" stroke-width="'+(1+i%3*.46)+'"/>'
 })
 const tile='<svg xmlns="http://www.w3.org/2000/svg" width="375" height="360" stroke="#c5e4df" stroke-linecap="round">'+streaks+'</svg>'
 sheet.style.setProperty('--rain-sheet','url("data:image/svg+xml,'+encodeURIComponent(tile)+'")')

 const padded={}
 let view,zoom,targetSize,ready=false,scene=[],exposure,scale=0
 let activeTiles,originX=0,originY=0,previousZoom=0
 const canvas=layer.querySelector('.clay-terrain')
 const ctx=canvas.getContext('2d')
 let images,unit=1
 function stampKoi(fish){
   const a=images[fish.dataset.koi]
   if(fish.width===a.sw)return
   fish.width=a.sw
   fish.height=a.sh
   paintLayer(fish,c=>c.drawImage(a.atlas,a.sx,a.sy,a.sw,a.sh,0,0,a.sw,a.sh))
 }
 function prepare(){
   if(!scale)return
   images=gardenStamps(scale,night)
   for(const item of moving)if(item.fish&&!item.hidden)stampKoi(item.fish)
   scene=gardenScene(plan,images,night,ctx)
   activeTiles=new Uint32Array(Math.ceil(scene.length/32))
   previousZoom=0
   // Use the same beam function for the stone and the botanical highlights.
   // One narrow repeating strip gives continuous light across every seam.
   exposure=null
   if(!night){
     const strip=document.createElement('canvas')
     strip.width=10*X;strip.height=1
     paintLayer(strip,c=>{
       const wash=c.createLinearGradient(0,0,strip.width,0)
       for(let i=0;i<=130;i++)wash.addColorStop(i/130,'rgba(255,239,147,'+shaft(i*6,4*Y)*.17+')')
       c.fillStyle=wash
       c.fillRect(0,0,strip.width,1)
     })
     exposure=ctx.createPattern(strip,'repeat')
     exposure.setTransform(new DOMMatrix([1,0,sunSlope,1,plan.cx,plan.cy+4*Y]))
   }
   orderPots()
 }
 let density=1,padX=0,padY=0
 function resolution(peak,minimum,layoutScale){
   unit=layoutScale
   botanical.resolution(unit)
   density=preference==='low'?1.25:Math.min(window.devicePixelRatio||1,2)
   // Reserve at most one tile for integer-pixel scrolling. The border
   // is drawn with the exact same projection as the visible pixels.
   previousZoom=0
   padX=Math.floor(Math.min(40,X*minimum)*density)
   padY=Math.floor(Math.min(28,Y*minimum)*density)
   const w=Math.ceil(innerWidth*density)+2*padX,h=Math.ceil(innerHeight*density)+2*padY
   if(canvas.width!==w)canvas.width=w
   if(canvas.height!==h)canvas.height=h
   // Cancel the bed's responsive CSS zoom before sizing in screen pixels.
   Object.assign(canvas.style,{width:w/density+'px',height:h/density+'px',zoom:String(1/unit)})
   const next=peak*density>2?3:2
   if(scale!==next){
     scale=next
     if(ready)prepare()
   }
 }
 // Keep the canvas in the same layer as the live mechanisms. Undo the
 // camera transform here because the actual projection is baked into the
 // draw coordinates. Reuse the margin only at whole backing-pixel offsets.
 function align(dx,dy){
   const inv=unit/zoom
   const x=(view.left+X)*unit+(dx-padX)*inv/density
   const y=(view.top+Y)*unit+(dy-padY)*inv/density
   canvas.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+inv+')'
 }
 function repaint(){
   if(!view||!scene.length)return
   // The visibility grid supplies one bit per stamp, in painter order.
   // Skip empty words without sorting the visible stamps or rebuilding paths.
   const factor=density*zoom
   originX=-factor*(view.left+X)
   originY=-factor*(view.top+Y)
   previousZoom=zoom
   align(0,0)
   paintLayer(canvas,c=>{
     c.clearRect(0,0,canvas.width,canvas.height)
     c.setTransform(factor,0,0,factor,originX+padX,originY+padY)
     for(let k=0;k<activeTiles.length;k++){
       let bits=activeTiles[k]
       while(bits){
         const index=31-Math.clz32(bits&-bits)
         scene[k*32+index].paint(c)
         bits&=bits-1
       }
     }
     if(exposure){
       c.globalCompositeOperation='source-atop'
       c.fillStyle=exposure
       c.fillRect(view.left,view.top,view.right-view.left,view.bottom-view.top)
     }
   })
   if(!bed.hasAttribute('data-ready'))bed.setAttribute('data-ready','')
 }
 const tier=new MutationObserver(()=>{
   if(document.documentElement.dataset.quality==='low')throttle()
 })
 tier.observe(document.documentElement,{attributes:true,attributeFilter:['data-quality']})
 if(low)throttle()
 // Cache coordinates in garden space. No rectangle measurements or style
 // reads during a gesture. Offscreen subtrees keep their state and stop paint.
 const moving=Array.from(layer.querySelectorAll('.basin-surface,.sanctuary-part,.garden-firefly,.lantern-glow,.signal,.wind-streak,.toss-coin,.splash-wave'),el=>{
   const x=parseFloat(el.style.left),y=parseFloat(el.style.top)
   const lamp=el.matches('.lantern-glow'),fly=el.matches('.garden-firefly')
   const w=lamp?128:fly?84:parseFloat(el.style.width)/2||44
   const h=lamp?112:fly?58:parseFloat(el.style.height)/2||40
   el.setAttribute('data-culled','')
   return {el,fish:el.querySelector('[data-koi]'),left:x-w,right:x+w,top:y-h,bottom:y+h,hidden:true,seen:0}
 })
 const visiblePots=new Set()
 const controls=bed.querySelectorAll('.landmark')
 const pots=Array.from(bed.querySelectorAll('.zen-position'),(el,i)=>
   ({el,i,button:el.querySelector('[data-pot]'),hidden:true,seen:0}))
 // Index object extents, not just origins. Tall plants and lantern glows
 // can straddle cells. A frame stamp prevents double visits at their seams.
 const cells=new Map(),visible=[]
 const cw=4*X,ch=4*Y
 let stamp=0
 function index(item){
   const x0=Math.floor(item.left/cw),x1=Math.floor(item.right/cw)
   const y0=Math.floor(item.top/ch),y1=Math.floor(item.bottom/ch)
   for(let y=y0;y<=y1;y++){
     let row=cells.get(y)
     if(!row)cells.set(y,row=new Map())
     for(let x=x0;x<=x1;x++){
       let cell=row.get(x)
       if(!cell)row.set(x,cell=[])
       cell.push(item)
     }
   }
 }
 function orderPots(){
   cells.clear()
   for(const item of scene)index(item)
   for(const item of moving)index(item)
   // A manually placed canopy can stand in front of a beacon. Keep just
   // the centre of that control reachable without blocking the whole pot.
   controls.forEach((button,i)=>{
     const [x,y]=plan.targets[i][2]
     button.classList.toggle('behind-plant',plan.plots.some(p=>
       Math.abs(p.x-x)<46*p.size&&p.y-y>-8*p.size&&p.y-y<109*p.size))
   })
   pots.sort((a,b)=>plan.plots[a.i].site.y-plan.plots[b.i].site.y)
   pots.forEach((item,i)=>{
     const p=plan.plots[item.i],w=Math.max(1.74*X,59*p.size)
     item.left=p.x-w
     item.right=p.x+w
     item.top=Math.min(p.y-220*p.size,p.site.y-84)
     item.bottom=p.site.y+84
     item.el.style.setProperty('--depth',String(i+10))
     index(item)
   })
 }
 // Use the same buckets for swaps and clearance. This is scratch space
 // for pointer previews only. movePlant validates and owns the saved site.
 const drop={button:null,site:null},scratch={}
 // A zoomed-out fingertip can cover both water and turf. Preserve exact
 // free placement on land and guide near misses onto the closest open bank.
 function nearbyGround(i,x,y){
   const side=(x-plan.cx)/(2*X),forward=(y-plan.cy+lawnHeight*Z)/(2*Y)
   const u=forward+side,v=forward-side
   if(!plan.rows.get(Math.round(v))?.has(Math.round(u)))return null
   const distance=pondDistance(u,v)
   if(distance<-.95||plan.rows.get(Math.round(v)).get(Math.round(u)).code==='a')return null
   const pond=distance<.4
   const radius=Math.min(pond?265:115,(pond?64:26)/zoom)
   let best=radius*radius,site=null
   const origin=plan.plots[i].site
   for(const tile of plan.tiles){
     if(Math.abs(tile.x-x)>radius+X/2||Math.abs(tile.y-y)>radius+Y/2)continue
     // Sample the open portions of a slab as well as its centre. A drop
     // beside the original pot shouldn't snap straight back to its base.
     for(let k=0;k<5;k++){
       const px=tile.x+(k===1?-X/2:k===2?X/2:0)
       const py=tile.y+(k===3?-Y/2:k===4?Y/2:0)
       const d=(px-x)**2+(py-y)**2
       if(d>=best||(px-origin.x)**2+(py-origin.y)**2<16**2)continue
       if(!spaced(plan.plots,px,py,i)||!surfaceAt(plan,px,py,scratch))continue
       best=d
       site=scratch
     }
   }
   return site
 }
 function dropAt(i,x,y,aimX=x,aimY=y){
   const cell=cells.get(Math.floor(y/ch))?.get(Math.floor(x/cw))
   let blocked=false
   drop.button=null
   if(cell)for(let k=cell.length-1;k>=0;k--){
     const item=cell[k]
     if(!item.button||item.i===i)continue
     const p=plan.plots[item.i]
     if(!overlapsPot(p,x,y,plan.plots[i].pot))continue
     if(Math.abs(aimX-p.x)<43*p.size&&aimY>p.y-99*p.size&&aimY<p.y-16*p.size&&canSwap(plan.plots,i,item.i)){
       drop.button=item.button
       drop.site=p.site
       return drop
     }
     blocked=true
   }
   drop.site=blocked?null:surfaceAt(plan,x,y,scratch)||nearbyGround(i,x,y)
   return drop
 }
 function cull(){
   const {left,right,top,bottom}=view
   const x0=Math.floor(left/cw),x1=Math.floor(right/cw)
   const y0=Math.floor(top/ch),y1=Math.floor(bottom/ch)
   stamp++
   activeTiles?.fill(0)
   for(let y=y0;y<=y1;y++){
     const row=cells.get(y)
     if(!row)continue
     for(let x=x0;x<=x1;x++){
       const cell=row.get(x)
       if(!cell)continue
       for(let k=0;k<cell.length;k++){
         const item=cell[k]
         if(item.seen===stamp||item.right<left||item.left>right||item.bottom<top||item.top>bottom)continue
         item.seen=stamp
         if(item.paint){activeTiles[item.order>>>5]|=1<<(item.order&31);continue}
         if(!item.hidden)continue
         item.hidden=false
         if(item.fish&&images)stampKoi(item.fish)
         visible.push(item)
         item.el.removeAttribute('data-culled')
         if(item.button){
           visiblePots.add(item.button)
           lightPlant(item.i,item.el)
           enter(item.i,item.button)
         }
       }
     }
   }
   for(let k=visible.length-1;k>=0;k--){
     const item=visible[k]
     if(item.seen===stamp||item.button&&item.el.classList.contains('drag-pot'))continue
     item.hidden=true
     item.el.setAttribute('data-culled','')
     if(item.button)visiblePots.delete(item.button)
     visible[k]=visible[visible.length-1]
     visible.pop()
   }
   for(const s of activeSparks)if(!inView(s.x,s.y)){
     s.animation.cancel()
     activeSparks.delete(s)
   }
 }
 function detail(factor,bounds){
   if(zoom!==factor){
     const hit=Math.ceil(44/factor)
     if(hit!==targetSize){
       bed.style.setProperty('--chime-hit',hit+'px')
       targetSize=hit
     }
   }
   zoom=factor
   padded.left=bounds.left-X
   padded.right=bounds.right+X
   padded.top=bounds.top-Y
   padded.bottom=bounds.bottom+Y
   view=padded
   cull()
   const dx=Math.round(-zoom*density*bounds.left-originX),dy=Math.round(-zoom*density*bounds.top-originY)
   if(previousZoom===zoom&&Math.abs(dx)<=padX&&Math.abs(dy)<=padY){
     align(dx,dy)
   }else repaint()
   botanical.camera(zoom,view,visible,night)
 }
 return {
   get paced(){return paced},
   throttle,
   refreshPlants:botanical.refresh,animatePlants:botanical.react,dragPlant:botanical.drag,
   replant(){
     orderPots()
     botanical.drag(-1,0,0)
     if(view){cull();botanical.camera(zoom,view,visible,night)}
   },
   visiblePots,action,beacon,toggleAll,scatter,dropAt,
   light(dark){
     if(ready&&dark===night)return
     night=dark
     ready=true
     budget()
     illuminate()
     prepare()
     if(view){cull();repaint();botanical.camera(zoom,view,visible,night)}
   },
   detail,resolution,
   dispose(){
     botanical.dispose()
     canvas.remove()
     tier.disconnect()
     clearTimeout(paceTimer)
     host.removeEventListener('animationstart',started)
     climate.disconnect()
     clearTimeout(orbitTimer)
     for(const s of activeSparks)s.animation.cancel()
     activeSparks.clear()
     visiblePots.clear()
     cells.clear()
     scene.length=visible.length=0
   }
 }
}
// The catch button stays still while the mite moves across the canopy.
// Keep one reusable vector drawing, including its alert and static sparks.
export function glitchMite(){
 return `<svg class="mite-flight" viewBox="-32 -32 64 64" aria-hidden="true" stroke-linecap="round">
   <defs>
     <radialGradient id="mite-halo"><stop stop-color="#fff28a"/><stop offset=".44" stop-color="#ffac22" stop-opacity=".94"/><stop offset=".73" stop-color="#ff287e" stop-opacity=".56"/><stop offset="1" stop-color="#ff1988" stop-opacity="0"/></radialGradient>
     <radialGradient id="mite-shell" cx=".28" cy=".22" r=".82">
       <stop stop-color="#fff1bd"/><stop offset=".24" stop-color="#e5a154"/>
       <stop offset=".57" stop-color="#b86c35"/><stop offset=".87" stop-color="#75402c"/><stop offset="1" stop-color="#ae7246"/>
     </radialGradient>
   </defs>
   <circle r="35" fill="url(#mite-halo)"/>
   ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
     <path class="mite-legs" d="M7-6L16-10L20-7 M8 2L18 4L22 9 M8 10L13 17L19 19" stroke="#583728" stroke-width="2.8" fill="none"/>
     <path class="mite-wing" d="M4-3C13-23 30-21 26-10Q20 3 6 6Z" stroke="#fff8dd" stroke-width="2.2" fill="#ffe9ef" fill-opacity=".72"/>
     <path d="M4-13L10-22" stroke="#754331" stroke-width="2.3"/><circle cx="10" cy="-22" r="2.7" fill="#d88e43" stroke="#fff8bf" stroke-width="1.5"/>
   </g>`).join('')}
   <ellipse cy="3" rx="13.5" ry="16" fill="#49372b" stroke="#ffd37c" stroke-width="2"/>
   ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
     <path d="M1-4Q6-8 12-4C16 8 9 17 1 18Z" fill="url(#mite-shell)"/>
     <path d="M3-2V11M6-2Q9 5 5 12" fill="none" stroke="#ffd899" stroke-width=".95" opacity=".64"/>
   </g>`).join('')}
   <ellipse cy="-13" rx="7.5" ry="6" fill="#294841"/>
   <path d="M-12-5Q-10-14 0-14Q10-14 12-5Q0 1-12-5Z" fill="url(#mite-shell)" stroke="#f8c875" stroke-width="1.3"/>
   <path d="M0-12L3-8L0-4L-3-8Z" fill="#86e0c4"/>
   ${[[-22,7],[18,-21],[14,20]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><path class="mite-zap" style="animation-delay:-${i*.47}s" d="M-5 0H0V-4H5M-1 3H2" stroke="#fff697" stroke-width="3" fill="none"/></g>`).join('')}
 </svg><span class="mite-alert" aria-hidden="true"><svg viewBox="0 0 44 50">
   <path d="M22 48L16 41A20 20 0 1 1 28 41Z" fill="#d52258" stroke="#651737" stroke-width="3" stroke-linejoin="round"/>
   <circle cx="22" cy="22" r="17.8" fill="#de2351" stroke="#fff3bf" stroke-width="3"/>
   <path d="M18.4 10H25.6L24 25H20Z" fill="#fff"/><circle cx="22" cy="31" r="3.2" fill="#fff"/>
 </svg></span>`
}

const plantMotion=`
[data-mood=thirsty] .botanical{--dry-tone:23%}
[data-mood=bug] .botanical{--dry-tone:21%}
.botanical .bot-dew{opacity:0;transition:opacity .4s}
[data-watered] .botanical .bot-dew{opacity:.94}
.botanical :is(.bot-pot,.bot-shoot,.bot-stem,.bot-leaf,.bot-spring,.bot-flutter){
 transform-box:fill-box;transform-origin:50% 100%
}
.botanical :is(.bot-pot,.bot-shoot,.bot-stem,.bot-leaf,.bot-fan){
 animation-delay:var(--phase);animation-timing-function:ease-in-out;animation-iteration-count:infinite
}
.botanical .bot-shoot,.botanical .bot-leaf{transition:rotate .65s,scale .65s}
[data-mood=thirsty] .botanical .bot-shoot{rotate:8deg;scale:1 .87}
[data-mood=thirsty] .botanical .bot-leaf{rotate:19deg}
[data-mood=bug] .botanical .bot-shoot{rotate:-5deg;scale:1 .92}
[data-mood=bug] .botanical .bot-leaf{rotate:16deg;animation:mite-tremble .135s ease-in-out infinite alternate}
.botanical .bot-shoot{animation-name:stem-breathe;animation-duration:var(--cycle);animation-direction:normal}
.botanical .bot-stem{animation-name:stem-flex;animation-duration:calc(var(--cycle)*1.54)}
.botanical .bot-fan{animation-delay:calc(var(--phase) - .43s)}
.botanical .bot-leaf{transform-origin:0 100%;animation-name:leaf-lift;animation-duration:calc(var(--cycle)*.87)}
.botanical .bot-far{animation-delay:calc(var(--phase) - .66s);animation-direction:reverse}
.botanical .petal-snap{transform-origin:50% 90%}
.botanical .petal-orbit{transform-origin:50% 64%}
.botanical .petal-fiber{animation-name:fiber-rise}
.botanical .petal-beat{animation-name:vinyl-beat;animation-duration:1.05s;animation-direction:normal}
[data-mood=bug] .botanical .bot-shoot{animation:mite-shudder .84s ease-in-out infinite}
[data-mood=happy] .botanical .bot-shoot{animation:music-sway 1.32s var(--phase) ease-in-out infinite}
[data-mood=happy] .botanical .bot-leaf{animation-duration:.66s}
@keyframes stem-breathe{0%,100%{transform:scale(1.012,.977)}47%{transform:scale(.986,1.032)}}
@keyframes stem-flex{0%,100%{transform:rotate(-2deg)}55%{transform:rotate(2.6deg)}}
@keyframes leaf-lift{0%,100%{transform:rotate(4deg)}49%{transform:rotate(-10deg) scale(1.04,.96)}}
@keyframes vinyl-beat{0%,50%,100%{transform:rotate(-4deg)}22%,76%{transform:translateY(4px) rotate(4deg) scaleY(.96)}}
@keyframes fiber-rise{0%{opacity:0}15%,72%{opacity:1}100%{opacity:0;transform:translateY(-54px)}}
@keyframes mite-shudder{0%,73%,100%{transform:rotate(0)}9%,28%,47%{transform:translateX(-2px) rotate(-4deg)}18%,37%,56%{transform:translateX(2.2px) rotate(4deg)}}
@keyframes mite-tremble{from{transform:rotate(-7deg)}to{transform:rotate(8deg) translateY(1px)}}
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
 /* The alert catches the pest. The moving artwork leaves the plant's
    own inspect, harvest, care and catch target accessible underneath. */
 --flight:52px;position:absolute;left:50%;right:auto;top:calc(var(--canopy,41%) - 58px);bottom:auto;
 translate:-50% -100%;width:calc(var(--chime-hit,44px)*.63 + 9px);height:auto;
 min-width:0;min-height:0;overflow:visible;animation:none;line-height:0
}
.zen-position:has(> [data-stage="0"]){--canopy:53%}
.zen-position:has(> [data-stage="1"]){--canopy:46%}
.zen-position:has(> [data-stage="3"]){--canopy:35%}
.conservatory .zen-drop .mite-flight{
 position:absolute;left:50%;top:calc(100% + 58px);translate:-50% -50%;pointer-events:none;
 width:var(--flight);height:var(--flight);overflow:visible;filter:none;
 animation:mite-crawl 3.35s ease-in-out infinite
}
.mite-legs,.mite-wing{transform-origin:4px 1px;animation:mite-scuttle .17s alternate infinite}
.mite-wing{animation:mite-flap .115s ease-in-out infinite alternate}
.mite-zap{opacity:0;animation:mite-static 1.41s steps(5) infinite}
.mite-alert{
 display:block;width:100%;animation:mite-bob .88s ease-in-out infinite alternate
}
.conservatory .mite-alert svg{width:100%;height:auto;filter:none;overflow:visible}
.pest-pop .mite-alert{visibility:hidden}
.conservatory .zen-drop[data-zen=catch]:before{width:var(--chime-hit);height:var(--chime-hit)}
@keyframes mite-crawl{
 0%{transform:translate(-19px,7px) rotate(-27deg)}
 19%{transform:translate(-7px,-13px) rotate(16deg)}
 39%{transform:translate(18px,-6px) rotate(63deg)}
 57%{transform:translate(22px,10px) rotate(111deg)}
 75%{transform:translate(2px,17px) rotate(209deg)}
 92%{transform:translate(-15px,12px) rotate(312deg)}
 100%{transform:translate(-19px,7px) rotate(333deg)}
}
@keyframes mite-scuttle{to{transform:rotate(14deg) scaleX(.88)}}
@keyframes mite-flap{to{transform:rotate(29deg) scaleY(.5)}}
@keyframes mite-static{0%,18%,100%{opacity:0}3%,11%{opacity:1;transform:translate(0,-5px)}17%{transform:translate(4px,-12px)}}
@keyframes mite-bob{to{transform:translateY(-15%) rotate(5deg)}}
.conservatory .zen-drop.pest-pop{pointer-events:none}
.conservatory .zen-drop[data-zen=coin] svg{animation:coin-arrive .65s cubic-bezier(.18,.74,.42,1.25)}
@keyframes coin-arrive{0%{transform:translate(-70%,50%) scale(.1)}45%{transform:translateY(-42%) scale(1.22)}75%{transform:scaleX(.46)}}
`

// The shelf and the cursor share the same shaded forms. Scope each paint
// server to its SVG so picking up a tool never changes the one on the shelf.
const ivory='#fff4c4'
const musicNote=path('M-2 1V-11L6-9V-5L1-7V3C0 8-8 8-8 4Q-8 1-2 1','#edb457','#fff2bc',.64)
const toolMaterials={
 brass:['x','86502e d3954a ffe3a2 dba354 bc803b 8d502b 714327 c1874d'],
 gilt:['d','9e582f ecb462 fff1bd e4a34a 965b2f f4c974 8b552f'],
 copper:['x','773d2d d88752 f2b573 b96239 91452e 67372b ac6240'],
 patina:['r','accaa6 7fb09a 4f9185 31756e 265858 213f42 507668'],
 clay:['r','ffca93 eca270 d08054 b75d3f 924831 6e3e32 ac6240'],
 stone:['r','fff3d5 f7e0b8 ebd9b9 d4b993 b79a79 93715b c7b69d'],
 travertine:['x','b68c68 f2d8af ffecc9 ebd9b9 d1b58f b18b68 95735a c1a588'],
 well:['y','493025 734831 be8051 e7b778'],
 sage:['r','c2c9a0 9daa81 778e70 67785b 53664f 3e5349 687c62'],
 silk:['d','dbe2bd 9fbd99 618775 456959 88a890'],
 walnut:['x','603627 925134 d28b52 b56d40 83432a 542f25 935134'],
 suede:['x','9f5035 d4804d f3ab70 d88753 c07144 9a4e32 84442f ac6040'],
 wax:['r','fff5b5 ffd570 e79f41 c87526 9c5226 e6a74a'],
 drop:['r','f8ffff aee3dc 67b4b1 337a84 93dfdc'],
 glow:['r','fff7baff ffd25291 fbb74400']
}
function miniature(tool,prefix){
 const paints=new Map()
 function paint(name){
   if(!paints.has(name)){
     const [axis,palette]=toolMaterials[name],colors=palette.split(' ')
     const tag=axis==='r'?'radialGradient':'linearGradient'
     const dir=name==='glow'?'':axis==='r'?'cx="32%" cy="24%" r="81%"':
       axis==='x'?'x2="1" y2="0"':axis==='y'?'x2="0" y2="1"':'x2=".76" y2=".94"'
     const stops=colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="#${c}"/>`).join('')
     paints.set(name,`<${tag} id="${prefix}-${name}" ${dir}>${stops}</${tag}>`)
   }
   return 'url(#'+prefix+'-'+name+')'
 }
 const brass=paint('brass'),gilt=paint('gilt'),grain='url(#'+prefix+'-grain)'
 const worn=(d,color)=>path(d,paint(color))+path(d,grain)
 const rivet=(x,y,r)=>dot(x,y+.42,r+.2,'#62351f66')+dot(x,y,r,gilt)+dot(x-.29*r,y-.4*r,r*.29,ivory)
 const rim=(x,y,w,h)=>oval(x,y+1,w,h,brass)+oval(x,y,w,h,gilt)+oval(x,y,w-1.55,h-.86,paint('well'))
 const foot=(x,y,w)=>oval(x,y+2,w,4,paint('copper'))+oval(x,y+.55,w+.22,4.36,brass)+oval(x,y-.64,w,4.3,gilt)
 let body
 if(tool==='water'){
   const handle='M48 24C64 5 77 30 61 44L53 50'
   const spout='M24 54C14 53 12 37 9 27L12.3 25C17 42 21 45 25 46Q28 50 24 54Z'
   const droplet=path('M0-4C-.4-2-2.5.1-2.5 1.6A2.55 2.55 0 1 0 2.5 1.6C2.5.1.4-2 0-4',paint('drop'))+oval(-.9,1,.49,1,'#fff')
   body=line(handle,paint('copper'),5.8)+line(handle,gilt,4.3)+
     line('M49 22C59 11 69 17 66 30','#ffedbf',.83)+
     foot(39,61,13)+
     worn('M28 17C30 29 20 27 19 42C16 55 25 63 38 64C54 64 62 54 59 41C57 28 48 27 50 17Z','patina')+
     path('M27 18C29 25 27 26 26 28Q37 34 53 28L50 18Z',paint('copper'))+
     path('M26 27Q39 32 52 27L53 29Q39 35 25 29Z',brass)+
     rim(39,16.5,13.8,5.6)+oval(39,17.2,10.8,3.1,'#244e4d')+
     path('M29 18Q31 14 46 16Q38 16 34 19Z','#a7d6bf')+
     line('M28 17C27 1 51-2 51 16',gilt,3.3)+line('M28 13Q30 2 40 4','#fff0c6',.77)+
     path('M19.3 39Q36 48 58.3 38L59 41Q38 51 19 42Z',brass)+
     path('M20 53Q40 65 58 52L57 55Q40 67 21 56Z',brass)+
     repeat(5,i=>rivet(27+6.7*i,43.2-((i-1.65)**2)*.51,.96))+
     oval(39,45,4.85,5.7,gilt)+oval(39,45,3.72,4.52,paint('patina'))+
     path('M39 41L41.4 45L39 49L36.6 45Z',gilt)+
     oval(24.6,49.5,5.35,6.12,'#16342f59')+oval(24,49,4.6,5.9,gilt)+oval(24.3,49.4,3.84,5.24,paint('copper'))+
     path(spout,paint('copper'))+path('M25 49Q17 49 11 27L13 27Q19 45 25 46Z',gilt)+
     line('M12 28Q18 46 24 46','#ffecaf',.82)+
     at(9,25,path('M-6-1Q-4 6 0 7Q4 6 6-1Z',brass)+rim(0,-1,6.6,3.3),-35)+
     at(5.3,34,droplet,7,.85)+at(3,40,droplet,6,.52)
 }else if(tool==='feed'){
   const crystal=path('M-4 5L-4-6L0-12L4-6L4 5Z',paint('wax'))+
     path('M-4-6L0-12L-1-4V5L-4 5Z','#ffdf83')+
     path('M0-12L4-6L-1-4Z','#fff7c0')+path('M4-6V5H1L-1-4Z','#cb6d2399')+
     line('M-3.8 1V-6L0-11.7',ivory,.6)
   const loop='M27 26C10 15 1 33 17 46'
   const ear=line(loop,paint('clay'),5)+line('M13 37Q7 18 25 25','#efb182',1.45)
   body=ear+'<g transform="translate(72) scale(-1 1)">'+ear+'</g>'+
     foot(36,62,12)+
     worn('M25 21C25 33 12 32 13 45C13 56 22 64 36 64C51 64 60 55 59 44C58 32 47 33 47 21Z','clay')+
     worn('M14 39Q34 49 58 38Q60 44 58 50Q38 62 14 51Q12 45 14 39Z','travertine')+
     line('M14 39Q34 49 58 38',gilt,1.4)+line('M14 51Q36 62 58 50',brass,1.5)+
     repeat(9,i=>at(17+i*4.75,49.6-(i-4)**2*.26,path('M0-3L1.7 0L0 3L-1.7 0Z',i===4?gilt:'#9a563bc2'),(i-4)*-5))+
     rim(36,20,15,5.8)+oval(36,16,20,15.9,paint('glow'))+
     [[26,17,-37,.76],[46,17,32,.87],[30,17,-16,1.05],[39,15,8,1.16],[43,19,29,.76],[33,20,-7,.65]].map(p=>at(p[0],p[1],crystal,p[2],p[3])).join('')+
     path('M21 20Q36 26 51 20L49 24Q36 30 23 24Z',paint('travertine'))+
     path('M22 21Q29 24 34 23T50 21L49 24Q45 24 45 29T40 30Q39 25 34 27T29 29Q28 24 23 25Z',paint('wax'))+
     repeat(3,i=>line('M24 '+(27+i*1.6)+'q10 4.8 24 -1.5',i===1?'#ab7442':'#ebc086',1.67))+
     line('M26 30Q20 31 19 37M25 31Q30 35 27 39','#f5c887',1.3)+rivet(25,30,2.7)
 }else if(tool==='music'){
   const dial=dot(0,0,24,paint('copper'))+dot(0,0,22.7,brass)+dot(0,0,20,paint('patina'))+
     repeat(24,i=>at(0,0,line('M0-19V-16.5',ivory,i%3?.75:1.6),i*15))+
     repeat(8,i=>at(0,0,path('M-3 0L0-16L3 0Z',gilt),45*i))+dot(0,0,4,brass)
   const arm='M34 46C6 39 24 21 14 15C22 12 28 17 23 23C20 31 27 37 36 40'
   const bow=path(arm,gilt)+line('M29 43C11 33 26 22 16 15','#ffe3a0',1.16)+
     dot(20,19,4.3,paint('copper'))+rivet(20,18,3.5)+dot(20,18,1.72,paint('patina'))
   body=oval(36,62,22,6,paint('copper'))+
     worn('M8 47H64V56Q64 61 57 63Q36 71 15 63Q8 60 8 56Z','travertine')+
     path('M8 54Q35 68 64 54V57Q38 71 8 57Z',brass)+
     repeat(9,i=>rivet(12+6*i,62-(i-4)**2*.33,1.24))+
     oval(36,49,29,11,brass)+oval(36,47,29,11,paint('stone'))+
     '<g transform="translate(36 46) scale(1 .36)">'+layer('gram-disc',dial)+'</g>'+
     oval(36,46,11,4,paint('copper'))+oval(36,44,10.5,4,gilt)+
     oval(36,24,23,21,'none',brass,2.25)+oval(36,24,21.6,20,'none','#ffedbe',.8)+
     at(36,24,oval(0,0,30,9,'none',gilt,1.72),-28)+
     layer('gram-horn',repeat(7,i=>line('M'+(24+i*4)+' 21L'+(29+i*2.33)+' 42','#f5d587',1.13))+
       box(19,19,34,3.55,brass,1.7)+line('M21 19.6H51','#fff0b7',.83)+bow+
       '<g transform="translate(72) scale(-1 1)">'+bow+'</g>')+
     rivet(36,4,3.14)+rivet(12,15,2.21)+dot(61,11,3.57,paint('patina'))+
     dot(60,10,1.23,ivory)+rivet(36,42,4)+layer('gram-note',at(8,13,musicNote,-12,.93))
 }else if(tool==='bug'){
   const pouch='M2 21Q6 61 23 61Q40 60 52 21Q48 33 27 33Q8 33 2 21Z'
   const mesh=repeat(12,i=>line('M'+(1+i*4.7)+' 20q2 24 '+(19-i*4.25)+' 42','#e1edd9a8',.61))+
     repeat(9,i=>line('M2 '+(19+i*4.2)+'q22 19 50 0','#f4eed2ac',.74))
   const grip=worn('M-2 1H2L3 25C5 29 4 37 4 43Q4 48 0 48Q-4 48-4 43C-3 37-5 29-3 25Z','walnut')+
     repeat(3,i=>box(-3.38,i*1.9+4,6.76,1.77,brass,.66))+
     box(-3.8,24,7.6,3,brass,1.2)+box(-4.2,42,8.4,3,brass,1.2)+
     line('M-1.6 30Q-2 37-1.8 41','#f5c0879f',.76)+rivet(0,11,1.3)
   body=at(34,33,grip,-44)+
     at(28,21,oval(0,0,25.2,13.6,'#93ac9c40','#84542f',3)+
       '<g transform="translate(-27 -21)">'+
       '<defs><clipPath id="'+prefix+'-pouch">'+path(pouch,'white')+'</clipPath></defs>'+
       '<g clip-path="url(#'+prefix+'-pouch)"><g opacity=".76">'+path(pouch,paint('silk'))+'</g>'+
       path('M5 20Q7 62 26 61Q14 57 13 19Z','#44665c66')+
       path('M19 27Q12 51 22 61Q18 51 26 28Z','#e2dfbb55')+mesh+'</g></g>'+
       oval(0,1.5,25.3,13.6,'none',paint('copper'),3.6)+oval(0,-.45,25.3,13.6,'none',gilt,3.1)+
       line('M-25-3Q-22-15 3-14Q15-14 22-8','#fff2c6',1.04)+
       line('M-21 7Q-10 16 10 12','#ffe3a4',.75)+
       repeat(4,i=>rivet(-15+i*9,12-(i-1.55)**2*.72,.72)),21)+
     at(34,33,box(-4,0,8,8,brass,2)+rivet(0,3.6,1.8),-44)
 }else if(tool==='move'){
   const digit=(x,y,a,h)=>at(x,y,
     box(-4.11,-h,8.22,h+5,paint('suede'),4.05)+
     path('M-3-5Q-1-7 2-5Q0-6-3-4ZM-3-7Q-1-9 2-8Q0-8-3-6Z','#8243288a')+
     line('M-2.7 '+(4-h)+'q1.3-3 4-1','#ffd2a282',.78),a)
   const hand=digit(-11,1,-8,18)+digit(-4,-2,-3,23)+digit(3.6,-3,1,25)+digit(11,-1,5,22)+
     worn('M-15-5C-13-1-11-6-8-4Q-4-8 1-6Q6-8 14-5Q17 8 11 18Q0 23-11 18Q-17 8-15-5Z','clay')+
     worn('M-13 0Q0-8 13-2L11 11Q5 16-10 12Z','sage')+
     path('M-11 4Q-6-2 9 0Q1 0-11 4M-9 10Q0 6 11 8Q-1 3-9 10','#394f3b61')+
     line('M-11 3Q-8-1 6-1M-8 11Q1 7 8 9','#cbd1a0a1',.85)+
     path('M5 15Q6 6 14 0C18-6 22-8 24-5C26-2 20 5 18 9Q16 15 10 17Z',paint('clay'))+
     line('M10 9Q16-2 21-5','#ffd1a6a6',1)+
     worn('M-14 13Q-1 17 13 13L16 27Q2 32-16 27Z','sage')+
     path('M-14 14Q0 18 13 14L14 19Q0 23-15 19Z',paint('suede'))+
     line('M-14 25Q0 29 14 25','#ceb182',.93)+
     repeat(6,i=>line('M'+(-12+i*4.3)+' '+(24-(i-2.5)**2*.15)+'l1.7 .1','#ead7a2',.66))+
     rivet(8,18,2.3)+rivet(-10,17.5,1.65)
   body=at(49,33,'<g transform="scale(-1 1)">'+hand+'</g>',19,.95)+
     at(22.5,39,hand,-16,1.02)
 }
 const flecks=path('M.3 2l1 .27L2 2M2 6l1 .44L4 6M5 1l.8 .4L7 .9M7 4l.4 .5L8 4Z','#512e2142')+
   line('M1 3l2 .35M5 5.5l1 .15M4 7.5h.6','#ffebbf36',.23)
 return '<defs>'+Array.from(paints.values()).join('')+
   '<pattern id="'+prefix+'-grain" width="8" height="8" patternUnits="userSpaceOnUse">'+flecks+'</pattern></defs>'+
   layer('tool-model',body)
}
export function toolIcon(tool,held=false){
 const prefix='potting-'+tool+(held?'-hand':'-shelf')
 return `<svg class="care-icon" viewBox="0 0 72 72" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
  ${miniature(tool,prefix)}
  ${held?(tool==='water'?pour():tool==='feed'?sprinkle():''):''}
 </svg>`
}

export function pottingShelf(){
 const grain=repeat(9,i=>`<path d="M${26+i%3*4} ${6+i*4}q52 -2 105 0t117 0q48 -3 96 0t118 0q90 2 144 -1" fill="none" stroke="${i%2?'#ffe9ba42':'#87462536'}" stroke-width=".72"/>`)
 return `<svg class="potting-shelf" aria-hidden="true" viewBox="0 0 640 88" preserveAspectRatio="none">
 <defs>
  <linearGradient id="bench-board" x2="0" y2="1">
   <stop stop-color="#d09a62"/><stop offset=".54" stop-color="#b87848"/><stop offset="1" stop-color="#e2aa72"/>
  </linearGradient>
  <linearGradient id="bench-edge" x2="0" y2="1">
   <stop stop-color="#603628"/><stop offset=".14" stop-color="#905436"/><stop offset=".89" stop-color="#703d2b"/><stop offset="1" stop-color="#4c2d25"/>
  </linearGradient>
 </defs>
 <path d="M2 36H638V75Q638 85 627 86H13Q2 85 2 75Z" fill="url(#bench-edge)"/>
 <path d="M3 34L25 5Q28 1 36 1H605Q613 1 616 5L637 34Q642 42 629 43H11Q-2 42 3 34Z" fill="url(#bench-board)"/>
 ${grain}
 <path d="M14 19H626M12 20H628" stroke="#9a4b222e"/>
 <path d="M14 21H627M4 39Q8 42 13 42H627Q635 42 637 38" fill="none" stroke="#efc695" stroke-width="1.4"/>
 <path d="M5 78Q7 83 14 83H626Q634 83 635 78" fill="none" stroke="#ca7b38" stroke-width="2"/>
 ${[16,624].map(x=>dot(x,62,4.2,'#6a351d')+dot(x,61,3.6,'#d4893c')+dot(x-1,60,1.6,'#ffd67b')).join('')}
 </svg>`
}

const actionGroup=(name,art,delay=0)=>`<g class="fx-${name}" style="animation-delay:${delay}ms">${art}</g>`
// Continuous streams on the held tools. Individual drops and flecks
// come from the same fixed pool as the sanctuary interactions.
function pour(){
 return actionGroup('stream',line('M8 24Q-1 38-1 59','#85c7c5c9',3.5)+line('M9 24Q1 38 1 59','#ecfffd',1),190)
}
function sprinkle(){
 return actionGroup('stream',line('M36 10Q13 23 16 59','#f9ce67b8',5)+line('M36 10Q17 24 18 57','#fff5ae',1),228)
}
function waves(){
 return repeat(3,i=>actionGroup('ring',oval(0,-37,44,21,'none','#ffdf81',2.4),i*163)+
   at(i%2?39:-39,-40,actionGroup('note',at(0,0,musicNote,12*i,1.5),i*160)))
}
// This layer shares the plant's viewBox. Zoom, pot position and stage changes
// never require pointer coordinates or per-frame layout measurements.
export function careEffect(tool){
 const ripples=()=>repeat(3,i=>actionGroup('ring',oval(0,-4,33,9,'none','#bafcff',1.65),490+i*124))
 const sweep=()=>actionGroup('mist',line('M28-48Q-5-12-42-37','#dbfff8a1',8),145)
 const art=tool==='water'?ripples():tool==='music'?waves():tool==='bug'?sweep():''
 return `<svg class="care-fx" data-effect="${tool}" viewBox="-59 -115 118 147" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
  ${art}
 </svg>`
}

const toolMotion=`
.conservatory .zen-dock{grid-template-columns:4% repeat(5,minmax(0,1fr)) 4%;column-gap:0}
.conservatory .zen-dock .zen-hint{grid-column:1/-1}
.conservatory .zen-dock .zen-tools{grid-area:2/1/3/-1;grid-template-columns:repeat(5,minmax(0,1fr))}
.conservatory .zen-dock button[data-zen=move]{
 grid-area:2/6;position:relative;display:grid;contain:size;width:100%;grid-template-rows:minmax(0,1fr) var(--fascia);align-items:center;
 pointer-events:auto;cursor:grab;touch-action:manipulation;padding:0;background:none;border:0;box-shadow:none;
 color:#fff9dc;font-size:clamp(10px,2.87vw,14px);font-weight:800;line-height:1.08;text-shadow:0 1px 2px #562812
}
.zen-dock [data-zen=move] .tool-rest{position:relative;align-self:stretch}
.zen-dock [data-zen=move] .care-icon{
 position:absolute;inset:0;margin:auto;height:100%;width:auto;max-width:100%;translate:0 -11%;
 overflow:visible;pointer-events:none;filter:drop-shadow(2px 3px 1.6px #56371f52)
}
.zen-dock [data-zen=move] small{display:block;margin-top:2px;font-size:clamp(9px,2.6vw,12px);font-weight:700;line-height:1.1;color:#ffdc94}
.zen-dock [data-zen=move][data-away] .care-icon{opacity:.3;filter:brightness(.4)}
.zen-dock [data-zen=move]:is(:hover,:focus-visible) .tool-rest{translate:0 -5%}
@media(max-width:410px){
 .conservatory .zen-dock .tool-label{font-size:clamp(8px,2.55vw,10px)}
 .conservatory .zen-dock .tool-label small{font-size:clamp(8px,2.45vw,10px)}
}
.conservatory[data-carry=move] .zen-drop{pointer-events:none}
.conservatory[data-carry=move] .zen-drop[data-zen=coin]{visibility:hidden}
.conservatory .zen-slot:is([data-lifted],.is-over){filter:drop-shadow(0 2px 4px #ffdf77)}
.conservatory .zen-slot[data-lifted] .botanical{translate:-50% -7%}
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
@keyframes gram-play{to{transform:rotate(1.7deg) scaleY(1.03)}}
@keyframes horn-song{0%{opacity:0;transform:translate(-22px,10px) scale(.6)}30%{opacity:1}100%{transform:translateY(-21px) rotate(17deg);opacity:0}}
@keyframes float-song{0%{opacity:0;transform:translate(0,0)}25%,64%{opacity:1}55%{transform:translate(12px,-24px)}100%{transform:translate(-2px,-57px);opacity:0}}
.conservatory .care-fx{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:4}
.care-fx [class^="fx-"],.tool-pickup.using [class^="fx-"]{animation-fill-mode:both;animation-timing-function:ease-in-out}
.tool-pickup:not(.using) [class^="fx-"]{display:none}
.tool-pickup.using .tool-model{transform-box:view-box;animation:water-tip .94s both ease-in-out;transform-origin:9px 24px}
.tool-pickup.using[data-tool=feed] .tool-model{animation-name:bag-tip;transform-origin:36px 9px}
.tool-pickup.using[data-tool=bug] .tool-model{animation-name:net-sweep;transform-origin:61px 62px}
.fx-stream{animation-name:stream-flash;animation-duration:.52s}
.fx-ring{transform-box:fill-box;transform-origin:center;animation-name:splash;animation-duration:.49s}
.fx-note{animation-name:float-song;animation-duration:.78s;filter:drop-shadow(0 0 4px #ffce50)}
.fx-mist{transform-box:fill-box;transform-origin:center;animation-name:mist-sweep;animation-duration:.59s}
@keyframes mist-sweep{0%{opacity:0;transform:translate(32px,-15px) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(-20px,9px) scale(1.6)}}
@keyframes water-tip{
 0%,100%{transform:none}
 22%,67%{transform:rotate(-56deg)}
 82%{transform:rotate(4deg)}
}
@keyframes bag-tip{
 0%,100%{transform:none}
 25%,45%,65%{transform:rotate(-133deg)}
 35%,55%{transform:translateY(3px) rotate(-117deg)}
}
@keyframes net-sweep{
 0%{transform:translate(10px,-9px) rotate(28deg)}
 33%{transform:translate(-16px,4px) rotate(-29deg)}
 54%{transform:translate(-10px,3px) rotate(-14deg)}
 100%{transform:translate(14px,-31px) rotate(34deg)}
}
@keyframes stream-flash{0%,100%{opacity:0}25%,65%{opacity:1}}
@keyframes splash{0%{opacity:0;transform:scale(.25)}24%{opacity:1}100%{opacity:0;transform:scale(1.28)}}
@media(prefers-reduced-motion:reduce){
 .conservatory :is(.botanical,.zen-tools,.zen-drop,.zen-thirst) *,.conservatory .zen-thirst{animation:none!important}
}
`
