import {chromium} from 'playwright'
import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
const out=mkdtempSync(tmpdir()+'/rewind-')
console.log(out)
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell'
const b=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
try{
 const errors=[],p=await b.newPage({viewport:{width:390,height:844}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,100))})
 await p.addInitScript(()=>{
  window.Audio=class extends Audio{
   constructor(...args){super(...args);window.track=this}
  }
 })
 const base=process.env.LIVE||'https://rewind.test/'
 if(!process.env.LIVE)await p.route(base+'**',r=>r.fulfill({path:'dist/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}))
 const commits=Array.from({length:100},(_,i)=>({repository:{full_name:i<90?'tester/an-unusually-long-project-name':'tester/other'},commit:{author:{date:i<60?'2024-12-30T03:00:00+03:00':'2024-12-01T19:00:00+03:00'}}}))
 const contributions=Array.from({length:366},(_,i)=>({date:new Date(Date.UTC(2024,0,i+1)).toISOString().slice(0,10),count:i%23===0?0:i%96}))
 // Hold the first response until playback has demonstrably started.
 let release
 const calendar=new Promise(resolve=>{release=resolve})
 await p.route('https://github-contributions-api.jogruber.de/**',async r=>{
  await calendar
  return r.fulfill({json:{contributions}})
 })
 await p.route('https://api.github.com/**',r=>r.fulfill({json:{items:commits,total_count:r.request().url().includes('merged')?93:104}}))
 await p.goto(base)
 await p.waitForFunction(()=>document.querySelector('#cat').getContext('2d').getImageData(0,0,100,156).data.some(v=>v!==0))
 const cat=p.locator('#cat'),image=()=>cat.evaluate(c=>c.toDataURL())
 const bounds=await cat.boundingBox()
 for(let i=0;i<3;i++)await p.mouse.click(bounds.x+bounds.width*.52,bounds.y+bounds.height*.35)
 await p.waitForTimeout(1490)
 const still=await image()
 await p.waitForTimeout(565)
 assert.notEqual(still,await image())
 assert(!await p.isVisible('#sample'))
 await p.click('[data-lang=en]')
 assert(!await p.isVisible('#sample'))
 await p.fill('#login','user-with-a-very-long-name-abcdefg')
 await p.selectOption('#year','2024');await p.click('#generate')
 await p.waitForFunction(()=>window.track.currentTime>.2,null,{timeout:5000})
 const playhead=await p.evaluate(()=>window.track.currentTime)
 release()
 await p.waitForSelector('#chapter:visible',{timeout:9000})
 assert(await p.evaluate(t=>!window.track.paused&&window.track.currentTime>=t,playhead))
 await p.click('#pause')
 await p.click('[data-lang=tr]')
 assert.equal(await p.locator('#current').textContent(),'02')
 assert.match(await p.locator('#chapter h1').textContent(),/katkı/)
 await p.click('[data-lang=en]')
 assert.match(p.url(),/lang=en/)
 await p.locator('#tracks button').nth(5).evaluate(b=>b.click())
 await p.waitForTimeout(1300)
 await p.screenshot({path:out+'/en.png'})
 await p.click('.copy .medal')
 const earned=await p.locator('#collection').textContent()
 assert.match(earned,/Night owl/i);assert.match(earned,/Favorite repo/i)
 await p.screenshot({path:out+'/earned.png'})
 await p.click('#close')
 await p.keyboard.press('End')
 await p.waitForTimeout(550)
 await p.screenshot({path:out+'/end.png'})
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#end .download')])
 await dl.saveAs(out+'/poster.png')
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.reload()
 await p.waitForSelector('#start:visible')
 let failures=[]
 for(const [width,height] of [[320,568],[390,844],[844,390],[1024,768],[1366,768],[768,1024],[1440,900],[640,360]]){
  await p.setViewportSize({width,height})
  for(const l of ['tr','en']){
   await p.evaluate(l=>document.querySelector('[data-lang='+l+']').click(),l)
   for(let i=0;i<8;i++){
    const bad=await p.evaluate(i=>{
     document.querySelectorAll('#tracks button')[i].click()
     const r=s=>document.querySelector(s).getBoundingClientRect(),fail=[]
     const top=r('header').bottom,bottom=r('footer').top
     for(const s of ['#intro','#chapter .copy','#caption','#end .copy','#poster']){
      const v=r(s)
      if(v.width&&(v.top<top-3||v.bottom>bottom+3||v.left<0||v.right>innerWidth))fail.push([s,Math.round(v.top-top),Math.round(bottom-v.bottom)])
     }
     if(r('#player').right>r('header nav').left||r('header nav').right>innerWidth)fail.push('header')
     if(r('#chapter .copy').height&&r('#model').height<60)fail.push('model too small')
     return fail
    },i)
    if(bad.length)failures.push({width,l,i,bad})
   }
  }
 }
 console.log('layout errors',failures.length,JSON.stringify(failures.slice(0,12)))
 assert.deepEqual(errors,[])
 assert.equal(failures.length,0)
}finally{await b.close()}
