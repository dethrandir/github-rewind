import {t,lang} from './locale.js'
const $=s=>document.querySelector(s)
export function translateUI(){
 document.documentElement.lang=lang
 const label=(s,v)=>{$(s).setAttribute('aria-label',v);$(s).title=v}
 const copy=(s,tr,en)=>$(s).textContent=t(tr,en)
 for(const b of document.querySelectorAll('#language button'))b.setAttribute('aria-pressed',b.dataset.lang===lang)
 label('#language',t('Dil','Language'))
 label('#player',t('Ana sayfa','Home'))
 label('#another',t('Yeni özet','New recap'))
 label('#login',t('GitHub kullanıcı adı','GitHub username'))
 label('#year',t('Yıl','Year'))
 label('#about',t('Verilerin kaynağı','Data sources'))
 label('#poster',t('Kartı büyüt','Enlarge card'))
 label('header nav',t('Sunum ayarları','Playback settings'))
 label('footer nav',t('Bölüm değiştir','Change chapter'))
 copy('#another span','Yeni özet','New recap')
 $('#login').placeholder=t('GitHub kullanıcı adın','GitHub username')
 copy('#sample','Örneği izle','View demo')
 copy('#welcome span','Yalnızca herkese açık veriler','Public data only')
 copy('#welcome a','Kaynak kodu ↗','Source code ↗')
 copy('#end .label','OYUN TAMAMLANDI','RUN COMPLETE')
 copy('#copyLink','Bağlantıyı kopyala','Copy link')
 $('#preview').alt=t('Yıl kartı','Year card')
 $('#metrics .notes').innerHTML=t(
 '<p>Günlük katkılar <a href="https://github.com/grubersjoe/github-contributions-api" target="_blank" rel="noopener noreferrer">GitHub Contributions API</a> üzerinden gelir. Profilde görünen özel katkı sayıları dahil olabilir.</p><p>Commit ve PR sayıları GitHub’ın herkese açık arama sonuçlarıdır. Arama kotası dolarsa takvim istatistikleri kullanılır.</p><p>Depo ve saat rozetleri, seçilen yılın en son 100 herkese açık commit’ine kadar inceler. Saatler, yazarın kaydettiği saat dilimine göredir. Bunlar tüm yılın dağılımını göstermeyebilir.</p><p>Şehirde günler soldan sağa, arkadan öne sıralı. Bir binaya dokunarak o günün katkı sayısını görebilirsin.</p>',
 '<p>Daily counts come from the <a href="https://github.com/grubersjoe/github-contributions-api" target="_blank" rel="noopener noreferrer">GitHub Contributions API</a>. They may include private contribution counts shown on a public profile.</p><p>Commits and PRs come from public GitHub search. If search is rate limited, we use calendar stats instead.</p><p>Repository and time badges use up to the latest 100 public commits from the selected year. Times use the author’s recorded UTC offset. This sample may not represent the whole year.</p><p>Days run from left to right, back to front. Tap a building to see its contribution count.</p>')
 copy('#profile','GitHub profilini aç ↗','Open GitHub profile ↗')
}
