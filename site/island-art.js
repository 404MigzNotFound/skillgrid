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
const ink='#303842',cream='#fff2bf',mint='#6cf7bf',ice='#93f7ff',gold='#ffce48'
const pine='#287957',grass='#81c94e',blue='#387ec5',rose='#ed6971',lilac='#ba94ef'
const path=(d,fill,stroke='#331a314a',w=1.05)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const line=(d,color=ink,w=2.5)=>path(d,'none',color,w)
const oval=(x,y,a,b,fill,stroke='#321b293b',w=.94)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const dot=(x,y,r,color,edge='#38203536')=>oval(x,y,r,r,color,edge)
const box=(x,y,w,h,color,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const at=(x,y,art,a=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${art}</g>`
const layer=(name,art)=>`<g class="${name}">${art}</g>`
const motion=(type,art,delay=0)=>delay?
  `<g class="petal-${type}" style="animation-delay:calc(var(--phase) - ${delay}s)">${art}</g>`:
  layer('petal-'+type,art)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const mirror=art=>art+'<g transform="scale(-1 1)">'+art+'</g>'
const radial=(n,art,offset=0)=>repeat(n,i=>at(0,0,art,offset+360*i/n))
const leaf=(x,y,a,size,color=grass)=>at(x,y,
 path('M0 0C-13-6-14-23 2-35C1-27 21-18 0 0',color)+
 path('M0-2Q-3-16 2-33Q16-18 0-2','#15163539','none')+
 line('M0-1Q-4-15 1-28','#f4ffa28c',1.25)+line('M-8-17Q-7-22-3-26','#efffb883',2),a,size)
const spear=(x,y,a,size,color)=>at(x,y,path('M0 0Q-7-6-9-15L0-37 8-16Q7-7 0 0',color)+
 path('M0 0V-35L7-16Z','#3618513d','none')+line('M-6-16L-1-32','#fff4d8a5',1.5),a,size)
const shine=(x,y,r,color)=>dot(x,y,r,color)+dot(x-r*.26,y-r*.34,r*.3,'#fff','none')
const light=(x,y,r=4,color=mint)=>motion('light',shine(x,y,r,color),Math.abs(x)*.09)
const star=(x,y,s=1,color=gold)=>at(x,y,path('M0-10L3-3 9 0 3 3 0 10-3 3-9 0-3-3Z',color,'#fffbcb',1.3),0,s)
const coin=(x,y)=>shine(x,y,8,gold)+line(`M${x} ${y-4}v8`,'#b76c22',2.6)
const flower=(x,y,n,color,r=1)=>at(x,y,radial(n,oval(0,-9,5,8,color))+dot(0,0,6,gold),0,r)
const pixel=path('M-3-8H3V-3H8V3H3V8H-3V3H-8V-3H-3Z',gold)
const flame=path('M0 0Q-28-5-13-35L-9-22Q4-36-2-51Q20-38 13-21L20-29Q27-3 0 0','#ee6535')+
  path('M0-3Q-11-12 1-30Q1-23 9-20Q13-9 0-3',gold,'none')
const trunk=d=>line(d,'#793d2a',11)+line(d,'#b06435',8)+line(d,'#f2ac68',2.7)
const stems=d=>line(d,'#1a6349',6)+line(d,'#85c845',3)
const crown=path('M-14 0L-18-17-7-10 0-23 7-10 18-17 14 0Z',gold)+line('M-12-4H12','#fff4a5')+shine(0,-9,3,rose)
const shield=path('M0-16L17-10V1Q16 13 0 22Q-16 13-17 1V-10Z','#326076')+
  path('M0-12L12-7V3L0 16Z','#75b6bb','none')+line('M-8 2L-2 8 9-5',cream,3)
const lock=line('M-7-3V-10A7 7 0 0 1 7-10V-3',ink,5)+line('M-7-3V-10A7 7 0 0 1 7-10V-3',cream)+
  box(-12,-5,24,17,gold,4)+dot(0,2,2.5,ink)+line('M0 2V7')
const keyhole=path('M-3 0A6 6 0 1 1 3 0L6 8H-6Z','#303249')
const cloud=path('M-21 6C-37 2-32-14-20-13C-16-33 7-34 13-21Q27-24 26-12C43-6 32 8 21 7Z','#effbff')+
  path('M-27-2Q-18 4-10-3Q2 4 9-3Q21 2 29-4Q30 11-21 5Z','#a2dce9','none')
const halo=(x,y,w)=>oval(x,y,w,w*.28,'none',gold,3)
const heart=path('M0 0Q-28-19-13-28Q-4-32 0-24Q12-37 18-23Q20-14 0 0',mint)
const designs={
  welcome:()=>stems('M2-14Q-8-44 5-63C19-85 45-67 28-52Q21-49 22-57')+
    leaf(-3,-21,-63,1.31,'#37a344')+leaf(-1,-27,54,1.27,'#93d83a')+
    motion('bow',path('M5-39C-24-35-44-55-33-83Q-26-73-14-71Q8-66 5-39','#54bc35')+
      path('M1-42Q-30-40-33-78Q-5-72 1-42','#176d3d')+shine(-23,-65,8,'#e6f885')+
      shine(-10,-54,10,'#ffffb8')+line('M-31-60Q-26-45-6-42','#bbed4d',3))+
    motion('twinkle',star(29,-52,1.12)+star(17,-83,.55)),
  'badge-bolt':()=>mirror(leaf(0,-5,40,1.5))+motion('unfold',mirror(path('M0-11Q-33-24-28-64L0-43Z',lilac))+
    path('M0-20Q-34-48 0-74Q32-55 0-20','#8a65c0'))+
    motion('spark',path('M9-85L-13-49H0L-6-29 21-60H7Z',gold)),
  'badge-flame':()=>mirror(path('M0-5Q-45-5-40-44Q-16-41-13-27Q-17-47-31-58Q-1-58 0-26','#dd4439'))+
    motion('flame',at(0,-18,flame,0,1.4))+mirror(light(34,-56,3,gold)),
  'badge-map':()=>stems('M0-8V-46')+at(0,-49,radial(4,spear(0,0,0,1.12,rose))+radial(4,spear(0,0,0,.88,cream),45)+
    dot(0,0,18,'#347d89')+motion('compass',path('M0-25L6 0 0 22-6 0Z',gold)+dot(0,0,4,cream))),
  'badge-trophy':()=>trunk('M0-7Q-10-23 1-52M-4-28L-27-47M-5-26L26-51')+
    oval(0,-50,41,15,'#4884c7')+path('M-39-51L-28-73-14-60 2-87 25-51Z','#768793')+
    path('M-9-67L2-87 13-66 2-71-2-64Z','#fff')+oval(-23,-50,20,10,grass)+oval(21,-49,17,8,'#ecb85e')+
    path('M25-47V-61H18V-68H23V-78H29V-66H36V-58H30V-47Z',pine)+motion('drift',at(-23,-75,cloud,0,.46)),
  'speed-clock':()=>mirror(spear(0,-4,59,1.1,'#4baf9c'))+at(0,-46,
    radial(12,spear(0,0,0,1.03,'#91d566'))+dot(0,0,25,'#fff0b4')+radial(12,line('M0-20V-17',ink,3))+
    motion('tick',line('M0-16V0L12 6','#df6539',4))+dot(0,0,4,gold))+box(-7,-90,14,7,gold),

  'first-cyber':()=>leaf(-7,-19,-60,1.08,pine)+path('M0-5Q-48-14-18-64L4-81 30-42Q43-9 0-5','#355873')+
    path('M-24-43Q0-67 25-44L17-26H-17Z','#202a43')+motion('peek',at(0,-40,lock,0,.78)),
  'tier-cyber-0':()=>stems('M0-7L-3-47')+mirror(at(28,-24,shield,33,.82))+
    path('M-40-54Q-31-89 0-76Q41-80 39-48Q37-26 2-23Q-35-24-40-54','#19866b')+
    path('M-34-49Q0-78 33-51Q7-5-34-49','#551835')+
    oval(0,-38,16,7,'#da3866')+path('M-28-44L-22-54-14-36-7-47 0-34 9-46 14-36 24-49 28-43Q2-15-28-44',mint)+
    motion('snap',path('M-42-54L-31-80-23-73-7-88 2-80 19-86 24-75 34-78 42-53Q1-43-42-54','#2a9970')+
      mirror(path('M4-52L22-80 20-68 33-71 37-54Z','#274959')+line('M9-54L21-71 18-61 33-65',mint,1.6))+
      path('M-34-55L-25-43-20-55-11-40-4-54 4-41 11-55 20-42 28-54Z','#79ffd2')+
      line('M-35-54Q0-48 35-54','#b3ffe8',2)+at(0,-72,lock,0,1.04)),
  'tier-cyber-1':()=>path('M-5-8L-32-28-43-25-35-39-46-53-29-48-20-66-19-44-8-33 0-75 9-38 27-53 31-71 36-51 48-46 35-40 29-22Z','#338575')+
    [[-30,-41],[1,-68],[29,-43]].map(([x,y],i)=>at(x,y,motion('chime',flower(0,0,6,'#db6278',1.12)+dot(0,0,11,cream)+keyhole,i*.43))).join(''),
  'tier-cyber-2':()=>stems('M0-4Q21-81-22-62M2-36Q-35-68-33-44M3-30Q26-77 30-55')+
    leaf(1,-45,11,1.2,'#4b4999')+leaf(-6,-12,-70,1.1,pine)+
    [[-27,-47],[0,-66],[28,-39]].map(([x,y],i)=>at(x,y,dot(0,0,16,'#58358e')+oval(0,-1,12,8,'#8efdd4')+
      motion('scan',dot(0,-1,5,ink)+dot(2,-3,2,'white','none'),i*.6))).join(''),
  'tier-cyber-3':()=>trunk('M0-8Q20-32-9-56M9-32L30-51M2-29L-27-45')+
    oval(-23,-51,23,13,pine)+oval(23,-60,22,15,'#4b8965')+oval(-6,-74,29,14,grass)+
    at(-23,-46,shield,-27,.72)+at(25,-57,shield,23,.78)+motion('guard',at(0,-43,shield,0,1.2)),
  'master-cyber':()=>repeat(9,i=>spear(0,-10,i*16-64,1.05+i%2*.77,i%2?'#3f9b99':'#25556b'))+
    motion('flash',spear(0,-28,0,1.55,'#e84f61'))+mirror(spear(0,-9,40,1.16,'#77d6b1')),
  'boss-cyber':()=>mirror(line('M1-10Q49-28 23-78',gold,6)+repeat(5,i=>leaf(24+Math.sin(i*.8)*7,-25-11*i,i%2?45:-45,.71,i%2?gold:'#d48e3d')))+
    motion('hover',at(0,-51,shield,0,1.16)+at(0,-60,crown,0,.6)),

  'first-net':()=>mirror(leaf(0,-7,67,1,pine)+line('M3-7Q49-43 22-70Q5-85 2-62',blue,7))+
    motion('link',at(-9,-53,oval(0,0,18,10,'none',ice,6),-40)+at(9,-53,oval(0,0,18,10,'none',gold,6),-40)),
  'tier-net-0':()=>repeat(7,i=>at(0,-10,line('M0 0Q-10-35 0-67','#204d95',5)+
    repeat(4,k=>mirror(leaf(-3,-9-k*12,41,.54,k%2?'#35a8ed':'#416adc')))+
    line('M-2-4Q-9-29 0-66',ice,1.5)+motion('fiber',dot(-2,-11,3,'#fff',ice),i*.39)+light(0,-67,4,ice),i*18-54,1.11-Math.abs(3-i)*.097)),
  'tier-net-1':()=>stems('M0-3L-32-43M0-6L26-54')+leaf(0,-24,-7,1.6,pine)+
    [-1,1].map(i=>at(i*21,-19,path('M0 0Q-22-7-11-37L-17-45H17L10-35Q24-5 0 0','#43c4cfd9')+
      oval(0,-44,18,5,blue)+oval(-7,-55,15,6,ice,ink)+motion('packet',box(-6,-18,12,8,gold),i*.6),i*18,1+i*.09)).join(''),
  'tier-net-2':()=>trunk('M-9-6Q-21-26 5-56M12-4Q20-27-7-50')+
    repeat(5,i=>line(`M${i*16-32}-58q${i%2?18:-22} 28 0 48M${i*16-32}-30l${i%2?-13:13} 14`,'#ae7040',4))+
    oval(0,-57,46,15,'#266e62')+oval(-12,-71,26,12,grass)+oval(18,-65,21,11,'#62b475')+
    motion('signal',line('M-33-55L-9-72 24-65 35-55',ice)+light(-33,-55)+light(-9,-72)+light(24,-65)),
  'tier-net-3':()=>repeat(4,i=>at(i*15-23,-10,line('M0 0V-46','#325976',6)+box(-6,-58,12,32,blue,6)+
    line('M0-59V-68',ink,3)+light(0,-69,4,i%2?gold:mint)+motion('blink',box(-3,-46,6,9,ice),.5*i),i*11-16,[.8,1.15,.96,.68][i]))+
    mirror(leaf(0,-7,63,.94,'#398a89')),
  'master-net':()=>stems('M0-5L-40-44 0-83 40-44Z M-21-23L19-64M-20-64L21-23M-38-44H38M0-80V-5')+
    repeat(6,i=>at(0,-44,leaf(0,-18,0,.7,'#33af96')+light(0,-26),i*60))+
    motion('relay',at(0,-44,radial(4,box(-4,-34,8,8,ice)),45)),
  'boss-net':()=>path('M-27-10L-13-29-30-28-14-48-24-48 0-81 24-48 15-48 31-28 13-29 25-10Z','#35795f')+
    box(-12,-79,24,22,cream)+path('M-18-78L0-92 18-78Z',gold)+motion('beam',path('M0-68L43-82V-54Z','#ffed7999','none'))+
    light(0,-68,6,gold)+mirror(leaf(0,-7,56,1.25,gold)),

  'first-trade':()=>stems('M0-5V-53')+mirror(leaf(0,-15,64,1,grass)+at(1,-27,box(0,-31,29,29,'#d8e779',6)+line('M6-24H21M6-18H16M6-12H22',pine),16))+
    motion('balance',coin(0,-68)),
  'tier-trade-0':()=>path('M-12-5V-22Q-39-20-39-39V-56H-24V-38L-12-36V-64Q0-80 12-64V-28L24-32V-60H39V-27Q39-12 12-14V-5Z','#eaa23b')+
    line('M-5-15V-61M4-15V-61','#ffe697',2)+mirror(repeat(3,k=>at(8,-38-8*k,line('M-1 2L6-3','#ffeb8f',1.4))))+line('M-31-26V-64M31-18V-73',ink,3)+
    box(-39,-53,16,19,'#ea5549')+box(23,-61,16,32,'#25b877')+
    motion('market',coin(0,-77)+coin(-31,-66))+coin(31,-75),
  'tier-trade-1':()=>motion('tide',halo(0,-18,44)+oval(-15,-23,30,9,'#d6b342')+oval(19,-31,25,9,'#92bf70'))+
    repeat(7,i=>leaf(0,-29,21*i-63,i%2?1.2:1.5,i%2?'#fbe28e':'#eaa944'))+oval(0,-39,15,6,cream),
  'tier-trade-2':()=>mirror(spear(0,-5,65,1.1,pine)+spear(0,-6,34,1.45,grass))+
    motion('level',line('M-30-48H30',ink,4)+mirror(spear(13,-12,16,2,'#79dca5')+oval(27,-57,17,6,gold)+coin(27,-69))),
  'tier-trade-3':()=>mirror(leaf(0,-14,63,1.4,pine))+
    motion('ripen',path('M0-19Q-40-21-29-64L-37-77-13-70 0-89 10-68 29-76 25-63Q40-31 0-19','#ec497d')+
      repeat(5,i=>at([0,-16,15,-7,10][i],[-66,-50,-53,-36,-38][i],coin(0,0),0,.74))+
      mirror(leaf(12,-26,44,1.04,grass))),
  'master-trade':()=>leaf(0,-11,-59,1.5,grass)+leaf(0,-19,42,1.35,pine)+path('M-12-66L-18-82-3-75 9-86 15-64Z','#b34436')+
    dot(0,-45,31,'#d95039')+path('M-21-64L3-48-3-16Q27-20 28-45Q26-66-21-64',cream)+
    repeat(6,i=>light([2,13,9,19,8,13][i],[-56,-54,-42,-43,-29,-33][i],5,[rose,gold,'#a62f47'][i%3])),
  'boss-trade':()=>mirror(leaf(0,-9,56,1.42,gold)+leaf(0,-8,31,1.67,'#ce8033'))+
    motion('wheat',line('M0-5Q-12-38 7-87','#875929',4)+repeat(8,i=>leaf(-2,-20-i*7,i%2?-38:48,.67,i%2?'#f7ce5b':'#ffea87')))+
    at(0,-30,coin(0,0),0,1.5),

  'first-ai':()=>leaf(-4,-9,-55,1,pine)+stems('M0-5L7-40')+
    at(3,-49,radial(5,oval(0,-19,16,20,lilac))+motion('pattern',radial(5,spear(0,0,0,.77,'#664892')))+shine(0,0,9,cream)),
  'tier-ai-0':()=>trunk('M-5-4Q21-29-6-42L3-68M7-29L29-50M1-33L-29-50')+
    [[-26,-47],[23,-48],[1,-70]].map(([x,y],i)=>at(x,y,oval(0,-3,22,14,'#dc5636')+oval(-5,-10,15,10,'#ff9958')+repeat(6,k=>dot(Math.sin(k*2)*16,-5+Math.cos(k*2)*12,6,k%2?'#ee6031':'#f79336'))+
      line('M-16-3L0-14 15-5-16-3',cream,1.7)+motion('fire',shine(-16,-3,5,gold)+shine(1,-13,5,mint)+shine(14,-4,4,cream),i*.58))).join(''),
  'tier-ai-1':()=>mirror(leaf(0,-7,51,1.48,'#538599'))+stems('M0-8V-44')+
    motion('fold',path('M0-22L-30-45-27-80-13-67 2-86 17-67 34-80 27-42Z','#d573e1')+
     path('M-30-45L-13-67 17-67 27-42 0-22Z','#9565cc')+path('M-13-67L4-43 17-67Z','#f6c9fc')+line('M-28-45L4-43 27-42M4-43L0-24',cream,1.6)),
  'tier-ai-2':()=>stems('M0-6Q18-32-5-51')+motion('fan',path('M-2-26L-45-51-42-63H-35V-71H-24V-80H-9L-3-60 4-84H19V-78H31V-69H40V-55Z','#f4b33a')+
    repeat(7,i=>at(-1,-27,line('M0-3L0-46','#ffec87',2),i*17-51)))+leaf(1,-8,66,.88,pine),
  'tier-ai-3':()=>trunk('M0-4V-70M0-28L-26-42V-54M0-35L28-47V-59')+
    [[-28,-51],[0,-70],[29,-54]].map(([x,y],i)=>at(x,y,motion('listen',radial(3,leaf(0,0,0,.6,'#8e70ce'))+shine(0,0,9,ice),i*.42))).join('')+
    line('M-28-51L0-70 29-54-28-51',cream,1.4),
  'master-ai':()=>mirror(leaf(0,-7,55,1.52,'#76ac91'))+line('M0-7Q44-26 27-59',pine,8)+
    motion('coil',at(0,-53,line('M32-6C29-51-45-41-31 5C-24 36 23 29 18-1Q10-24-10-13Q-21 5 0 6','#7561bf',12)+
      line('M32-6C29-51-45-41-31 5C-24 36 23 29 18-1Q10-24-10-13Q-21 5 0 6',mint,2)+shine(0,6,6,gold))),
  'boss-ai':()=>at(0,-48,radial(7,leaf(0,0,0,1.2,gold))+radial(7,spear(0,0,0,.74,'#eb7b47'),23)+
    path('M-30 0Q0-34 30 0Q0 34-30 0',cream)+motion('oracle',shine(0,0,12,'#8a55bf'))),

  'first-music':()=>mirror(leaf(0,-5,65,1.2,'#83c76e'))+line('M0-6V-39','#857150',10)+
    motion('tune',line('M-18-76V-50Q0-21 18-50V-76','#537688',10)+line('M-18-76V-50Q0-21 18-50V-76',ice,4)+light(0,-68,6,gold)),
  'tier-music-0':()=>mirror(leaf(0,-9,53,1.1,grass))+stems('M0-6V-45')+
    motion('beat',at(0,-53,radial(14,leaf(0,-9,0,.98,'#e7871d'),12)+radial(14,oval(0,-26,7,13,gold))+dot(0,0,24,'#302c43')+radial(2,path('M-2 0L-8-22 4-23Z','#fff6de35','none'),28)+dot(0,0,18,'none','#8a756e')+
      line('M-4 12Q-18 7-5-3Q8-12 1-18Q-8-11 5 7Q9 16 0 14',cream,2.5)+
      motion('pendulum',line('M0 14V31',gold,3)+dot(0,32,5,'#ec7733'))))+
    motion('notes',mirror(path('M31-69V-87L43-82 34-81V-66Q21-58 24-68Z',ink))),
  'tier-music-1':()=>stems('M1-7Q-6-85 25-76Q36-77 34-59M-1-27Q-19-88-32-54')+
    [[-31,-45],[31,-54],[2,-33]].map(([x,y],i)=>at(x,y,motion('bell',path('M-7-12H7Q4 6 19 12H-19Q-5 8-7-12',gold)+
      oval(0,12,19,5,'#b86536')+dot(0,15,4,cream),i*.5),i===1?-18:12)).join('')+leaf(0,-5,62,.97),
  'tier-music-2':()=>stems('M0-5Q-16-30 0-47')+at(0,-45,repeat(3,i=>at(0,0,motion('chord',heart+line('M0-2V-19',pine),i*.74),i*120,1.34))+
    dot(0,0,8,gold))+leaf(-4,-14,-71,.92),
  'tier-music-3':()=>repeat(6,i=>at(i*12-30,-13,box(-5,-65,10,62,i%2?gold:'#b06144',5)+dot(0,-55,2,ink)+
    motion('drum',dot(0,-69,6,cream),i*.18),0,.58+i*.1))+
    line('M-34-33H33M-34-20H33',pine,4)+mirror(leaf(0,-4,68,1,'#59a87b')),
  'master-music':()=>path('M-8-7Q-58-57-14-73Q5-85 14-61Q19-46 31-79L44-49Q28-24 8-8Z','#ee8a63')+
    line('M18-51Q-21-95-29-52C-32-20 9-20 5-47Q-8-65-16-45',cream,5)+
    motion('echo',at(32,-65,oval(0,0,12,25,gold)+oval(2,0,7,19,'#873c35'),-22)),
  'boss-music':()=>mirror(path('M0-18Q-47-19-32-61L-42-76Q-16-86-20-58Q-33-24 0-32',gold)+
    leaf(2,-16,56,1.14,'#b9bc44'))+line('M-29-62H29',gold,5)+
    repeat(7,i=>motion('harp',line(`M${i*6-18}-60v30`,i%2?gold:cream,2),i*.12)),

  'first-software':()=>mirror(leaf(0,-6,66,1.26,'#4bba9b'))+
    path('M-21-28L-23-81 18-49 2-48 15-31 2-25-11-43Z','#72ddeb')+motion('type',box(18,-38,22,6,cream)),
  'tier-software-0':()=>[-1,1,0].map(i=>at(0,-5,box(-7,-72,14,74,i?'#37809b':'#61cbd5',5)+
    line('M-4-62V-10','#c4fff588',2)+repeat(3,n=>box(-9,-19-22*n,18,5,ice)+line(`M-5 ${-18-22*n}h10`,'#ecfffa',1.4))+
    at(0,-50,path('M0 0L-26-10-32-34-5-24Z','#367691')+line('M-9-3L-15-27M-17-8L-24-30M-2-10L-28-20M-4-18L-30-27',ice,1.7),0,.76)+
    motion('bracket',line('M16-44H24V-27H16M-16-44H-24V-27H-16',mint,3),i*.5),i*27,i?.76:1)).join(''),
  'tier-software-1':()=>trunk('M-1-5V-71M1-33L-31-64V-76M0-46L29-72')+
    [[-31,-70],[0,-72],[28,-68]].map(([x,y],i)=>at(x,y,leaf(0,0,72,.66)+
      motion('trail',line('M0 0V35',pine,4)+repeat(4,k=>oval(k%2?4:-4,8+k*8,10-k*1.7,7,k%2?'#8c5bba':lilac)),i*.73)+dot(0,0,6,mint))).join(''),
  'tier-software-2':()=>trunk('M0-5V-57')+repeat(3,i=>at(0,-15-20*i,path('M-42 0L-22-19-31-17 0-43 31-17 22-19 42 0 0-7Z',['#247060','#319476','#78bd72'][i])+
    motion('indent',mirror(line('M12-25L20-17 12-11',cream,3)),i*.6),0,1-i*.16)),
  'tier-software-3':()=>repeat(7,i=>at(0,-8,spear(0,0,0,1.75,i%2?'#597ac4':'#57cfc7')+
    repeat(i%3+1,k=>line(`M-4 ${-37+k*6}h8`,cream,2))+
    motion('lookup',box(-4,-66,8,8,gold),i*.33),i*19-57,[.72,.85,1,1.2,.89,.8,.7][i])),
  'master-software':()=>trunk('M0-6V-71')+repeat(4,i=>at(0,-19-i*18,motion('stack',
    path('M-36 0L0-16 36 0 0 14Z','#49b79f')+path('M-36 0V7L0 22 36 7V0L0 14Z','#276578')+line('M-20 0H20',mint,2),i*.53),0,1-i*.14)),
  'boss-software':()=>mirror(path('M7-12H39V-56Q30-77 0-77V-56Q24-57 18-25Z','#d29941')+
    repeat(3,i=>leaf(25,-20-13*i,54,.61,'#60ac78')))+motion('keystone',path('M-14-82H14L9-56H-9Z',gold)+star(0,-70,.72)),

  'first-game':()=>dot(0,-31,24,'#c69bdf')+radial(1,line('M-5-32V-85',ink,4))+
    motion('flag',path('M-4-84L32-72-4-56Z','#ec5c53')+star(6,-72,.6))+mirror(leaf(0,-7,66,.96)),
  'tier-game-0':()=>stems('M0-8V-50')+mirror(leaf(0,-12,67,1.03,'#578ac1'))+
    at(0,-50,radial(5,path('M0 0Q-25-12-14-32Q0-47 15-30Q24-11 0 0','#6750b3')+
      line('M-11-19Q-17-31-4-36','#efbbff99',2.7)+dot(1,-29,4,lilac)+dot(-8,-21,2.6,ice)+dot(7,-15,2,cream))+radial(5,leaf(0,0,0,.65,'#e78ee2'),36)+shine(0,0,10,gold)+
      motion('orbit',radial(3,at(0,-42,pixel,0,.75)))),
  'tier-game-1':()=>path('M-13-4Q-17-25-8-38H8Q17-28 13-4','#f5d4bb')+halo(0,-31,21)+
    motion('gravity',path('M-39-52Q-26-108 14-81Q35-73 40-52Z','#8946ac')+oval(0,-52,40,10,lilac)+
      line('M-20-53H20',ice,4)+dot(-15,-72,8,cream)+dot(15,-66,6,rose)+dot(0,-62,4,ice)),
  'tier-game-2':()=>trunk('M0-5V-48')+[[-23,-27],[20,-37],[0,-61]].map(([x,y],i)=>at(x,y,
    path('M-19-11L0-21 19-11V8L0 18-19 8Z','#328a79')+
    path('M-19-11L0-21 19-11 0 0Z',grass)+motion('outline',line('M-19-11L0 0 19-11M0 0V18M-19 8L0-2 19 8',mint,2),i*.5))).join(''),
  'tier-game-3':()=>at(0,-44,radial(8,spear(0,0,0,1.2,'#586acc'))+radial(8,spear(0,0,0,.92,'#3fceb9'),23)+
    motion('prism',radial(6,spear(0,0,0,.6,'#e396fa'))+shine(0,0,7,ice))),
  'master-game':()=>line('M-35-10Q-48-91 0-78Q41-86 34-10',pine,8)+
    repeat(7,i=>at(0,-44,flower(0,-35,5,'#ea6083',.52),i*25-75))+
    motion('swing',line('M0-73V-28',ink,3)+shine(0,-28,11,blue)),
  'boss-game':()=>mirror(path('M12-26Q50-34 45-71L28-57 16-63Z',gold)+line('M18-33L38-54',cream,3))+
    path('M-9-6L-11-38Q-26-43-23-72H23Q27-43 10-38L9-6','#f5a731')+motion('victory',at(0,-59,pixel,0,1.59)),

  'first-cloud':()=>motion('rain',mirror(path('M14-51Q0-30 14-30Q28-30 14-51',ice)))+
    at(0,-58,cloud)+path('M-41-25Q-7-9 35-34Q14 5-22-7Z','#4e9e73'),
  'tier-cloud-0':()=>motion('mist',at(0,-24,cloud,0,1.23))+oval(0,-26,41,10,'#33a797')+
    repeat(7,i=>leaf(0,-27,i*21-63,i%2?1.32:1.75,i%2?'#8cf9ea':'#f8ffff'))+mirror(oval(34,-32,13,10,'#e8ffff'))+
    at(0,-50,motion('turbine',radial(6,path('M0 0Q-11-16 5-24L11-13Z','#76d4d4')))+dot(0,0,7,gold)),
  'tier-cloud-1':()=>mirror(leaf(0,-5,60,1.28,pine))+[[0,-25],[-21,-45],[21,-45],[0,-68]].map(([x,y],i)=>at(x,y,
    motion('dock',box(-17,-11,34,22,i%2?blue:'#da6956',3)+line('M-11-6V6M-5-6V6M2-6V6M10-6V6',cream,2)+
      path('M-17-10L-10-18-4-13 3-19 9-13 16-18 17-10Z','#f69e95'),i*.48),i%2?12:-8)).join(''),
  'tier-cloud-2':()=>trunk('M-6-5Q-16-33 4-63')+repeat(4,i=>line(`M-11 ${-13-i*10}h12`,gold,3))+
    at(3,-60,repeat(5,i=>at(0,0,path('M0 0Q-5-29 42-23L23-9 19-15 15-5Z','#4ca96a')+
      motion('convey',box(9,-16,7,7,cream),i*.28),i*67-32,[1,.98,.68,.97,.72][i]))),
  'tier-cloud-3':()=>mirror(path('M0-4L-35-13-22-20-45-36-18-31-19-42 0-25Z','#2f8486'))+
    repeat(5,i=>at(0,-33,spear(0,0,0,1.25,i%2?'#818be1':ice)+motion('facet',star(0,-34,.5),i*.38),i*24-48)),
  'master-cloud':()=>stems('M0-4V-50')+at(0,-50,motion('wind',radial(4,path('M0 0L-15-38Q2-48 18-30Z','#98dfea')+line('M0 0L1-35',cream)))+
    dot(0,0,9,blue))+at(-18,-25,cloud,0,.67),
  'boss-cloud':()=>line('M0-11L-25-54M0-11L23-50M0-11V-73',gold,3)+
    [-1,1,0].map((v,i)=>at(v*27,v?-49:-67,motion('float',oval(0,0,16,21,v?'#e89f37':gold)+oval(0,0,7,20,cream)+box(-6,18,12,7,blue),i*.82))).join(''),

  'phoenix-0':()=>line('M-42-32Q-25-89 0-54Q27-20 37-72','#487490',7)+
    leaf(1,-6,1,1.32,'#794796')+repeat(4,i=>at(-37+i*24,[-34,-62,-45,-53][i],
      motion('lantern',path('M0 0L-9 13 0 26 10 12Z',ice,'#7350a8')+dot(0,12,4,'white'),i*.5))),
  'phoenix-1':()=>mirror(path('M0-8L-36-37-33-72-23-65-16-83 0-60Z','#3e548e')+
    line('M-26-64L-17-35-3-23',ice,2))+
    at(0,-47,radial(6,leaf(0,0,0,1,'#ad73dc'))+motion('iris',oval(0,0,20,12,ice)+dot(0,0,9,'#353b8d')+star(0,0,.6))),
  'phoenix-2':()=>line('M0-5V-82',ice,4)+repeat(3,i=>at(0,-23-i*24,
    motion('lift',path('M-39 0L-6-12 39-4 3 13Z','#6773bf',ice)+
      path('M-39 0V6L1 19 39 2V-4L2 12Z','#41477d')+shine(0,-6,6,ice),i*.75),0,1-i*.12)),
  'phoenix-3':()=>trunk('M0-4Q-24-55 6-69')+repeat(7,i=>at(0,-68,motion('ribbon',
    path('M0 0Q42-30 45 20Q42-5 17 5Z',i%2?'#8e8adf':'#67d6ce')+dot(45,20,4,ice),i*.46),i*22-33,i%2?.74:1)),
  'phoenix-4':()=>path('M15-84C-53-53-1 3 36-54C36 3-44-6-41-50Q-36-83 15-84','#9c9cf5',ice)+
    repeat(4,i=>leaf(-10,-8,i*19+12,.77,'#546da8'))+motion('moon',at(10,-51,coin(0,0),0,1.8)+star(27,-64,.7)),
  'phoenix-5':()=>mirror(motion('wings',path('M0-31L-48-79-43-48-28-44-41-39-19-30-25-24 0-15','#7861c5',ice)+
    path('M-39-61L-20-47-6-25Z',gold,'none')))+at(0,-32,flame)+
    repeat(3,i=>at(14*i-14,-10,box(-7,i===1?-38:-25,14,i===1?38:25,gold)+line('M-2-7V-19M3-7V-19','#8f512a',3)))
}

// Nine ceramic profiles. Each achievement gets a distinct profile and trim
// pairing, including separate pots for the six night-blooming rewards.
const pots=[
 'M-32-2L-24 19Q-23 29 0 27Q23 29 24 19L32-2Z',
 'M-27-2Q-41 24-11 22V27H11V22Q41 24 27-2Z',
 'M-32-2L-32 13-19 25H19L32 13V-2Z',
 'M-27-2L-34 10-24 17-25 25H25L24 17 34 10 27-2Z',
 'M-32-2Q-28 18-12 18L-19 26H19L12 18Q28 18 32-2Z',
 'M-32-2V18L0 28 32 18V-2Z',
 'M-28-2L-38 12-29 21-16 19-8 27H8L16 19 29 21 38 12 28-2Z',
 'M-30-2Q-27 15-22 16C-29 29 27 29 22 16Q27 15 30-2Z',
 'M-32-2Q-28 23-21 24Q0 31 21 24Q28 23 32-2Z'
]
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
const clay=['#b95d41','#357ead','#cf8537','#915c86','#be6c32','#337d83','#7461b4','#4b9c97','#b96c4e']
const specials=['welcome','badge-bolt','badge-flame','badge-map','badge-trophy','speed-clock']

// A separate crown, calyx and face rig let each plant grow and nod without
// moving its pot. All dimensions are relative to the soil at (0,-3).
const heads=[
 'M-23 2C-25-17-7-22 5-20C25-19 29 3 19 12C8 23-22 20-23 2Z',
 'M-23-5Q-19-18 0-19Q19-18 23-5L19 10Q0 26-19 10Z',
 'M-19 6C-20-6-10-21 0-24C12-23 21-5 19 6Q13 22-5 17Q-17 16-19 6',
 'M-26 0Q-25-13-9-14Q-1-23 12-15Q30-12 25 4C24 22-27 22-26 0',
 'M-16 13Q-23 9-18-10C-14-28 13-27 18-10Q25 15 9 17Q-6 20-16 13',
 'M-23-8L-19-18-5-16 2-21 14-15 23-16 22 3Q19 17-2 18Q-29 15-23-8',
 'M-24 1C-20-21-6-11 7-22Q29-9 20 10Q12 21-5 17Q-25 18-24 1',
 'M-24-2C-24-17-10-20 0-13C11-23 26-15 23-1Q22 12 0 20Q-23 14-24-2',
 'M-19-2Q-22-14-10-20L5-22Q20-14 18-5L23 7Q22 18 9 17L-9 17Q-26 16-19-2'
]
// In order of discovery within each family: first lesson, four tiers,
// mastery and capstone. Profile, expression, complexion, tilt, eye line.
const characters=[
 [[2,4,'92d946',-8,-20],[1,2,'44cb82',3,-18],[5,3,'63c09b',-3,-22],[2,5,'9670ce',7,-21],[1,1,'8eab5c',-4,-20],[6,2,'50ac9d',3,-19],[5,0,'fbb34d',-3,-19]],
 [[7,1,'61dbaa',-8,-23],[2,0,'54c9ef',-5,-20],[6,4,'3ac4bd',8,-18],[8,3,'d79452',3,-18],[4,2,'548bd4',-4,-20],[1,1,'52b69c',4,-18],[4,5,'ffc766',-1,-20]],
 [[0,3,'b2cc4e',-5,-19],[4,2,'ffac38',-4,-27],[3,5,'ffce64',4,-19],[2,1,'91db68',-2,-18],[6,4,'fb5486',7,-23],[7,1,'f26949',-7,-19],[8,0,'dfa242',5,-16]],
 [[7,3,'bb94f3',-5,-22],[6,4,'fa8655',5,-22],[1,5,'bd7bdf',-6,-24],[3,1,'efb834',7,-19],[4,0,'978afa',-2,-23],[2,4,'9e73e6',-8,-22],[7,3,'ffbf69',3,-20]],
 [[2,4,'75caa3',7,-23],[0,5,'ffb133',-5,-23],[6,0,'f1af44',-9,-23],[7,1,'72d488',4,-22],[8,3,'d18049',-2,-23],[3,4,'ed875a',3,-23],[6,5,'efbe50',-6,-20]],
 [[1,5,'53cfa3',-8,-21],[8,0,'50c9c6',4,-24],[6,3,'ad7de2',-8,-19],[5,2,'5fc789',3,-20],[1,4,'639cef',7,-19],[3,2,'5dd4bf',-5,-17],[0,1,'e5aa4c',-4,-22]],
 [[0,4,'b682e6',5,-25],[7,1,'cb74f2',-7,-25],[8,3,'fbcf94',5,-25],[1,2,'48cb95',0,-18],[5,5,'8e8bee',4,-17],[4,0,'fa728e',8,-19],[6,2,'ffb238',-6,-23]],
 [[3,3,'85dcf3',-7,-22],[3,0,'8be4da',5,-21],[5,2,'ef7857',-7,-17],[4,4,'8dc455',-9,-21],[1,1,'72afee',3,-19],[2,5,'77d9ea',5,-18],[3,3,'fbd05a',6,-20]],
 [[0,0,'9ee239',-7,-25],[6,4,'c682f0',-10,-20],[2,2,'ff8130',7,-20],[7,1,'ef8063',4,-19],[8,0,'78b868',-5,-19],[3,5,'ecbc4c',-5,-18]],
 [[2,5,'68cde2',-6,-18],[5,2,'8485f8',0,-21],[3,3,'98a5f8',3,-19],[6,4,'76ded2',-5,-22],[4,0,'9c93e9',4,-18],[1,2,'ff8b39',-4,-21]]
]
function expression(mood,shape,skin){
 const eyes=[-1,1].map(side=>{
   const iris=['#398485','#805227','#42713e','#655397','#128279','#a05c35'][mood]
   const brow=['M-6-9Q-2-14 4-11','M-5-9Q-1-13 4-11','M-6-8Q-2-7 5-12','M-6-12Q0-9 5-11','M-5-11Q-1-15 5-12','M-5-9Q1-15 6-10'][mood]
   const eye=
    oval(0,.1,6.35,8.35,'#482c34','none')+
    oval(0,.7,5.95,7.68,'#fffef5','none')+
    oval(.65,.75,4.95,6.83,iris,'none')+oval(.8,-.27,4.04,5.76,'#1b1c32','none')+
    line('M-1 6Q2 7 3.5 4.5','#89e8cb',1.1)+oval(-.9,-3,2.04,2.45,'white','none')+dot(3.2,.81,.87,'#fff','none')
   const flip=art=>`<g transform="scale(${side} 1)">${art}</g>`
   const lid=path('M-6.6 0C-6-13 6-12 6.6 0Q1-1-6.6 0',skin,'none')+
     line('M-6.3 0Q1-1 6.3 0','#402538',1.6)+dot(-1.6,2.4,1.16,'white','none')
   const brows=flip(layer('face-content',line(brow,'#472735',1.95))+
     layer('face-thirsty',line('M-5-10Q-2-6 4-6','#603646',1.8))+
     layer('face-bug',line('M-6-4Q-1-4 6-10','#462237',2.7))+
     layer('face-happy',line('M-4-8Q0-13 4-9','#6c3630',1.6)))
   return at(side*(shape===4?7.1:8.2),-.8,
     layer('bot-open',layer('bot-blink',eye+layer('face-thirsty',flip(lid))))+
     layer('face-happy',line('M-5 1Q0-8 5 1','#401d35',2.8))+brows,
     side*(mood===2?-7:5),mood===3?.86:mood===5?.91:1)
 }).join('')
 const mouth=[
  path('M-4 8Q-1 9 4.6 7Q3 14-1 13Q-4 13-4 8','#592538')+oval(.1,11.6,2.6,1.25,'#fc7976','none'),
  line('M-5 8Q0 13 5 6','#55273b',1.6)+line('M4 5L6 7','#55273b',1.5),
  path('M-5 7Q2 10 6 6Q3 14-5 7','#4c2536')+path('M2 8L3 11 5 7','#fffeef','none'),
  oval(1,9,2.8,2.2,'#512f39','none')+line('M0 12Q1 13 3 12','#ffe9bc',.8),
  oval(1,10,2.9,3.6,'#522334','none')+oval(1,12,2,1.1,rose,'none'),
  line('M-4 7Q-3 11 0 8Q3 11 5 7','#532934',1.5)
 ][mood]
 return eyes+layer('face-content',mouth)+
   layer('face-thirsty',oval(0,10,2.6,1.9,'#502536','none')+line('M-1 12Q0 13 2 12','#fff7af',.9))+
   layer('face-bug',line('M-4 10Q0 6 4 10','#4e2133',2)+at(16,-9,star(0,0,.4,'#ff655c')))+
   layer('face-happy',mirror(oval(13,4,5,3,'#ff6277aa','none')+dot(13,3,1,'#ffefc7','none'))+
     path('M-5 6Q0 8 5 6Q4 13 0 13Q-4 13-5 6','#55213a')+oval(0,11,2.8,1.6,'#fc7676','none'))
}
function budFace([shape,mood,hex,angle],stage,profile,trim){
 const motif=[
   mirror(path('M12-13L20-20 21-6 15-9Z','#4d8571')+line('M16-12L19-15',mint,1.15)),
   mirror(line('M15-9Q25-21 28-10',blue,2)+light(27,-10,2.6,ice)),
   mirror(path('M-13-11L-18-21-11-17-10-12Z','#ffe37a')),
   repeat(3,i=>dot(-5+5*i,-14-2*(i%2),1.55,cream,'none')),
   mirror(oval(18,1,4,7,'#995429')+oval(19,1,3,5,gold)),
   mirror(line('M19-9H22V5H19',mint,2)),
   at(15,-10,pixel,8,.4),
   mirror(oval(17,-5,5,4,'#d7fff4')+oval(20,-1,4,4,'#d7fff4')),
   mirror(dot(16,-4,1.35,'#ffed98','none'))
 ][profile]
 const mark=trim===6?at(0,-15,star(0,0,.47,gold)):trim===7?mirror(dot(15,-6,2,ice,'none')):motif
 const skin='#'+hex
 const blush=oval(14,5,4.8,2.8,'#ff7b6977','none')+line('M13 5l1-1M16 5l1-1','#ffe5b8aa',1.1)
 return at(0,0,path(heads[shape],skin)+
   motion('glint',path('M-15-8Q-12-16 -4-15Q-11-12-15-8','#fff9cc99','none'))+
   layer('bot-charm',mark)+mirror(blush)+at(1,0,expression(mood,shape,skin),-angle*.32,stage===0?1:.92),angle)
}
// Turn each local material into a lit volume, with cooler occlusion on
// the lower right and a thin band of reflected light along the edge.
function paintSvg(parts,id){
 const defs=new Map()
 const art=parts.replace(/fill="(#[0-9a-f]{6})"/gi,(fill,color)=>{
   if(!defs.has(color)){
     const name=id+'-'+color.slice(1)
     const mix=(target,t)=>'#'+[1,3,5].map(start=>Math.round(parseInt(color.slice(start,start+2),16)*(1-t)+parseInt(target.slice(start,start+2),16)*t).toString(16).padStart(2,'0')).join('')
     const light=mix('#fff6b0',.56),dark=mix('#190d37',.58)
     const stops=[light,mix('#ffffd1',.2),color,mix('#351739',.32),dark,mix('#fffaaa',.24)]
     defs.set(color,{name,svg:`<radialGradient id="${name}" cx=".47" cy=".5" r=".58" fx=".21" fy=".13">
       ${stops.map((c,i)=>`<stop offset="${[0,.21,.52,.78,.91,1][i]}" stop-color="${c}"/>`).join('')}</radialGradient>`})
   }
   return 'fill="url(#'+defs.get(color).name+')"'
 })
 return '<defs>'+Array.from(defs.values(),d=>d.svg).join('')+'</defs>'+art
}
let specimen=0
function planter(id,sid){
 const [type,family,tier]=id.split('-'),rare=type==='boss',night=type==='phoenix'
 const profile=night?+family:families.includes(family)?families.indexOf(family):8
 const trim=night?7:rare?6:({first:0,tier:1+Number(tier),master:5})[type]??specials.indexOf(id)
 const band=night?ice:rare?gold:clay[profile]
 const glaze=`<defs><linearGradient id="${sid}-glaze">
   <stop stop-color="#8f412f"/><stop offset=".13" stop-color="#e9874f"/><stop offset=".3" stop-color="#ffb06b"/>
   <stop offset=".61" stop-color="#d96a3b"/><stop offset=".92" stop-color="#883c30"/><stop offset="1" stop-color="#c15a34"/>
 </linearGradient></defs>`
 const pot=glaze+
   oval(4,23,33,6,'#35142b55','none')+oval(0,24,24,4,'#33112066','none')+path(pots[profile],'url(#'+sid+'-glaze)','#743524',1)+
   path('M-30 1Q0 15 30 1L28 9Q1 21-28 9Z','#45222d66','none')+
   line('M-24 11l1.8 5','#fff1a990',2.25)+trims[trim]+
   path('M-35-4V3C-31 15 29 15 35 3V-4Z',band,'#743f30',1)+line('M-32 3Q0 16 32 3','#ffc378',1.5)+
   oval(0,-4,35,9.6,'#ffc078','#944d30',1.2)+oval(0,-4,30.7,7.3,'#593330','#9b4525',1.3)+
   line('M-31-6Q-22-11-7-11','#fff1c9',1.8)+
   repeat(12,i=>oval(-25+i*4.4,-4+Math.sin(i*45)*3.2,2.35,1.27,i%2?'#8d5039':'#bd6b3f','none'))
 return {pot,rare,night,profile,trim}
}
export function plantArt({id},stage){
 const sid='bud'+(++specimen)
 const {pot,rare,night,profile,trim}=planter(id,sid)
 const character=night?characters[9][profile]:characters[profile][trim]
 const [,mood,hex,,y]=character
 const leafTone=night?'#659ae5':rare?'#ffa529':['#369f6b','#39bcab','#91ba39','#64c986','#77bf38','#3fbf9a','#8380da','#44bcab','#63b943'][profile]
 const collar=leaf(2,-5,64,.94,leafTone)+leaf(0,-10,42,.83,night?lilac:grass)
 const crownScale=[.61,.78,.96,1][stage]
 const size=[.8,.91,1,1.07][stage]
 const top=[-65,-76,-87,-92][stage]
 const spread=stage===0?.87:stage===1?.94:1
 const blade=stage<2?leaf(0,-4,stage===0?76:42,stage===0?.88:1.02,leafTone):
   at(0,-1,collar,mood-2,stage===3?1.13:1)
 const leaves=layer('bot-foliage',layer('bot-leaf',blade)+
    `<g transform="scale(-1 1)">${layer('bot-leaf bot-far',blade)}</g>`)
 const bud=stage===1?mirror(path('M4-12Q45-17 28-53Q28-35 4-32Z',leafTone)+line('M19-23Q27-31 28-43','#ecffc177',1.2)):''
 const body=at(0,stage===0?-16:stage===1?-19:y,budFace(character,stage,profile,trim),0,size)
 const crest=at(0,-6,'<g transform="scale('+spread+' 1)">'+designs[id]()+'</g>',0,crownScale)
 const jewels=rare||night?at(0,top,at(0,0,crown,0,stage<2?.52:.71)+motion('twinkle',star(-27,15,.68,night?ice:gold)+star(31,23,.55)+star(19,1,.42,ice))):''
 const radiance=stage===3?motion('rays',at(0,-47,radial(14,path('M0-56L3-42 0-30-3-42Z','#ffe091aa','none'))))+
   mirror(leaf(17,-8,55,.93,night?ice:gold)+motion('spark',star(43,-61,.76,night?ice:gold))):''
 const shimmer=stage>=2?motion('glint',star(mood%2?-26:25,-48,.51,'#fffff0')):''
 const stem=layer('bot-stem',layer('bot-fan',layer('bot-flutter',crest+bud+jewels)))
 const shoot=layer('bot-shoot',leaves+stem+layer('bot-face',body)+shimmer)
 const song=layer('bot-song',at(30,-49,layer('note-a',musicNote))+
   at(-37,-40,layer('note-b',at(0,0,musicNote,-22,.86))))
 const art=layer('bot-pot',pot)+radiance+layer('bot-spring',shoot)+song
 const phase=-((profile*17+trim*31)%49)/11
 const tempo=(2.64+profile*.19+trim*.087).toFixed(3)
 return `<svg class="botanical${night?' nocturne':rare?' gilt':''}" data-stage="${stage}" data-species="${id}"
    viewBox="-59 -115 118 147" aria-hidden="true" style="--cycle:${tempo}s;--phase:${phase}s;--bio:#${hex}" stroke-linejoin="round" stroke-linecap="round">
   ${paintSvg(art,sid)}</svg>`
}

// Motion is attached to individual parts, so a beetle, pot or tap target
// never moves with the flower. Pauses and pivots follow the plant's form.
const movements={
  glint:'opacity:.3;transform:translate(3px,-1px) scale(.74)',
  light:'opacity:.58;transform:scale(.77)',rays:'transform:rotate(13deg);opacity:.65',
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

// The glass wall, brasswork and outside view use a common horizon. Paint
// is driven by the HUD theme, so changing the light never resets a plant.
const wash=(id,colors,mode='vertical')=>{
 const radial=mode==='halo',tag=radial?'radialGradient':'linearGradient'
 const axis=radial?'':mode==='vertical'?'x2="0" y2="1"':mode==='across'?'':'x2=".8" y2=".7"'
 return `<${tag} id="gh-${id}" ${axis}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</${tag}>`
}
const stain=id=>'url(#gh-'+id+')'
const slab=(x,y,w,h,fill,r=0)=>box(x,y,w,h,fill,r)
const iron=stain('iron'),timber=stain('timber'),brass=stain('brass')
const use=(id,x,y,s=1,a=0)=>at(x,y,`<use href="#gh-${id}"/>`,a,s)
const spray=(n,offset=0)=>repeat(n,i=>use('blade',Math.sin(i*6)*9,i%2*10,.55+(i*7%11)*.066,(i*143+offset)%165-82))
function trailing(){
 const strand=repeat(3,k=>at(37*k-35,0,line('M0-3C-29 39 18 40 2 68Q-13 97 3 110','#43602f',3)+
   repeat(7,i=>use('ivy',-4+Math.cos(i)*6,13*i,.65-i*.04,(i%2?-1:1)*(39+i*5))),k*7-6,k===1?.67:1))
 return `<g id="gh-basket">
    ${line('M0-212V-96L-48 2M0-96L48 2M0-96V0','#463e2b',4)+line('M-1-212V-96L-49 2M-1-96L47 1','#e4c587',1.6)}
    ${oval(0,-97,6,9,brass,'#6e471f')+path('M-48-4Q-42 54 0 48Q43 49 48-4',brass,'#804824',2.7)}
    ${slab(-51,-6,102,13,timber,5)+line('M-44 5Q0 13 44 5M-37 22Q0 30 37 22','#fbe2a6',3)+spray(11)}
    ${strand+at(-9,-2,flower(0,0,5,cream),0,.67)+at(23,6,flower(0,0,5,gold),0,.56)}
 </g>`
}
function fittings(){
 return `<defs>
  ${careFinishes()}
  ${wash('sky',['var(--azure)','var(--haze)','var(--horizon)'])}
  ${wash('sea',['var(--sea-top)','var(--sea-mid)','var(--sea-base)'])}
  ${wash('iron',['#1c4542','#458476','#8ab799','#376b60','#224a45'],'across')}
  ${wash('timber',['#613322','#b75d33','#874022','#da8541','#6a331f'],'across')}
  ${wash('plank',['#723e29','#af6335','#a5562e','#8c472e'],'across')}
  ${wash('brass',['#6f4325','#edb155','#fff3b0','#c28c41','#734721'],'across')}
  ${wash('wood',['#ffcb78','#e69a54','#b86035','#894424'])}
  ${wash('bench',['#df9951','#ffd286','#f9b965','#e39851'])}
  ${wash('grain',['#a95d2e','#ef994f','#bc6132','#814124'])}
  ${wash('floor',['#357267','#6c9a83','#b1b47b','#7aa282'])}
  ${wash('fern',['#c7e662','#76b535','#26804c','#195148'],'angle')}
  ${wash('bush',['#88c956','#44954b','#116450','#0d403c'],'angle')}
  ${wash('luster',['#ffffd9','#fff38bd9','#ffcb635c','#ffb44500'],'halo')}
  ${wash('shade',['#031d2900','#03303503','#06312d6e'],'halo')}
  ${wash('sun',['#fffef5','#fff7b988','#fff69300'],'halo')}
  ${wash('ray',['#fffcdabf','#fff9bb77','#ffdc7a00'])}
  ${wash('glass',['#d6fff835','#d9f4d908','#d5fffe2d'],'angle')}
  <g id="gh-blade">
    ${path('M0 0C-27-13-29-61 6-87C10-68 38-22 0 0',stain('fern'),'#0639344a',1.2)+
      path('M1 0Q-7-34 6-83Q34-32 1 0',stain('bush'),'none')+
      line('M0-1Q-6-43 6-79M-1-22L-13-41M0-44L13-60','#e4ff997c',1.8)}
  </g>
  <g id="gh-ivy">${path('M0 0Q-41-8-26 22L0 46Q4 31 24 24Q36-6 0 0',stain('fern'),'#295638',1)+line('M0 1V37M0 23L16 11M0 17L-15 6','#b4d460',2)}</g>
  ${trailing()}
  <g id="gh-lamp">
    <g opacity="var(--lit)">${dot(0,2,134,stain('luster'),'none')}</g>
    ${line('M0-240V-61','#3d4436',5)+line('M-1-240V-61','#f8d47d',1.5)+oval(0,-55,8,13,'none','#865431',5)}
    ${path('M-27-24H27L21 27H-21Z','var(--bulb)','#664627',4)+
      path('M-26-22H-13L-9 27H-20Z','#cf8a3f75','none')+
      path('M-34-23L-10-43V-49H10V-43L34-23V-18H-34Z',brass)+
      line('M-12-17L-9 28M12-17L9 28','#7b552b',3)+slab(-27,24,54,8,brass,4)+oval(0,32,9,7,brass)}
    <g opacity="var(--lit)">${dot(0,3,33,stain('luster'),'none')+oval(0,4,7,16,'#fffad2','none')}</g>
  </g>
  <g id="gh-pane">
    ${slab(-8,-12,16,583,iron,3)+line('M-7 0V575','#f4e89f88',2)+slab(-13,151,26,8,brass,3)+slab(-13,483,26,8,brass,3)}
  </g>
  <g id="gh-lock">
    ${dot(0,0,16,'#143f3e')+dot(0,0,13,brass)+dot(0,0,8,'#4e674c')+path('M0-8L6 0 0 8 -6 0Z','#ffd988')}
  </g>
  <g id="gh-tool">
    ${line('M0 0V-81','#5d3822',10)+line('M0 0V-81',brass,5)+slab(-8,-95,16,47,timber,8)+slab(-9,-60,18,8,brass,2)+path('M-17 3Q0-18 17 3Q16 32 0 48Q-15 38-17 3','#7cacab')+line('M0 1V37','#fff4bb',2)}
  </g>
  <g id="gh-rack">
    ${line('M0 0V-95','#5a3825',11)+line('M-2 0V-96','#cd843d',6)+slab(-8,-45,16,9,brass,2)+line('M-20-116V-96H20V-116M0-115V-95','#354c42',8)+line('M-21-116V-96H19V-116M-1-115V-95','#a4c6bd',4)}
  </g>
  <g id="gh-jar">${oval(0,2,46,10,'#351e2588','none')+
    path('M-40-60L-29-2Q0 8 29-2L40-60Z',timber)+slab(-44,-68,88,16,stain('wood'),5)+
    oval(0,-67,43,6,'#ed994d')+oval(0,-67,36,5,'#52322b')+
    line('M-32-45Q0-37 32-45M-29-16Q0-11 29-16','#ffd584',2.5)}</g>
  <g id="gh-tuft">${use('jar',0,0)+at(0,-65,spray(8))}</g>
  <g id="gh-kit">${use('jar',0,0)+use('rack',-12,-60,.88,-19)+use('tool',3,-76,1,24)+slab(-42,-66,84,12,stain('wood'),4)+use('ivy',-20,-56,.77,18)}</g>
  <g id="gh-can">${oval(0,0,75,13,'#3c1e2a77','none')+line('M36-68C96-102 92-23 33-28M-20-74C-29-151 38-142 29-78','#276454',13)+
   line('M37-70C96-102 92-23 33-30M-21-76C-29-152 36-143 27-80','#8fc79a',4)+
   path('M-28-41L-91-83L-44-13H-25Z',iron)+line('M-36-44L-83-78','#b4daba',3)+at(-90,-82,oval(0,0,9,18,brass),44)+
   path('M-41-83H41L45-7Q0 6-45-7Z',iron)+oval(0,-82,41,7,'#174b48','#96cdad',3)+
   line('M-42-72Q0-62 42-72M-43-16Q0-7 43-16','#ffda85',4)+use('lock',1,-42,1.32)}</g>
  <g id="gh-palm">${line('M0 5Q-8-53 10-89','#774e30',8)+repeat(7,i=>at(9,-85,path('M0 0Q10-37 53-23L37-18 29-20 32-15 20-14Z','#33775a','none'),i*45-111,.81))}</g>
  <g id="gh-cloud">${path('M-120 0Q-109-22-77-17Q-53-52-16-37C-5-93 98-70 85-23Q111-25 130 0Z','var(--clouds)','none')}</g>
 </defs>`
}
function coast(){
 const island=`<g id="gh-coast">
   ${oval(0,0,161,14,'#ecffbd70','none')+oval(0,-5,148,10,'#ddcd8b','none')+
   path('M-132-7L-89-49 -68-45 -45-115 -10-124 13-70 27-73 84-24 110-19 127-7Z','#547f76','none')+
   path('M-89-48L-61-34 -46-115 -3-124 4-95 -29-96 -37-67 -24-63 -41-28 -67-20Z','#84ae70','none')+
   repeat(13,i=>oval(i*18-115,-16,18,9+i*43%28,i%2?'#528e61':'#6aa651','none'))+
   use('palm',79,-12,.8,16)+use('palm',100,-11,.49,-4)+use('palm',-67,-20,.5,-20)}
   ${at(-23,-112,path('M-8 1L-5-28H5L9 1','#fffac7','none')+slab(-6,-32,12,7,'#ffd259')+path('M-10-32L0-40 10-32Z','#b95a37','none'))}
 </g>`
 return `${slab(0,0,1440,343,stain('sky'))}
   <g class="after-dark">${repeat(85,i=>dot(i*89%1440,i*53%300,.9+i%2,'#fffbc9','none'))}</g>
   ${dot(467,186,255,stain('sun'),'none')+dot(467,186,52,'var(--sun)','none')+
   use('cloud',150,210,1.8)+use('cloud',1030,180,1.15)+use('cloud',640,265,.82)+use('cloud',1330,296,1.9)+
   path('M0 321L150 235 267 310 420 273 451 287 504 256 575 300 627 282 728 317 849 269 886 287 948 247 1088 289 1174 250 1440 307V351H0Z','var(--hills)','none')}
   ${slab(0,330,1440,300,stain('sea'))}
   <g class="outlook"><defs>${island}</defs>
   ${use('coast',210,405,1.07)+use('coast',584,357,.44)+use('coast',986,377,.83)+use('coast',1343,393,.69)}
   </g>
   ${repeat(96,i=>slab(i*691%1440,338+(i*85%193),7+i%6*8,1+i%3,'#f2ffdb58',3))+
    repeat(28,i=>slab(400+(i*157%136),338+i*6,18+i%6*9,3,'#fffabe8c',3))}
   ${at(685,397,path('M-21 0H24L13 9H-12Z','#9c4c22','none')+path('M-15-4L-2-39V-4ZM2-4V-31L18-4Z','#fff2ce','none'))}
   ${repeat(5,i=>at(724+i*36,181+(i*37%52),line('M-13-6Q-5-7 0 0Q3-10 13-9','var(--gulls)',3),i*17%20,.5+i%3*.24))}
 `
}

function vine(length,phase){
 return repeat(length,i=>{
   const y=i*26+5,x=22*Math.sin(i*.7+phase)
   return use('ivy',x,y,i%3===0?1:.74,i%2?45:-40)+
     (i%4===2?at(x+8,y,flower(0,0,6,phase?cream:'#ff8055'),0,.8):'')
 })
}
function frame(){
 const casement=`<g>
   ${path('M0 167L180 254V538L0 524Z',stain('glass'),'#163e3b',23)+
     line('M0 167L180 254V538L0 524','#659780',15)+line('M0 161L186 250V542L0 532','#ecd695',3)+
     path('M17 196L155 265 15 453ZM164 335L162 401 92 503 48 507Z','#fcffff33','none')+
     line('M4 343L178 392','#38614f',11)+line('M189 401L189 433 169 429',brass,7)+
     line('M170 535L302 481','#513d2b',6)+use('lock',173,533,.71)}
   </g>`
 const half=slab(-5,480,745,194,'#3c5946')+slab(0,485,740,18,stain('wood'))+
   repeat(12,i=>slab(i*62,506,61,160,stain("plank"),2)+line(`M${i*62+13} 506q11 26 1 59m18-59q-8 36 8 59`,"#401d1548",2))+
   line('M0 575H723','#572f26',19)+line('M0 565H723','#ffbc64',4)+
   use('pane',296,0)+use('pane',502,0,.99)+
   line('M0 340H720','#264f49',12)+line('M0 337H720','#b2c992',2.6)+
   path('M0 0H148L296 166 0 178Z','#a2e2c355','none')+
   path('M325 0H490L720 115V0Z','#e0faff45','none')+
   path('M309 184H412L310 299ZM518 187H623L519 328ZM516 352H555L515 405Z','#fdffe328','none')+
   line('M-50 24L295 170H720M0 250L292 170L144-5M505 170L431-60','#193d39',26)+
   line('M-50 24L295 170H720M0 250L292 170L144-5M505 170L431-60','#628b6d',17)+
   line('M-50 16L295 163H720M0 241L289 164L144-12M505 161L436-63','#c2c68a',4)+
   path('M-28 661L72 538V315Q187-40 724-56V-98H0Z','#173e3d77','none')+
   line('M81 571V287C170 31 456-17 726-20','#183c36',41)+
   line('M81 571V287C170 31 456-17 726-20',iron,28)+
   line('M94 571V287C180 36 456-5 726-8','#ecd283',4)+
   line('M296 380Q308 175 492 177M308 292Q356 177 388 227Q408 251 376 261Q350 264 366 244','#426f5d',8)+
   use('lock',296,170,1.15)+use('lock',502,170,.72)+casement+
   line('M-6 112L83 294M65 170Q54 247 140 261','#254d45',12)+
   use('lock',80,294,.95)+use('basket',215,163,1.12)+use('lamp',402,191,.92)
 const shelf=slab(-8,526,390,22,stain('wood'),3)+slab(10,548,24,125,timber)+slab(316,548,26,125,timber)+
    use('tuft',72,527,1.45)+use('tuft',173,529,.85)+use('jar',258,530,1.04)+
    use('jar',258,509,.99)+use('kit',343,527,.75)
 return `<g class="structure">
   ${slab(0,614,1440,236,stain('floor'))+
     repeat(17,i=>line('M'+index(i,86)+' 612L'+index(i,236)+' 850','#28534c5c',4))+
     repeat(5,i=>line('M0 '+(628+i*i*13)+'H1440','#ffdb9255',3))}
   ${half}<g transform="translate(1440 0) scale(-1 1)">${half}</g>
   ${use('pane',720,0)+use('lock',720,170)+shelf}
   <g transform="translate(1440 0) scale(-1 1)">${shelf}</g>
   ${at(90,113,vine(10,1),4,1.22)+at(1336,22,vine(14,0),-4,1.21)}
   ${at(40,-5,spray(11,18),140,1.96)+at(1358,-12,spray(14,64),208,1.94)}
   ${at(57,794,spray(14),-29,2.9)+at(1390,814,spray(14,26),18,3.2)}
   ${at(96,880,spray(12,51),-22,2.3)+at(1360,899,spray(12),12,2.7)}
   ${at(113,491,vine(7,0))+at(1352,477,vine(7,1))}
   ${use('tuft',285,809,1.16)+use('tuft',1195,822,1.43)}
   </g>`
 function index(i,step){return 720+(i-8)*step}
}
export function glasshouse(){
 return `<div class="glass-view" aria-hidden="true">
  <svg class="glass-wall" viewBox="0 0 1440 850" preserveAspectRatio="none">
    ${fittings()+coast()+frame()}
    <g class="daylight">
    ${path('M139 0H358L1053 810H609Z M413 0H480L1303 850H1112Z M0 123L0 279 393 844H663Z',stain('ray'),'none')+
      dot(75,34,581,stain('sun'),'none')}
    </g>
    ${slab(0,0,1440,850,stain('shade'))}
  </svg>
  <div class="glass-air">${repeat(26,i=>`<i style="left:${1+i*29%97}%;top:${6+i*79%80}%;animation-delay:-${i*1.37}s;animation-duration:${5+i%8}s"></i>`)}</div>
 </div>`
}
export function workbench(k,solo){
 const nail=x=>dot(x,93,4,'#5b3020','none')+dot(x-1,92,2,'#fad58b','none')
 return `<svg class="zen-shelf" viewBox="0 0 1000 140" preserveAspectRatio="none" aria-hidden="true">
   ${slab(43,63,42,540,timber,3)+slab(914,63,42,540,timber,3)+
   path('M49 101L91 135 156 98M955 101L911 135 844 98','#7a4227','none')+
   slab(6,48,988,61,'#5f3625',9)+slab(8,54,984,50,stain('grain'),7)+
   path('M8 65L61 0H939L992 65Q996 73 985 75H16Q5 75 8 65',stain('bench'),'#964728',3)+
   line('M14 72H986M48 23H953M28 46H972','#ffdf9d',3)+
   line('M46 20H952M28 44H972M11 79H990','#80422088',3)+
   repeat(39,i=>line(`M${58+(i*79+k*112)%799} ${7+(i*37%56)}q21 ${i%2?-6:4} ${33+i%5*15} 0`,i%2?'#8b361932':'#fff2a259',1.8))+
   line('M97 91C217 75 250 113 426 88S730 104 919 91','#70382066',2)+
   oval(261,93,23,5,'none','#80422377',2)+oval(271,93,10,2,'#81422488','none')+
   nail(39)+nail(72)+nail(928)+nail(961)}
  </svg>
  ${solo?`<svg class="shelf-supplies" viewBox="0 0 900 230" aria-hidden="true">${use('kit',116,214,1.11)+use('can',798,222,1.33)}</svg>`:''}`
}

// Each joint pivots around a local attachment point. The simulation changes
// mood only at care events, never on animation frames.
const plantMotion=`
.botanical :is(.face-thirsty,.face-bug,.face-happy),
:is([data-mood=thirsty],[data-mood=happy],[data-mood=bug]) .face-content,
[data-mood=happy] .bot-open{display:none}
[data-mood=thirsty] .botanical .face-thirsty,
[data-mood=bug] .botanical .face-bug,
[data-mood=happy] .botanical .face-happy{display:inline}
[data-mood=thirsty] .bot-foliage{filter:saturate(.46)}
[data-mood=thirsty] .bot-stem{filter:saturate(.74)}
.botanical :is(.bot-pot,.bot-shoot,.bot-stem,.bot-leaf,.bot-face,.bot-charm,.bot-spring,.bot-flutter,.bot-blink){
 transform-box:fill-box;transform-origin:50% 100%
}
.botanical :is(.bot-pot,.bot-shoot,.bot-stem,.bot-leaf,.bot-face,.bot-charm,.bot-fan,.petal-glint){
 animation-delay:var(--phase);animation-timing-function:ease-in-out;animation-iteration-count:infinite
}
.botanical .bot-pot{animation-name:ceramic-rock;animation-duration:calc(var(--cycle)*1.72)}
.botanical .bot-shoot{animation-name:stem-breathe;animation-duration:var(--cycle);animation-direction:normal}
.botanical .bot-stem{animation-name:stem-flex;animation-duration:calc(var(--cycle)*1.54)}
.botanical .bot-fan{animation-delay:calc(var(--phase) - .43s)}
.botanical .bot-leaf{transform-origin:0 100%;animation-name:leaf-lift;animation-duration:calc(var(--cycle)*.87)}
.botanical .bot-far{animation-delay:calc(var(--phase) - .66s);animation-direction:reverse}
.botanical .bot-face{animation-name:head-nod;animation-duration:calc(var(--cycle)*1.16)}
.botanical .bot-charm{animation-name:charm-bob;animation-duration:calc(var(--cycle)*.69)}
.botanical .bot-blink{transform-origin:center;animation:eye-blink calc(var(--cycle)*1.57) var(--phase) ease-in-out infinite}
.botanical .petal-glint{animation-name:leaf-sheen;animation-direction:normal;animation-duration:calc(var(--cycle)*1.2)}
.botanical .petal-snap{transform-origin:50% 90%}
.botanical .petal-orbit{transform-origin:50% 64%}
.botanical .petal-fiber{animation-name:fiber-rise}
.botanical .petal-beat{animation-name:vinyl-beat;animation-duration:1.05s;animation-direction:normal}
[data-mood=bug] .botanical .bot-shoot{animation:beetle-shudder 1.48s var(--phase) ease-in-out infinite}
[data-mood=happy] .botanical .bot-shoot{animation:music-sway 1.32s var(--phase) ease-in-out infinite}
[data-mood=happy] .botanical .bot-leaf{animation-duration:.66s}
[data-mood=happy] .botanical .bot-face{animation-duration:1.32s}
@keyframes ceramic-rock{0%,100%{transform:rotate(-.32deg)}50%{transform:rotate(.36deg) scaleY(.994)}}
@keyframes stem-breathe{0%,100%{transform:scale(1.012,.977)}47%{transform:scale(.986,1.032)}}
@keyframes stem-flex{0%,100%{transform:rotate(-2deg)}55%{transform:rotate(2.6deg)}}
@keyframes leaf-lift{0%,100%{transform:rotate(4deg)}49%{transform:rotate(-10deg) scale(1.04,.96)}}
@keyframes head-nod{0%,100%{transform:rotate(-2.4deg)}52%{transform:translateY(-3%) rotate(2.7deg)}}
@keyframes charm-bob{0%,100%{transform:translateY(0)}45%{transform:translateY(-1.1px) rotate(-2deg)}}
@keyframes eye-blink{0%,34%,38%,91%,95%,100%{transform:scaleY(1)}36%,93%{transform:scaleY(.07)}}
@keyframes leaf-sheen{0%,45%,100%{opacity:.14;transform:translateX(-2px) scale(.65)}66%{opacity:1;transform:translateX(1px) scale(1.1)}81%{opacity:.2;transform:translateX(4px) scale(.74)}}
@keyframes vinyl-beat{0%,50%,100%{transform:rotate(-4deg)}22%,76%{transform:translateY(4px) rotate(4deg) scaleY(.96)}}
@keyframes fiber-rise{0%{opacity:0}15%,72%{opacity:1}100%{opacity:0;transform:translateY(-54px)}}
@keyframes beetle-shudder{0%,20%,44%,100%{transform:rotate(0)}24%,32%,40%{transform:translateX(-1.3px) rotate(-3deg)}28%,36%{transform:translateX(1.4px) rotate(3deg)}}
@keyframes music-sway{0%,100%{transform:rotate(-8deg)}25%,75%{transform:scale(1.06,.92)}50%{transform:rotate(8deg) scale(.98,1.04)}}
.conservatory .zen-slot .zen-thirst{
 position:absolute;right:9%;top:29%;bottom:auto;rotate:0deg;width:clamp(23px,19%,42px);aspect-ratio:1;
 background:radial-gradient(at 30% 23%,#fff,#e5fcff 55%,#b0e3fc);border:1.5px solid white;border-radius:50%;
 box-shadow:0 2px 3px #20465778;animation:want-water 2.65s ease-in-out infinite
}
.zen-thirst:before,.zen-thirst:after{content:"";position:absolute}
.zen-thirst:before{inset:21% 25% 19%;border-radius:2px 78% 78% 78%;rotate:45deg;background:radial-gradient(at 34% 51%,white 9%,#52e9ff 15%,#2c9cdc 60%,#185283)}
.zen-thirst:after{width:22%;height:22%;top:89%;left:0;border-radius:50%;background:white;box-shadow:-.32em .32em 0 -1px #fff}
.zen-slot:is([data-mood=happy],[data-mood=bug]) .zen-thirst{display:none}
@keyframes want-water{0%,100%{transform:scale(.94)}50%{transform:translateY(-10%) scale(1.06)}}
.conservatory .zen-drop:is([data-zen=catch],.pest-pop){top:auto;bottom:18%;left:9%;animation:none;max-width:64px}
.conservatory .zen-drop:is([data-zen=catch],.pest-pop) svg{animation:beetle-walk 3.25s ease-in-out infinite;filter:drop-shadow(1px 3px 2px #3f204775)}
@keyframes beetle-walk{0%,100%{transform:translate(1%,-4%) rotate(36deg)}32%,42%{transform:translate(18%,6%) rotate(62deg)}65%,83%{transform:translate(-6%,10%) rotate(-20deg)}}
.conservatory .zen-drop.pest-pop{pointer-events:none}
.conservatory .zen-drop[data-zen=coin] svg{animation:coin-arrive .65s cubic-bezier(.18,.74,.42,1.25)}
@keyframes coin-arrive{0%{transform:translate(-70%,50%) scale(.1)}45%{transform:translateY(-42%) scale(1.22)}75%{transform:scaleX(.46)}}
`

// Shared metal and enamel finishes live once in the conservatory's SVG defs.
function careFinishes(){
 return wash('teal',['#164956','#59c8bc','#a6eee1','#2fa296','#1f636b'],'across')+
   wash('enamel',['#cdfff0','#54c5b1','#237071','#144959'])+
   wash('sack',['#823929','#e4843d','#ffcc77','#da763b','#883d23'],'across')+
   wash('fold',['#fff3ae','#ec9f48','#8c3924'])+
   wash('horn',['#ffe780','#ffc03f','#b55d21','#654120'],'angle')+
   wash('bell',['#5f2c1c','#b05e25','#e99c25','#ffef9b'],'halo')+
   wash('spray',['#fffdef','#76ebd7','#2dba9b','#07556a'],'halo')+
   wash('water',['#efffff','#30d9ff','#1281d1'],'halo')+
   wash('gem',['#f9caff','#b66cf9','#562497','#321651'],'halo')+
   wash('vinyl',['#637288','#151929','#404861','#121222'],'angle')
}
const metal='#694029',ivory='#fff6bf'
const musicNote=path('M-2 1V-11L6-9V-5L1-7V3C0 8-8 8-8 4Q-8 1-2 1',stain('horn'),'#fff7b8',1.3)
const careTools={
 water:line('M25 24C21 6 49 3 49 24M52 30C73 15 73 50 50 52',metal,7)+
   line('M25 24C21 6 49 3 49 24M52 30C73 15 73 50 50 52',brass,4.4)+
   path('M25 43L8 23 4 27 22 59 31 56Z',stain('enamel'),'#224648',2)+
   line('M10 29L22 44','#acfffb',2)+at(8,25,oval(0,0,11,5,brass,metal,1.8)+
     oval(0,-1,8,2.5,'#5f4535','none')+repeat(4,i=>dot(-5+i*3.3,-1,1,ivory,'none')),-35)+
   path('M19 24H55L57 57Q57 67 24 63Q18 62 18 56Z',stain('teal'),'#225456',2)+
   oval(37,24,19,5,brass,metal,1.7)+oval(37,24,15,3,'#17454b','none')+
   line('M20 55Q36 61 55 56',ivory,2)+line('M24 32V45','#e6ffebaa',3)+
   path('M38 33Q23 50 38 53Q54 50 38 33',stain('water'),'#fffbd8',1.7)+dot(35,45,2,'#fff','none'),
 feed:path('M26 21L17 6Q24 3 31 9L38 4 45 9 56 6 46 24Z',stain('fold'),metal,2)+
   path('M27 20C4 39 3 65 22 65H53C70 64 65 39 44 20Z',stain('sack'),metal,2.2)+
   line('M18 54Q16 43 27 33','#ffe4a6',3)+line('M26 25L19 34M44 25L50 32','#9c461f',2.5)+
   box(23,18,26,7,stain('brass'),3)+line('M25 20H46','#fffacf',1.6)+
   oval(37,45,16,15,'#fff0be','#a04722',1.8)+
   path('M36 53Q22 50 25 39Q37 40 36 53M37 52Q34 37 49 36Q51 49 37 52',stain('fern'),'#42763c',1.35)+
   line('M37 56V49L44 42','#235d41',2)+star(54,33,.56),
 music:path('M6 46L44 40 64 46V62L22 68 6 60Z',stain('grain'),metal,2)+
   path('M7 46L44 39 64 46 22 53Z','#ecaf68',metal,1.6)+line('M24 54L62 48M25 65L62 60',brass,2)+
   dot(42,57,4,brass,metal)+line('M12 53L17 56',ivory,2)+
   '<g transform="translate(30 45) scale(1 .3)">'+layer('gram-disc',dot(0,0,22,stain('vinyl'),ink)+
     dot(0,0,13,'none','#aa935d')+dot(0,0,7,brass)+path('M0 0L-18-10 -8-18Z','#ece7f494','none')+
     dot(16,6,3,ivory,'none'))+'</g>'+
   line('M33 44L53 43Q64 31 46 27',metal,6)+line('M33 43L53 42Q64 32 46 27',brass,3.5)+
   layer('gram-horn',path('M49 33Q24 30 9 34L36 5Q39 18 54 26Z',stain('horn'),metal,1.8)+
     at(23,19,oval(0,0,22,11,stain('bell'),metal,1.8)+oval(-2,2,16,6,'#94471b77','none')+
       oval(-1,2,8,3,'#652e18','none')+line('M-17-4Q-3-13 13-6',ivory,2.4),-43)+line('M34 21L48 27',ivory,2))+
   layer('gram-note',at(55,12,musicNote,13,.83)),
 bug:line('M32 19Q54 15 53 32','#234951',6)+line('M32 19Q54 15 53 32',brass,3)+
   oval(57,36,10,13,stain('spray'),'#235855',2)+line('M54 29Q58 27 60 30','#edfff5',2.4)+
   path('M27 25C-3 33 6 66 31 66C57 66 61 35 36 25Z',stain('spray'),'#1a5959',2.3)+
   path('M13 45Q21 48 31 43T51 45Q48 65 32 64Q16 64 13 45',stain('teal'),'none')+
   line('M17 47Q14 39 25 34','#eefff7',3.6)+dot(36,53,3,'#e4ffff','none')+
   dot(29,48,2,'#c3fff6','none')+line('M22 60Q33 65 43 59',ivory,1.7)+
   path('M23 28V14L35 12 40 28Z',brass,metal,2)+box(20,23,23,7,stain('horn'),2)+
   path('M29 12L5 7V20L30 17Z',brass,metal,2)+box(25,6,12,10,stain('teal'))+box(22,4,18,6,brass)
}
export const toolIcon=tool=>`<svg class="care-icon" viewBox="0 0 72 72" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${careTools[tool]}</svg>`

const actionGroup=(name,art,delay=0)=>`<g class="fx-${name}" style="animation-delay:${delay}ms">${art}</g>`
function pour(){
 const drops=repeat(10,i=>actionGroup('pour',
   at(17+i%3*2,-63,dot(0,0,2.35,stain('water'),'#dbfffb')+dot(-.6,-.7,.73,'#fff','none')),195+i*38))
 const ripples=repeat(3,i=>actionGroup('ring',oval(0,-4,33,9,'none','#bafcff',1.65),490+i*124))
 return actionGroup('stream',line('M19-63Q1-54 2-32','#96f4ffb8',2.5),210)+drops+ripples
}
function sprinkle(){
 return repeat(15,i=>at(16+i%4*2,-61,actionGroup(i%2?'spiral':'tumble',
   i%3===0?star(0,0,.35):dot(0,0,1.8,stain('horn'),'#fffaaf'),250+i*28)))
}
function mist(){
 const vapor=repeat(8,i=>at(19,-48+i%3*5,actionGroup('cloud',dot(0,0,6+i%3*2,stain('spray'),'none'),125+i*34)))
 return vapor+actionGroup('zap',path('M-28-46L-40-28-31-29-36-16-21-34-30-33Z',mint,ivory,1.5),320)
}
// This layer shares the plant's viewBox. Zoom, shelf height and stage changes
// never require pointer coordinates or per-frame layout measurements.
export function careEffect(tool,growth,count){
 const spray=tool==='bug',offset=spray?340:tool==='coin'?0:480
 const prop=careTools[tool]?at(36,spray?-38:-75,actionGroup(tool,at(-36,-36,careTools[tool])),0,.75):''
 const art=tool==='water'?pour():tool==='feed'?sprinkle():spray?mist():''
 const burst=repeat(count,i=>{
   const leaflet=path('M0 0Q-9-5 0-13Q9-4 0 0',stain('horn'),'#ffffac',.9)
   const particle=growth&&i%2?leaflet:star(0,0,.3+i%3*.1,spray?mint:gold)
   return at(0,0,actionGroup('burst',particle,offset+i%3*40),i*360/count,i%2?.8:1)
 })
 return `<svg class="care-fx" data-effect="${tool}" viewBox="-59 -115 118 147" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
  ${prop+art+at(spray?-29:0,spray?-24:-33,burst)}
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
.bot-song .note-a,.bot-song .note-b{animation:float-song 2.64s var(--phase) ease-out infinite}
.bot-song .note-b{animation-delay:calc(var(--phase) - 1.32s)}
@keyframes gram-spin{to{transform:rotate(360deg)}}
@keyframes gram-play{to{transform:rotate(5deg) scale(1.08)}}
@keyframes horn-song{0%{opacity:0;transform:translate(-22px,10px) scale(.6)}30%{opacity:1}100%{transform:translateY(-21px) rotate(17deg);opacity:0}}
@keyframes float-song{0%{opacity:0;transform:translate(0,0)}25%,64%{opacity:1}55%{transform:translate(12px,-24px)}100%{transform:translate(-2px,-57px);opacity:0}}
.zen-tier:has(.care-fx),.zen-position:has(.care-fx){z-index:2}
.conservatory .care-fx{
 position:absolute;left:0;bottom:min(6.8cqh,22px);width:100%;height:min(100%,calc(122cqw / var(--slots)));
 overflow:visible;pointer-events:none;z-index:4
}
.zen-tier:has(.shelf-supplies) .care-fx{height:100%}
.care-fx [class^="fx-"]{animation-fill-mode:both;animation-timing-function:ease-in-out}
.care-fx :is(.fx-water,.fx-feed,.fx-bug){transform-box:fill-box;transform-origin:center;animation-duration:1.05s}
.fx-water{animation-name:water-tip}
.fx-feed{animation-name:bag-tip}
.fx-bug{animation-name:spray-pump}
.fx-stream{animation-name:mist-flash;animation-duration:.52s}
.fx-pour{animation-name:rain-drop;animation-duration:.38s}
.fx-ring,.fx-zap{transform-box:fill-box;transform-origin:center;animation-name:splash;animation-duration:.49s}
.fx-spiral,.fx-tumble{animation-name:granule;animation-duration:.51s}
.fx-tumble{animation-name:granule-back}
.fx-cloud{animation-name:mist-puff;animation-duration:.56s}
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
@keyframes spray-pump{
 0%,100%{opacity:0;transform:translateX(16px)}
 12%,45%,74%{opacity:1;transform:none}25%,55%{transform:translateX(4px) scaleX(.91)}
}
@keyframes mist-flash{0%,100%{opacity:0}25%,65%{opacity:1}}
@keyframes rain-drop{0%{opacity:0}18%{opacity:1;transform:translate(-10px,4px)}85%{opacity:1}100%{transform:translate(-23px,58px);opacity:0}}
@keyframes splash{0%{opacity:0;transform:scale(.25)}24%{opacity:1}100%{opacity:0;transform:scale(1.28)}}
@keyframes granule{0%{opacity:0}25%{opacity:1;transform:translate(-30px,11px)}66%{transform:translate(3px,32px)}100%{transform:translate(-30px,58px);opacity:0}}
@keyframes granule-back{0%{opacity:0}25%{opacity:1;transform:translate(7px,12px)}66%{transform:translate(-40px,37px)}100%{transform:translate(-8px,58px);opacity:0}}
@keyframes mist-puff{0%{opacity:0;transform:scale(.2)}32%{opacity:.81}100%{opacity:0;transform:translate(-52px,22px) scale(1.65)}}
@keyframes petal-pop{0%{opacity:0;transform:scale(.5)}24%{opacity:1}100%{opacity:0;transform:translateY(-54px) rotate(128deg) scale(1.4)}}
@media(prefers-reduced-motion:reduce){
 .conservatory :is(.botanical,.zen-tools,.zen-drop,.zen-thirst) *,.conservatory .zen-thirst{animation:none!important}
}
`
