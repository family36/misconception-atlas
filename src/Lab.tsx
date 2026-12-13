import { useState } from 'react'
import { catalog, units, type Concept } from './engine/items'
import { labels, type State } from './engine/diagnostic'

export function Status({state}:{state:State}) {
  return <span className={'status s'+state}><i/>{labels[state]}</span>
}

export function MapView({states,open}:{states:State[],open:(index:number)=>void}) {
  return <div className="panel pad">
    <h2>Concept map</h2>
    <p>Choose a node to inspect its evidence and try a counterexample.</p>
    <div className="mapgrid">
      {units.map((unit,i)=><svg key={unit} viewBox="0 0 290 270" aria-label={unit}>
        <path d="M145 46v12H19v177h24M19 99h24M19 167h24" stroke="#b2c9c1" fill="none" strokeWidth="2"/>
        <rect width="280" x="5" height="46" rx="13" fill={['#d6f5e9','#e9e4ff','#ffedd3'][i]}/>
        <text x="145" y="29" textAnchor="middle" fontWeight="700">{unit}</text>
        {catalog.map((n,j)=> n.unit===i && <g className={'node s'+states[j]} key={n.id}
          transform={'translate(38 '+(72+68*(j%3))+')'} tabIndex={0} role="button"
          aria-label={n.name+', '+labels[states[j]]} onClick={()=>open(j)}
          onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();open(j)}}}>
          <rect x="1" y="1" width="244" height="52" rx="12"/>
          <circle cx="20" cy="27" r="6"/>
          <text x="36" y="32" fontSize="15" fontWeight="600">{n.name}</text>
          <text x="222" y="33">›</text>
        </g>)}
      </svg>)}
    </div>
    <div className="flex flex-wrap gap-2">{labels.map((l,i)=><Status key={l} state={i as State}/>)}</div>
  </div>
}

const controls: Record<string,[string,number,number,number,number]> = {
  parts:['Equal pieces',2,10,6,1], sum:['Denominator',3,10,5,1], product:['Tenths kept',1,10,6,1],
  change:['Rise and fall (%)',10,50,20,10], ratio:['Number of batches',1,5,3,1],
  base:['Starting amount',20,100,80,10], order:['Distance left of zero',1,10,8,1],
  add:['Amount added',-8,-1,-3,1], subtract:['Amount subtracted',-8,-1,-5,1]
}
const round = (x:number) => Number(x.toFixed(2))

export function Lab({concept}:{concept:Concept}) {
  const {id, unit} = concept
  const [label,min,max,start,step] = controls[id]
  const [x,setX] = useState(start)
  const bars = id==='parts' ? [[1,4],[1,x]] : id==='sum' ? [[1,x],[2,x]] : [[10,10],[x,10]]
  const end = id==='order' ? -x : id==='add' ? -3+x : -3-x
  const pos = (v:number) => 26+(v+12)*22
  const filled = id==='change'?100-x*x/100:id==='base'?2000/x:20*x
  const caption: Record<string,string> = {
    parts: '1/4 = 0.25   ·   1/'+x+' ≈ '+round(1/x),
    sum: '1/'+x+' + 1/'+x+' = 2/'+x+' (not 2/'+(2*x)+')',
    product: '10 × '+x+'/10 = '+x,
    change: '$100 → $'+(100+x)+' → $'+filled+'. The cut costs $'+round(x*(100+x)/100)+'.',
    ratio: '2 : 3 → '+2*x+' : '+3*x+'. Adding '+(2*x-2)+' to both gives '+2*x+' : '+(3+2*x-2)+'.',
    base: 'From '+x+' to '+(x+20)+': 20 ÷ '+x+' ≈ '+round(filled)+'% growth. Using the final amount gives '+round(2000/(x+20))+'%.',
    order: '−'+x+(end===-3?' = ':end>-3?' > ':' < ')+'−3',
    add: '−3 + ('+x+') = '+end,
    subtract: '−3 − ('+x+') = '+end
  }
  return <section className="lab">
    <h3>Test the idea</h3>
    <p>{concept.strategy}</p>
    <svg viewBox="0 0 460 180" role="img" aria-label={caption[id]}>
      {unit===0 && bars.map(([count,d],i)=><g key={i} transform={'translate(12 '+(24+78*i)+')'}>
        {Array.from({length:d},(_,j)=><rect key={j} x={j*360/d} width={360/d-3} height="48" rx="4"
          fill={j>=count?'#d8e5e1':i?'#10866d':'#e9aa42'}/>)}
        <text x="372" y="30">{count}/{d}</text>
      </g>)}
      {unit===1 && <>
        {Array.from({length:100},(_,i)=><g key={i} transform={'translate('+(40+i%10*17)+' '+(6+Math.floor(i/10)*17)+')'}>
          <rect width="15" height="15" rx="2" fill="#d8e5e1"/>
          <rect width={15*Math.max(0,Math.min(1,filled-i))} height="15" rx="2" fill={id==='ratio' && i%5>=2?'#e9aa42':'#10866d'}/>
        </g>)}
        <text x="235" y="88" fontSize="26" fontWeight="bold">{id==='ratio'?2*x+' : '+3*x:round(filled)+'%'}</text>
        <text x="235" y="114">{id==='change'?'of initial price':id==='base'?'of start added':'teal : gold'}</text>
      </>}
      {unit===2 && <>
        <path d="M26 100h418" stroke="#77958e" strokeWidth="2"/>
        {Array.from({length:20},(_,i)=><g key={i} transform={'translate('+pos(i-12)+' 100)'}>
          <path d="M0 -6v12" stroke="#486962"/>
          <text y="24" textAnchor="middle" fontSize="12">{i-12}</text>
        </g>)}
        <circle cx={pos(-3)} cy="100" r="7" fill="#e9aa42"/>
        <circle cx={pos(end)} cy="100" r="5" fill="#08765f"/>
        {end!==-3 && <path d={'M'+pos(-3)+' 86 Q'+(pos(-3)+pos(end))/2+' 8 '+pos(end)+' 86 l-8 -10 m8 10 6 -12'} fill="none" stroke="#08765f" strokeWidth="3"/>}
      </>}
    </svg>
    <strong aria-live="polite">{caption[id]}</strong>
    <label className="block mt-5">{label} <b>{x}</b>
      <input type="range" min={min} max={max} step={step} value={x} onChange={e=>setX(Number(e.target.value))}/>
    </label>
  </section>
}
