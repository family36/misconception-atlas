import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { catalog, items, transfers, units } from '../items.ts'
import { aggregate, classify, cohort, demo, pct, profile, restore, sample, summarize, type State } from '../diagnostic.ts'

const signed = (n:number) => String(n).replace('-', '−')
const price = (n:number) => '$'+Math.round(n)
const percent = (start:number, end:number) => (end-start)*100/start+'%'
const scale = (a:number,b:number,c:number) => String(c/a*b)
const factor = (n:number,r:number) => n*(1+r)*(1-r)
const greater = (a:number,b:number) => a>b?'Greater':a===b?'Equal':'Smaller'

// Independent computations in baseline, baseline, transfer order.
// Check the chosen reason by its mathematical content as well as the answer.
const oracle: [string,string][][] = [
  [
    [1/4>1/6?'1/4':'1/6','fewer equal parts'],
    [1/3<1/8?'1/3':'1/8','smaller pieces'],
    ['A person in the group of '+(1/5>1/9?5:9),'Fewer shares']
  ],[
    [(1+2)+'/4','quarters'],
    [(2+3)+'/7','sevenths'],
    [(3+4)+'/10 km','in tenths']
  ],[
    [greater(8*3/4,8),'below one'],
    [String(14/2),'two equal shares'],
    [20*2/5+' cm','two of five']
  ],[
    [price(factor(100,.2)),'higher price'],
    [price(factor(200,.1)),'increased price'],
    [String(factor(400,.25)),'larger population']
  ],[
    [scale(2,3,6),'same factor'],
    [scale(4,7,8),'same mix'],
    [scale(3,5,12)+' km','same factor']
  ],[
    [percent(80,100),'original score'],
    [percent(60,90),'starting membership'],
    [percent(40,50),'old fare']
  ],[
    [signed(Math.max(-8,-3)),'farther right'],
    [signed(Math.min(-2,-7))+'°C','farther left'],
    [signed(Math.max(-12,-5))+' m','closer to zero']
  ],[
    [signed(-4+(-3)),'moves left'],
    [signed(-6+(-2)),'negative direction'],
    [signed(-9+(-4)).replace('−','−$'),'farther below zero']
  ],[
    [signed(3-(-5)),'adds its opposite'],
    [signed(-7-(-4)),'moves right'],
    [signed(-2-(-8))+'°C','positive opposite']
  ]
]

describe('bank integrity',()=>{
  it('has two probes per concept, six per unit and one distinct transfer each',()=>{
    assert.equal(catalog.length,9)
    assert.equal(items.length,18)
    assert.equal(transfers.length,9)
    const all=[...items,...transfers]
    assert.equal(new Set(all.map(q=>q.id)).size,27)
    assert.equal(new Set(all.map(q=>q.prompt)).size,27)
    units.forEach((_,i)=>assert.equal(items.filter(q=>catalog.some(c=>c.id===q.concept && c.unit===i)).length,6))
  })
  catalog.forEach((c,i)=>{
    const group=[...items.filter(q=>q.concept===c.id),transfers[i]]
    oracle[i].forEach(([answer,reason],j)=>{
      it(c.name+' probe '+(j+1),()=>{
        const q=group[j]
        assert.equal(q.concept,c.id)
        assert.equal(q.answers[q.answer],answer)
        assert.ok(q.reasons[q.reason].includes(reason))
        for(const options of [q.answers,q.reasons]) assert.equal(new Set(options).size,options.length)
        assert.equal(classify(q),4)
        q.answers.forEach((_,a)=>q.reasons.forEach((_,r)=>{
          const expected=a===q.answer?(r===q.reason?0:1):(r===q.reason?2:3)
          assert.equal(classify(q,{answer:a,reason:r}),expected)
        }))
      })
    })
  })
})

describe('profile and intervention',()=>{
  it('uses correct responses as the false-positive denominator and excludes missing probes',()=>{
    const states:State[]=[0,0,1,2,3,4]
    assert.deepEqual(summarize(states),{total:5,counts:[2,1,1,1,1],correct:3,accuracy:60,mastery:40,falsePositive:33})
    assert.equal(summarize([3,2]).falsePositive,null)
    assert.equal(pct(0,0),0)
    assert.equal(profile(restore(null)).queue.length,0)
  })
  it('prioritizes hidden errors and pairs only retested concepts without mutating baseline',()=>{
    const session=demo()
    const original=profile(session)
    assert.equal(items[0].reasons[session.pre.parts0!.reason],'A larger denominator means a larger fraction.')
    assert.deepEqual(original.overall.counts,[11,5,1,1,0])
    assert.deepEqual(original.units.map(s=>s.correct),[6,5,5])
    assert.deepEqual(original.queue.map(n=>n.id),['parts','product','change','subtract','base','add'])
    session.post.parts2=sample(transfers[0],0)
    const next=profile(session)
    assert.deepEqual(next.overall,original.overall)
    assert.equal(next.before.counts[1],1)
    assert.equal(next.after.counts[0],1)
    assert.equal(next.queue.length,5)
    session.post.parts2=sample(transfers[0],3)
    assert.equal(profile(session).queue.at(-1)?.id,'parts')
    assert.equal(profile(session).after.total,1)
  })
  it('round trips valid responses and rejects corrupt or orphaned records',()=>{
    const session=demo()
    session.post.parts2=sample(transfers[0],0)
    assert.deepEqual(restore(JSON.stringify(session)),session)
    assert.deepEqual(restore('{'),restore(null))
    assert.deepEqual(restore('{"pre":{"parts0":{"answer":-1,"reason":1}},"post":{"parts2":{"answer":0,"reason":1}}}'),restore(null))
  })
  it('reproduces the synthetic cohort from 576 real classifications',()=>{
    assert.equal(cohort.length,32)
    const stats=aggregate(cohort)
    assert.equal(stats.total,576)
    assert.deepEqual(stats.counts,[252,198,54,72,0])
    assert.equal(stats.accuracy,78)
    assert.equal(stats.mastery,44)
    assert.equal(aggregate(cohort,items.slice(6,8)).counts[1],38)
  })
})
