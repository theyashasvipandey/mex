// Read two completed practice reports. Do not regrade, change eligibility or pool samples.
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { isDeepStrictEqual as equal } from 'node:util'
import { decode } from './practice-lib.mjs'
import { tokens } from './evidence.mjs'

const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'))
const normalize = text => text.replace(/^\[mex [a-f0-9]{24}\]$/gm, '[mex ID]')
const fields = (row, names) => names.map(key => row[key])
function load(id) {
  assert.match(id, /^[a-f0-9]{10}$/)
  const report = read('paired-' + id + '.json')
  const data = new Map()
  const reviews = read('review-' + id + '.json')
  for (const pair of report.pairs) {
    assert.match(pair.tag, /^[\w-]+$/)
    assert.ok(Number.isSafeInteger(pair.pr))
    for (const arm of ['int', 'candidate']) {
      const key = [pair.kit, pair.pr, arm].join('/')
      assert.ok(!data.has(key), key)
      const matched = reviews.filter(r => r.tag === pair.tag && r.metrics.pr === pair.pr && r.metrics.arm === arm)
      assert.equal(matched.length, 1, key)
      const t = read('practice/' + pair.tag + '/' + pair.pr + '-' + arm + '/trace.json')
      assert.deepEqual([t.kit, t.pr, t.arm], [pair.kit, pair.pr, arm])
      assert.equal([t.productRev, t.hookSha, t.cliSha].join('/'), report.versions[arm])
      assert.ok(t.entriesSha && t.base && t.head && t.at)
      const inputs = fields(t, ['v','set','base','head','at','entriesSha','fileInfo','headMissing','skipped'])
      const calls = t.trace.map(c => fields(c, ['seq','tag','event','target']))
      const replies = t.trace.map(c => [c.rc, c.denied, c.blocked, normalize(c.text),
        c.channels.map(ch => [ch.name, normalize(ch.text)])])
      const { ms, ...metrics } = pair[arm]
      const { occurrences, details } = matched[0]
      const stages = {}
      for (const c of t.trace) {
        const { text } = decode(c.raw, c.event)
        assert.equal(text, c.text)
        if (!text) continue
        const stage = c.tag.split(' ')[0]
        stages[stage] = (stages[stage] ?? 0) + tokens(text)
      }
      assert.equal(Object.values(stages).reduce((a,b) => a+b, 0), metrics.hookTokens)
      data.set(key, { inputs, calls, replies, occurrences, details, metrics, files: t.ruleLines, stages })
    }
  }
  assert.equal(report.sessions * 2, data.size)
  return { report, data }
}

const [a, b] = process.argv.slice(2).map(load)
assert.equal(a.report.versions.int, b.report.versions.int, 'baseline changed')
assert.deepEqual(new Set(a.data.keys()), new Set(b.data.keys()), 'paired sample changed')
assert.deepEqual([...a.report.missingPairs].sort(), [...b.report.missingPairs].sort(), 'missing pairs changed')
const summary = {}
for (const [key, before] of a.data) {
  const after = b.data.get(key)
  assert.deepEqual(before.inputs, after.inputs, 'snapshot changed ' + key)
  assert.deepEqual(before.calls, after.calls, 'replayed calls changed ' + key)
  const arm = key.split('/').at(-1)
  const changes = summary[arm] ??= { tasks: 0, calls: 0, changedCalls: 0, changedTasks: 0, before: {}, after: {}, differences: {} }
  for (const [name, row] of [['before', before], ['after', after]]) {
    for (const [stage, n] of Object.entries(row.stages)) changes[name][stage] = (changes[name][stage] ?? 0) + n
  }
  changes.tasks++
  changes.calls += before.calls.length
  const diff = {}
  const changed = before.replies.flatMap((r, i) => equal(r, after.replies[i]) ? [] : [i])
  changes.changedCalls += changed.length
  if (changed.length) {
    changes.changedTasks++
    diff.callIndexes = changed
  }
  for (const field of ['occurrences', 'details', 'files']) {
    if (!equal(before[field], after[field])) diff[field] = 'changed'
  }
  for (const field of new Set([...Object.keys(before.metrics), ...Object.keys(after.metrics)])) {
    if (before.metrics[field] !== after.metrics[field]) diff[field] = [before.metrics[field], after.metrics[field]]
  }
  if (Object.keys(diff).length) changes.differences[key] = diff
}
console.log(JSON.stringify(summary, null, 2))
