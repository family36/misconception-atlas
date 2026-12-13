import { catalog, items, transfers, units, type Item } from './items.ts'

export const labels = ['True Mastery', 'Hidden Misconception', 'Procedural Slip', 'Conceptual Gap', 'Unassessed']
export type State = 0 | 1 | 2 | 3 | 4
export type Response = { answer: number, reason: number }
export type Records = Record<string, Response | undefined>
export type Session = { pre: Records, post: Records }

export function classify(item: Item, response?: Response): State {
  if (!response) return 4
  if (response.answer === item.answer) return response.reason === item.reason ? 0 : 1
  return response.reason === item.reason ? 2 : 3
}

export const pct = (n: number, total: number) => total ? Math.round(n * 100 / total) : 0

export function summarize(states: State[]) {
  const counts = labels.map((_, i) => states.filter(s => s === i).length)
  const total = states.length - counts[4]
  const correct = counts[0] + counts[1]
  return { total, counts, correct, accuracy: pct(correct, total), mastery: pct(counts[0], total),
    falsePositive: correct ? pct(counts[1], correct) : null }
}

const priority = [1, 3, 2, 0, 4] as const
export function profile({ pre, post }: Session) {
  const nodes = catalog.map((concept, i) => {
    const evidence = items.filter(q => q.concept === concept.id)
    const states = evidence.map(q => classify(q, pre[q.id]))
    const before = priority.find(s => states.includes(s))!
    const transfer = transfers[i]
    const after = classify(transfer, post[transfer.id])
    return { ...concept, evidence, states, before, after, transfer, state: after === 4 ? before : after }
  })
  const queue = nodes.filter(n => n.state !== 0 && n.state !== 4)
    .sort((a,b) => Number(a.after !== 4) - Number(b.after !== 4) ||
      priority.indexOf(a.state) - priority.indexOf(b.state))
  const paired = nodes.filter(n => n.after !== 4)
  return {
    nodes, queue, overall: summarize(nodes.flatMap(n => n.states)),
    units: units.map((_,i) => summarize(nodes.filter(n => n.unit === i).flatMap(n => n.states))),
    before: summarize(paired.map(n => n.before)), after: summarize(paired.map(n => n.after))
  }
}

export function sample(item: Item, state: number): Response {
  return { answer: (item.answer + Number(state >= 2)) % item.answers.length,
    reason: (item.reason + state % 2) % item.reasons.length }
}

export function demo(): Session {
  const states = [1,0,0,0,1,0,1,1,0,0,3,0,0,0,2,0,1,0]
  const pre = Object.fromEntries(items.map((q,i) => [q.id, sample(q, states[i])]))
  // The guided example pairs the right fraction with the larger-denominator rule.
  pre.parts0.reason = 0
  return { pre, post: {} }
}

// Fixed permutations give each probe a reproducible distribution across 32 learners.
export const cohort: Records[] = Array.from({length:32}, (_,student) =>
  Object.fromEntries(items.map((q,i) => {
    const rank = (student * (2*i+1) + 7*i) % 32
    const hidden = [15,8,12,19,7,14,5,9,10][Math.floor(i/2)]
    return [q.id, sample(q, rank < hidden ? 1 : rank < 25 ? 0 : rank < 28 ? 2 : 3)]
  })))

export function aggregate(group: Records[], questions = items) {
  return summarize(group.flatMap(pre => questions.map(q => classify(q, pre[q.id]))))
}

export function restore(raw: string | null): Session {
  const session: Session = { pre:{}, post:{} }
  try {
    const data = JSON.parse(raw ?? '{}')
    for (const phase of ['pre','post'] as const) {
      for (const q of phase === 'pre' ? items : transfers) {
        const r = data?.[phase]?.[q.id]
        if (Number.isInteger(r?.answer) && Number.isInteger(r?.reason) &&
          q.answers[r.answer] && q.reasons[r.reason] &&
          (phase === 'pre' || items.some(item => item.concept === q.concept && session.pre[item.id]))) {
          session[phase][q.id] = { answer:r.answer, reason:r.reason }
        }
      }
    }
  } catch { return session }
  return session
}
