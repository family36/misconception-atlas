import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Icon, Logo } from './Art'
import { items } from './engine/items'
import { demo, profile, restore, type Response, type Session } from './engine/diagnostic'
import { Atlas, Detail, Evidence, Progress, Quiz, Teacher } from './Views'
import './style.css'

const storage = 'math-atlas-v1'
function read() {
  try { return restore(localStorage.getItem(storage)) }
  catch { return restore(null) }
}
const pages = ['Diagnostic','My Atlas','Teacher View'] as const
const icons = ['diagnostic','atlas','teacher'] as const
type Page = typeof pages[number] | 'Detail' | 'Transfer'

function App() {
  const [personal,setPersonal]=useState(read)
  const [synthetic,setSynthetic]=useState<Session|null>(null)
  const [saved,setSaved]=useState(true)
  const [page,setPage]=useState<Page>('Diagnostic')
  const [selected,select]=useState(0)
  const [feedback,setFeedback]=useState(-1)
  const session=synthetic??personal
  const data=profile(session)
  const node=data.nodes[selected]
  const index=items.findIndex(q=>!session.pre[q.id])
  const review=feedback>=0?items[feedback]:null
  const done=index===-1
  const active=page==='Detail'||page==='Transfer'?'My Atlas':page
  useEffect(()=>{
    try { localStorage.setItem(storage,JSON.stringify(personal));setSaved(true) }
    catch { setSaved(false) }
  },[personal])

  function go(next:Page) {
    setPage(next)
    window.scrollTo(0,0)
  }
  function open(i:number) {
    select(i)
    go('Detail')
  }
  function record(response:Response) {
    const transfer=page==='Transfer'
    const phase=transfer?'post':'pre'
    const item=transfer?node.transfer:items[index]
    const updated={...session,[phase]:{...session[phase],[item.id]:response}}
    if(synthetic) setSynthetic(updated)
    else setPersonal(updated)
    if(transfer) go('Detail')
    else { setFeedback(index);go('Diagnostic') }
  }
  function toggleDemo() {
    setSynthetic(synthetic?null:demo())
    setFeedback(-1)
    go(synthetic?'Diagnostic':'My Atlas')
  }
  function reset() {
    if(!window.confirm(synthetic?'Restart the synthetic demo?':'Clear all your saved diagnostic and transfer responses on this device?')) return
    if(synthetic) setSynthetic(demo())
    else setPersonal(restore(null))
    setFeedback(-1)
    go(synthetic?'My Atlas':'Diagnostic')
  }
  return <>
    <header><div className="shell top">
      <div className="brand"><Logo/>Misconception Atlas</div>
      <nav>{pages.map((p,i)=><button key={p} aria-current={active===p?'page':undefined} onClick={()=>go(p)}>
        <Icon name={icons[i]}/>{p}</button>)}</nav>
      <button className="demo" onClick={toggleDemo}><Icon name={synthetic?'close':'play'} size={16}/>{synthetic?'Exit demo':'Judge Demo Mode'}</button>
      <button aria-label="Reset session" title="Reset session" className="reset" onClick={reset}><Icon name="reset" size={20}/></button>
    </div></header>
    <main className="shell">
      {synthetic && <div className="guide">
        <strong>Judge demo · Synthetic data</strong>
        {page==='My Atlas'?<button onClick={()=>data.after.total?go('Teacher View'):open(0)}>
          {data.after.total?'Compare the class':'Explore unit fractions'}<Icon name="next"/></button>
        : page==='Detail'?node.after===4?'Move the slider, then take the transfer re-test.':<button onClick={()=>{
          go('My Atlas')
          requestAnimationFrame(()=>document.getElementById('comparison')?.scrollIntoView())
        }}>See before &amp; after <Icon name="next"/></button>
        :page==='Transfer'?'Apply the idea to new numbers and explain why.':page==='Teacher View'?'Compare accuracy with mastery and inspect the top priority.':'All 18 diagnostic responses are prefilled.'}
      </div>}
      {(page==='Detail'||page==='Transfer') && <button className="mb-5" onClick={()=>go(page==='Detail'?'My Atlas':'Detail')}><Icon name="back"/>Back to {page==='Detail'?'My Atlas':node.name}</button>}
      <div className="heading">
        <div><h1>{page==='Diagnostic'?'Math diagnostic':page==='Detail'?node.name:page==='Transfer'?'Transfer re-test':page}</h1>
        {page==='Diagnostic' && <p>Explore how you think across three math topics.</p>}</div>
        <span className="save"><Icon name="save"/>{synthetic?'Personal progress protected':saved?'Saved on this device':'Storage unavailable · in memory only'}</span>
      </div>
      {page==='Diagnostic' && <div className="layout">
        {review?<section className="panel pad">
          <h2>Question {feedback+1} · Feedback</h2>
          <Evidence q={review} r={session.pre[review.id]!}/>
          <button className="primary mt-6" onClick={()=>{setFeedback(-1);go(done?'My Atlas':'Diagnostic')}}>
            {done?'View my atlas':'Next question'}<Icon name="next"/></button>
        </section>:done?<section className="panel pad">
          <h2>Diagnostic complete</h2><p>You answered {data.overall.correct} questions correctly and demonstrated true mastery on {data.overall.counts[0]}.</p>
          <button className="primary mt-6" onClick={()=>go('My Atlas')}>View my atlas<Icon name="next"/></button>
        </section>:<Quiz key={items[index].id} index={index} item={items[index]} onSubmit={record}/>}
        <Progress data={data}/>
      </div>}
      {page==='My Atlas' && <Atlas data={data} open={open}/>}
      {page==='Detail' && <Detail node={node} session={session} test={()=>go('Transfer')}/>}
      {page==='Transfer' && <Quiz item={node.transfer} onSubmit={record}/>}
      {page==='Teacher View' && <Teacher pre={session.pre} open={open}/>}
    </main>
    <footer className="shell">Misconception Atlas <span>Private by design · No account required</span></footer>
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
