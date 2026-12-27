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
 return (field?'':potPortrait(pot,glaze))+layer('moist-soil',surface)+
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
.conservatory .zen-bed{transform-origin:0 0}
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
.garden-ground .sanctuary-part,.garden-ground .basin-surface{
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
.basin-surface svg{position:absolute;inset:0;width:100%;height:100%}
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
 width:256px;height:224px;background:var(--beacon) center/100% 100% no-repeat;display:block;opacity:1;animation:none;
 transform:translate(-50%,-50%);translate:none;pointer-events:none;filter:none;mix-blend-mode:screen
}
.conservatory .garden-ground .lantern-glow[hidden]{display:none}
.zen-planter{
 position:absolute;pointer-events:none;left:50%;top:94.55%;translate:-50% 0;
 width:128px;height:112px;background-image:var(--pot-sheet);background-size:512px 448px;
 background-position:var(--glaze-x,0px) var(--pot-y);background-repeat:no-repeat
}
.zen-planter:before{
 content:"";position:absolute;inset:53px 5px 0 8px;z-index:-1;
 background:radial-gradient(ellipse,#341c133d,transparent 67%)
}
:root[data-theme=night] .zen-planter{filter:brightness(.83) saturate(.94)}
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
const nozzle={u:-.307,v:.203,z:.79,du:.265,dv:.041,run:.52}
const project=([u,v,h])=>[(u-v)*X,(u+v)*Y-h*Z]
const potHeight=[.39,.31,.52,.19]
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
 if((dx/91)**2+(dy/78)**2<1)return true
 const corners=(p.pot===3?1:0)+(pot===3?1:0)
 return corners>0&&dx/X+dy/Y<(corners===2?1.74:1.45)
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
 return {x:site.x,y:site.y-potHeight[pot]*Z+32*size,site,pot,size}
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
 const put=(i,site)=>{plots[i]=planted(site,gardenPot(i),1.28)}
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
   if(site&&!plan.targets.some(([,,[x,y]])=>Math.abs(site.x-x)<60&&site.y-y>-42&&site.y-y<160))places.push(site)
 }
 // Open the collection beside the water, then spread new plants out.
 const center=[[4,5],[1,5],[6,3],[0,1],[3,6]]
 const rank=p=>{
   const u=Math.round(p.u),v=Math.round(p.v)
   const priority=center.findIndex(([a,b])=>u===a&&v===b)
   if(priority>=0)return priority
   return 10+(u-2.5)**2+(v-2.5)**2+((u+v)&1)*12
 }
 places.sort((a,b)=>rank(a)-rank(b))
 function vacant(i,old){
   let best=null,dist=Infinity
   for(const site of places){
     if(!spaced(plots,site.x,site.y,i))continue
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
   const site=vacant(i)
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
// The even edges of the octagon span the gaps between courts. Sample
// the same spillway for the static mesh and the travelling highlights.
function spillPoint(rim,i,t,f){
 const [x,y]=rim[i],[u,v]=rim[i+1]
 const jet=i%4?1.36*f*(1.68-.68*f):(1-(1-f)**3)*1.12
 return [x+(u-x)*t+(i===0||i===6?-jet:jet),
   y+(v-y)*t+(i===0||i===2?-jet:jet),channelLevel-9*f*f]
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
 [-3,0],[7,-1],[-2,3],[1,7],[5,7],[7,1],[7,4],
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
 const zones=[]
 function strip(from,to,left,right,kind){
   for(const across of [true,false]){
     const rect=across?[from,to,left,right]:[left,right,from,to]
     zones.push(rect)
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
 // Only the overview and the terrain cache include the cliffs. The entry
 // camera and all saved positions stay anchored to the planting surface.
 const home={x:(bounds.left+bounds.right)/2,y:(bounds.top+bounds.bottom)/2}
 bounds.left-=230
 bounds.right+=230
 bounds.bottom+=942
 // Clamp to the closest actual court or bridge. The voids between
 // parallel wings are part of the cache rectangle, never camera targets.
 function groundAt(px,py,out){
   const side=(px-cx)/(2*X),forward=(py-cy+floorHeight*Z)/(2*Y)
   const u=forward+side,v=forward-side
   let best=Infinity
   for(const [u0,u1,v0,v1] of zones){
     const a=Math.max(u0,Math.min(u1,u)),b=Math.max(v0,Math.min(v1,v))
     const x=cx+(a-b)*X,y=cy+(a+b)*Y-floorHeight*Z
     const d=(x-px)**2+(y-py)**2
     if(d<best){best=d;out.x=x;out.y=y}
   }
 }
 const plan={n,mid,margin,tiles,rows,plots:[],orrery,rotor,vane,chime,spout,splash,circuits,bounds,home,
   groundAt,cx,cy,width:bounds.right-bounds.left,height:bounds.bottom-bounds.top,pools,lamps,
   coreWidth:34*X+56,coreHeight:33*Y+426}
 plan.targets=mechanismTargets(plan)
 return plan
}

// Animate the small moving parts independently of the cached height buffer.
function movingPart(name,[x,y],w,h,art){
 return `<svg class="${name}" aria-hidden="true" viewBox="0 0 ${w} ${h}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" stroke-linecap="round" stroke-linejoin="round">${at(w/2,h/2,art)}</svg>`
}
// Bake one seamless sheet of translucent streaks and glints. Both the
// masked basins and distant canals scroll this texture by one row.
let waveURL,waveScale
function waveTexture(scale){
 if(waveScale===scale)return waveURL
 const tile=document.createElement('canvas')
 tile.width=160*scale;tile.height=56*scale
 const band=new Path2D('M-32 0Q-23 -3 -13 0T6 0T25 0L32 0Q24 3 8 1T-10 1T-32 0')
 const glint=new Path2D('M-14 -2Q-4 1 0 -5Q-2 0 10 3Q0 0 -5 5Q-2 0 -14 -2')
 const crest=new Path2D('M-31 6Q-19 3-11 6')
 for(const [x,y] of [[43,8],[123,16],[72,36],[118,46]]){
   paintLayer(tile,ctx=>{
     ctx.scale(scale,scale)
     ctx.translate(x,y)
     ctx.lineCap='round'
     ctx.fillStyle='#befff5ba'
     ctx.strokeStyle='#efffffb0'
     ctx.lineWidth=1.15
     ctx.fill(band)
     ctx.fill(glint)
     ctx.stroke(crest)
   })
 }
 waveScale=scale
 waveURL='url("'+tile.toDataURL()+'")'
 return waveURL
}
// Rotate in the water plane, before the vertical foreshortening, so the
// tail follows the turn. Each shoal fits inside its own clear water patch.
function koi(index,radius){
 const gold=index%4===1
 const scales=gold?'#ffb129':'#fff4cf',mark=gold?'#fff2ac':'#ed582b'
 const tail=layer('koi-tail',path('M-10-4Q-21-3-31-12Q-31-4-26 0Q-31 4-31 12Q-21 3-10 4Z','#ffedbabe')+
   path('M-7-6Q-15-4-23 0Q-15 4-7 6Z',mark))
 const body=oval(-2,6,23,9,'#04496160')+tail+
   path('M9-6Q3-18-6-16L-2-6M9 6Q3 18-6 16L-2 6','#ffe9b4cf')+
   path('M-17 0Q-4-13 15-7Q29 0 15 7Q-4 13-17 0Z',scales)+
   oval(11,-1,6,6,mark)+oval(-6,1,5,5,mark)+
   dot(1,-4,3,index%2?'#74372d':mark)+dot(16,4,1.3,ink)+dot(16,-4,1.3,ink)+
   line('M-10-2Q3-7 12-4','#fffdebba',1.8)
 const fish=at(0,-radius,body,0,1.13+(index%3)*.18)
 return `<g transform="scale(1 .53) rotate(${index*133})" opacity=".94">
   <g class="koi-swim" style="animation-duration:${14+index%5*2}s">${fish}</g>
 </g>`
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
       art+=movingPart('sanctuary-part koi',[plan.cx+x,plan.cy+y],radius*2+100,radius+70,koi(phase,radius))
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
 let art=''
 for(let edge=0;edge<8;edge+=2){
   const side=edge%4!==0,back=edge===0
   const sample=(t,f)=>project(spillPoint(rim,edge,t,f))
   // Small groups share the terrain's visibility index. Only whitewater
   // highlights move. The deep ribbons, rock and foam stay in the bake.
   const groups=side?3:4
   for(let g=0;g<groups;g++){
     const [x,y]=sample((g+.5)/groups,back?0:.55)
     const fog='fall-mist-'+edge+'-'+g
     let paths='',spray=''
     for(let j=0;j<11;j++){
       const offset=(g+(j+.42+.26*Math.sin(42*j+g))/11)/groups
       const t=back?.14+.72*offset:offset
       const start=back?0:((j*.618+g*.27)%1)*.43
       const length=back?.052:.7+.12*Math.cos(j*1.7)
       for(let k=0;k<=9;k++){
         const [u,v]=sample(t,start+k*(length-start)/9)
         paths+=(k?'L':'M')+Math.round(u-x)+' '+Math.round(v-y)
       }
       if(!back&&j%2===0){
         const [u,v]=sample(t,.79+.082*Math.sin(j+g))
         spray+=dot(Math.round(u-x),Math.round(v-y),28+j%5*6,'url(#'+fog+')')
       }
     }
     const streaks=`<path d="${paths}" fill="none" stroke="#edffff" stroke-width="3.5" style="animation-delay:-${g*.53}s"/>`
     const mist=spray?`<defs><radialGradient id="${fog}">
       <stop stop-color="#f0ffff" stop-opacity=".76"/><stop offset="1" stop-color="#defcff" stop-opacity="0"/>
     </radialGradient></defs><g style="animation-delay:-${g*.47}s">${spray}</g>`:''
     art+=movingPart('sanctuary-part falls',[plan.cx+x,plan.cy+y],side?420:600,back?60:side?1540:1040,streaks+mist)
   }
 }
 return art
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
       at(dx,dy,line('M-6 -2Q-3 1 0 0T6 -1','#d4fff6',2.7))))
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

// One soft sprite for all the beacons, including the warm spill on the ground.
let lightTexture,lightScale
function lampTexture(scale){
 if(lightScale===scale)return lightTexture
 const sprite=document.createElement('canvas')
 sprite.width=256*scale;sprite.height=224*scale
 function pool(x,y,r,h,stops){
   paintLayer(sprite,ctx=>{
     ctx.scale(scale,scale)
     ctx.translate(x,y)
     ctx.scale(1,h/r)
     const g=ctx.createRadialGradient(0,0,0,0,0,r)
     stops.forEach(([t,c])=>g.addColorStop(t,c))
     ctx.fillStyle=g
     ctx.fillRect(-r,-r,2*r,2*r)
   })
 }
 pool(128,146,127,75,[[0,'#ffbd51dc'],[.46,'#ff9f366e'],[1,'#f9831800']])
 pool(128,112,66,66,[[0,'#fffedb'],[.17,'#ffdc73ed'],[.46,'#ffb82c68'],[1,'#ff981600']])
 lightScale=scale
 lightTexture='url("'+sprite.toDataURL()+'")'
 return lightTexture
}

export function outdoorGarden(plan){
 const {width,height,pools,lamps}=plan
 const pin=(cls,x,y,style='')=>`<i class="${cls}" style="left:${x}px;top:${y}px;${style}"></i>`
 return `<div class="garden-ground" style="width:${width}px;height:${height}px" aria-hidden="true">
   <div class="garden-shadow"></div>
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
 ${landmarkTargets(plan)}`
}

// Model the static clay once per exposure, independently of camera movement.
// All surfaces use actual height, including the inside of each basin.
function sculpture(plan){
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
 // Tapered lengths for turned metal, arms and brass trim.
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
 const soil=0xad6742,loam=0x8b5036
 const copper=0xbc663e,bronze=0x824533,patina=0x32847c,teal=0x21575b,gilt=0xf1b74e
 function plinth(x,y,z,r){
   turn(x,y,z,16,[[0,r*.89],[.052,r,rock],[.11,r,stone],[.15,r*.84,ivory],
     [.18,r*.84,bronze],[.224,r*.88,copper],[.25,r*.86,gilt],[.28,r*.67,teal]])
 }
 function orrery(x,y,z){
   plinth(x,y,z,.43)
   turn(x,y,z,16,[[.26,.27],[.39,.22,patina],[.47,.14,teal],[.53,.19,brass],
     [.58,.18,gilt],[.67,.14,copper],[.73,.29,patina],[.79,.33,teal],[.83,.32,gilt],
     [.87,.16,copper],[1.35,.068,brass]])
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6
     ball(x+.25*Math.cos(a),y+.25*Math.sin(a),z+.85,.022,.022,.027,ivory,6)
   }
   // Slender bronze cradle under the orbiting planets.
   for(const side of [-1,1]){
     let prev=[x,y,z+.8]
     for(let j=1;j<=8;j++){
       const a=j*Math.PI/16,u=.372*side*Math.sin(a),h=z+1.39-.59*Math.cos(a)
       const next=[x+u,y-u,h]
       shoot(...prev,...next.map((v,i)=>v-prev[i]),.032,.032,copper)
       prev=next
     }
     ball(...prev,.061,.061,.062,gilt)
   }
   ball(x,y,z+1.39,.215,.215,.259,0xf3a037,22)
   ball(x-.08,y+.098,z+1.562,.056,.052,.043,ivory)
 }
 function turbine(x,y,z){
   plinth(x,y,z,.355)
   turn(x,y,z,16,[[.27,.205],[.51,.176,patina],[.56,.177,brass],[.6,.151,gilt],
     [1.32,.078,ivory],[1.39,.107,teal],[1.46,.088,copper]])
   shoot(x-.19,y-.19,z+1.46,.29,.29,0,.081,.119,teal,14)
   ball(x-.16,y-.16,z+1.46,.113,.115,.115,copper)
 }
 function solarVane(x,y,z){
   plinth(x,y,z,.284)
   turn(x,y,z,12,[[.25,.128],[.38,.119,patina],[.47,.056,gilt],[1.2,.039,brass]])
   // Raise the cells just above the brass backing to avoid depth flicker.
   const panel=(a,b,rise=0)=>[x+a+b+.19,y-a+b+.19,z+.77-.91*b+rise]
   const panelTile=(u,v,w,h,color,rise)=>quad(panel(u,v,rise),panel(u+w,v,rise),
     panel(u+w,v+h,rise),panel(u,v+h,rise),color)
   panelTile(-.282,-.16,.564,.36,gilt,0)
   for(let i=0;i<4;i++)for(let j=0;j<2;j++)
     panelTile(-.268+.136*i,-.144+.169*j,.125,.154,j?0x23536e:0x346e91,.012)
   shoot(...panel(-.282,.2),.564,-.564,0,.023,.023,copper)
   ball(x,y,z+1.21,.079,.079,.082,gilt)
 }
 function chimes(x,y,z){
   const u=x-.255,v=y+.415
   plinth(u,v,z,.18)
   turn(u,v,z,10,[[.25,.094],[.34,.098,patina],[.4,.064,gilt],[1.46,.06,wood],
     [1.57,.072,copper],[1.63,.059,teal]])
   ball(u,v,z+1.66,.076,.076,.087,gilt)
   shoot(u-.06,v+.06,z+1.55,.77,-.77,0,.052,.054,copper,12)
   shoot(u,v,z+1.19,.232,-.232,.33,.036,.036,brass)
   for(const side of [-1,1])ball(x+.08+side*.4,y+.08-side*.4,z+1.55,.073,.073,.075,patina)
 }
 function lamp(x,y,z,small){
   const r=small ? .136 : .184,h=small ? .35 : .47
   brick(x,y,z,2.36*r,2.36*r,.112,rock,.025,stone)
   brick(x,y,z+.11,2*r,2*r,.084,teal,.019,patina)
   brick(x,y,z+.19,2.22*r,2.22*r,.051,bronze,.011,gilt)
   brick(x,y,z+.24,r*1.59,r*1.59,(h-.24)*2,0xffdaa0)
   for(const a of [-r,r])for(const b of [-r,r])
     brick(x+a*.84,y+b*.84,z+.23,.039,.039,(h-.24)*2+.036,copper,.006)
   const roof=z+2*h-.24
   brick(x,y,roof,2.56*r,2.56*r,.066,teal,.015,gilt)
   turn(x,y,roof+.064,4,[[0,1.75*r],[.122,.086,patina],[.146,.062,teal]])
   ball(x,y,roof+.24,.044,.044,.061,gilt)
 }
 function inlay(x,y,z){
   const track=(u,v,w,d)=>brick(x+u,y+v,z-.002,w,d,.013,brass,.004,gilt)
   for(const side of [-1,1]){
     track(-.2*side,.24*side,.6,.036)
     track(.085*side,.152*side,.034,.2)
     turn(x+.085*side,y+.055*side,z,10,[[0,.066],[.016,.066,gilt],[.018,.035,teal]])
   }
 }
 function fountain(x,y,z){
   const u=x+nozzle.u,v=y+nozzle.v
   plinth(u,v,z,.212)
   turn(u,v,z,16,[[.27,.133],[.345,.14,copper],[.41,.213,brass],[.46,.229,gilt],
     [.49,.196,patina],[.57,.12,teal],[.634,.186,copper],[.69,.198,gilt],
     [.701,.124,bronze],[.826,.131,copper],[.9,.157,patina],[.96,.056,teal]])
   ball(u,v,z+.993,.069,.069,.075,gilt)
   const {du,dv}=nozzle
   const pipe=(a,b,r,s,metal)=>shoot(u+a*du,v+a*dv,z+nozzle.z,
     (b-a)*du,(b-a)*dv,0,r,s,metal,16)
   pipe(0,.94,.075,.066,copper)
   pipe(.69,.985,.093,.091,gilt)
   pipe(.985,1,.059,.059,teal)
 }
 // Axial arcade with tapered shafts, moulded capitals and individual
 // wedge stones. The soffits and keystones cast real shadows on the walk.
 function arcade(across,fixed,start,end,bays,skipEnds=false){
   const pitch=(end-start)/bays,z=floorHeight
   const point=(t,d,h)=>across?[t,fixed+d,z+h]:[fixed+d,t,z+h]
   const block=(t,d,h,w,b,r,c,cap=c)=>brick(...point(t,d,h),across?w:b,across?b:w,r,c,.018,cap)
   const spring=1.84,outer=pitch*.5,inner=outer-.248
   // Running-bond terracotta wall behind the open arches.
   const wall=end-start
   block((start+end)/2,-.22,0,wall,.23,1.31,0x955c4c)
   for(let row=0;row<4;row++){
     const width=pitch/3
     for(let k=0;k<bays*3+1;k++){
       const left=start+(k-(row%2)*.5)*width
       const a=Math.max(start,left),b=Math.min(end,left+width)
       if(b-a<.1)continue
       block((a+b)/2,-.14,.035+row*.32,b-a-.012,.245,.314,
         pick([0xbc745d,0xd08b6b,0xb87860,0xcb8261]))
     }
   }
   block((start+end)/2,-.18,1.31,wall,.44,.115,0xae6040,0xe8ad79)
   for(let i=0;i<=bays;i++){
     const t=start+i*pitch
     if(!skipEnds||i>0&&i<bays){
       block(t,0,0,.64,.64,.125,rock,ivory)
       block(t,0,.12,.53,.53,.24,stone)
       turn(...point(t,0,.35),16,[[0,.29],[.066,.29,ivory],[.11,.238,rock],[.158,.222,stone],
         [.2,.197,ivory],[1.18,.158,0xe1c69e],[1.23,.187,rock],[1.27,.18,ivory],
         [1.32,.218,stone],[1.35,.235,brass],[1.39,.253,ivory]])
       block(t,0,1.74,.59,.58,.103,stone,ivory)
     }
     if(i===bays)break
     const center=t+outer
     for(let j=0;j<13;j++){
       const a=j*Math.PI/13,b=(j+1)*Math.PI/13
       const key=j===6,depth=key?.263:.193
       const corner=(q,r,d)=>point(center+Math.cos(q)*r,d,
         spring+Math.sin(q)*r*(1-.25*Math.abs(Math.cos(q))))
       const face=d=>[corner(a,inner-(key?.065:0),d),corner(b,inner-(key?.065:0),d),
         corner(b,outer,d),corner(a,outer,d)]
       const front=face(depth),back=face(-depth)
       const color=key?0xd99361:j%2?0xe5caa7:0xefdaba
       join(front,back,rock)
       lid(front,color);lid(back,color)
       // Recess the masonry behind the arch so the crown breaks the skyline.
       for(const d of [-.14,.14]){
         const l=corner(a,outer,d),r=corner(b,outer,d)
         const top=z+spring+.63
         quad(l,r,[r[0],r[1],Math.max(top,r[2])],[l[0],l[1],Math.max(top,l[2])],0xc7a888)
       }
       const p=corner(a,inner+.05,depth+.008),q=corner(b,inner+.05,depth+.008)
       shoot(...p,...q.map((v,k)=>v-p[k]),.018,.018,ivory,5)
     }
     for(const s of [-1,1]){
       block(center+s*outer*.86,0,spring+.62,.30*outer,.43,.105,stone,ivory)
     }
   }
 }
 function colonnades(){
   const rear=-plan.margin,elbow=-3.22
   const bays=Math.round((-13-rear)/2.25)
   for(const across of [false,true]){
     // Short returns frame both bridge entrances without a wall across the deck.
     arcade(across,-8,elbow,-.82,1)
     arcade(across,-8,5.82,8.15,1)
     arcade(across,elbow,-8,elbow,2,true)
     arcade(across,rear,-9,14,10)
     arcade(across,-9,rear,-13,bays)
     arcade(across,-9,18,5-rear,bays)
   }
   const end=elbow
   brick(end,end,floorHeight,.59,.59,1.83,stone,.03,ivory)
   brick(end,end,floorHeight+1.73,.69,.69,.13,rock,.02,ivory)
 }
 // Two stone vaults support each deck. Side courses and brass-capped
 // piers are outside the usable span, leaving all six lanes open.
 function causeway(across,start){
   const point=(t,d,z)=>across?[start+t,d,z]:[d,start+t,z]
   const block=(t,d,z,w,b,h,c,top=c)=>brick(...point(t,d,z),across?w:b,across?b:w,h,c,.012,top)
   for(const edge of [-.5,5.5]){
     for(const bay of [1,3])for(let i=0;i<9;i++){
       const face=(d,k)=>{
         const a=k*Math.PI/9
         return [point(bay+.92*Math.cos(a),d,.355*Math.sin(a)),point(bay+.92*Math.cos(a),d,.423)]
       }
       const [p,q]=face(edge-.08,i),[s,t]=face(edge-.08,i+1)
       const [u,v]=face(edge+.08,i),[w,h]=face(edge+.08,i+1)
       const c=i===4?0xcd8052:i%2?rock:stone
       quad(p,q,t,s,c);quad(u,v,h,w,c);quad(p,u,w,s,rock)
     }
     block(2,edge,.42,4,.19,.16,0xae6b49,stone)
     block(2,edge,.58,4,.135,.055,brass,ivory)
     for(const t of [0,2,4]){
       block(t,edge,0,.26,.27,.7,rock,stone)
       block(t,edge,.7,.32,.32,.095,stone,ivory)
       turn(...point(t,edge,.795),8,[[0,.117],[.072,.103,teal],[.108,.066,gilt]])
     }
   }
 }
 function curb(x,y,z,a,b){
   const strip=(offset,d,h,r,base,top)=>brick(x+a*offset,y+b*offset,z+h,
     a?d:1,b?d:1,r,base,.012,top)
   strip(.434,.132,0,.255,0xba754f,rock)
   strip(.428,.145,.04,.045,0x975638,0xd99664)
   strip(.432,.173,.206,.096,0xc0724b,0xe7a369)
   for(const s of [-.34,0,.34]){
     const u=x+a*.36+b*s,v=y+b*.36+a*s
     brick(u,v,z+.113,a?.024:.13,b?.024:.13,.05,0xe6b77c,.008)
   }
 }
 function mosaic(x,y,z){
   // Two nested borders of green and ochre tesserae set flush in stone.
   for(const s of [-1,1]){
     brick(x+s*.435,y,z,.057,.92,.007,teal,.002)
     brick(x,y+s*.435,z,.82,.057,.007,teal,.002)
     for(let i=-2;i<=2;i++){
       const color=i%2?0xc1784e:0xdaa552
       brick(x+s*.352,y+i*.147,z,.064,.126,.012,color,.003)
       brick(x+i*.147,y+s*.352,z,.126,.064,.012,color,.003)
     }
   }
   turn(x,y,z+.002,8,[[0,.265],[.012,.265,brass],[.013,.219,teal]])
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4
     const p=(r,b)=>[x+r*Math.cos(b),y+r*Math.sin(b),z+.019]
     quad(p(.027,a),p(.107,a-.37),p(.208,a),p(.107,a+.37),i%2?ivory:0xe9ad53)
   }
 }
 function reflectionPond(){
   const center=[2.5,2.5,pondLevel]
   const edge=(a,p,h)=>[...pondPoint(a,p),pondLevel+h]
   for(let i=0;i<80;i++){
     const a=i*Math.PI/40,b=(i+1)*Math.PI/40
     tri(center,edge(a,.045,0),edge(b,.045,0),0x83bdb6)
   }
   // Asymmetric slate and travertine blocks, individually tilted and
   // chamfered. Their inner faces overlap the waterline.
   for(let i=0;i<42;i++){
     const a=i*Math.PI/21,b=(i+1)*Math.PI/21
     const color=pick([0xd8c49e,0xccb896,0xe8d7be,0x98a69e,0x8d9b9d,0xc8c8af])
     const h=.118+rand()*.165,start=-.105+rand()*.082,end=.23+rand()*.17
     const belt=(d,height)=>[
       edge(a+.019,start+d,height),edge(b-.023,start+d,height),
       edge(b-.003,start+.072+d,height),edge(b-.004,end-.064-d,height),
       edge(b-.024,end-d,height),edge(a+.025,end-d,height),
       edge(a+.003,end-.073-d,height),edge(a+.004,start+.06+d,height)]
     const foot=belt(0,-.034),lip=belt(0,h-.062),cap=belt(.038,h)
     cap[2][2]-=.016;cap[3][2]-=.028
     join(foot,lip,0x788883);join(lip,cap,color);lid(cap,color)
   }
   // Stagger the stepping stones across the shallow southern edge.
   for(const [a,b,r] of [[1.34,4.19,.24],[1.91,4.02,.29],[2.47,3.58,.31],[3.12,3.42,.28],[3.66,3.04,.29],[4.27,2.75,.27],[4.87,2.66,.24]]){
     turn(a,b,pondLevel,9,[[0,r],[.07,r,0x6e9288],[.116,r*.91,rock],[.13,r*.79,stone]])
   }
   const [fu,fv]=pondPoint(2.45,.10)
   fountain(fu-nozzle.u,fv-nozzle.v,pondLevel+.13)
 }
 function planter(x,y,z,type,{clay,rim,base}){
   if(type===0){
     const staves=[clay,clay,base,clay]
     turn(x,y,z,16,[[0,.292],[.138,.354,staves],[.249,.36,staves],[.401,.323,staves],[.401,.282,rim],[.39,.281,loam]])
     for(const h of [.095,.261])turn(x,y,z+h,16,[[0,.355],[.013,.367,rim],[.053,.366,rim],[.062,.354,rim],[.062,.348,iron]])
   }else if(type===1){
     turn(x,y,z,6,[[0,.218],[.247,.398,clay],[.306,.405,rim],[.334,.39,rim],[.334,.334,rim],[.31,.319,loam]])
   }else if(type===2){
     turn(x,y,z,10,[[0,.317],[.05,.34,stone],[.101,.234,rock],[.145,.299,stone],[.184,.299,stone]])
     turn(x,y,z+.184,14,[[0,.182],[.036,.205,base],[.241,.292,clay],[.252,.337,base],[.345,.342,rim],[.37,.325,rim],[.37,.29,rim],[.336,.285,loam]])
   }else{
     brick(x,y,z,.787,.787,.19,clay,.016,loam)
     for(const s of [-1,1]){
       brick(x+s*.397,y,z,.073,.868,.224,rim)
       brick(x,y+s*.397,z,.72,.073,.224,rim)
     }
   }
   // The last lid is soil, so the barrel hoops never cover its opening.
   if(type!==3)lid(ring(x,y,z+potHeight[type]+.001,[.282,.319,.285][type],type===1?6:16,Math.PI/(type===1?6:16)),loam)
   for(let i=0;i<11;i++){
     const a=i*2.4,r=.06+rand()*.18
     shoot(x+Math.cos(a)*r,y+Math.sin(a)*r,z+potHeight[type],0,0,.025,.031,.01,i%2?loam:soil,5)
   }
 }
 // One transparent sheet contains the four vessel profiles in every
 // glaze. A move changes only the sprite position, never the ground mesh.
 if(plan.vessels){
   for(let type=0;type<4;type++)glazes.forEach((glaze,g)=>{
     const sideways=(64+128*g-plan.cx)/(2*X)
     const forward=(80+112*type-plan.cy+.1*Z)/(2*Y)
     planter(forward+sideways,forward-sideways,.1,type,glaze)
   })
   return mesh
 }
 const water=waterline(plan,channelLevel)
 lid(water,0x78aca2)
 // Broken limestone courses over darker slate. Offset the faults between
 // tiers and let the bottom break into irregular hanging wedges.
 const rim=waterline(plan,0),faults=[]
 for(let i=0;i<rim.length;i++){
   const [x,y]=rim[i],[u,v]=rim[(i+1)%rim.length]
   const count=16+Math.floor(rand()*6)
   for(let j=0;j<count;j++){
     const t=j?(j+rand()*.64-.32)/count:0
     faults.push([x+(u-x)*t-2.5,y+(v-y)*t-2.5,rand()])
   }
   if(i%2)quad(rim[i],rim[(i+1)%8],water[(i+1)%8],water[i],0xb67851)
 }
 let previous=faults.map(([x,y])=>[2.5+x,2.5+y,0])
 function stratum(radius,drop,jag,palette){
   const next=faults.map(([x,y,fault])=>{
     const s=radius+jag*(rand()-.5)*.018
     return [2.5+x*s+(rand()-.5)*jag*.23,2.5+y*s+(rand()-.5)*jag*.23,
       -drop-jag*(.68*fault+.32*rand()-.5)]
   })
   for(let i=0;i<next.length;i++){
     const j=(i+1)%next.length,color=pick(palette)
     tri(previous[i],previous[j],next[j],color)
     tri(previous[i],next[j],next[i],rand()<.42?pick(palette):color)
   }
   previous=next
 }
 stratum(1.002,.38,.18,[0xe0c7a4,0xcba784,0xd8b991])
 stratum(.993,.84,.4,[0x92684f,0x82563d,0xb67851])
 stratum(.989,2.15,1,[0xc2a887,0xa8907b,0xb3977a])
 stratum(.963,3.42,1.2,[0x76675b,0x927d71,0x917363])
 stratum(.948,4.98,1.55,[0x938676,0xa8907b,0x766f68])
 stratum(.892,7.18,2.05,[0x766f68,0x61616a,0x656370])
 stratum(.78,10.56,2.15,[0x525160,0x534957,0x61616a])
 for(let i=0;i<previous.length;i++){
   const j=(i+1)%previous.length,[x,y,z]=previous[i],[u,v,w]=previous[j]
   const point=[.49*(x+u)+.05,.49*(y+v)+.05,(z+w)/2-.54-rand()*1.25]
   tri(previous[i],previous[j],point,pick([0x534957,0x484556,0x61616a]))
 }
 // No parapet across an outlet. The curving sheets start flush with
 // the channel and fall away from the rock under gravity.
 for(let i=0;i<8;i+=2){
   let lip=[water[i],water[i+1]]
   for(let k=1;k<=16;k++){
     const row=[spillPoint(water,i,0,k/16),spillPoint(water,i,1,k/16)]
     quad(...lip,row[1],row[0],0x43baca)
     lip=row
   }
 }
 for(const {u:x,v:y,h:z,code} of plan.tiles){
   state=19937+(x+8)*7883+(y+8)*137
   if(code==='m'){
     const cap=0x599b5e
     brick(x,y,0,1,1,z-.066,0x82563d,.012,loam)
     brick(x,y,z-.067,1,1,.067,0x547b53,0,cap)
     for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]]){
       if(plan.rows.get(y+b)?.get(x+a)?.code!=='m')curb(x,y,z,a,b)
     }
   }else{
     if(code!=='b')brick(x,y,0,1,1,z-.115,0xb67851,.016,rock)
     const paver=pick([0xe0c7a4,0xe8d7c0,0xe7d4be,0xdcc5a7,0xe9d2b3])
     if(code==='p'&&(x+y)%3===0){
       const across=!!(x&1)
       for(const s of [-1,1])brick(x+(across?s*.25:0),y+(across?0:s*.25),z-.116,
         across?.495:.994,across?.994:.495,.116,rock,.013,s<0?paver:stone)
     }else brick(x,y,z-.116,.994,.994,.116,rock,.015,paver)
     if(code==='b'){
       const along=x<0||x>5
       const side=along?y:x
       if(side===0||side===5){
         const d=side===0?-.26:.26
         brick(x+(along?0:d),y+(along?d:0),z,along?1:.083,along?.083:1,.012,teal,.003)
       }
     }
     const border=Math.abs(x-2.5)===7.5||Math.abs(y-2.5)===7.5
     const approach=x===2||x===3||y===2||y===3
     if(code==='p'&&(approach||border&&Math.max(Math.abs(x-2.5),Math.abs(y-2.5))>16)&&
       pondDistance(x,y)>1.4&&(x+y)%4===0)mosaic(x,y,z)
   }
   if(code==='l'||code==='L')lamp(x,y,z,code==='l')
   else if(code==='r')inlay(x,y,z)
   else if(code==='o')orrery(x,y,z)
   else if(code==='t')turbine(x,y,z)
   else if(code==='v')solarVane(x,y,z)
   else if(code==='h')chimes(x,y,z)
 }
 for(const across of [false,true]){
   causeway(across,-12.5)
   causeway(across,13.5)
 }
 colonnades()
 reflectionPond()
 return mesh
}

// Orthographic height buffers from the sun and the viewer. No camera or
// weather changes invalidate these surfaces.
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
 glass:[0xffdaa0],
 stone:[0xebd9b9,0xc7b69d,0xe0c7a4,0xe8d7c0,0xe7d4be,0xdcc5a7,0xe9d2b3,0xd8b991,0xe4cfaf,0xecd7ad,0xcba784,0xefdaba,0xe5caa7,0xe1c69e],
 soil:[0x684231,0xad6742,0x4e3226,0x8b5036,0x92684f,0x82563d,0xba754f,0xb67851,0xbc745d,0xd08b6b,0xb87860,0xcb8261],
 turf:[0x599b5e],
 ceramic:[0x558d82,0x78ac95,0x9cc6aa,0x94bea5,0xa7c9af,0x32847c,0x21575b],
 wood:[0x985631,0xd38a40,0xe7ad57,0xedb457,0xa96131,0xbf7c41,0x975334,0xb26a38],
 water:[0x83bdb6],
 channel:[0x78aca2],
 cascade:[0x43baca],
 cliff:[0xc2a887,0xa8907b,0xb3977a,0x76675b,0x927d71,0x917363,0x938676,
   0x766f68,0x61616a,0x656370,0x525160,0x534957,0x484556]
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
   const band=brush(4*x,19*y+wash*2),pores=brush(56*x,72*y)
   const vein=Math.max(0,1-Math.abs(brush(7*x+wash,14*y)) * 9)
   return wash*17+band*9+pores*6-(pores>.58?19:0)-vein*8
 }
 if(kind==='cliff'){
   const cut=brush(.85*(x-y),z*3.1+.32*wash)
   return wash*14+cut*28+brush(14*x,23*y)*9+brush(62*u,45*z)*6
 }
 if(kind==='turf'){
   const nap=brush(51*x+wash,27*y)
   return wash*19+brush(.8*x,1.4*y)*14+brush(12*x,12*y)*10+nap*14+brush(82*x,66*y)*5
 }
 if(kind==='soil')return wash*14+brush(21*x,25*y)*18+brush(59*x,77*y)*8
 if(kind==='wood')return wash*6+brush(4*x,65*y+wash*2)*11
 if(kind==='ceramic')
   return wash*8+brush(32*(x-y),9*z+5*y)*5+brush(x*41,y*31)*3
 return wash*4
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

function clayImage(plan,night,scale,region,low,cache={}){
 const {n}=plan
 const {x=0,y=0,width,height}=region||plan
 const cx=plan.cx-x,cy=plan.cy-y
 const w=Math.ceil(width*scale),h=Math.ceil(height*scale)
 const stride=Math.ceil(plan.width*scale),origin=Math.round(y*scale)*stride+Math.round(x*scale)
 const area=w*h
 if(!cache.depth||cache.depth.length<area){
   cache.pixels=new Uint8ClampedArray(area*4)
   cache.depth=new Float32Array(area)
   cache.ids=new Uint32Array(area)
 }
 const pixels=cache.pixels.subarray(0,area*4).fill(0)
 const depth=cache.depth.subarray(0,area).fill(-Infinity),ids=cache.ids
 const pad=plan.vessels?6:plan.margin+3
 const spanTiles=n+2*pad
 const res=Math.min(130,Math.round((low?1120:1800)/spanTiles)),span=res*spanTiles
 const sun=night?null:(cache.sun??=new Float32Array(span*span).fill(-Infinity))
 preparePigment()
 const sunX=1.18,sunY=.32
 const beamOffset=Math.ceil(height*sunSlope)
 const beams=night||plan.vessels?null:Float32Array.from({length:Math.ceil(width)+beamOffset+2},
   (_,i)=>shaft(i-beamOffset-cx,-cy))
 // Project once. Retain compact typed coordinates instead of hundreds
 // of thousands of nested vertex arrays for subsequent camera patches.
 if(!cache.points){
   const mesh=sculpture(plan)
   const points=cache.points=new Float32Array(mesh.length*9)
   const faces=cache.faces=new Float32Array(mesh.length*7)
   const types=cache.types=new Array(mesh.length)
   for(let id=0;id<mesh.length;id++){
     const [[x,y,z],[u,v,r],[a,b,c],color]=mesh[id]
     const A=(v-y)*(c-z)-(r-z)*(b-y),B=(r-z)*(a-x)-(u-x)*(c-z),C=(u-x)*(b-y)-(v-y)*(a-x)
     const len=Math.hypot(A,B,C)
     if(len<1e-8)continue
     const sign=A+B+C*2*Y/Z<0?-1:1
     const nx=A*sign/len,ny=B*sign/len,nz=C*sign/len
     const j=id*9
     points[j]=(x-y)*X;points[j+1]=(x+y)*Y-z*Z;points[j+2]=z
     points[j+3]=(u-v)*X;points[j+4]=(u+v)*Y-r*Z;points[j+5]=r
     points[j+6]=(a-b)*X;points[j+7]=(a+b)*Y-c*Z;points[j+8]=c
     const k=id*7
     faces[k]=nx;faces[k+1]=ny;faces[k+2]=nz
     faces[k+3]=color>>16;faces[k+4]=(color>>8)&255;faces[k+5]=color&255
     faces[k+6]=Math.max(0,(-sunX*nx-sunY*ny+nz)/Math.hypot(sunX,sunY,1))
     types[id]=material.get(color)
     if(!night&&Math.max(z,r,c)>=0)triangle(sun,span,null,0,
       (x+sunX*z+pad)*res,(y+sunY*z+pad)*res,z,
       (u+sunX*r+pad)*res,(v+sunY*r+pad)*res,r,
       (a+sunX*c+pad)*res,(b+sunY*c+pad)*res,c)
   }
 }
 const {points,faces,types}=cache
 for(let j=0;j<points.length;j+=9){
   const ax=points[j]+cx,bx=points[j+3]+cx,dx=points[j+6]+cx
   if(Math.max(ax,bx,dx)<0||Math.min(ax,bx,dx)>width)continue
   const ay=points[j+1]+cy,by=points[j+4]+cy,dy=points[j+7]+cy
   if(Math.max(ay,by,dy)<0||Math.min(ay,by,dy)>height)continue
   triangle(depth,w,ids,j/9,ax*scale,ay*scale,points[j+2],
     bx*scale,by*scale,points[j+5],dx*scale,dy*scale,points[j+8])
 }
 const samples=[]
 for(let i=0;i<(low?6:12);i++){
   const radius=(i%2?6:18)*scale,dx=Math.round(Math.cos(i*2.4)*radius),dy=Math.round(Math.sin(i*2.4)*radius)
   const u=dx/(2*X*scale),v=dy/(2*Y*scale)
   samples.push([dx+dy*w,v+u,v-u])
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const index=j*w+i,z=depth[index]
   if(z===-Infinity)continue
   const k=ids[index]*7,nx=faces[k],ny=faces[k+1],nz=faces[k+2]
   const side=(i/scale-cx)/(2*X),forward=(j/scale-cy+z*Z)/(2*Y)
   const u=forward+side,v=forward-side
   // Creases, contact shadows and the soft occlusion under overhangs.
   let ao=0
   for(let s=0;s<samples.length;s++){
     const sample=samples[s],near=depth[index+sample[0]]
     if(!(near>-Infinity))continue
     const dz=near-z,du=sample[1]+dz*Z/(2*Y),dv=sample[2]+dz*Z/(2*Y)
     const d2=du*du+dv*dv+dz*dz
     const dot=du*nx+dv*ny+dz*nz
     if(dot>.002&&d2<.56)ao+=dot/(Math.sqrt(d2)*(1+10*d2))
   }
   const kind=types[ids[index]],ceramic=kind==='ceramic'
   const ambient=Math.max(.45,1-(ceramic?.055:.1)*ao*(low?2:1))
   const paint=patina(kind,u,v,z)
   const redBase=faces[k+3]+paint,greenBase=faces[k+4]+paint*.88,blueBase=faces[k+5]+paint*.66
   const facing=Math.max(0,1-(nx+ny+nz*2*Y/Z)*.558)
   const edge=facing*facing*(ceramic?1:.42)
   let red,green,blue,lit=0
   if(night){
     // Low, warm sky bounce on the courtyard stone. Local amber pools
     // stay independent so switching a lantern never rebakes the masonry.
     const moon=(.36+.103*nz+.098*nx-.037*ny)*ambient
     const bounce=plan.vessels?0:(kind==='stone'?1:.45)*(.44+.56*nz)*ambient
     red=redBase*moon*.77+11+edge*14+27*bounce
     green=greenBase*moon*.95+12+edge*29+9*bounce
     blue=blueBase*moon*1.14+23+edge*45+9*moon
   }else{
     const offset=Math.floor((v+sunY*z+pad)*res)*span+Math.floor((u+sunX*z+pad)*res)
     const bias=z+.029
     // A small central kernel keeps contacts crisp. Distant casters
     // get a wider penumbra on the walks and lawns.
     let shadow=0
     if(z<0)shadow=8
     else{
       const spread=sun[offset]-z>.25?3:1
       for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
         if(sun[offset+(a*span+b)*spread]>bias)shadow++
       }
     }
     const direct=faces[k+6]*(1-shadow*.103)
     const beam=plan.vessels?.15:beams[Math.round((i-sunSlope*j)/scale+beamOffset)]
     lit=Math.min(1,direct*(.93+.22*beam))
     const cool=(1-lit)*ambient
     const key=(ceramic?.29:.545)*lit*ambient
     const fill=(ceramic?.656:.385+.074*nz+.07*ny)*ambient
     const rim=edge*(.18+direct)*55
     const haze=beam*(.34+.66*ambient)
     red=redBase*(fill+key*1.18)+18+rim+61*haze
     green=greenBase*(fill+key*1.04)+17+rim*.88+44*haze+3*cool
     blue=blueBase*(fill+key*.59)+16+rim*.53+6*haze+28*cool
     if(ceramic){
       red-=cool*11;green+=lit*8;blue+=cool*5
     }
     // Soft compression retains the brushwork on pale, sun-facing limestone.
     if(red>234)red=234+21*(red-234)/(red-213)
     if(green>231)green=231+24*(green-231)/(green-207)
   }
   let alpha=255
   if(kind==='cascade'){
     const fall=Math.max(0,(channelLevel-z)/9)
     const across=(u-2.5)*(v-2.5)<0?u+v:u-v
     const spray=brush(across*18,z*3)
     const ribbon=brush(across*1.45,z*.09)+.44*brush(across*10,z*.23)
     const crest=Math.max(0,1-fall*18+spray*.35)
     const mist=Math.min(1,Math.max(0,fall*2.6-1-ribbon*.32-brush(across*.46,.8)*.5))
     const white=Math.min(1,crest*.79+mist*.85+Math.max(0,ribbon*.53+spray*.15))
     const light=night?.55:1
     red=(32+white*213+spray*8)*light
     green=(163+ribbon*21+white*91+spray*10)*light
     blue=(187+ribbon*13+white*67+spray*10)*light+(night?23:0)
     alpha=255*(1-mist*mist)
   }else if(kind==='water'||kind==='channel'){
     const warp=brush(9*u+z*3,9*v-z*5)
     let distance,shallows=1
     if(kind==='channel'){
       // Fold the four identical banks onto one pair of axes. Shade the
       // shallows beside the sanctuary, the outer courts and bridge piers.
       const a=Math.abs(u-2.5),b=Math.abs(v-2.5)
       const near=Math.min(a,b),far=Math.max(a,b)
       distance=Math.max(0,Math.min(Math.max(near-6,far-11),Math.max(near-12,15-far),
         near-3,(plan.margin+15-a-b)*.707))
       shallows=Math.max(0,1-distance*.52+warp*.07)
     }else distance=Math.max(0,-pondDistance(u,v))
     const shore=Math.max(0,1-distance*6+warp*.16)
     const reflection=brush(2*(u-v)+warp*.25,1.5*(u+v))
     const wave=brush(21*(u+v)+warp,3*(u-v)+12*z)*.36+reflection*.86
     const glint=Math.max(0,wave-.28)*44
     const depthLight=(night?.56:.91+.13*lit)*(.8+.2*ambient)
     const foam=shore*shore*82+glint
     red=(37+foam+22*wave)*depthLight
     green=(184+foam*.59+20*wave+9*warp)*depthLight
     blue=(224+foam*.39+19*wave+12*warp)*depthLight+(night?16:0)
     if(kind==='channel'){
       const caustic=Math.max(0,1-Math.abs(brush(3*u+reflection,4*v+warp*.35))*8)
       const light=(night?.45:.54+.75*lit)*ambient
       const sunfleck=(caustic*17+glint*.65+shallows*15)*light
       red=red*.58+sunfleck
       green=green*(night?.71:.81)+sunfleck*.9+shallows*22*light
       blue=blue*(night?.74:.84)+sunfleck*.67-shallows*12*light
       const lip=plan.margin+15-Math.abs(u-2.5)-Math.abs(v-2.5)
       const froth=Math.max(0,.96-lip*2.45+.23*warp)*light
       red+=froth*160;green+=froth*79;blue+=froth*73
     }
   }
   const p=index*4,grain=((Math.imul(origin+j*stride+i,0x9e3779b1)>>>28)-7.5)*.19
   pixels[p]=red+grain;pixels[p+1]=green+grain;pixels[p+2]=blue+grain;pixels[p+3]=alpha
 }
 // Sample only unobstructed water. Waves never cover the rim, fountain
 // or the stepping stones, and rain rings share the same silhouette.
 const masks=cache.masks??=plan.pools?.map(()=>new Uint8ClampedArray(pondWidth*pondHeight*4))
 plan.pools?.forEach(([px,py],m)=>{
   const dx=px-x-pondWidth/2,dy=py-y-pondHeight/2
   const x0=Math.max(0,Math.ceil(-dx-.5)),x1=Math.min(pondWidth,Math.ceil(width-dx-.5))
   const y0=Math.max(0,Math.ceil(-dy-.5)),y1=Math.min(pondHeight,Math.ceil(height-dy-.5))
   for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
     const k=Math.floor((dy+j+.5)*scale)*w+Math.floor((dx+i+.5)*scale)
     if(depth[k]>=0&&types[ids[k]]==='water')masks[m][4*(j*pondWidth+i)+3]=255
   }
 })
 return {pixels,w,h,masks}
}

// Split large caches into physical pixel rectangles. An apron keeps
// occlusion continuous and a two-pixel overlap hides compositor seams.
// Mesh, sun map and scratch buffers are shared by the whole exposure.
function bake({plan,night,scale,low,region,vessels},state={}){
 const key=[plan.width,plan.height,plan.margin,night,low].join('/')
 if(state.key!==key){
   state.key=key
   state.cache={}
 }
 const cache=state.cache
 // Mask buffers are transferred to the UI and cannot be reused.
 cache.masks=undefined
 const w=Math.ceil(region.width*scale),h=Math.ceil(region.height*scale)
 const image={w,h,parts:[]}
 const apron=Math.ceil(19*scale)
 const step=low?768:1024
 const bitmap=typeof OffscreenCanvas!=='undefined'&&OffscreenCanvas.prototype.transferToImageBitmap
 for(let top=0;top<h;top+=step)for(let left=0;left<w;left+=step){
   const width=Math.min(step+2,w-left),height=Math.min(step+2,h-top)
   const x=region.x+(left-apron)/scale,y=region.y+(top-apron)/scale
   const part=clayImage(plan,night,scale,{x,y,width:(width+2*apron)/scale,height:(height+2*apron)/scale},low,cache)
   const tile={left,top,w:width,h:height}
   if(bitmap){
     const canvas=new OffscreenCanvas(width,height)
     paintLayer(canvas,ctx=>ctx.putImageData(new ImageData(part.pixels,part.w,part.h),-apron,-apron))
     tile.bitmap=canvas.transferToImageBitmap()
   }else{
     tile.pixels=new Uint8ClampedArray(width*height*4)
     for(let j=0;j<height;j++){
       const offset=((j+apron)*part.w+apron)*4
       tile.pixels.set(part.pixels.subarray(offset,offset+4*width),j*width*4)
     }
   }
   image.parts.push(tile)
 }
 image.masks=cache.masks
 if(vessels){
   image.sheet=clayImage({n:10,width:512,height:448,cx:256,cy:-128,
     vessels:true},false,vessels,null,low)
 }
 return image
}
// All canvas passes, including the worker and the pot atlas, start at
// full opacity. A light wash must never carry into the next sprite.
function paintLayer(canvas,draw){
 const ctx=canvas.getContext('2d')
 // Smoothing belongs to the backing store and resets on every resize.
 // Keep it as the baseline when the temporary paint state is restored.
 ctx.imageSmoothingEnabled=true
 ctx.imageSmoothingQuality='high'
 ctx.globalAlpha=1
 ctx.save()
 try{
   ctx.globalCompositeOperation='source-over'
   draw(ctx)
 }finally{
   ctx.restore()
 }
}
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope&&self.name==='skillgrid-garden'){
 const state={}
 self.onmessage=({data})=>{
   const result=bake(data,state)
   const buffers=(result.masks||[]).map(m=>m.buffer)
   for(const part of result.parts)buffers.push(part.bitmap||part.pixels.buffer)
   if(result.sheet)buffers.push(result.sheet.pixels.buffer)
   self.postMessage(result,buffers)
 }
}

// Bake the penumbra at low resolution instead of filtering a world-sized layer.
function groundShadow(plan){
 const canvas=document.createElement('canvas')
 const {left,top}=plan.bounds
 canvas.width=Math.ceil(plan.width/3)
 canvas.height=Math.ceil(plan.height/3)
 paintLayer(canvas,ctx=>{
   ctx.scale(1/3,1/3)
   ctx.translate(-left,-top)
   ctx.translate(plan.home.x,plan.bounds.bottom-184)
   ctx.scale(plan.width*.43,180)
   const penumbra=ctx.createRadialGradient(0,0,0,0,0,1)
   penumbra.addColorStop(0,'#241d25')
   penumbra.addColorStop(.6,'#34222d85')
   penumbra.addColorStop(1,'#452b3000')
   ctx.fillStyle=penumbra
   ctx.fillRect(-1,-1,2,2)
 })
 return 'url("'+canvas.toDataURL()+'")'
}
let footprint
export function renderGarden(bed,plan,quality,enter,preference,scope){
 const layer=bed.querySelector('.garden-ground')
 const sheet=bed.parentElement.querySelector('.zen-rain')
 const host=bed.closest('.conservatory')||bed.parentElement
 const low=quality==='low'||!!navigator.connection?.saveData
 let density=1,overviewScale=1,spriteScale=0
 const {left,top}=plan.bounds
 const region={x:left,y:top,width:plan.width,height:plan.height}
 const shadow=layer.querySelector('.garden-shadow')
 const layoutKey=[plan.width,plan.height,plan.margin,plan.tiles.length].join('/')
 if(footprint?.key!==layoutKey)footprint={key:layoutKey,image:groundShadow(plan)}
 Object.assign(shadow.style,{backgroundImage:footprint.image,left:left+'px',top:top+'px'})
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
 // Bake for the actual artboard magnification. Phone layouts often reach
 // their maximum zoom before the terrain even reaches its native size.
 function resolution(peak,opening){
   const dpr=Math.min(window.devicePixelRatio||1,2)
   density=preference==='auto'?low?1.25:Math.max(1.25,dpr):preference==='low'?1:dpr
   // Even during a fast pan there is at least one source pixel per CSS
   // pixel. Only the visible region needs the extra device pixels.
   // Budget the overview in physical pixels at its displayed size. A
   // full 2x backing store for all four wings would exceed 400 MB.
   const maxOverview=Math.sqrt((low?3600000:7000000)/(plan.width*plan.height))
   overviewScale=Math.min(maxOverview,Math.max(.25,Math.ceil(opening*density*8)/8))
   const scale=Math.ceil(density*Math.max(1,peak))
   if(spriteScale!==scale){
     spriteScale=scale
     layer.style.setProperty('--beacon',lampTexture(scale))
     layer.style.setProperty('--waves',waveTexture(scale))
   }
   if(currentSurface&&!active)refresh()
 }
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

 // Cache the overview independently of the camera. Beyond native size,
 // shade only the visible area at the higher sample rate, with an apron
 // for smooth pans and edge shading. Keep one detail surface at a time.
 const surfaces=new Map(),padded={},fallback={}
 const geometry={n:plan.n,margin:plan.margin,cx:plan.cx,cy:plan.cy,width:plan.width,height:plan.height,
   tiles:plan.tiles,rows:plan.rows}
 let worker,disposed=false,active,timer,atlasURL,currentSurface,patch
 let view,zoom,targetSize,atlasScale=0
 const tier=new MutationObserver(()=>{
   if(document.documentElement.dataset.quality==='low')throttle()
 })
 tier.observe(document.documentElement,{attributes:true,attributeFilter:['data-quality']})
 if(low)throttle()
 function request(rect,scale,detail){
   const vessels=detail||atlasScale>=spriteScale?0:spriteScale
   const data={plan:detail?geometry:{...geometry,pools:plan.pools},night,low:paced,scale,
     region:rect,vessels}
   active={detail,night,rect,scale,vessels}
   if(worker)worker.postMessage(data)
   else timer=setTimeout(()=>finish(bake(data,fallback)),0)
 }
 function release(data){
   if(data.parts)for(const part of data.parts)part.bitmap?.close()
 }
 function surface(data){
   // Keep the individual canvas dimensions within mobile texture limits.
   if(data.parts&&(data.w>4096||data.h>4096||data.w*data.h>12000000)){
     const group=document.createElement('div')
     for(const part of data.parts){
       const tile=surface(part)
       Object.assign(tile.style,{position:'absolute',left:100*part.left/data.w+'%',top:100*part.top/data.h+'%',
         width:100*part.w/data.w+'%',height:100*part.h/data.h+'%'})
       group.append(tile)
     }
     return group
   }
   const canvas=document.createElement('canvas')
   canvas.width=data.w
   canvas.height=data.h
   paintLayer(canvas,ctx=>{
     for(const part of data.parts||[data]){
       const x=data.parts?part.left:0,y=data.parts?part.top:0
       if(part.bitmap){
         try{ctx.drawImage(part.bitmap,x,y)}finally{part.bitmap.close()}
       }else ctx.putImageData(new ImageData(part.pixels,part.w,part.h),x,y)
     }
   })
   return canvas
 }
 function align(canvas,rect){
   Object.assign(canvas.style,{left:rect.x+'px',top:rect.y+'px',width:rect.width+'px',height:rect.height+'px'})
 }
 function finish(data){
   if(disposed){release(data);return}
   const job=active
   active=null
   if(job.detail&&(night!==job.night||!needsDetail()||job.scale<zoom*density)){
     release(data)
     return refresh()
   }
   const canvas=surface(data)
   align(canvas,job.rect)
   if(job.detail){
     canvas.className='clay-detail'
     patch?.canvas.remove()
     patch={...job,canvas}
     currentSurface.canvas.after(canvas)
     refresh()
     return
   }
   const publish=()=>{
     if(disposed)return
     canvas.className='clay-terrain'
     if(data.w*data.h>4300000||navigator.deviceMemory<=2)surfaces.clear()
     surfaces.set(job.night,{canvas,masks:data.masks,night:job.night,scale:job.scale})
     refresh()
   }
   if(!data.sheet)return publish()
   const atlas=surface(data.sheet)
   active=job
   atlas.toBlob(blob=>{
     if(disposed)return
     active=null
     if(atlasURL)URL.revokeObjectURL(atlasURL)
     atlasScale=job.vessels
     atlasURL=blob?URL.createObjectURL(blob):atlas.toDataURL()
     bed.style.setProperty('--pot-sheet','url("'+atlasURL+'")')
     publish()
   })
 }
 function refresh(){
   if(disposed||active)return
   const next=surfaces.get(night)
   if(!next||next.scale<overviewScale||atlasScale<spriteScale)return request(region,overviewScale,false)
   if(next===currentSurface)return refine()
   if(!currentSurface){
     const mask=document.createElement('canvas')
     mask.width=pondWidth;mask.height=pondHeight
     layer.querySelectorAll('.basin-surface').forEach((surface,i)=>{
       paintLayer(mask,ctx=>ctx.putImageData(new ImageData(next.masks[i],mask.width,mask.height),0,0))
       surface.style.maskImage='url("'+mask.toDataURL()+'")'
     })
   }
   patch?.canvas.remove()
   patch=null
   layer.querySelector('.clay-terrain').replaceWith(next.canvas)
   currentSurface=next
   bed.setAttribute('data-ready','')
   if(view)refine()
 }
 function needsDetail(){
   return view&&currentSurface&&zoom*density>currentSurface.scale
 }
 function refine(){
   if(disposed||active||!needsDetail())return
   const scale=Math.min(spriteScale,Math.ceil(zoom*density*4)/4)
   const x=Math.max(left,Math.floor(view.left)),y=Math.max(top,Math.floor(view.top))
   const r=Math.min(plan.bounds.right,Math.ceil(view.right)),b=Math.min(plan.bounds.bottom,Math.ceil(view.bottom))
   if(r<=x||b<=y)return
   if(patch&&patch.scale>=scale){
     const rect=patch.rect
     if(rect.x<=x&&rect.y<=y&&rect.x+rect.width>=r&&rect.y+rect.height>=b)return
   }
   const x0=Math.max(left,x-96),y0=Math.max(top,y-96)
   const width=Math.min(plan.bounds.right,r+96)-x0,height=Math.min(plan.bounds.bottom,b+96)-y0
   request({x:x0,y:y0,width,height},scale,true)
 }
 try{
   worker=new Worker(new URL('./island-art.js',import.meta.url),{type:'module',name:'skillgrid-garden'})
   worker.onmessage=e=>finish(e.data)
   worker.onerror=e=>{
     e.preventDefault()
     worker.terminate()
     worker=null
     active=null
     refresh()
     if(currentSurface)refine()
   }
 }catch{}
 // Cache coordinates in garden space. No rectangle measurements or style
 // reads during a gesture. Offscreen subtrees keep their state and stop paint.
 const moving=Array.from(layer.querySelectorAll('.basin-surface,.sanctuary-part,.garden-firefly,.lantern-glow,.signal,.wind-streak,.toss-coin,.splash-wave'),el=>{
   const x=parseFloat(el.style.left),y=parseFloat(el.style.top)
   const lamp=el.matches('.lantern-glow'),fly=el.matches('.garden-firefly')
   const w=lamp?128:fly?84:parseFloat(el.style.width)/2||44
   const h=lamp?112:fly?58:parseFloat(el.style.height)/2||40
   el.setAttribute('data-culled','')
   return {el,left:x-w,right:x+w,top:y-h,bottom:y+h,hidden:true,seen:0}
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
   for(const item of moving)index(item)
   // A manually placed canopy can stand in front of a beacon. Keep just
   // the centre of that control reachable without blocking the whole pot.
   controls.forEach((button,i)=>{
     const [x,y]=plan.targets[i][2]
     button.classList.toggle('behind-plant',plan.plots.some(p=>
       Math.abs(p.x-x)<60&&p.y-y>-12&&p.y-y<136))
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
 orderPots()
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
 function dropAt(i,x,y){
   const cell=cells.get(Math.floor(y/ch))?.get(Math.floor(x/cw))
   let blocked=false
   drop.button=null
   if(cell)for(let k=cell.length-1;k>=0;k--){
     const item=cell[k]
     if(!item.button||item.i===i)continue
     const p=plan.plots[item.i]
     if(!overlapsPot(p,x,y,plan.plots[i].pot))continue
     if(Math.abs(x-p.x)<43*p.size&&y>p.y-99*p.size&&y<p.y-16*p.size&&canSwap(plan.plots,i,item.i)){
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
         if(!item.hidden)continue
         item.hidden=false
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
   // One worker job at a time. Completion reads the latest viewport,
   // so continuous panning never postpones detail until pointer-up.
   if(needsDetail())refine()
   else if(patch){patch.canvas.remove();patch=null}
   cull()
 }
 return {
   get paced(){return paced},
   throttle,
   replant(){orderPots();if(view)cull()},
   visiblePots,action,beacon,toggleAll,scatter,dropAt,
   light(dark){
     if(dark===night&&(active||currentSurface))return
     night=dark
     budget()
     illuminate()
     refresh()
   },
   detail,resolution,
   dispose(){
     disposed=true
     tier.disconnect()
     clearTimeout(paceTimer)
     host.removeEventListener('animationstart',started)
     climate.disconnect()
     clearTimeout(orbitTimer)
     worker?.terminate()
     clearTimeout(timer)
     if(atlasURL)URL.revokeObjectURL(atlasURL)
     for(const s of activeSparks)s.animation.cancel()
     activeSparks.clear()
     visiblePots.clear()
     surfaces.clear()
     fallback.cache=null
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
 grid-area:2/6;position:relative;display:grid;contain:size;width:100%;grid-template-rows:minmax(0,1fr) 43px;align-items:center;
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
