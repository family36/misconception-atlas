import { useState } from 'react'
import { catalog, items, units, type Item } from './engine/items'
import { aggregate, classify, cohort, labels, pct, profile, type Records, type Response, type Session, type State } from './engine/diagnostic'
import { Icon, Illustration, UnitIcon } from './Art'
import { Lab, MapView, Status } from './Lab'

type Profile = ReturnType<typeof profile>
type Open = (index:number)=>void

export function Quiz({item,index,onSubmit}:{item:Item,index?:number,onSubmit:(response:Response)=>void}) {
  const [answer,setAnswer] = useState(-1)
  const [reason,setReason] = useState(-1)
  const [second,setSecond] = useState(false)
  const unit = catalog.find(n=>n.id===item.concept)!.unit
  const value = second?reason:answer
  return <section className="panel quiz">
    <div className="row quizhead">
      <span className="category"><UnitIcon unit={unit}/>{units[unit]}</span>
      <span className="muted">{index===undefined?'Transfer question':'Question '+(index+1)+' of 18'}</span>
    </div>
    <div className="problem">
      <h2>{item.prompt}</h2>
      <Illustration unit={unit}/>
    </div>
    <div className="pad">
      <div className="flex gap-3 items-center mb-5">
        <span className="tier">Tier {second?2:1} of 2</span>
        <h3>{second?'Why did you choose that?':'Choose your answer'}</h3>
      </div>
      {second && <p className="mb-4">Your answer · <strong>{item.answers[answer]}</strong></p>}
      <div className={second?'choices':'choices answers'}>
        {(second?item.reasons:item.answers).map((option,i)=>
          <button key={option} aria-pressed={i===value} onClick={()=>second?setReason(i):setAnswer(i)}>
            <span>{'ABCD'[i]}</span>{option}
            {i===value && <Icon name="check"/>}
          </button>)}
      </div>
    </div>
    <div className="row actions">
      {second?<button onClick={()=>setSecond(false)}><Icon name="back"/>Edit answer</button>:
        <span className="muted">Select one option</span>}
      <button className="primary" disabled={value<0} onClick={()=>second?onSubmit({answer,reason}):setSecond(true)}>
        {second?'Check response':'Continue to reasoning'}<Icon name="next"/>
      </button>
    </div>
  </section>
}

export function Progress({data}:{data:Profile}) {
  return <aside>
    <section className="panel pad">
      <h2>Session progress</h2>
      <div className="row mt-5 mb-3"><span><b className="big">{data.overall.total}</b> / 18 questions</span>
        <b>{pct(data.overall.total,18)}%</b></div>
      <div className="track"><div style={{width:pct(data.overall.total,18)+'%'}}/></div>
      <hr/>
      {units.map((unit,i)=><div className="row unitrow" key={unit}>
        <UnitIcon unit={i}/><strong>{unit}</strong><span>{data.units[i].total}/6</span>
      </div>)}
    </section>
    <section className="hint">
      <h3><Icon name="bulb" size={23}/>Why two tiers?</h3>
      <p>A correct answer can hide a misconception. First choose your answer, then explain your thinking to reveal what you understand.</p>
    </section>
  </aside>
}

export function Evidence({q,r}:{q:Item,r:Response}) {
  const state=classify(q,r)
  return <div className="evidence">
    <Status state={state}/>
    <h3>{q.prompt}</h3>
    <p>Your answer · {q.answers[r.answer]} {q.answer===r.answer?'✓':'✗'}</p>
    <p>Your reason · {q.reasons[r.reason]} {q.reason===r.reason?'✓':'✗'}</p>
    {state!==0 && <div className="correction"><strong>{q.answers[q.answer]}</strong> · {q.reasons[q.reason]}</div>}
    {state===1 && <p>False positive · The answer was correct, but the explanation needs work.</p>}
  </div>
}

function Bar({value}:{value:number}) {
  return <div className="track"><div style={{width:value+'%'}}/></div>
}

function Scores({stats}:{stats:Profile['overall']}) {
  return <div className="scores">
    {['Answer accuracy','True mastery','False-positive rate'].map((label,i)=>{
      const val=[stats.accuracy,stats.mastery,stats.falsePositive][i]
      return <div key={label}><span>{label}</span><b>{val===null?'—':val+'%'}</b><Bar value={val??0}/></div>
    })}
  </div>
}

export function Atlas({data,open}:{data:Profile,open:Open}) {
  const stats=data.overall
  return <div className="stack">
    <section className="panel pad">
      <h2>Baseline results · {stats.total}/18</h2>
      {stats.total ? <>
        <Scores stats={stats}/>
        <p>{stats.counts[1]} of {stats.correct} correct answers had incorrect reasoning (false positives).</p>
        <div className="unitstats">{units.map((u,i)=>{
          const s=data.units[i]
          return <div key={u}><UnitIcon unit={i}/><span>{u}<small>{s.total ? s.correct+'/'+s.total+' correct · '+s.counts[0]+' mastered' : 'Unassessed'}</small></span></div>
        })}</div>
      </> : <p>Complete a diagnostic question to see your scores. You can explore all nine concepts now.</p>}
    </section>
    {data.queue.length>0 && <section className="panel pad">
      <h2>Recommended practice</h2>
      <p>Start with hidden misconceptions. Retested concepts move behind fresh ones.</p>
      <div className="flex flex-wrap gap-3 mt-4">{data.queue.map((n,i)=>
        <button key={n.id} className={i?'secondary':'primary'} onClick={()=>open(catalog.findIndex(c=>c.id===n.id))}>
          {i+1}. {n.name}<Icon name="next"/></button>)}</div>
    </section>}
    <MapView open={open} states={data.nodes.map(n=>n.state)}/>
    <section className="panel pad" id="comparison">
      <h2>Before &amp; after</h2>
      {!data.after.total ? <p>Take a transfer re-test from a concept to compare your results here.</p> :
        <p>Compare the highest-priority baseline signal with the latest transfer response for each retested concept. Matched concepts · {data.after.total}</p>}
      {data.after.total>0 && [0,1].map(i=><div key={i} className="mt-5">
        <strong>{labels[i]} · Change {data.after.counts[i]>data.before.counts[i]?'+':''}{data.after.counts[i]-data.before.counts[i]}</strong>
        {[data.before,data.after].map((s,j)=><div className="compare" key={j}>{j?'Post':'Pre'}<Bar value={pct(s.counts[i],s.total)}/>{s.counts[i]}/{s.total}</div>)}
      </div>)}
    </section>
  </div>
}

export function Detail({node,session,test}:{node:Profile['nodes'][number],session:Session,test:()=>void}) {
  const result=session.post[node.transfer.id]
  return <div className="layout detail">
    <section className="panel pad">
      <Status state={node.state}/>
      {result && <p>Transfer result · {labels[node.before]} → {labels[node.after]}</p>}
      <h2 className="mt-4">The misconception</h2>
      <p>“{node.myth}”</p><p>Typical error · {node.pattern}</p>
      <Lab key={node.id} concept={node}/>
      {node.before!==4 && <button className="primary mt-5" onClick={test}>{result?'Retry transfer':'Take transfer re-test'}<Icon name="next"/></button>}
    </section>
    <section className="panel pad">
      <h2>Response evidence</h2>
      {result && <><h3 className="mt-5">Latest transfer</h3><Evidence q={node.transfer} r={result}/></>}
      {node.before===4 && <p>No baseline responses yet.</p>}
      {node.evidence.map(q=>session.pre[q.id] && <Evidence key={q.id} q={q} r={session.pre[q.id]!}/>)}
    </section>
  </div>
}

export function Teacher({pre,open}:{pre:Records,open:Open}) {
  const stats=aggregate(cohort)
  const mine=aggregate([pre])
  const rows=catalog.map((n,i)=>{
    const qs=items.filter(q=>q.concept===n.id)
    return {...n,i,stats:aggregate(cohort,qs), own:qs.map(q=>classify(q,pre[q.id]))}
  }).sort((a,b)=>b.stats.counts[1]-a.stats.counts[1])
  return <div className="stack">
    <section className="panel pad">
      <h2>32 learners · Synthetic data</h2>
      <p>Across {stats.total} responses, accuracy exceeds true mastery by {stats.accuracy-stats.mastery} percentage points. The false-positive rate counts flawed reasons among correct answers.</p>
      <Scores stats={stats}/>
      <p>Current session (separate) · {mine.total?mine.accuracy+'% accuracy · '+mine.mastery+'% mastery across '+mine.total+' responses':'No answers yet'}</p>
    </section>
    <section className="panel pad">
      <h2>Teaching priorities</h2>
      <p>Ranked by hidden misconceptions per 64 responses. The two dots show this session’s baseline answers.</p>
      {rows.map((row,i)=><button className="ranking" key={row.id} onClick={()=>open(row.i)}>
        <span>{i+1}. {row.name}</span><Bar value={pct(row.stats.counts[1],64)}/><b>{row.stats.counts[1]}/64</b>
        <span className="flex gap-2">{row.own.map((s,j)=><i aria-label={labels[s]} title={labels[s]} key={j} className={'s'+s}/>)}</span>
      </button>)}
      <div className="flex flex-wrap gap-2 mt-4">{labels.map((l,i)=><Status key={l} state={i as State}/>)}</div>
    </section>
  </div>
}
