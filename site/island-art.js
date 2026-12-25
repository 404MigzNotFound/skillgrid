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
const path=(d,fill,stroke=ink,w=1.9)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const line=(d,color=ink,w=2.5)=>path(d,'none',color,w)
const oval=(x,y,a,b,fill,stroke=ink,w=1.8)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const dot=(x,y,r,color,edge=ink)=>oval(x,y,r,r,color,edge)
const box=(x,y,w,h,color,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const at=(x,y,art,a=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${art}</g>`
const motion=(type,art,delay=0)=>`<g class="petal-${type}" style="animation-delay:${-delay}s">${art}</g>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const mirror=art=>art+'<g transform="scale(-1 1)">'+art+'</g>'
const radial=(n,art,offset=0)=>repeat(n,i=>at(0,0,art,offset+360*i/n))
const leaf=(x,y,a,size,color=grass)=>at(x,y,path('M0 0Q-19-12 0-34Q19-13 0 0',color)+line('M0-2V-23',cream,1.5),a,size)
const spear=(x,y,a,size,color)=>at(x,y,path('M0 0L-9-15 0-37 8-16Z',color)+path('M0 0V-35L7-16Z','#fff6','none'),a,size)
const shine=(x,y,r,color)=>dot(x,y,r,color)+dot(x-r*.26,y-r*.34,r*.3,'#fff','none')
const light=(x,y,r=4,color=mint)=>motion('light',shine(x,y,r,color),Math.abs(x)*.09)
const star=(x,y,s=1,color=gold)=>at(x,y,path('M0-10L3-3 9 0 3 3 0 10-3 3-9 0-3-3Z',color,'#fffbcb',1.3),0,s)
const coin=(x,y)=>shine(x,y,8,gold)+line(`M${x} ${y-4}v8`,'#b76c22',2.6)
const flower=(x,y,n,color,r=1)=>at(x,y,radial(n,oval(0,-9,5,8,color))+dot(0,0,6,gold),0,r)
const pixel=path('M-3-8H3V-3H8V3H3V8H-3V3H-8V-3H-3Z',gold)
const flame=path('M0 0Q-28-5-13-35L-9-22Q4-36-2-51Q20-38 13-21L20-29Q27-3 0 0','#ee6535')+
  path('M0-3Q-11-12 1-30Q1-23 9-20Q13-9 0-3',gold,'none')
const trunk=d=>line(d,ink,11)+line(d,'#ad6440',7)
const stems=d=>line(d,ink,6)+line(d,pine,3)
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
  welcome:()=>stems('M0-5Q-17-52 12-65Q36-76 31-51Q26-42 20-52')+
    leaf(-3,-19,-59,1.05)+leaf(-5,-27,36,.94,pine)+
    motion('bow',path('M-7-41Q-45-33-38-67Q-14-75-7-41','#60af57')+shine(-25,-53,10,'#ffefac'))+star(30,-66,.65),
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
  'tier-cyber-0':()=>stems('M0-7L-3-47')+mirror(at(22,-26,shield,30,.73))+
    path('M-35-46Q-38-86 0-76Q43-86 36-43Q4-8-35-46','#207257')+
    path('M-31-48Q0-79 32-50Q2-13-31-48','#4c1934')+
    path('M-25-44L-18-55-13-41-4-53 2-39 12-54 17-42 27-52Q2-18-25-44',mint)+
    motion('snap',path('M-38-54L-28-80-21-72-7-85 2-76 22-86 23-75 36-78 39-55Q5-44-38-54','#369d71')+
      path('M-32-55L-25-45-20-56-11-43-4-56 4-44 11-56 20-44 28-55Z','#79ffd2')+at(0,-76,lock,0,.9)),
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
    repeat(4,k=>path(`M-4 ${-8-k*12}q-13-4-11-15q7 0 11 10q0-9 10-14q4 12-10 19`,'#4194e1cf','#164886',1.3))+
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
    line('M-5-15V-61M4-15V-61','#ffe697',3)+line('M-31-26V-64M31-18V-73',ink,3)+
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
    [[-26,-47],[23,-48],[1,-70]].map(([x,y],i)=>at(x,y,oval(0,-3,22,14,'#dc5636')+oval(-5,-10,15,10,'#ff9958')+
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
    motion('beat',at(0,-53,radial(14,oval(0,-26,7,13,gold))+dot(0,0,24,'#302c43')+dot(0,0,18,'none','#8a756e')+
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
    repeat(3,n=>box(-9,-19-22*n,18,5,ice))+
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
      dot(1,-29,4,lilac)+dot(-8,-21,2.6,ice)+dot(7,-15,2,cream))+radial(5,leaf(0,0,0,.65,'#e78ee2'),36)+shine(0,0,10,gold)+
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
    repeat(5,i=>leaf(0,-27,i*26-52,i%2?1.36:1.67,'#f8ffff'))+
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
 'M-32-2L-23 22Q0 32 23 22L32-2Z',
 'M-27-2Q-41 24-11 22V27H11V22Q41 24 27-2Z',
 'M-32-2L-32 13-19 25H19L32 13V-2Z',
 'M-27-2L-34 10-24 17-25 25H25L24 17 34 10 27-2Z',
 'M-32-2Q-28 18-12 18L-19 26H19L12 18Q28 18 32-2Z',
 'M-32-2V18L0 28 32 18V-2Z',
 'M-28-2L-38 12-29 21-16 19-8 27H8L16 19 29 21 38 12 28-2Z',
 'M-30-2L-24 10Q-38 22-18 25H18Q38 22 24 10L30-2Z',
 'M-30-2L-36 14-22 23-10 21 0 28 10 21 22 23 36 14 30-2Z'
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
const roots=['#80c865','#82d8f4','#ffbd47','#ff9669','#ffdb59','#78dbb7','#c99be6','#b6ece6','#96d474']
const specials=['welcome','badge-bolt','badge-flame','badge-map','badge-trophy','speed-clock']
function planter(id){
  const [type,family,tier]=id.split('-'),rare=type==='boss',night=type==='phoenix'
  const profile=night?+family:families.includes(family)?families.indexOf(family):8
  const trim=night?7:rare?6:({first:0,tier:1+Number(tier),master:5})[type]??specials.indexOf(id)
  const base=rare?'#dc9828':night?'#484485':clay[profile]
  const edge=rare?gold:night?ice:['#e8bc7a','#f9d5a1','#ecaa70','#a8d9bb','#f1bc5f','#ffeb98'][trim]
  const pot=path(pots[profile],base)+path('M0 7L28 1 18 20 0 24Z','#3021222a','none')+
    trims[trim]+path('M-33-3V4Q0 16 33 4V-3Z',edge)+oval(0,-3,33,9,edge)+oval(0,-3,28,6,'#623d32')
  return {pot,rare,night,profile,trim}
}
function face(color,mood){
  const eye=oval(8,-1,3.6,5.2,ink,'none')+dot(7,-3,1.55,'white','none')
  const eyes=mood===1?mirror(line('M5 0Q8-6 12 0',ink,3)):mood===2?eye+line('M-12 0L-6-1',ink,3):mirror(eye)
  return oval(0,0,19,13,color)+oval(-6,-8,6,2,'#ffffff66','none')+
    motion('eyes',eyes)+mirror(oval(12,4,3.3,1.9,'#f17e71','none'))+
    (mood===3?oval(0,5,2.5,2.9,ink):line('M-3 4Q0 9 3 4',ink,2))
}
export function plantArt({id},stage){
  const {pot,rare,night,profile,trim}=planter(id)
  const color=night?'#99edf3':rare?'#ffd761':roots[profile]
  const foliage=designs[id]()
  const young=stage<2
  const crownHeight=[-47,-63,-82,-87][stage]
  const spread=[.42,.67,.94,1][stage]
  const rosette=stage===0?mirror(leaf(9,-9,65,.62,grass)):stage===1?
    mirror(path('M4-8Q33-7 30-42Q8-40 4-8',pine)+line('M10-14L25-34',grass,2)):''
  const radiance=stage===3?motion('rays',at(0,-47,radial(14,path('M0-53L3-42 0-30-3-42Z','#ffdf7999','none'))))+
    mirror(leaf(17,-8,55,.95,night?ice:gold)+motion('spark',star(42,-58,.67,night?ice:gold))):''
  const jewels=rare||night?at(0,crownHeight,at(0,0,crown,0,young?.56:.73)+
    motion('twinkle',star(-27,15,.68,night?ice:gold)+star(31,23,.55)+star(19,1,.42,ice))):''
  const tempo=(2.9+profile*.19+trim*.087).toFixed(3)
  return `<svg class="zen-plant botanical${night?' nocturne':rare?' gilt':''}" data-species="${id}" viewBox="-56 -106 112 138" aria-hidden="true" style="--cycle:${tempo}s" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
    ${pot}${radiance}
    <g class="bot-shoot">${at(0,-8,foliage,0,spread)}${rosette}${jewels}</g>
    ${at(0,-12,face(color,(profile+trim+stage)%4),0,young?.83:1)}
  </svg>`
}


// Motion is attached to individual parts, so a beetle, pot or tap target
// never moves with the flower. Pauses and pivots follow the plant's form.
const movements={
  light:'opacity:.58;transform:scale(.77)',eyes:'transform:scaleY(.1)',rays:'transform:rotate(13deg);opacity:.65',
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
    const skip=name==='eyes'?94:name==='snap'?78:0
    const origin=['bell','pendulum','swing','trail','lantern'].includes(name)?'center top':
      ['bow','chime','wings','fan','wheat','flame','beam','flag'].includes(name)?'left bottom':'center'
    const time=({orbit:2,wind:2.4,turbine:1.5,tick:3,beat:.25,pendulum:.25,blink:.2,fiber:.62,light:.4,drum:.23,tune:.28,eyes:1.26})[name]||.71
    const ease=name==='tick'?'steps(12)':cycle?'linear':'ease-in-out'
    return `.botanical .petal-${name}{transform-box:fill-box;transform-origin:${origin};animation:bot-${name} calc(var(--cycle)*${time}) ${ease} infinite ${cycle?'normal':'alternate'}}
      @keyframes bot-${name}{${skip}%{transform:none}100%{${to}}}`
  }).join('')
  return parts+`
    .zen .bot-shoot{transform-origin:0 -4px;animation:bot-breathe var(--cycle) ease-in-out infinite alternate}
    .zen-happy .bot-shoot{animation-duration:1.4s}
    @keyframes bot-breathe{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
    .zen .botanical.nocturne{filter:drop-shadow(0 0 4px #8dedff)}
    .zen .botanical.gilt{filter:drop-shadow(0 0 3px #ffdc7b)}
    .zen .plant-card{display:grid;grid-template-columns:112px minmax(0,1fr);gap:10px;align-items:center;padding:8px 13px 8px 6px;border:1px solid var(--line);border-radius:16px;background:var(--panel)}
    .zen .plant-portrait{border-radius:48%;background:radial-gradient(ellipse closest-side,#9bcf9a66,#b1c77400);pointer-events:none}
    .zen .plant-portrait svg{display:block;width:100%;height:auto}
    .zen .plant-info{display:grid;gap:4px;line-height:1.3}
    .zen .plant-info strong{font-size:1.07rem}
    .zen .plant-info small{font-size:.81rem}
    .zen .plant-info p{margin:0;font-size:.89rem;line-height:1.4}
    .zen .plant-tag{display:inline-flex;align-items:center;gap:5px;border-radius:20px;background:#519c781f;padding:3px 8px;font-size:.72rem;font-weight:750}
    .zen .plant-tag:before{content:"";width:10px;height:7px;border-radius:10px 0;background:#46966c;transform:rotate(-22deg)}
    .zen .plant-head{display:flex;align-items:center;gap:5px 9px;flex-wrap:wrap}
    .zen .zen-scene{max-width:570px}
    .zen .zen-hint{min-height:1.35em}
    .zen .zen-slot svg.botanical{width:91%;transform:translateY(2%)}
    .zen .zen-slot .zen-thirst{width:14%;height:15%;right:5%;bottom:11%}
    @container(max-width:480px){
      .zen .plant-card{grid-template-columns:78px minmax(0,1fr);gap:6px;padding:8px}
      .zen .plant-head{gap:4px}
      .zen .plant-info strong{font-size:.96rem}
      .zen .plant-info p,.zen .plant-info small{font-size:.79rem}
      .zen .plant-portrait{grid-row:span 2}
      .zen .plant-info{display:contents}
      .zen .plant-info p,.zen .plant-info [data-zen-source]{grid-column:1/-1}
    }
    :root[data-quality=low] .zen-bed .botanical g{animation:none}
    :root[data-quality=low] .zen .botanical{filter:none}
    @media(prefers-reduced-motion:reduce){.botanical g{animation:none!important}}
  `
}
