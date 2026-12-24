// Original line icons and pixel art. All graphics are local, including the night skyline.
const shapes={
  map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17',
  flask:'M9 3h6M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  trophy:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5m-4 1h8',
  flame:'M12 2q9 8 8 13a8 8 0 0 1-16-1q0-3 3-6l2 4q4-4 3-10Z',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z', down:'m6 9 6 6 6-6', right:'M4 12h16m-6-6 6 6-6 6', back:'M20 12H4m6-6-6 6 6 6',
  check:'m4 12 5 5L20 6', x:'M5 5l14 14M19 5 5 19',
  lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM7 10V7a5 5 0 0 1 10 0v3M12 14v3',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
  terminal:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM6 9l3 3-3 3m6 0h5',
  key:'M14 13a6 6 0 1 0-3-3L2 19v3h5v-3h3v-3ZM17 7h.1',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  shield:'M12 2q5 3 9 3v6q0 7-9 11-9-4-9-11V5q4 0 9-3ZM8 12l3 3 5-6',
  radar:'M21 10a9 9 0 1 1-6-7M17 12a5 5 0 1 1-5-5M12 12l9-9',
  layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  activity:'M2 12h5l3-9 4 18 3-9h5',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  network:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4',
  exchange:'M3 8h17l-5-5M21 16H4l5 5',candles:'M7 2v4m0 10v5M4 6h6v10H4zM17 4v6m0 8v4m-3-12h6v8h-6z',
  trend:'M2 18l7-8 4 4 9-10m-7 0h7v7',
  target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8m-3-2v5h5',
  nodes:'M7 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M7 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M22 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M7 6l9 5m-9 7 9-5',
  chat:'M5 3h14q2 0 2 2v11q0 2-2 2h-9l-6 4v-4q-1 0-1-2V5q0-2 2-2ZM7 9h10M7 13h6',
  cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
  list:'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
  book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  restart:'M3 4v6h6M3 10a9 9 0 1 1 1 7', arrow:'m9 5 7 7-7 7'
}
function icon(name,size=18,solid=false) {
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${solid?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[name]}"/></svg>`
}
function rect(x,y,w,h,c,opacity=1){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${opacity}"/>`
}
function sprite(rows,palette,x=0,y=0,scale=1){
  return `<g transform="translate(${x} ${y}) scale(${scale})">`+rows.map((row,j)=>row.match(/(.)\1*/g).reduce(([s,i],r)=>{
    const fill=palette[r[0]]
    return [s+(fill?rect(i,j,r.length,1,fill):''),i+r.length]
  },['',0])[0]).join('')+'</g>'
}
const palettes={
  cyber:['#180e38','#382073','#6533c8','#8655fc','#b68cff','#dec6ff','#fff2ff'],
  net:['#08162f','#0b3971','#13539b','#168de3','#62d6ff','#a8f3ff','#eaffff'],
  trade:['#042124','#085151','#078a73','#00be88','#51efa6','#b6ffd4','#eeffef'],
  ai:['#35192a','#803622','#c3551e','#f57e1c','#ffaf42','#ffdc79','#fffbd0']
}
const shield=[
  '.........66.........','.......665566.......','.....6655445566.....','..6665544444455666..',
  '66554433333333445566','65443322222222334455','54332233333333223345','54323333332222222345',
  '54323333555522222345','54323335666652222345','54323335666652222345','54323335666652222345',
  '54323322566522222345','.542322256652221245.','.543222556655211345.',
  '..5432211111111344..','..5433211111112345..','...54332211112345...','....543322112345....',
  '.....5433322345.....','......55433344......','........5444........','.........44.........'
]
const server=['...55555...','.554444455.','54443333445','43332222223','32221111112','32211116412','22211111112','14544333331','32322222222','32211116412','22211111112','.111222221.']
function badge(id) {
  const p=palettes[id]
  let s=''
  if(id==='cyber') s=sprite(shield,p,6,5)
  if(id==='net'){
    s=rect(15,11,2,6,p[4])+rect(7,16,18,2,p[4])+rect(6,17,2,6,p[4])+rect(24,17,2,6,p[4])
    s+=sprite(server,p,10,2)+sprite(server,p,1,18)+sprite(server,p,20,18)
  }
  if(id==='trade'){
    for(const [x,y,h] of [[4,21,6],[10,16,9],[16,18,5],[22,11,10]]){
      s+=rect(x+1,y-2,1,h+5,p[5])+rect(x,y,4,h,p[2])+rect(x,y,3,h,p[4])+rect(x,y,1,h,p[5])
    }
    s+=sprite(['..................555555','....................5555','...................55555','..................555.55','........55.......555..55','.......5555.....555.....','......55..55...555......','.....55....555555.......','....55......5555........','...55...................','..55....................','.55.....................'],p,3,2)
  }
  if(id==='ai'){
    for(let i=7;i<27;i+=4) s+=rect(i,3,2,26,p[5])+rect(3,i,26,2,p[4])
    s+=rect(5,5,22,22,p[2])+rect(5,5,21,20,p[5])+rect(6,6,20,19,p[3])+rect(8,8,16,15,p[0])+rect(9,9,15,14,p[1])
    s+=sprite(['.555..55555','55.55...5..','55.55...5..','55555...5..','55.55...5..','55.55...5..','55.55.55555'],p,11,12)
  }
  for(const [x,y] of [[2,7],[27,2],[29,15],[5,29],[25,26],[1,21]]) s+=rect(x,y,1,1,p[5])
  return `<svg class="pixel" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">${s}</svg>`
}
function avatar(){
  const s=sprite(['...4......4...','...44....44...','..3444444443..','.343333333343.','34322222222343','33200000000233','33205500550233','23206600660232','13200000000231','.132211112231.','..1333333331..','...12222221...'],palettes.cyber,2,3)
  return `<svg viewBox="0 0 18 18" width="37" aria-hidden="true" shape-rendering="crispEdges">${s}</svg>`
}
function skyline(id) {
  const p=palettes[id], dark='#100e20', bright='#78ffe4'
  let seed=44
  const rand=(n)=>{seed=seed*16807%2147483647;return Math.floor(n*seed/2147483647)}
  let city=''
  for(let i=0;i<68;i++) city+=rect(rand(180),rand(48),1,1,p[6],rand(8)/10+.2)
  city+=sprite(['.....55555.....','...555666655...','..55666666655..','.5566666666655.','.5666666666665.','556666666666655','566666666666665','566666666666665','555555555555555','.5555555555555.','.4444444444444.','..44444444444..','...333333333...','.....33333.....'],p,38,9)
  for(let k=0;k<2;k++){
    for(let x=-4;x<180;){
      const w=6+rand(10),y=19+rand(22)+k*9
      const c=k?dark:p[1]
      city+=rect(x,y,w,65-y,c)+rect(x+2,y-3,w-4,4,c)
      if(rand(3)===1) city+=rect(x+4,y-10,1,8,c)+rect(x+4,y-10,1,1,p[5])
      for(let j=2;j<w-1;j+=3) for(let r=y+2;r<58;r+=4) if(rand(3)) city+=rect(x+j,r,1+rand(2),2,p[2+rand(4)],.8)
      x+=w+rand(2)
    }
  }
  city+=rect(0,57,180,16,'#0c0a19')+rect(0,57,180,1,p[3])+rect(0,59,180,2,p[1])
  // CRT, vent, phosphor screen, base and stepped keyboard.
  city+=rect(73,14,39,40,dark)+rect(71,16,43,36,dark)+rect(73,15,36,37,p[4])+rect(72,17,37,33,p[3])
  city+=rect(106,16,6,34,p[1])+rect(74,18,31,26,p[5])+rect(75,19,30,25,p[1])+rect(76,20,28,23,dark)
  city+=rect(78,22,24,19,'#172345')+rect(78,22,24,2,'#253556')
  city+=sprite(['66..............','.66.............','..66............','...66...........','....66..........','...66...........','..66............','.66.....6666666.','66..............'],{6:bright},82,27)
  city+=rect(75,46,13,2,p[1])+rect(101,46,3,2,bright)+rect(78,52,24,4,p[2])+rect(72,55,37,2,p[4])
  city+=rect(70,59,40,2,p[5])+rect(68,61,44,3,p[3])+rect(66,64,48,2,p[1])
  for(let i=71;i<110;i+=4) city+=rect(i,61,3,1,p[5])
  city+=rect(120,49,9,11,p[2])+rect(121,50,3,8,p[3])+rect(120,49,9,2,p[5])+rect(129,51,3,2,p[3])+rect(130,53,2,3,p[3])+rect(129,56,3,1,p[3])
  city+=sprite(['..5....5.','...5....5','...5....5','..5....5.','.5....5..','..5....5.'],p,120,40)
  for(const x of [16,149])city+=sprite(['......3.........','......43...4....','..4...34..43....','..44..34.43...3.','...34.23.3..43..','....342323443...','.....233332.....','....44444444....','....32222223....','.....322223.....','.....322223.....'],p,x,38,2)
  return `<svg class="sky" viewBox="0 0 180 70" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${p[0]}"/><stop offset=".52" stop-color="${p[3]}"/><stop offset=".8" stop-color="${p[5]}"/></linearGradient></defs><rect width="180" height="70" fill="url(#sky)"/>${city}</svg>`
}
export { icon, badge, avatar, skyline }
