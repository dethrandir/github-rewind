import {chromium} from 'playwright'
import {existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell'
const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message.slice(0,180))})
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,145))})
 p.on('response',r=>{if(r.url().includes('api.')) console.log(r.status(),r.url().slice(0,95))})
 const base=process.env.LIVE||'https://rewind.test/'
 if(!process.env.LIVE)await p.route(base+'**',r=>r.fulfill({path:'dist/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}))
 await p.goto(base);await p.evaluate(()=>document.fonts.ready)
 for(const [width,height] of [[390,844],[320,568],[844,390],[1366,768]]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(450)
  await p.screenshot({path:'/tmp/rew'+width+'.png'})
 }
 await p.fill('#login','no--bad')
 await p.click('#generate')
 assert(await p.isVisible('#problem'))
 await p.fill('#login',process.env.REWIND_USER||'dethrandir')
 await p.selectOption('#year',process.env.YEAR||'2026')
 await p.click('#generate')
 await p.waitForSelector('#chapter:visible,#problem:visible',{timeout:25000})
 console.log('response',await p.locator('#problem').textContent(),p.url())
 await p.waitForTimeout(1200)
 await p.screenshot({path:'/tmp/newchapter.png'})
 assert(await p.isVisible('#chapter'))
 await p.keyboard.press('Space')
 for(let i=2;i<=7;i++){
  await p.locator('#tracks button').nth(i).evaluate(b=>b.click())
  await p.waitForTimeout(1000)
  console.log(i,await p.locator(i===7?'#end h1':'#chapter h1').innerText())
 }
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#end .download')])
 await dl.saveAs('/tmp/rew-card.png')
 console.log(dl.suggestedFilename())
 assert.deepEqual(errors,[])
}finally{await browser.close()}
