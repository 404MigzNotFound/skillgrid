import {icon} from './art.js'
import {refresh} from './world.js'

const themes=['auto','sun','moon']
const labels={auto:'Auto',sun:'Day',moon:'Night',clear:'Clear',mist:'Mist',rain:'Rain',
 drizzle:'Drizzle',snow:'Snow',leaves:'Leaves',flies:'Fireflies',calm:'Calm',off:'Off'}
// A soft transition every four minutes, even if the permission prompt stays open.
const sequence=['clear','mist','drizzle','rain','mist','clear','snow']
const symbols={drizzle:'rain',flies:'star',leaves:'tree',off:'minus',calm:'cloud'}
const key='skillgrid.lighting'
const root=document.documentElement
const themeColor=document.querySelector('meta[name=theme-color]')
let mode='auto',preference,live,nextCheck=0,request,permissionDenied=false
try{const saved=localStorage.getItem(key);if(themes.includes(saved))mode=saved}catch{}

export const sky={night:false,weather:'clear',sunset:0}
export function conditions(code){
 if([0,1].includes(code))return 'clear'
 if([2,3,45,48].includes(code))return 'mist'
 if([51,53,55,56,57].includes(code))return 'drizzle'
 if([61,63,65,66,67,80,81,82,95,96,97,99].includes(code))return 'rain'
 if([71,73,75,77,85,86].includes(code))return 'snow'
 return null
}

// A denied or unanswered prompt never blocks the local clock. Only send
// approximate coordinates, and keep both location and forecast out of sync.
async function forecast(){
 if(request||permissionDenied||!navigator.geolocation||!window.isSecureContext)return
 const controller=request=new AbortController()
 const {signal}=controller
 const timeout=setTimeout(()=>controller.abort(),15000)
 try{
  const position=await new Promise((resolve,reject)=>{
   signal.addEventListener('abort',()=>reject(signal.reason),{once:true})
   navigator.geolocation.getCurrentPosition(resolve,reject,{maximumAge:900000,timeout:8000,enableHighAccuracy:false})
  })
  if(signal.aborted)return
  const {latitude,longitude}=position.coords
  const params=new URLSearchParams({latitude:latitude.toFixed(1),longitude:longitude.toFixed(1),
    current:'weather_code',daily:'sunset',timezone:'auto',timeformat:'unixtime',forecast_days:1})
  const response=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
  if(!response.ok)throw Error('Weather unavailable')
  const body=await response.json(),weather=conditions(body.current?.weather_code)
  if(!signal.aborted)live=weather?{weather,sunset:body.daily?.sunset?.[0]*1000}:null
 }catch(error){
  if(request===controller)live=null
  if(error?.code===1)permissionDenied=true
 }finally{
  clearTimeout(timeout)
  if(request===controller){
   request=null
   update()
  }
 }
}

function update(){
 const date=new Date(),hour=date.getHours()
 const night=mode==='moon'||mode==='auto'&&(hour<6||hour>=18)
 const automatic=preference==='auto'
 if(automatic&&Date.now()>=nextCheck&&!document.hidden){
  nextCheck=Date.now()+30*60000
  forecast()
 }
 const weather=automatic?(live?.weather||sequence[Math.floor(Date.now()/240000)%sequence.length]):preference
 const sunset=live?.sunset||new Date(date).setHours(18,0,0,0)
 const warmth=weather==='clear'&&!night?Math.max(0,1-Math.abs(Date.now()-sunset+1500000)/3600000):0
 sky.night=night
 sky.weather=weather
 sky.sunset=warmth
 const theme=night?'night':'day'
 root.dataset.theme=theme
 root.dataset.weather=weather
 document.body.style.setProperty('--sunset',warmth.toFixed(3))
 themeColor.content=night?'#0F1E26':'#9bcac1'
 const toggle=document.querySelector('[data-lighting]'),pill=document.querySelector('[data-weather-pill]')
 if(toggle){
  const next=themes[(themes.indexOf(mode)+1)%3]
  toggle.title='Lighting · '+labels[mode]+(mode==='auto'?' ('+theme+')':'')+'. Switch to '+labels[next]
  toggle.setAttribute('aria-label',toggle.title)
  if(toggle.dataset.lighting!==mode){
   toggle.dataset.lighting=mode
   toggle.innerHTML=icon(mode,19)
  }
  const source=automatic?(live?'Local · Open-Meteo':'Timed cycle'):'Manual'
  const symbol=weather==='clear'?(night?'moon':'sun'):symbols[weather]||weather
  pill.title=labels[weather]+' · '+source+'. Weather settings'
  pill.setAttribute('aria-label',pill.title)
  if(pill.dataset.weatherPill!==weather+symbol+source){
   pill.dataset.weatherPill=weather+symbol+source
   pill.dataset.source=automatic?(live?'local':'cycle'):'manual'
   pill.innerHTML=icon(symbol,17)+'<span>'+labels[weather]+'</span>'
  }
 }
 const map=document.querySelector('.map-window')
 if(map)refresh(map)
}

export function wireClimate(setting){
 const value=Object.hasOwn(labels,setting)&&!themes.includes(setting)?setting:'auto'
 if(preference!==value){
  request?.abort()
  request=live=null
  nextCheck=0
  preference=value
 }
 document.querySelector('[data-lighting]').onclick=()=>{
  mode=themes[(themes.indexOf(mode)+1)%3]
  try{localStorage.setItem(key,mode)}catch{}
  update()
 }
 update()
}
window.addEventListener('storage',e=>{
 if(e.key!==key&&e.key!==null)return
 mode=themes.includes(e.newValue)?e.newValue:'auto'
 if(preference)update()
})
// Align to local minute boundaries, including the 06:00 and 18:00 switches.
let alarm
function clock(){
 clearTimeout(alarm)
 if(document.hidden)return
 if(preference)update()
 alarm=setTimeout(clock,60010-Date.now()%60000)
}
document.addEventListener('visibilitychange',clock)
window.addEventListener('pageshow',clock)
clock()
