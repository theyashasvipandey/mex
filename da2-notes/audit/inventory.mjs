// How many objections have even one known matching, clean instruction in the
// existing inventory? This ignores freshness, scope, ranking and timing.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { gradedEntries } from './evidence.mjs'

const read = name => readFileSync(new URL(name, import.meta.url))
const report = JSON.parse(read('int.json'))
assert.deepEqual(report.excluded, {})
const byRepo = {}
for (const [set, dir, run] of [['dev', 'dev', 'results-r5m'], ['v5', 'v5run', 'results-m']]) {
  const { loadGradedRepo } = await import('../' + dir + '/kit/score/grading-data.mjs')
  const { pairKey } = await import('../' + dir + '/kit/score/packets.mjs')
  const { REPOS, NO_SOURCES } = await import('../' + dir + '/kit/score/lib.mjs')
  for (const kit of REPOS) {
    const name = set + '-' + kit
    const expected = report.repos[name]
    const { sessions, families, digest } = loadGradedRepo(kit)
    assert.equal(digest, expected.gradingDigest)
    const file = expected.entriesSha && read('../' + dir + '/' + run + '/' + kit + '/entries.json')
    if (file) assert.equal(createHash('sha256').update(file).digest('hex'), expected.entriesSha)
    else assert.equal(kit, NO_SOURCES)
    const entries = gradedEntries(file ? JSON.parse(file) : [])
    assert.equal(entries.size, expected.entries)
    const n = byRepo[name] = { events: 0, unusable: 0, claude: 0, codex: 0, same: 0, early: 0,
      late: 0, pointer: 0, withheldFile: 0, other: 0, absent: 0 }
    const traces = new Map(report.records.filter(r => r.name === name).map(r => [r.pr, r]))
    for (const session of sessions) {
      const human = session.events.filter(e => e.ai === 'nonAI')
      for (const event of human) {
        n.events++
        const r = traces.get(session.pr)
        if (r.reason) { n.unusable++; continue }
        const matches = {}
        for (const grader of ['claude', 'codex']) {
          const g = families[grader]
          const ids = matches[grader] = new Set()
          for (const { id, hash } of entries.values()) {
            if (g.covers[pairKey(hash, event.hash)]?.c === 1 && g.wrong[hash]?.wrong === 0 &&
                human.every(h => g.covers[pairKey(hash, h.hash)]?.x === 0)) ids.add(id)
          }
          if (ids.size) n[grader]++
          const recorded = r.events.find(e => e.family === grader && e.event === event.id)
          assert.equal(recorded.cleanEarly, r.occurrences.some(o => o.kind === 'early' && ids.has(o.id)))
        }
        const same = [...matches.claude].filter(id => matches.codex.has(id))
        if (!same.length) continue
        n.same++
        const seen = new Set(r.occurrences.filter(o => same.includes(o.id)).map(o => o.kind))
        const key = ['early','late','pointer','canceledFile'].find(k => seen.has(k))
        n[key === 'canceledFile' ? 'withheldFile' : key ?? (seen.size ? 'other' : 'absent')]++
      }
    }
    assert.equal(n.events, expected.families.claude.events)
    assert.equal(n.same, n.early + n.late + n.pointer + n.withheldFile + n.other + n.absent)
  }
}
const total = rows => Object.fromEntries(Object.keys(rows[0]).map(k => [k, rows.reduce((a,r) => a + r[k], 0)]))
console.log(JSON.stringify({ byRepo, all: total(Object.values(byRepo)),
  withoutDevicon: total(Object.keys(byRepo).filter(k => k !== 'dev-devicon').map(k => byRepo[k])) }, null, 2))
