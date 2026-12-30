import {badges} from './badges.js'
import {medal} from './medals.js'
import {t,lang,locale,setLang,contributions} from './locale.js'
import {translateUI} from './language-ui.js'
import skyline from './skyline.png'
import {faGithub} from '@fortawesome/free-brands-svg-icons/faGithub'
import {icon,logo} from './lettering.js'
import {user,year,num,period,story,lookup,validName,nowYear} from './data.js'
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const art=$('#art'), world=$('#world'),title=logo(nowYear),gh=faGithub.icon
art.src=skyline
$('#player').innerHTML='<svg viewBox="0 0 '+gh[0]+' '+gh[1]+'" fill="currentColor"><path d="'+gh[4]+'"/></svg><span>GitHub Rewind</span>'
$('#logo').append(title)
const btn=(s,i,label,big=false)=> $$(s).forEach(el=>{
 el.innerHTML=icon(i)+(big?label:'')
 el.setAttribute('aria-label',label)
 if(!big)el.title=label
})
$('#back').disabled=true;$('#pause').hidden=true
$('#current').textContent='01'
$('#tracks').innerHTML=Array.from({length:8},(_,i)=>'<button aria-label="'+(i+1)+'. bölüme git" style="--p:'+(i===0?1:0)+'"></button>').join('')
import song from './soundtrack.mp3'
import {scene} from './models.js'
import {atmosphere} from './effects.js'
import {poster} from './poster.js'
import {mascot} from './cat.js'
const cat=mascot(art,$('#cat'),reduced)
let chapters,stats,earned=[],cardVersion=0
const music=new Audio()
music.preload="auto"
music.src=song
music.volume=.52;music.loop=true
const effects=atmosphere($('#sky'),reduced)
const timeline=[...$$('#tracks button')],copy=$('#chapter .copy'),dialog=$('dialog')
const model=scene($('#model'),$('#detail'),reduced)
let index=0,playing=false,sound=true,clock=0,previous=0,toastTimer,revision=0,pausedForDialog=false,posterBlob,posterURL
const duration=9400
function toast(s){clearTimeout(toastTimer);$('#toast').textContent=s;toastTimer=setTimeout(()=>$('#toast').textContent='',3000)}
let filename,cardReady
function buildCard(){
 const generation=++cardVersion
 const feature=earned.find(b=>b.id==='night-owl'||b.id==='early-riser'||b.id==='repo-focus'||b.id==='repo-solo')||earned[0]
 filename=user+"-rewind-"+year+".png"
 cardReady=Promise.all([art.decode(),cat.sprite.decode(),document.fonts.load('400 24px Arcade'),document.fonts.load('700 24px Space'),document.fonts.load('700 24px Mono')]).then(()=>new Promise(resolve=>{
 poster(art,$("#logo canvas"),gh,feature,cat.sprite).toBlob(b=>{
   if(generation!==cardVersion){resolve();return}
   if(posterURL)URL.revokeObjectURL(posterURL)
   posterBlob=b;posterURL=URL.createObjectURL(b)
   $('#preview').src=$('#poster img').src=posterURL;resolve(b)
 },'image/png')
}))
}
async function download(){
 await cardReady
 const a=document.createElement('a');a.href=posterURL;a.download=filename;document.body.append(a);a.click();a.remove()
}
async function share(){
 await cardReady
 const payload={files:[new File([posterBlob],filename,{type:'image/png'})],title:document.title}
 if(navigator.canShare?.(payload)){
   try{await navigator.share(payload);return}catch(e){if(e.name==='AbortError')return}
 }
 if(navigator.clipboard?.write&&window.ClipboardItem){
  try{await navigator.clipboard.write([new ClipboardItem({'image/png':posterBlob})]);toast(t('Yıl kartın panoya kopyalandı.','Year card copied to the clipboard.'));return}catch{}
 }
 await download();toast(t('Paylaşmak için kartın PNG olarak indirildi.','Your card was saved as a PNG.'))
}
function audio(){
 // Let the last chapter finish without looping back to the opening beat.
 music.loop=!outro&&index!==6
 if(!(loadingMusic||playing||outro)||!sound||document.hidden){
  music.pause()
  return
 }
 if(music.paused&&!music.ended)music.play().catch(e=>{
  if(e.name!=='AbortError')toast(t('Tarayıcı sesi oynatamadı.','Your browser could not play the audio.'))
 })
}
function toggle(value){
 playing=value&&index>0&&index<7
 $('#pause').hidden=index===0||index===7
 btn('#pause',playing?'pause':'play',playing?t('Duraklat','Pause'):t('Devam et','Resume'))
 audio()
}
let outro=false,loadingMusic=false
music.onended=()=>{outro=false}
function render(n,auto=false){
 if(!chapters||n<0||n>7||dialog.open)return
 const forward=n>index
 index=n;clock=0;revision++
 const rev=revision,story=n>0&&n<7
 world.classList.toggle('playing',n>0)
 $('#intro').hidden=n!==0
 $('#end').hidden=n!==7
 $('#chapter').hidden=!story
 $('#back').disabled=n===0
 btn('#next',n===7?'replay':'arrow',n===7?t('Başa dön','Back to start'):t('Sonraki bölüm','Next chapter'))
 $('#current').textContent='0'+(n+1)
 timeline.forEach((b,j)=>{
   b.style.setProperty('--p',j<=n?1:0);b.setAttribute('aria-current',n===j?'step':'false')
   b.title=chapters[j][0];b.setAttribute('aria-label',(j+1)+'. '+b.title)
 })
 const [label,target,name,body,detail,color,haze]=chapters[n]
 world.style.setProperty('--accent',color||'#ffda54');world.style.setProperty('--haze',haze||'#9632b55e')
 if(story){
   copy.innerHTML='<div class="label">'+label.toLocaleUpperCase(locale())+'</div><h1><b>'+num(target)+'</b>'+name+'</h1><p>'+body+'</p>'
   const matches=earned.filter(b=>b.chapter===n)
   if(matches.length){
    const item=medal(matches[0],matches.length-1)
    item.onclick=()=>openCollection(n)
    copy.append(item)
   }
   copy.querySelector('b').style.setProperty('--digits',num(target).length)
   if(!reduced){
    let then=performance.now(),number=copy.querySelector('b')
    const count=now=>{
     if(rev!==revision)return
     const f=Math.min(1,(now-then)/920)
     number.textContent=num(Math.round(target*(1-(1-f)**4)))
     if(f<1)requestAnimationFrame(count)
    }
    requestAnimationFrame(count)
   }
 }
 $('#about').hidden=n!==1&&n!==5
 model.set(story?n:0,detail||'')
 outro=n===7&&auto&&sound&&!music.ended&&music.duration-music.currentTime<7
 if((n===0||n===7&&!outro)&&music.currentTime)music.currentTime=0
 toggle(auto)
 if(!reduced&&n){
   const node=story?copy:$('#end')
   node.animate([{opacity:.12,transform:'translateX('+(forward?32:-32)+'px)',clipPath:'inset(0 75% 0 0)'},{opacity:1,transform:'none',clipPath:'inset(0 -20% -20% -20%)'}],{duration:470,easing:'cubic-bezier(.2,.75,.22,1)'})
   if(n===7||n===4){
    effects.burst(innerWidth*.76,innerHeight*.39,88);effects.burst(innerWidth*.22,innerHeight*.27,64)
   }
 }
 effects.draw(performance.now(),n)
}
function start(){if(music.currentTime)music.currentTime=0;render(1,true)}
function change(d){render(index===7&&d===1?0:index+d,playing||index===0)}
function playKey(){if(index===0||index===7)start();else toggle(!playing)}
function showCard(source=false){
 $('#collection').hidden=true
 $('#metrics').hidden=!source
 $('#cardView').hidden=source
 $('#modalTitle').textContent=source?t('Verilerin kaynağı','Data sources'):t('Yıl kartım','Year card')
 pausedForDialog=playing
 if(playing)toggle(false)
 dialog.showModal()
}
dialog.onclose=()=>{if(pausedForDialog)toggle(true)}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{
 const r=dialog.getBoundingClientRect()
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
}
$('#start').onclick=$('#replay').onclick=start
$('#poster').onclick=$('.cardBtn').onclick=()=>showCard()
$('#about').onclick=()=>showCard(true)
$$('.download').forEach(el=>el.onclick=download)
$('#share').onclick=share
$('#next').onclick=()=>change(1)
$('#back').onclick=()=>change(-1)
$('#pause').onclick=playKey
timeline.forEach((b,j)=>b.onclick=()=>render(j,playing))
$('#audio').onclick=()=>{
 sound=!sound;btn('#audio',sound?'sound':'mute',sound?t('Sesi kapat','Mute'):t('Sesi aç','Unmute'))
 audio()
}
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#full').onclick=async()=>{
 try{await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
 catch{toast(t('Tam ekran bu tarayıcıda kullanılamıyor.','Full screen is unavailable in this browser.'))}
}
document.onfullscreenchange=()=>btn('#full',document.fullscreenElement?'exit':'full',document.fullscreenElement?t('Tam ekrandan çık','Exit full screen'):t('Tam ekran','Full screen'))
document.onkeydown=e=>{
 if(e.key===' '&&e.target.closest('#language, .medal, #allBadges'))return
 if(!chapters||dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
 if(['ArrowRight','PageDown'].includes(e.key))change(1)
 else if(['ArrowLeft','PageUp'].includes(e.key))change(-1)
 else if(e.key==='Home')render(0)
 else if(e.key==='End')render(7)
 else if(e.key.toLowerCase()==='m')$('#audio').click()
 else if(e.key.toLowerCase()==='f')$('#full').click()
 else if(e.key===' '||e.key==='Enter'&&e.target===document.body)playKey()
 else return
 e.preventDefault()
}
let touch
world.addEventListener('touchstart',e=>{
 touch=dialog.open||e.target.closest('button,dialog')?null:e.touches[0]
},{passive:true})
world.addEventListener('touchend',e=>{
 if(!touch)return
 let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)change(dx<0?1:-1)
 touch=null
})
world.addEventListener('pointerdown',e=>{if(e.target.closest('button'))effects.burst(e.clientX,e.clientY,12)})
document.onvisibilitychange=()=>{previous=performance.now();audio()}
let lastFrame=0
function tick(now){
 const dt=previous?now-previous:0;previous=now
 if(!document.hidden){
  if(playing){
   clock+=dt
   timeline[index].style.setProperty('--p',Math.min(1,clock/duration))
   if(clock>=duration)render(index+1,true)
  }
  if(!reduced&&now-lastFrame>1000/40){
   effects.draw(now,index);model.draw(now);if(!index)cat.draw(now);lastFrame=now
  }
 }
 requestAnimationFrame(tick)
}
window.addEventListener('resize',()=>effects.draw(performance.now(),index))
requestAnimationFrame(tick)

const form=$('#entry'),nameField=$('#login'),yearField=$('#year')
for(let y=nowYear;y>=2008;y--)yearField.add(new Option(y,y))
function setYear(y){
 $('#logo').replaceChildren(logo(y))
 $('#logo').setAttribute('aria-label','GitHub Rewind '+y)
}
yearField.onchange=()=>setYear(yearField.value)
function openCollection(n){
 const list=$('#collection')
 list.replaceChildren()
 for(const badge of [...earned.filter(b=>b.chapter===n),...earned.filter(b=>b.chapter!==n)]){
  list.append(medal(badge))
 }
 $('#metrics').hidden=$('#cardView').hidden=true
 list.hidden=false
 $('#modalTitle').textContent=t('Rozetlerin','Your badges')+' · '+earned.length
 pausedForDialog=playing
 if(playing)toggle(false)
 dialog.showModal()
 dialog.scrollTop=0
}
$('#allBadges').onclick=()=>openCollection(0)
function refreshRecap(){
 chapters=story(stats)
 earned=badges(stats,lang).filter(b=>b.id!=='code-fallback')
 $('#end h1').innerHTML=t('İşte senin<br><em>'+year+' yılın.</em>','Your year<br><em>in '+year+'.</em>')
 $('#allBadges').textContent=t('Rozetlerini gör','View badges')+' ('+earned.length+') ›'
 $('#player').title=t('Başka bir kullanıcı veya yıl seç','Choose another profile or year')
 $('#range').textContent='@'+user+' · '+period
 $('#poster img').alt='@'+user+' • '+year+' • '+num(stats.total)+' '+contributions(stats.total)
 buildCard()
}
function language(value,save=false){
 setLang(value)
 if(save)try{localStorage.setItem('rewind-language',lang)}catch{}
 translateUI()
 const link=new URL(location.href)
 if(save||stats){
  link.searchParams.set('lang',lang)
  history.replaceState(null,'',link)
 }
 $('#player').href=$('#another').href='./?lang='+lang
 $('#problem').textContent=''
 btn('#start','play',t('Başlat','Start'),true)
 btn('.cardBtn','card',t('Yıl kartım','Year card'),true)
 btn('.download','download',t('PNG indir','Save PNG'),true)
 btn('#share','share',t('Paylaş','Share'),true)
 btn('#replay','replay',t('Baştan oynat','Replay'),true)
 btn('#close','close',t('Kapat','Close'))
 btn('#audio',sound?'sound':'mute',sound?t('Sesi kapat','Mute'):t('Sesi aç','Unmute'))
 btn('#back','arrow',t('Önceki bölüm','Previous chapter'))
 document.onfullscreenchange()
 if(form.matches('[aria-busy=true]'))$('#generate').textContent=t('Yükleniyor…','Loading…')
 else btn('#generate','play',t('Yılımı göster','Show my year'),true)
 if(!stats)return
 const elapsed=clock
 refreshRecap()
 render(index,playing)
 clock=elapsed
}
for(const b of $$('#language button'))b.onclick=()=>language(b.dataset.lang,true)
async function generate(auto=true){
 if(form.matches('[aria-busy=true]'))return
 const login=nameField.value.trim().replace(/^@/,'')
 const y=Number(yearField.value)
 form.setAttribute('aria-busy','true')
 for(const el of form.elements)el.disabled=true
 $('#problem').textContent=''
 $('#generate').textContent=t('Yükleniyor…','Loading…')
 // Start inside the trusted submit gesture, before waiting for GitHub.
 loadingMusic=auto&&validName(login)&&y>=2008&&y<=nowYear
 if(loadingMusic)audio()
 try{
  const data=await lookup(login,y)
  stats=data
  const url=new URL(location.href)
  url.search=new URLSearchParams({user:data.user,year:data.year,lang})
  history.replaceState(null,'',url)
  refreshRecap()
  document.title='@'+user+' • GitHub Rewind '+year
  $('#player span').textContent='@'+user
  $('#profile').href='https://github.com/'+user
  $('#welcome').hidden=form.hidden=true
  $('footer').hidden=$('#playControls').hidden=false
  world.classList.remove('home')
  loadingMusic=false
  render(auto?1:0,auto)
 }catch(e){
  loadingMusic=false
  audio()
  music.currentTime=0
  $('#problem').textContent=e instanceof TypeError||e.name==='TimeoutError'?t('Bağlantı kurulamadı. Biraz sonra tekrar dene.','Could not connect. Try again in a moment.'):e.message
  nameField.focus()
 }finally{
  form.removeAttribute('aria-busy')
  for(const el of form.elements)el.disabled=false
  btn('#generate','play',t('Yılımı göster','Show my year'),true)
 }
}
form.onsubmit=e=>{e.preventDefault();generate()}
$('#sample').onclick=()=>{nameField.value='dethrandir';yearField.value=2026;setYear(2026);generate()}
$('#copyLink').onclick=async()=>{
 try{await navigator.clipboard.writeText(location.href);toast(t('Yılının bağlantısı kopyalandı.','Recap link copied.'))}
 catch{prompt(t('Bu bağlantıyı paylaşabilirsin','Share this link'),location.href)}
}
world.addEventListener('click',e=>{
 if(index||e.target.closest('button,form,a,dialog'))return
 const r=$('#cat').getBoundingClientRect()
 if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom)cat.pet()
})
const params=new URLSearchParams(location.search)
let preferred
try{preferred=localStorage.getItem('rewind-language')}catch{}
language(params.get('lang')||preferred||'tr')
if(params.has('user')){
 nameField.value=params.get('user')
 if(params.has('year'))yearField.value=params.get('year')
 if(yearField.value)setYear(yearField.value)
 generate(false)
}
