import {t,lang,locale,plural,monthsEN,contributions} from './locale.js'
export const num=n=>n.toLocaleString(locale())
export const monthNames=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']
const dayNames=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi']
export const date=d=>new Date(d+'T12:00:00Z').toLocaleDateString(locale(),{day:'numeric',month:'long',timeZone:'UTC'})
export const validName=s=>/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(s)
export const nowYear=new Date().getUTCFullYear()
export let days,months,peak,active,streak,user,year,commits,total,period,topMonth
const cache=new Map()
async function json(url,signal){
 const r=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
 if(r.status===404)throw Error(t('Bu kullanıcı bulunamadı. Adını kontrol eder misin?','User not found. Check the username.'))
 if(!r.ok)throw Error(t('GitHub verilerine şu anda erişilemiyor. Biraz sonra tekrar dene.','GitHub is unavailable. Try again in a moment.'))
 return r.json()
}
// Retain only aggregate facts. Never infer local time from the viewer's zone.
export function commitSample(items){
 if(!Array.isArray(items)||!items.length)return null
 const repos=new Map()
 let timed=0,night=0,morning=0
 for(const item of items){
  const repo=item.repository?.full_name
  if(repo)repos.set(repo,(repos.get(repo)||0)+1)
  const stamp=item.commit?.author?.date
  const match=stamp?.match(/T([01]\d|2[0-3]):\d{2}:\d{2}(?:\.\d+)?[+-]\d{2}:?\d{2}$/)
  if(!match)continue
  timed++
  if(+match[1]<5)night++
  else if(+match[1]<9)morning++
 }
 const [topRepo,topCount]=[...repos].sort((a,b)=>b[1]-a[1])[0]||[null,0]
 return {size:items.length,repositories:repos.size,timed,night,morning,topRepo,topCount}
}
export async function lookup(login,y){
 if(!validName(login)||!Number.isInteger(y)||y<2008||y>nowYear)throw Error(t('Geçerli bir GitHub kullanıcı adı ve yıl gir.','Enter a valid GitHub username and year.'))
 const key=login.toLowerCase()+y
 if(cache.has(key))return cache.get(key)
 const end=new Date(Math.min(Date.now(),Date.UTC(y,11,31))).toISOString().slice(0,10)
 const search=async(type,filter)=>{
  const url=new URL('https://api.github.com/search/'+type)
  url.searchParams.set('q','author:'+login+' '+filter+y+'-01-01..'+end)
  url.searchParams.set('per_page',type==='commits'?'100':'1')
  if(type==='commits'){url.searchParams.set('sort','author-date');url.searchParams.set('order','desc')}
  try{
   const data=await json(url,AbortSignal.timeout(5500))
   if(data.incomplete_results||!Number.isSafeInteger(data.total_count)||data.total_count<0)return null
   if(type==='commits')return {count:data.total_count,sample:commitSample(data.items)}
   return data.total_count
  }catch{return null}
 }
 const cal=await json('https://github-contributions-api.jogruber.de/v4/'+login+'?y='+y,AbortSignal.timeout(14000))
 if(!Array.isArray(cal.contributions))throw Error(t('Bu hesabın katkı takvimi alınamadı.','Could not load this contribution calendar.'))
 const values=cal.contributions.filter(d=>d.date<=end)
 if(!values.length||!values.some(d=>d.count>0))throw Error(t(y+' için görünür katkı yok. Başka bir yıl seçebilirsin.','No visible contributions in '+y+'. Try another year.'))
 const [code,prs,merged]=await Promise.all([search('commits','author-date:'),search('issues','is:pr created:'),search('issues','is:pr is:merged created:')])
 const result=analyze(login,y,values,{commits:code?.count,prs,merged})
 result.sample=code?.sample??null
 cache.set(key,result)
 return result
}
export function analyze(user,year,entries,{commits=null,prs=null,merged=null}={}){
 const days=entries.map(({date,count:n},i)=>{
  if(date!==new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10)||!Number.isSafeInteger(n)||n<0||i>=366)throw Error(t('Takvim verisi eksik. Biraz sonra tekrar dene.','Incomplete calendar. Try again later.'))
  return {date,n}
 })
 const months=Array(12).fill(0),week=Array(7).fill(0),streak={length:0}
 let run=0,sum=0,peak=days[0],active=0,total=0
 for(const [i,d] of days.entries()){
  const n=d.n
  total+=n
  months[+d.date.slice(5,7)-1]+=n
  week[new Date(d.date).getUTCDay()]+=n
  if(n>peak.n)peak=d
  if(n){active++;run++;sum+=n}else{run=sum=0}
  if(run>streak.length)Object.assign(streak,{length:run,sum,from:days[i-run+1].date,to:d.date})
 }
 if(!total)throw Error(t('Bu yıl için görünür katkı yok.','No visible contributions for this year.'))
 const topMonth=months.indexOf(Math.max(...months))
 const period='1 Ocak — '+date(days.at(-1).date)+' '+year
 return {days,months,week,streak,active,total,peak,topMonth,user,year,period,commits,prs,merged}
}
export function story(data){
 ;({days,months,peak,active,streak,user,year,commits,total,period,topMonth}=data)
 const {week,prs,merged}=data, best=months[topMonth],weekDay=week.indexOf(Math.max(...week))
 const bestName=monthNames[topMonth],peakDate=date(peak.date),maxDays=days.filter(d=>d.n===peak.n).length
 const goodPR=prs>0&&merged!=null&&merged<=prs
 const weekend=week[0]+week[6]
 const avg=num(+((total/active).toFixed(1)))
 const offset=(new Date(days[0].date).getUTCDay()+6)%7
 const consistency=new Set(days.flatMap((d,i)=>d.n?[Math.floor((i+offset)/7)]:[])).size
 period=date(days[0].date)+' — '+date(days.at(-1).date)+' '+year
 if(lang==='en'){
  const dow='Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ')
  const count=(n,label)=>num(n)+' '+plural(n,label)
  return [
   ['Start'],
   ['Your code city',total,contributions(total),'You built this city over <strong>'+count(active,'day')+'</strong>. Each block is a day. More contributions mean taller buildings.',period,'#74fce2','#1569af78'],
   ['Peak month',best,contributions(best),'<strong>'+monthsEN[topMonth]+'</strong> accounted for '+num(+(100*best/total).toFixed(1))+'% of your contributions this year.','January → '+monthsEN[+days.at(-1).date.slice(5,7)-1]+' · Monthly activity','#ffda54','#c61c7180'],
   ['Longest streak',streak.length,streak.length===1?'day':'days in a row','Your longest run added up to <strong>'+count(streak.sum,'contribution')+'</strong>.',date(streak.from)+(streak.length===1?'':' — '+date(streak.to)),'#ff985c','#ee472e66'],
   ['Personal best',peak.n,contributions(peak.n),'You hit your high score on <strong>'+peakDate+'</strong>. '+(maxDays>1?'You reached it on '+maxDays+' days in total.':'Your active days averaged '+avg+' contributions.'),dow[new Date(peak.date).getUTCDay()]+' · '+peakDate+', '+year,'#ffdb58','#ff9c184a'],
   commits>0?['Code archive',commits,plural(commits,'commit'),'GitHub search found <strong>'+count(commits,'commit')+'</strong> by you in public repositories.',year+' · GitHub commit search','#89efff','#296ef677']:
   ['Weekly rhythm',week[weekDay],contributions(week[weekDay]),'<strong>'+dow[weekDay]+'</strong> topped your week. You averaged '+avg+' contributions per active day.',year+' · '+dow[weekDay],'#89efff','#296ef677'],
   goodPR?['Merge time',merged,plural(merged,'PR')+' merged','You opened <strong>'+count(prs,'public pull request')+'</strong> this year. '+num(+(100*merged/prs).toFixed(1))+'% have been merged.',year+' · GitHub pull request search','#e0adff','#a846ec72']:
   ['Weekend mode',weekend,contributions(weekend),'You logged <strong>'+count(weekend,'contribution')+'</strong> on weekends and '+num(total-weekend)+' on weekdays.',year+' · '+count(consistency,'active week'),'#e0adff','#a846ec72'],
   ['Year card']]
 }
 return [
 ['Açılış'],
 ['Katkı şehrin',total,'katkı','<strong>'+active+' gün</strong> boyunca bu şehri inşa ettin. Her blok bir gün. Katkı sayısı arttıkça binalar yükseliyor.',period,'#74fce2','#1569af78'],
 ['Ayın yıldızı',best,'katkı','<strong>'+bestName+'</strong> en hareketli ayın'+(months.filter(m=>m===best).length>1?' oldu, üstelik zirveyi paylaştı.':' oldu.')+' Yıllık katkılarının %'+num(+(100*best/total).toFixed(1))+' kadarı bu aya sığdı.', 'Ocak → '+monthNames[+days.at(-1).date.slice(5,7)-1]+'  ·  Aylık katkılar','#ffda54','#c61c7180'],
 ['Seriyi bozma',streak.length,streak.length===1?'gün':'gün üst üste',streak.length===1?'Her katkı gününden sonra küçük bir mola var. Takvimde <strong>'+active+' ayrı gün</strong> ışık yaktın.':'En uzun serinde <strong>'+num(streak.sum)+' katkı</strong> yaptın. '+(streak.length>=28?'Tam '+Math.floor(streak.length/7)+' haftayı boş gün bırakmadan tamamladın.':'Bu sürede takvimde tek bir boş gün bırakmadın.'),date(streak.from)+(streak.length===1?'':' — '+date(streak.to)),'#ff985c','#ee472e66'],
 ['Rekor günü',peak.n,'katkı','<strong>'+peakDate+'</strong> günü zirveye çıktın. '+(maxDays>1?'Bu rekoru '+maxDays+' farklı günde yakaladın.':'Aktif olduğun günlerde ortalaman '+avg+' katkıydı.'),peakDate+' '+year+'  ·  '+dayNames[new Date(peak.date).getUTCDay()],'#ffdb58','#ff9c184a'],
 commits>0?['Kod arşivin',commits,'commit','GitHub aramasında adına kayıtlı <strong>'+num(commits)+' commit</strong> bulundu. Yalnızca herkese açık depolar sayıldı.',year+'  ·  GitHub commit araması','#89efff','#296ef677']:
 ['Haftanın ritmi',week[weekDay],'katkı','Takvimde en çok katkı biriktirdiğin gün <strong>'+dayNames[weekDay]+'</strong>. Aktif gün başına ortalaman '+avg+' katkı.',year+'  ·  '+dayNames[weekDay],'#89efff','#296ef677'],
 goodPR?['Birleşme zamanı',merged,'PR birleşti','Bu yıl herkese açık depolarda <strong>'+num(prs)+' pull request</strong> açtın. '+(merged===prs?'Hepsi projelere girdi.':'Bunların %'+num(+(100*merged/prs).toFixed(1))+' kadarı birleştirildi.'),year+'  ·  GitHub pull request araması','#e0adff','#a846ec72']:
 ['Hafta sonu modu',weekend,'katkı','Cumartesi ve pazar günleri toplam <strong>'+num(weekend)+' katkı</strong> yaptın. Hafta içindeki katkıların ise '+num(total-weekend)+'.',year+'  ·  '+consistency+' aktif hafta','#e0adff','#a846ec72'],
 ['Yıl kartı']]
}
