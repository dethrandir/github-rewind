import test from 'node:test'
import assert from 'node:assert/strict'
import {analyze,story,validName} from './data.js'

function entries(y,length,f){
 return Array.from({length},(_,i)=>({date:new Date(Date.UTC(y,0,1+i)).toISOString().slice(0,10),count:f(i)}))
}
test('long names, leading @ handled by the form, rejects invalid identifiers',()=>{
 for(const s of ['abc','Omer-2025','1','a'.repeat(39)])assert(validName(s))
 for(const s of ['','user?','<tag>','-name','name-','x--z','x'.repeat(40),'x/y'])assert(!validName(s))
})
test('a leap year, a tie across months and an unbroken December streak',()=>{
 const result=analyze('tester',2024,entries(2024,366,i=>i>330?5:0))
 assert.equal(result.total,175)
 assert.equal(result.active,35)
 assert.equal(result.peak.n,5)
 assert.equal(result.months[11],155)
 assert.equal(result.streak.to,'2024-12-31')
 assert.equal(result.streak.length,35)
 assert.equal(result.week.reduce((a,b)=>a+b),175)
})
test('handles sparse profiles and absent search results',()=>{
 const r=analyze('tester',2023,entries(2023,365,i=>i===0?1:0))
 const chapters=story(r)
 assert.equal(chapters.length,8)
 assert.equal(chapters[3][1],1)
 assert.equal(chapters[5][1],1)
 assert.equal(chapters[6][1],1)
 assert.doesNotMatch(JSON.stringify(chapters),/undefined|NaN|Infinity|2026|dethrandir/)
})
test('partial years use the last included day and optional public search',()=>{
 const r=analyze('tester',2025,entries(2025,2,()=>100),{commits:64,prs:9,merged:5})
 assert.match(r.period,/2 Ocak 2025/)
 assert.equal(story(r)[6][1],5)
 assert.equal(story(r)[5][1],64)
})
test('invalid or empty activity is never replaced with sample data',()=>{
 for(const a of [[],entries(2023,12,()=>0),entries(2023,3,()=>-1),entries(2023,3,()=>3).slice(1)])assert.throws(()=>analyze('zero',2023,a))
})

import {commitSample} from './data.js'
import {setLang} from './locale.js'
import {badges} from './badges.js'
test('author-local hour boundaries, Z and missing local times',()=>{
 const times=['00:00:00+03:00','04:59:59-07:00','05:00:00+03:00','08:59:59.123+0300','09:00:00+02:00','02:00:00Z','01:00:00']
 const rows=times.map(time=>({repository:{full_name:'org/repo'},commit:{author:{date:'2025-01-03T'+time}}}))
 assert.deepEqual(commitSample(rows),{size:7,repositories:1,topRepo:'org/repo',topCount:7,timed:5,night:2,morning:2})
 assert.equal(commitSample([]),null)
})
test('near-exclusive repository and late nights yield both personal badges',()=>{
 const stats=analyze('tester',2025,entries(2025,10,()=>10),{commits:100})
 stats.sample={size:100,timed:100,night:67,morning:4,topRepo:'org/example',topCount:90}
 const en=badges(stats,'en')
 assert.ok(en.find(b=>b.id==='repo-focus').message.includes('90%'))
 assert.ok(en.find(b=>b.title==='Night owl'))
 setLang('en')
 assert.equal(story(stats)[1][4],'January 1 — January 10 2025')
 setLang('tr')
 assert.equal(story(stats)[1][4],'1 Ocak — 10 Ocak 2025')
})
test('a partially elapsed month with daily contributions is not a completed month',()=>{
 const stats=analyze('tester',2025,entries(2025,28,()=>1))
 assert.ok(!badges(stats).some(b=>b.id==='month-everyday'))
})
