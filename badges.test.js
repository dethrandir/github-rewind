import test from 'node:test'
import assert from 'node:assert/strict'
import { analyze } from './data.js'
import { badges, ruleCount } from './badges.js'

const ICONS = ['star','moon','heart','flame','bolt','crown','gem','trophy','code','sun','leaf','rocket']

function make(count, { year = 2025, length = 365, extra = {} } = {}) {
  const entries = Array.from({ length }, (_, i) => {
    const date = new Date(Date.UTC(year, 0, i + 1)).toISOString().slice(0, 10)
    return { date, count: count(i, date) }
  })
  return { ...analyze('x', year, entries, extra), sample: extra.sample ?? null }
}

function check(list) {
  assert.ok(Array.isArray(list))
  assert.equal(new Set(list.map(b => b.id)).size, list.length)
  for (let chapter = 1; chapter <= 6; chapter++) {
    const n = list.filter(b => b.chapter === chapter).length
    assert.ok(n >= 1 && n <= 6, `chapter ${chapter}: ${n}`)
  }
  for (const b of list) {
    assert.deepEqual(Object.keys(b).sort(), ['chapter','icon','id','message','title'])
    assert.ok([...b.title].length <= 22, b.title)
    assert.ok([...b.message].length <= 90, `${[...b.message].length} ${b.id}: ${b.message}`)
    assert.ok(ICONS.includes(b.icon))
    assert.doesNotMatch(b.message, /[<>]|undefined|NaN|null/)
  }
  return list
}
// Checks both languages and that they pick the same badges with the same icons.
function both(data) {
  const tr = check(badges(data)), en = check(badges(data, 'en'))
  const key = list => list.map(b => [b.id, b.chapter, b.icon])
  assert.deepEqual(key(en), key(tr))
  en.forEach((b, i) => assert.notEqual(b.message, tr[i].message, b.id))
  return tr
}
const ids = data => new Set(both(data).map(b => b.id))

test('at least 45 rules', () => assert.ok(ruleCount >= 45))

test('a single contribution gets truthful fallbacks only', () => {
  const got = ids(make(i => i === 40 ? 1 : 0))
  assert.deepEqual([...got], ['year-fallback','month-fallback','streak-fallback','peak-fallback','code-fallback','week-fallback'])
})

test('heavy year: large numbers, limits and no contradictions', () => {
  const sample = { size: 100, topRepo: 'owner/' + 'a'.repeat(100), topCount: 100, night: 50, morning: 50, timed: 100 }
  const got = ids(make(() => 9999, { extra: { commits: 9999999, prs: 999999, merged: 999999, sample } }))
  for (const id of ['total-5000','streak-365','repo-solo','night-owl','merge-perfect']) assert.ok(got.has(id), id)
  for (const id of ['total-2000','streak-100','repo-focus','early-riser','merge-high','late-bloom','month-half']) assert.ok(!got.has(id), id)
})

test('ratios ignore tiny samples', () => {
  const sample = { size: 3, topRepo: 'o/r', topCount: 3, night: 3, morning: 0, timed: 3 }
  const got = ids(make(i => i === 5 ? 3 : 0, { extra: { prs: 2, merged: 2, sample } }))
  for (const id of ['night-owl','night-visitor','repo-solo','merge-perfect','merge-high','month-half','peak-share','peak-giant','weekend-hero']) {
    assert.ok(!got.has(id), id)
  }
  assert.ok(got.has('repo-sample'))
})

test('sample messages state their limit', () => {
  const sample = { size: 40, topRepo: 'o/r', topCount: 36, night: 20, morning: 0, timed: 25 }
  const data = make(() => 1, { extra: { sample } })
  const list = both(data)
  for (const b of badges(data, 'en').filter(b => ['repo-focus','night-owl'].includes(b.id))) assert.match(b.message, /last (40|25) commit/i)
  for (const b of list.filter(b => ['repo-focus','night-owl'].includes(b.id))) assert.match(b.message, /son (40|25) commit/i)
  assert.equal(list.filter(b => ['repo-focus','night-owl'].includes(b.id)).length, 2)
})

test('inconsistent optional data is ignored', () => {
  const sample = { size: 20, topRepo: '<img>', topCount: 30, night: 40, morning: 1, timed: 90 }
  const got = ids(make(() => 1, { extra: { prs: 20, merged: 30, commits: null, sample } }))
  assert.ok(![...got].some(id => /merge|repo|night/.test(id)))
})

test('partial current year does not claim twelve months', () => {
  const got = ids(make(() => 2, { year: 2026, length: 150 }))
  assert.ok(got.has('every-month-so-far'))
  assert.ok(!got.has('all-months') && !got.has('balanced-quarters'))
})

test('breaks count only between contributions', () => {
  assert.ok(!ids(make(i => i > 100 ? 1 : 0)).has('comeback'))
  assert.ok(ids(make(i => i < 40 || i > 60 ? 1 : 0)).has('comeback'))
})

test('random calendars always satisfy the contract', () => {
  let seed = 7
  const rand = () => (seed = seed * 48271 % 2147483647) / 2147483647
  for (let k = 0; k < 400; k++) {
    const density = rand(), scale = 1 + rand() ** 3 * 300, forced = k % 365
    const size = 1 + Math.floor(rand() * 100), timed = Math.floor(rand() * (size + 1))
    const night = Math.floor(rand() * (timed + 1))
    const prs = Math.floor(rand() ** 2 * 500)
    const sample = { size, topRepo: 'o/repo', topCount: 1 + Math.floor(rand() * size), night, morning: timed - night, timed }
    both(make(i => i === forced || rand() < density * .5 ? 1 + Math.floor(rand() * scale) : 0,
      { extra: { sample, prs, merged: Math.floor(rand() * (prs + 1)), commits: Math.floor(rand() * 5000) } }))
  }
})

test('special record dates are detected', () => {
  assert.ok(ids(make((i, d) => d.endsWith('-02-29') ? 30 : 0, { year: 2024, length: 366 })).has('peak-leap'))
  assert.ok(ids(make((i, d) => d === '2025-06-13' ? 8 : 0)).has('peak-friday13'))
})

test('every rule has English text within the limits', async () => {
  const source = await (await import('node:fs/promises')).readFile(new URL('./badges.js', import.meta.url), 'utf8')
  const table = source.slice(source.indexOf('const EN = {'), source.indexOf('export const ruleCount'))
  const entries = [...table.matchAll(/^  '([\w-]+)': \['([^']+)'/gm)]
  assert.equal(entries.length, ruleCount)
  for (const [, id, title] of entries) assert.ok(title.length <= 22, id)
})
