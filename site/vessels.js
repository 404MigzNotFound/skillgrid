// Keep the same boat button and horn action on every navigable coast.
const craft={
 cyber:`<path d="M20 61L78 49 111 66 88 84 36 81Z" fill="#de5439"/>
 <path d="M20 61L111 66 91 74 34 73Z" fill="#fff2df"/>
 <path d="M28 61L43 33 73 33 87 63Z" fill="#f3f8ff"/>
 <path d="M38 48L44 36 68 37 73 49Z" fill="#254878"/>
 <path d="M47 36L45 48M58 36V49" stroke="white" stroke-width="3"/>
 <path d="M30 32L81 33" stroke="#dc5538" stroke-width="6"/>
 <path d="M60 29V9M46 15H73" stroke="#3b4d76" stroke-width="4"/>
 <circle cx="46" cy="30" r="5" fill="#ffc957"/>`,
 net:`<path d="M18 71L109 76 95 85 32 81Z" fill="#743e2d"/>
 <path d="M22 59L109 65 97 72 30 69Z" fill="#d9823c"/>
 <path d="M37 65L48 79M80 67L92 79" stroke="#ffe9a6" stroke-width="5"/>
 <path d="M62 69L50 9" stroke="#74422b" stroke-width="4"/>
 <path d="M50 10Q18 37 22 53L58 61" fill="#fff3d6"/>
 <path d="M50 10L100 62 62 59" fill="#fa7b36"/>
 <path d="M33 30L55 34 83 45 94 57 26 40Z" fill="#117583"/>`,
 trade:`<path d="M12 62L113 68 90 88 34 81Z" fill="#8f4330"/>
 <path d="M16 65L108 71" stroke="#ffe093" stroke-width="5"/>
 <path d="M40 63V18M78 65V5" stroke="#774529" stroke-width="4"/>
 <path d="M20 27L58 28Q49 45 58 58L14 55Q25 40 20 27" fill="#fff6d5"/>
 <path d="M59 15L102 16Q95 39 106 61L60 59Q68 42 59 15" fill="#fff3d7"/>
 <path d="M80 23L82 51M69 36L94 37" stroke="#db5a34" stroke-width="7"/>
 <path d="M37 74L87 78" stroke="#ffcf59" stroke-dasharray="5 6" stroke-width="4"/>`,
 ai:`<path d="M6 62L48 35 98 52 122 73 52 82Z" fill="#243273"/>
 <path d="M7 58L46 38 117 69 51 73Z" fill="#cddfff"/>
 <path d="M27 56Q45 15 80 42L94 61Z" fill="#e8fcff"/>
 <path d="M35 53Q49 28 74 43L85 58Z" fill="#394995"/>
 <path d="M19 65L52 77 114 71M45 51L77 55" stroke="#5affff" stroke-width="4"/>
 <path d="M67 36L74 16 83 46Z" fill="#6f6beb"/>
 <circle cx="74" cy="17" r="4" fill="#fa89ff"/>`,
 music:`<path d="M10 65Q22 47 56 55T116 56Q113 83 71 85T10 65" fill="#9f4061"/>
 <path d="M17 61Q52 74 110 60" fill="none" stroke="#ffce78" stroke-width="5"/>
 <path d="M29 62V33H94V62" fill="#cd546c" stroke="#7f3256" stroke-width="4"/>
 <path d="M14 36L64 8 107 36Z" fill="#862f58"/>
 <path d="M22 36L63 9 51 36M70 36L63 9 100 36" fill="#ffbf7d"/>
 <rect x="40" y="36" width="42" height="29" fill="#452548"/>
 <path d="M26 37H99" stroke="#ffdf89" stroke-width="5"/>
 <g fill="#ffe08a"><circle cx="32" cy="51" r="7"/><circle cx="90" cy="51" r="7"/></g>
 <path d="M50 60H70M56 61V45L68 48" fill="none" stroke="#f7b671" stroke-width="3"/>`,
 software:`<path d="M12 57L118 66 96 86 36 80Z" fill="#3a4158"/>
 <path d="M23 68L109 75" stroke="#eb7c41" stroke-width="6"/>
 <path d="M74 58L74 17H90L91 61Z" fill="#9b4d36"/>
 <path d="M70 15L95 16M73 29H91" stroke="#343047" stroke-width="7"/>
 <path d="M26 60V35H67V63Z" fill="#f0b064"/>
 <path d="M32 47H60" stroke="#222e48" stroke-width="10" stroke-dasharray="7 3"/>
 <path d="M20 34L70 35" stroke="#884b30" stroke-width="6"/>
 <g fill="#262735" stroke="#bb6c41" stroke-width="2"><circle cx="47" cy="72" r="8"/><circle cx="85" cy="74" r="8"/></g>
 <path d="M97 62V50H111V64Z" fill="#d68140"/>`
}

// The animated pieces share the original view box. Put the motion on
// HTML layers so transforming a pennant never lays out the SVG path.
const flags={
 cyber:[70,18.5,'<path d="M70 13L90 19 70 24" fill="#ee6239"/>'],
 net:[51,13.5,'<path d="M51 8L76 13 53 19Z" fill="#ffbb42"/>'],
 trade:[78,9.5,'<path d="M78 5L106 10 78 14" fill="#f97c38"/>']
}
const vector=body=>`<svg viewBox="0 0 130 104">${body}</svg>`
export function vessel(id){
 const flag=flags[id]
 const hull='<path d="M16 84Q37 84 46 88T106 89M26 92L52 95M84 97H98" stroke="#e4fbff" stroke-width="2" fill="none"/>'+craft[id]
 return `<i class="craft" aria-hidden="true">${vector(hull)}
  <i class="reflection">${vector('<ellipse cx="65" cy="84" rx="46" ry="10" fill="#174685"/><path d="M39 88L97 90 78 98 54 96Z" fill="#bee4fc"/>')}</i>
  ${flag?`<i class="pennant" style="transform-origin:${flag[0]*100/130}% ${flag[1]*100/104}%">${vector(flag[2])}</i>`:''}
 </i>`
}
