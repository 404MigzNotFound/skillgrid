// The sprite coordinates and IDs are permanent. Progress codes store only an ID and edit time.
export const names=['Cyber Scout','Packet Ranger','Chart Alchemist','Neural Weaver','Synth Maestro',
  'Lighthouse Keeper','Harbor Captain','Circuit Engineer','Cozy Scholar','Island Architect']
export function validAvatar(a){
  return a && Object.keys(a).length===2 && Number.isInteger(a.id) && a.id>=0 && a.id<names.length &&
    Number.isSafeInteger(a.at) && a.at>0 && a.at<=Date.now()+86400000
}
export function newest(a,b){
  if(!validAvatar(a))return validAvatar(b)?b:null
  if(!validAvatar(b))return a
  return b.at>a.at||b.at===a.at&&b.id>a.id?b:a
}
export function portrait(id=0){
  return `<span class="portrait" aria-hidden="true" style="background-position:${id%5*25}% ${id<5?0:100}%"></span>`
}
export function gallery(id=0){
  return `<div class="faces" role="group" aria-label="Choose your avatar">
    <h3>Choose your avatar <small>${names[id]}</small></h3>
    ${names.map((name,i)=>`<button type="button" aria-pressed="${i===id}" data-avatar="${i}" aria-label="${name}" title="${name}">${portrait(i)}<span>${name}</span></button>`).join('')}
  </div>`
}
