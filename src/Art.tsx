const paths = {
  diagnostic:'M9 5H6a2 2 0 0 0-2 2v13h16V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 13l3 3 5-6',
  atlas:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
  teacher:'M3 3v18h18M8 16v-5m5 5V5m5 11V8',
  play:'M6 4l13 8-13 8z',
  reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  next:'M4 12h16m-6-6 6 6-6 6',
  check:'M4 12l5 5L20 6',
  save:'M8 18H6a5 5 0 0 1-1-9 7 7 0 0 1 14 1 4 4 0 0 1-1 8h-2M9 14l2 2 5-5',
  fraction:'M12 3a9 9 0 1 0 9 9h-9zM15 2v7h7a9 9 0 0 0-7-7z',
  percent:'M5 19L19 5M7 4a3 3 0 1 0 .01 0M17 14a3 3 0 1 0 .01 0',
  negative:'M2 12h20m-3-3 3 3-3 3M5 9v6m5-6v6m5-6v6',
  bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 21h4M10 9l2 2 2-2m-2 2v6',
  close:'M5 5l14 14M5 19L19 5',
  back:'M20 12H4m6-6-6 6 6 6',
  spark:'M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3M19 2v6m-3-3h6'
}
export function Icon({name,size=18}:{name:keyof typeof paths,size?:number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
export function UnitIcon({unit}:{unit:number}) {
  return <span className={'unit u'+unit}><Icon name={(['fraction','percent','negative'] as const)[unit]} size={21}/></span>
}

export function Logo() {
  return <svg width="39" height="39" viewBox="0 0 40 40" aria-hidden="true">
    <path fill="#076955" d="M1 10L13 4v26L1 36z"/>
    <path fill="#22af8c" d="M15 4l11 6v26l-11-6z"/>
    <path fill="#076955" d="M28 10l11-6v26l-11 6z"/>
    <path d="M6 23l8-9 10 6 10-8" fill="none" stroke="white" strokeWidth="2"/>
    {[ [6,23],[14,14],[24,20],[34,12] ].map(([x,y])=><circle key={x} cx={x} cy={y} r="2.2" fill="white"/>)}
  </svg>
}

export function Illustration({unit}:{unit:number}) {
  return <svg className="illustration" viewBox="0 0 290 180" aria-hidden="true">
    <g stroke="#66aa98" fill="none" strokeDasharray="4 5">
      <ellipse cx="147" cy="97" rx="125" ry="51" transform="rotate(-19 147 97)"/>
      <path d="M147 6v168M44 50l209 100"/>
    </g>
    <g fill="#117763"><circle cx="32" cy="114" r="4"/><circle cx="223" cy="34" r="4"/></g>
    <path d="M45 43h16m-8-8v16M249 112h14m-7-7v14" stroke="#118872" strokeWidth="2.5"/>
    <path d="M213 133q0 11-11 11 11 0 11 11 0-11 11-11-11 0-11-11" fill="#efab38"/>
    <ellipse cx="145" cy="130" rx="76" ry="23" fill="#125b4e" opacity=".1"/>
    {unit===0 ? <g stroke="#104f46" strokeWidth="2.1" strokeLinejoin="round">
      <path fill="#128672" d="M63 84v20a79 46 0 0 0 158 0V84z"/>
      <path fill="#56cbae" d="M63 84a79 46 0 1 0 158 0h-79V38a79 46 0 0 0-79 46Z"/>
      <path fill="#94e3c9" d="M63 84h79v46a79 46 0 0 1-79-46Z"/>
      <path fill="#c8f6df" d="M142 84h79a79 46 0 0 1-79 46Z"/>
      <path d="M142 130v20M86 52l112 65v20M86 137v-20l56-33" fill="none"/>
      <path fill="#e99738" d="M155 65v19l79-1V64z"/>
      <path fill="#ffd172" d="M155 65V19a79 46 0 0 1 79 45z"/>
      <path d="M155 65l56-33" fill="none"/>
    </g> : <g transform="rotate(-10 145 85)" stroke="#185849" strokeWidth="2">
      <rect x="70" y="38" width="150" height="105" rx="20" fill="#147865"/>
      <rect x="70" y="30" width="150" height="105" rx="20" fill="#8ee1c2"/>
      <text x="145" y="108" textAnchor="middle" fontWeight="bold" fontSize="76" fill="#ffda82">{unit===1?'%':'−3'}</text>
    </g>}
  </svg>
}
