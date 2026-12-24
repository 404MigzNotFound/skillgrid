// Each picture is a projection of the same live state used for checking.
import {distribution} from './cases.js'
const ink='#403830',green='#2a785b',red='#b45535',gold='#d9a747',blue='#547d94'
const label=(x,y,v,fill=ink)=>`<text x="${x}" y="${y}" fill="${fill}" text-anchor="middle" font-size="11" font-weight="650">${v}</text>`
const block=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" rx="4" fill="${c}"/>`
const line=(x,y,u,v,c)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="2"/>`
const meter=(y,title,v,max,color)=>label(65,y+11,title)+block(126,y,177,14,'#d9cfbb')+block(126,y,Math.min(1,v/max)*177,14,color)
export function diagram(m,x){
 const [a,b,c]=x
 const reports=m.run(x)
 switch(m.id){
 case 0:case 2:case 3:
  return reports.map((r,i)=>block(14,5+i*27,292,23,r.ok?green:red)+label(160,21+i*27,r.label+' · '+r.report,'#fff')).join('')
 case 4:case 5:case 7:{
  const size=m.id===4?256:2**(32-a)
  return label(160,22,'Address space · 256 addresses')+block(13,36,294,27,'#ddd0b5')+
  block(13,36,size*1.15,27,green)+(m.id===7?block(13+c*1.15,52,2**(32-b)*1.15,22,c<size?red:blue):line(13+(m.id===4?a:b)*1.15,28,13+(m.id===4?a:b)*1.15,79,red))+
  label(160,100,m.id===7?'East · green    West · blue    Overlap · red':'Host marker · terracotta')
 }
 case 8:return label(160,22,'100 paper credits')+block(10,38,300,32,gold)+block(10,38,a*3,32,green)+block(10+a*3,38,b*3,32,a+b>100?red:blue)+label(160,94,'Orchard '+a+' · Rail '+b+' · Cash '+(100-a-b))
 case 9:case 10:case 11:{
  const loss=[6*a-2*b,a*b,b*.2][m.id-9],limit=m.id===9?36:60
  return label(160,20,m.id===11?'Second stress test':'Paper exposure')+meter(38,'Loss '+loss.toFixed(1),loss,limit*2,loss<=limit?green:red)+meter(68,'Limit '+limit,limit,limit*2,blue)
 }
 case 12:return line(38,8,38,102,ink)+line(38,102,296,102,ink)+line(38,102-b*6,288,102-(a*5+b)*6,green)+[2,4].map(q=>`<circle cx="${38+q*50}" cy="${102-(q*3+1)*6}" r="5" fill="${red}"/>`).join('')+label(224,21,'Target readings',red)
 case 13:return meter(21,'Coastal · '+a,a,100,green)+meter(51,'Inland · '+(b+20),b+20,100,blue)+label(160,97,c?'Group metrics visible':'Aggregate metrics only')
 case 14:return distribution(a,b).map((p,i)=>meter(8+27*i,['Bay','Cove','Harbor','Reef'][i]+' '+Math.round(p*100)+'%',p,1,i===0?green:blue)).join('')
 case 20:return meter(25,'Read count',a===1?10+b:1000,1000,a===1?green:red)+meter(64,'Matches',Math.min(8,b),8,blue)
 case 21:return [0,1].map(i=>line(22,55,135,24+i*64,i?blue:green)+line(135,24+i*64,265,55,i?blue:green)).join('')+label(137,16,'Timeout · '+a+'s')+label(137,106,b?'Retry log':'No retries')+block(240,36,75,38,c&&a===8&&b?green:red)+label(277,59,!c?'Untested':a===8&&b?'Merged':'Failed','#fff')
 case 22:case 23:return [0,1].map(i=>meter(23+i*36,m.id===22?['Capacity','Origin load'][i]:['Node A','Node B'][i],m.id===22?[a*20,100-b][i]:[b,100-b][i],100,i?blue:green)).join('')+label(160,103,m.id===22?'Requests per second':'100 rps · Limits 40 / 60')
 case 25:return block(16+6*8,18,160,72,'#afcba5')+block(16+a*8,48,b*8,21,'#c5613dcc')+label(141,36,'Solid sprite · 6–25')+label(160,107,'Collision bounds · '+a+'–'+(a+b-1))
 case 26:return `<circle cx="116" cy="58" r="${a*1.15}" fill="#aecdb7"/><circle cx="116" cy="58" r="${b*1.15}" fill="#ce7555"/>`+[8,24,40].map(d=>`<circle cx="${116+1.15*d}" cy="58" r="3" fill="#443722"/>`).join('')+label(240,45,'Detect · '+a)+label(240,65,'Attack · '+b)+label(240,85,c?'Patrol enabled':'No return')
 case 27:return meter(22,'Render time',7+a/4,30,7+a/4<16.67?green:red)+meter(52,'Budget',1000/60,30,blue)+label(160,97,'Physics · '+b+' Hz')
 case 30:return meter(24,'Demand',245,480,blue)+meter(60,'Capacity',(c?Math.min(b,7):a)*40,480,green)+label(160,104,c?'Automatic scaling':'Fixed pool')
 case 31:return block(14,34,292,36,red)+block(14,34,292*c/100,36,b&&a===8?green:gold)+label(160,19,'Revision '+a+' · '+(b?'Probed':'No probe'))+label(160,95,'Recovery '+c+'% · Previous '+(100-c)+'%')
 default:return ''
 }
}
