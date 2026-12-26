import {icon} from './art.js'
import {refresh} from './world.js'

const themes=['auto','sun','moon']
const labels={auto:'Auto',sun:'Day',moon:'Night',clear:'Clear',mist:'Light Mist',rain:'Rain Shower',
 drizzle:'Drizzle',snow:'Snow',leaves:'Golden Breeze',flies:'Fireflies',calm:'Calm',off:'Off'}
const cycle=['clear','rain','mist','leaves']
const symbols={drizzle:'rain',flies:'star',leaves:'tree',off:'minus',calm:'cloud'}
const key='skillgrid.lighting'
const root=document.documentElement
const themeColor=document.querySelector('meta[name=theme-color]')
let mode='auto',preference,source='cycle',due=Infinity,weatherTimer
try{const saved=localStorage.getItem(key);if(themes.includes(saved))mode=saved}catch{}

export const sky={night:false,weather:'clear',sunset:0}
// One session clock shared by all views. A saved effect sets the opening
// weather. Neither scheduled events nor pill clicks change the save.
function begin(weather,origin){
 clearTimeout(weatherTimer)
 sky.weather=weather
 source=origin
 due=Infinity
 if(weather==='off'||weather==='calm')return
 const duration=120000+Math.floor(Math.random()*120001)
 due=Date.now()+duration
 weatherTimer=setTimeout(()=>advance(false),duration)
}

function advance(manual){
 const i=cycle.indexOf(sky.weather)
 const choices=cycle.filter(weather=>weather!==sky.weather)
 const next=manual?cycle[(i+1)%cycle.length]:choices[Math.floor(Math.random()*choices.length)]
 begin(next,manual?'manual':'cycle')
 update()
 const pill=document.querySelector('[data-weather-pill]')
 if(pill&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  pill.animate?.([{boxShadow:'0 0 0 0 #d49a42bb'},{boxShadow:'0 0 0 8px #d49a4200'}],{duration:900})
}

function update(){
 const date=new Date(),hour=date.getHours()
 const night=mode==='moon'||mode==='auto'&&(hour<6||hour>=18)
 const weather=sky.weather
 const sunset=new Date(date).setHours(18,0,0,0)
 const warmth=weather==='clear'&&!night?Math.max(0,1-Math.abs(Date.now()-sunset+1500000)/3600000):0
 sky.night=night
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
 }
 if(pill){
  const symbol=weather==='clear'?(night?'moon':'sun'):symbols[weather]||weather
  const label=weather==='clear'&&!night?'Sunny':labels[weather]
  pill.title=label+' · Next weather event'
  pill.setAttribute('aria-label',pill.title)
  pill.setAttribute('aria-live','polite')
  pill.dataset.source=source
  if(pill.dataset.weatherPill!==weather+symbol){
   pill.dataset.weatherPill=weather+symbol
   pill.innerHTML=icon(symbol,17)+'<span>'+label+'</span>'
  }
 }
 const map=document.querySelector('.map-window')
 if(map)refresh(map)
}

export function wireClimate(setting){
 const value=Object.hasOwn(labels,setting)&&!themes.includes(setting)?setting:'auto'
 if(preference!==value){
  preference=value
  begin(value==='auto'?'clear':value,value==='auto'?'cycle':'manual')
 }
 document.querySelector('[data-lighting]').onclick=()=>{
  mode=themes[(themes.indexOf(mode)+1)%3]
  try{localStorage.setItem(key,mode)}catch{}
  update()
 }
 update()
}
// Handle the pill before the header's delegated settings action, including
// after the HUD is rebuilt. Display preferences remain in Settings.
document.addEventListener('click',e=>{
 if(!preference||!e.target.closest?.('[data-weather-pill]'))return
 e.preventDefault()
 e.stopPropagation()
 advance(true)
},true)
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
 // Tabs returning from sleep catch up once, without a burst of events.
 if(Date.now()>=due)advance(false)
 else if(preference)update()
 alarm=setTimeout(clock,60010-Date.now()%60000)
}
document.addEventListener('visibilitychange',clock)
window.addEventListener('pageshow',clock)
clock()
