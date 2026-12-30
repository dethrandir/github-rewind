import {faGithub} from '@fortawesome/free-brands-svg-icons/faGithub'
import {icon,logo} from './lettering.js'
import dusk from './dusk.png'
import {user,year,num,period,story,lookup,nowYear} from './data.js'
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const art=$('#art'), world=$('#world'),title=logo(nowYear),gh=faGithub.icon
art.src=dusk
$('#player').innerHTML='<svg viewBox="0 0 '+gh[0]+' '+gh[1]+'" fill="currentColor"><path d="'+gh[4]+'"/></svg><span>GitHub Rewind</span>'
$('#logo').append(title)
const btn=(s,i,label,big=false)=> $$(s).forEach(el=>{
 el.innerHTML=icon(i)+(big?label:'')
 el.setAttribute('aria-label',label)
 if(!big)el.title=label
})
btn('#start','play','Başlat',true)
btn('.cardBtn','card','Yıl kartım',true)
btn('.download','download','PNG indir',true)
btn('#share','share','Paylaş',true)
btn('#replay','replay','Baştan oynat',true)
btn('#close','close','Kapat')
btn('#audio','sound','Sesi kapat')
btn('#full','full','Tam ekran')
btn('#back','arrow','Önceki bölüm')
btn('#next','arrow','Sonraki bölüm')
$('#back').disabled=true;$('#pause').hidden=true
$('#current').textContent='01'
$('#tracks').innerHTML=Array.from({length:8},(_,i)=>'<button aria-label="'+(i+1)+'. bölüme git" style="--p:'+(i===0?1:0)+'"></button>').join('')
import song from './soundtrack.mp3'
import {scene} from './models.js'
import {atmosphere} from './effects.js'
import {poster} from './poster.js'
import {mascot} from './cat.js'
const cat=mascot(art,$('#cat'),reduced)
let chapters
const music=new Audio(song)
music.volume=.52;music.loop=true
const effects=atmosphere($('#sky'),reduced)
const timeline=[...$$('#tracks button')],copy=$('#chapter .copy'),dialog=$('dialog')
const model=scene($('#model'),$('#detail'),reduced)
let index=0,playing=false,sound=true,clock=0,previous=0,toastTimer,revision=0,pausedForDialog=false,posterBlob,posterURL
const duration=9400
function toast(s){clearTimeout(toastTimer);$('#toast').textContent=s;toastTimer=setTimeout(()=>$('#toast').textContent='',3000)}
let filename,cardReady
function buildCard(){
 filename=user+"-rewind-"+year+".png"
 cardReady=Promise.all([art.decode(),document.fonts.load('400 24px Arcade'),document.fonts.load('700 24px Space'),document.fonts.load('700 24px Mono')]).then(()=>new Promise(resolve=>{
 poster(art,$("#logo canvas"),gh).toBlob(b=>{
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
  try{await navigator.clipboard.write([new ClipboardItem({'image/png':posterBlob})]);toast('Yıl kartın panoya kopyalandı.');return}catch{}
 }
 await download();toast('Paylaşmak için kartın PNG olarak indirildi.')
}
function audio(){
 music.loop=!outro
 if((playing||outro)&&sound&&!document.hidden)music.play().catch(e=>{if(e.name!=='AbortError')toast('Tarayıcı sesi oynatamadı.')})
 else music.pause()
}
function toggle(value){
 playing=value&&index>0&&index<7
 $('#pause').hidden=index===0||index===7
 btn('#pause',playing?'pause':'play',playing?'Duraklat':'Devam et')
 audio()
}
let outro=false
music.ontimeupdate=()=>{if(outro&&music.currentTime>59.88){music.pause();outro=false}}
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
 btn('#next',n===7?'replay':'arrow',n===7?'Başa dön':'Sonraki bölüm')
 $('#current').textContent='0'+(n+1)
 timeline.forEach((b,j)=>{
   b.style.setProperty('--p',j<=n?1:0);b.setAttribute('aria-current',n===j?'step':'false')
   b.title=chapters[j][0];b.setAttribute('aria-label',(j+1)+'. '+b.title)
 })
 const [label,target,name,body,detail,color,haze]=chapters[n]
 world.style.setProperty('--accent',color||'#ffda54');world.style.setProperty('--haze',haze||'#9632b55e')
 if(story){
   copy.innerHTML='<div class="label">'+label.toLocaleUpperCase('tr')+'</div><h1><b>'+num(target)+'</b>'+name+'</h1><p>'+body+'</p>'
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
 $('#about').hidden=n!==1
 model.set(story?n:0,detail||'')
 outro=n===7&&auto&&music.currentTime>53&&sound
 if(n===0||n===7&&!outro)music.currentTime=0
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
function start(){music.currentTime=0;render(1,true)}
function change(d){render(index===7&&d===1?0:index+d,playing||index===0)}
function playKey(){if(index===0||index===7)start();else toggle(!playing)}
function showCard(source=false){
 $('#metrics').hidden=!source
 $('#cardView').hidden=source
 $('#modalTitle').textContent=source?'Verilerin kaynağı':'Yıl kartım'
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
 sound=!sound;btn('#audio',sound?'sound':'mute',sound?'Sesi kapat':'Sesi aç')
 audio()
}
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#full').onclick=async()=>{
 try{await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
 catch{toast('Tam ekran bu tarayıcıda kullanılamıyor.')}
}
document.onfullscreenchange=()=>btn('#full',document.fullscreenElement?'exit':'full',document.fullscreenElement?'Tam ekrandan çık':'Tam ekran')
document.onkeydown=e=>{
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
 touch=dialog.open||e.target.closest('button')?null:e.touches[0]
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
btn('#generate','play','Yılımı göster',true)
async function generate(auto=true){
 if(form.matches('[aria-busy=true]'))return
 const login=nameField.value.trim().replace(/^@/,'')
 const y=Number(yearField.value)
 form.setAttribute('aria-busy','true')
 for(const el of form.elements)el.disabled=true
 $('#problem').textContent=''
 $('#generate').textContent='Yükleniyor…'
 if(auto&&sound){music.play().catch(()=>{});music.pause()}
 try{
  const data=await lookup(login,y)
  chapters=story(data)
  const url=new URL(location.href)
  url.search=new URLSearchParams({user,year})
  history.replaceState(null,'',url)
  document.title='@'+user+' • GitHub Rewind '+year
  $('#player span').textContent='@'+user
  $('#player').title='Başka bir kullanıcı veya yıl seç'
  $('#range').textContent='@'+user+' · '+period
  $('#profile').href='https://github.com/'+user
  $('#end em').textContent=year+' yılın.'
  $('#poster img').alt='@'+user+' • '+year+' • '+num(data.total)+' katkı'
  $('#welcome').hidden=form.hidden=true
  $('footer').hidden=$('#playControls').hidden=false
  world.classList.remove('home')
  buildCard()
  render(0);if(auto)start()
 }catch(e){
  $('#problem').textContent=e instanceof TypeError||e.name==='TimeoutError'?'Bağlantı kurulamadı. Biraz sonra tekrar dene.':e.message
  nameField.focus()
 }finally{
  form.removeAttribute('aria-busy')
  for(const el of form.elements)el.disabled=false
  btn('#generate','play','Yılımı göster',true)
 }
}
form.onsubmit=e=>{e.preventDefault();generate()}
$('#sample').onclick=()=>{nameField.value='dethrandir';yearField.value=2026;setYear(2026);generate()}
$('#copyLink').onclick=async()=>{
 try{await navigator.clipboard.writeText(location.href);toast('Yılının bağlantısı kopyalandı.')}
 catch{prompt('Bu bağlantıyı paylaşabilirsin',location.href)}
}
world.addEventListener('click',e=>{
 if(index||e.target.closest('button,form,a,dialog'))return
 const r=$('#cat').getBoundingClientRect()
 if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom)cat.pet()
})
const params=new URLSearchParams(location.search)
if(params.has('user')){
 nameField.value=params.get('user')
 if(params.has('year'))yearField.value=params.get('year')
 if(yearField.value)setYear(yearField.value)
 generate(false)
}
