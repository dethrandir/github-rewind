# GitHub Rewind

**[Yılını izle](https://dethrandir.github.io/github-rewind/)** · [Örnek](https://dethrandir.github.io/github-rewind/?user=dethrandir&year=2026)

Kullanıcı adını ve yılı seç. Katkı takvimindeki her gün, Three.js ile çizilen şehrin bir binasına dönüşür. Bir binaya dokunarak o günün katkılarını görebilirsin. Kulaklıklı kediye de dokunmayı dene.

![GitHub Rewind rooftop](dusk.png)

- Sekiz sahne, özgün müzik, dokunmatik gezinme ve hareket azaltma desteği
- 1600 × 2000 PNG yıl kartı, paylaşılabilir profil ve yıl bağlantısı
- Boşluk ile başlat veya duraklat, oklarla ilerle, M ile sesi ve F ile tam ekranı değiştir. Sol üstten yeni bir profil seç.

## Veriler

Tarayıcı, girilen kullanıcı adını ve yılı [GitHub Contributions API](https://github.com/grubersjoe/github-contributions-api) hizmetine gönderir. Yalnızca GitHub profilinde görünen günler sayılır. Kullanıcı özel katkıların sayılarını görünür kılmışsa bu sayılar da dahildir. Geçerli yılda UTC ile bugüne kadar olan günler kullanılır.

Commit sayısı GitHub REST aramasında kullanıcı ve yazar tarihine göre bulunan herkese açık commit sayısıdır. PR sayıları seçilen yılda açılan PR’ları ve bunlardan bugün itibarıyla birleşmiş olanları kapsar. Arama kapsamı profil takviminden farklıdır. [Arama kotası](https://docs.github.com/en/rest/search/search) dolarsa sunum haftalık istatistiklerle devam eder. Takvim hizmeti çalışmıyorsa tekrar deneme mesajı çıkar. Bağlantılar güncel verileri yeniden yükler, PNG ise belirli bir anı saklar.

Hesapla giriş, erişim anahtarı ve uygulama sunucusu gerekmez. Profil bilgileri kalıcı olarak saklanmaz. Paylaşım bağlantısında kullanıcı adı ve yıl açıkça görünür.

## Geliştirme

Node 24 ve npm ile `npm ci`, `npm test`, `npm run build` çalıştır. `dist/` statik sitedir. Yerelde bir HTTP sunucusuyla açılabilir. `npx playwright install chromium` sonrasında `node qa.mjs` canlı verilerle tarayıcı akışını dener. GitHub Pages kaynağı GitHub Actions olarak ayarlanır. Ana dala gelen her değişiklik testten sonra yayımlanır.

Three.js, Font Awesome Brands, Space Grotesk, Press Start 2P ve Space Mono bildirimleri derlemedeki notices.txt dosyasındadır. Özgün manzara ve arka plan plakası Imagegen, müzik Sound ile üretildi. Kedi animasyonu katmanları cat.js içinde çizilir. GitHub ile resmî bağlantısı yoktur.

## Kişiselleştirme ve diller

TR / EN düğmesi açık bölümü, paylaşım kartını ve rozetleri günceller. Dil tercihi tarayıcıda saklanır. Paylaşım bağlantısındaki `lang=en` veya `lang=tr` önceliklidir. [English example](https://dethrandir.github.io/github-rewind/?user=dethrandir&year=2026&lang=en).

`badges.js` içindeki iki dilli kurallar her bölümde eşleşmeleri öncelik sırasına dizer. Aynı türden en güçlü rozet gösterilir. Bölümdeki rozete veya finaldeki rozet düğmesine basarak tüm koleksiyonu açabilirsin. Saat ve depo istatistiklerinde seçilen yılın en yeni **en fazla 100** herkese açık commit’i kullanılır. Saat dilimi için yazarın kayıtlı UTC farkı kullanılır. Yerel saat verisi azsa gece veya sabah rozeti verilmez. Commit mesajları ve e-posta adresleri saklanmaz.

## Piksel animasyonu

`sprites/cat.png` şeffaf bir sprite atlasıdır. Her kare 100 × 156 pikseldir. Soldan sağa ilk 24 kare bekleme, sonraki 12 kare okşama döngüsüdür. Pozlar ve çizim kaynağı `sprites/draw.mjs` içinde. `npm run sprites` atlası yeniden üretir. `npm run build && npm run check:ui` sabit test verileriyle TR/EN yerleşimlerini, animasyona geri dönüşü, rozetleri ve PNG indirmeyi doğrular.
