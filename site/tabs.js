import {reduced} from './game.js'

// Keep route changes synchronous. Only the painted selection and new content
// move, so a second tap can take over without waiting for an exit callback.
const active={
  page:'nav [aria-current]',path:'.paths [aria-pressed=true]',
  view:'.switch [aria-pressed=true]',part:'.parts [aria-pressed=true]',
  lab:'.lab-choice[aria-pressed=true]'
}
const running=new Set()
function play(el,frames,duration,cleanup){
  const motion=el.animate(frames,{duration,easing:'cubic-bezier(.22,.86,.28,1.075)',id:'tab-motion',fill:cleanup?'both':'none'})
  running.add(motion)
  motion.onfinish=motion.oncancel=()=>{
    running.delete(motion)
    cleanup?.()
  }
}
function settle(){
  for(const motion of running)motion.finish()
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',settle)
window.addEventListener('resize',settle)

function marker(button,kind){
  const strip=button.parentElement
  const index=[...strip.children].indexOf(button)
  if(kind==='lab')return {index}
  const moving=strip.querySelector('.tab-ink')
  const box=button.getBoundingClientRect(),rail=strip.getBoundingClientRect()
  const line=kind==='part'
  const top=line?box.bottom-rail.top-2:box.top-rail.top
  const radius=line?3:kind==='view'?12:14
  const style=getComputedStyle(moving||button)
  return {
    index,
    clipPath:moving?style.clipPath:`inset(${top}px ${rail.right-box.right}px ${rail.bottom-box.bottom-(line?1:0)}px ${box.left-rail.left}px round ${radius}px)`,
    backgroundColor:line&&!moving?style.color:style.backgroundColor
  }
}
function slide(button,kind,from,to){
  const strip=button.parentElement
  const ink=document.createElement('i')
  ink.className='tab-ink'
  ink.setAttribute('aria-hidden','true')
  // A moving window over the light lettering keeps even a skipped tab legible
  // as the dark selection passes across it. The real buttons stay clickable.
  if(kind==='page'){
    for(const tab of strip.children){
      const label=document.createElement('span')
      label.className='tab-label'
      label.innerHTML=tab.innerHTML
      ink.append(label)
    }
  }
  strip.append(ink)
  play(ink,[{clipPath:from.clipPath,backgroundColor:from.backgroundColor},
    {clipPath:to.clipPath,backgroundColor:to.backgroundColor}],310,()=>ink.remove())
}

function enter(el,dx,dy=0,duration=320){
  if(!el)return
  play(el,[
    {opacity:0,transform:`translate3d(${dx}px,${dy}px,0) scale(.982)`},
    {opacity:1,transform:'translate3d(0,0,0) scale(1)'}
  ],duration)
}

export function prepareTabs(app,screen,path,action){
  if(!app.dataset.view||document.hidden||reduced()||!app.animate)return
  const kind=app.dataset.view!==screen?'page':app.dataset.track!==path?'path':action
  if(!active[kind])return
  const old=document.querySelector(active[kind])
  if(!old)return
  const from=marker(old,kind)
  const rail=kind==='page'&&app.querySelector('.paths')?.getBoundingClientRect()
  let measured
  function animate(){
    const selected=document.querySelector(active[kind])
    if(!selected)return
    const to=measured||marker(selected,kind)
    const sign=Math.sign(to.index-from.index)
    if(!sign)return
    if(kind!=='lab')slide(selected,kind,from,to)
    const distance=sign*Math.min(innerWidth*.02,28)
    const quest=app.querySelector('.quest')
    if(quest)quest.style.animation='none'
    if(kind==='part'){
      enter(app.querySelector('.figure'),distance,0,260)
      enter(app.querySelector('.summary'),distance*.5,0,220)
    }else if(kind==='lab'){
      enter(app.querySelector('.labcard'),0,sign*16,250)
    }else{
      if(kind==='page'){
        const paths=app.querySelector('.paths')
        if(rail&&paths){
          const offset=rail.left-paths.getBoundingClientRect().left
          play(paths,[{transform:`translateX(${offset}px)`},{transform:'translateX(0)'}],360)
        }else enter(paths,0,-8)
      }
      enter(app.querySelector('.active .islet,.listing'),distance*2,5,380)
      if(kind!=='view'){
        enter(app.querySelector('.arcade,.vault'),distance,6)
        enter(app.querySelector('.detail'),distance*.65)
      }
    }
  }
  animate.measurePath=button=>{if(kind==='path')measured=marker(button,kind)}
  return animate
}
