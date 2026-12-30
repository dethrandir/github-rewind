// Every badge is tied to a threshold on real data. Ratios also require a minimum
// sample size so that a handful of events cannot turn into a personality trait.
const MONTHS = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']
const DAYS = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi']
const PER_CHAPTER = 6

const num = n => n.toLocaleString('tr-TR')
const pct = (part, whole) => Math.floor(100 * part / whole)
const sumOf = list => list.reduce((a, b) => a + b, 0)
const count = n => Number.isSafeInteger(n) && n >= 0 ? n : null

function facts(data) {
  const days = data.days ?? []
  const total = sumOf(days.map(d => d.n))
  const activeDays = days.filter(d => d.n > 0)
  const active = activeDays.length
  const months = Array(12).fill(0), week = Array(7).fill(0), activeByMonth = Array(12).fill(0)
  const weeks = new Map()
  const offset = days.length ? (new Date(days[0].date).getUTCDay() + 6) % 7 : 0
  let peak = null, streak = 0, run = 0, runSum = 0, streakSum = 0, streakStart = 0, streakEnd = 0
  let gap = 0, longestGap = 0, comebacks = 0, streaks3 = 0
  days.forEach((d, i) => {
    const month = +d.date.slice(5, 7) - 1
    const w = Math.floor((i + offset) / 7)
    months[month] += d.n
    week[new Date(d.date).getUTCDay()] += d.n
    weeks.set(w, (weeks.get(w) ?? 0) + (d.n > 0 ? 1 : 0))
    if (!peak || d.n > peak.n) peak = d
    if (d.n > 0) {
      activeByMonth[month]++
      if (gap >= 14 && i > gap) comebacks++
      gap = 0
      run++
      runSum += d.n
      if (run === 3) streaks3++
    } else {
      gap++
      run = runSum = 0
      // Only gaps after the first contribution count as a break.
      if (i >= gap && days.slice(0, i - gap + 1).some(x => x.n > 0)) longestGap = Math.max(longestGap, gap)
    }
    if (run > streak) { streak = run; streakSum = runSum; streakStart = i - run + 1; streakEnd = i }
  })
  const best = Math.max(...months)
  const topMonth = months.indexOf(best)
  const prs = count(data.prs)
  const merged = prs !== null && count(data.merged) !== null && data.merged <= prs ? data.merged : null
  const s = data.sample
  const size = s ? count(s.size) : null
  const sample = size > 0 && size <= 100 ? s : null
  const topCount = sample && count(sample.topCount) <= size ? count(sample.topCount) : null
  const timed = sample && count(sample.timed) <= size ? count(sample.timed) : null
  const weekValues = [...weeks.values()]
  return {
    days, total, active, months, week, activeByMonth, peak, streak, streakSum, longestGap, comebacks, streaks3,
    streakFrom: days[streakStart]?.date, streakTo: days[streakEnd]?.date,
    current: run,
    best, topMonth,
    topTies: months.filter(m => m === best).length,
    liveMonths: months.filter(m => m > 0).length,
    spanMonths: days.length ? +days[days.length - 1].date.slice(5, 7) : 0,
    quarters: [0, 1, 2, 3].map(q => sumOf(months.slice(q * 3, q * 3 + 3))),
    weekCount: weekValues.length,
    liveWeeks: weekValues.filter(n => n > 0).length,
    fullWeeks: weekValues.filter(n => n === 7).length,
    weekend: week[0] + week[6],
    topDay: week.indexOf(Math.max(...week)),
    dayTies: week.filter(v => v === Math.max(...week)).length,
    peakTies: peak ? days.filter(d => d.n === peak.n).length : 0,
    commits: count(data.commits), prs, merged,
    sample, size: sample ? size : 0,
    topCount: topCount ?? 0,
    topRepo: typeof sample?.topRepo === 'string' && /^[\w.-]+\/[\w.-]+$/.test(sample.topRepo) ? sample.topRepo : null,
    timed: timed ?? 0,
    night: timed !== null && count(sample.night) <= timed ? count(sample.night) ?? 0 : 0,
    morning: timed !== null && count(sample.morning) <= timed ? count(sample.morning) ?? 0 : 0,
  }
}

const shortRepo = full => {
  const name = full.split('/')[1]
  return name.length > 28 ? name.slice(0, 27) + '…' : name
}

// [id, chapter, score, group, icon, title, condition, message]
// Higher score means a more specific fit. Only the best badge of a group survives.
const RULES = [
  ['total-4000', 1, 94, 'volume', 'crown', 'Dört binlik kulüp', f => f.total >= 4000, f => `${f.active} aktif günle 4.000 barajına ulaştın. Aktif gün başına ${num(+(f.total/f.active).toFixed(1))} katkı.`],
  ['month-1000', 2, 95, 'size', 'rocket', 'Binlik ay', f => f.best >= 1000, f => `${MONTHS[f.topMonth]} tek başına dört haneye çıktı. Bir ayda ${num(f.best)} katkı!`],
  ['streak-28', 3, 85, 'length', 'flame', 'Dört hafta dolu', f => f.streak >= 28, f => `Dört hafta boyunca her gün en az bir katkı. Serinin toplamı ${num(f.streakSum)}.`],
  ['peak-pi', 4, 97, 'when', 'star', 'Pi günü', f => f.peakTies===1 && f.peak.n>=3 && f.peak.date.endsWith('-03-14'), () => 'Yılın rekoru 14 Mart’ta geldi. Pi Günü için güzel bir kutlama.'],
  ['repo-tour', 5, 85, 'focus', 'rocket', 'Depo turu', f => f.size>=30 && f.sample.repositories>=10 && f.topCount<=f.size*.3, f => `Son ${f.size} commit ${f.sample.repositories} farklı depoya dağılmış. Sekmeleri sayamadık.`],
  ['prs-100', 6, 90, 'prs', 'code', 'Yüzüncü teklif', f => f.prs>=100, f => `Bu yıl açtığın ${num(f.prs)} PR ile üç haneli sayılara ulaştın.`],
  // 1: the contribution year
  ['total-5000', 1, 96, 'volume', 'crown', 'Kare imparatoru', f => f.total >= 5000, f => `${num(f.total)} görünür katkı. Takvim bu yıl senden epey mesai istedi.`],
  ['total-2000', 1, 90, 'volume', 'trophy', 'İki bin kulübü', f => f.total >= 2000, f => `${num(f.total)} katkı: küçük karelerden kocaman bir yıl çıkmış.`],
  ['total-1000', 1, 84, 'volume', 'rocket', 'Dört haneli yıl', f => f.total >= 1000, f => `Sayaç ${num(f.total)} katkıya ulaştı. Dördüncü hane sana yakıştı.`],
  ['total-365', 1, 76, 'volume', 'star', 'Güne bir düşer', f => f.total >= 365, f => `${num(f.total)} katkı var; bir yılın gün sayısını yakalamış ya da geçmişsin.`],
  ['total-100', 1, 62, 'volume', 'leaf', 'Üç haneye merhaba', f => f.total >= 100, f => `${num(f.total)} katkı biriktirdin. Damlalar göl olmaya başlamış.`],
  ['active-300', 1, 97, 'presence', 'sun', 'Takvim ev sahibi', f => f.active >= 300, f => `${num(f.active)} ayrı günde izin var. Takvim sana anahtar verebilir.`],
  ['active-200', 1, 88, 'presence', 'sun', 'Müdavim', f => f.active >= 200, f => `${num(f.active)} ayrı günde uğradın. Kareler seni artık tanıyor.`],
  ['active-100', 1, 74, 'presence', 'flame', 'Yüz gün, yüz iz', f => f.active >= 100, f => `${num(f.active)} aktif gün: bu yıl tek bir heyecandan ibaret değildi.`],
  ['all-months', 1, 82, 'spread', 'gem', 'On ikide on iki', f => f.liveMonths === 12, () => 'On iki ayın her birinde katkın var. Takvim boş sayfa bırakmamış.'],
  ['every-month-so-far', 1, 70, 'spread', 'leaf', 'Aylar tam kadro', f => f.spanMonths >= 4 && f.spanMonths < 12 && f.liveMonths === f.spanMonths, f => `Kapsanan ${f.spanMonths} ayın hepsinde bir izin var. Yoklama tamam.`],
  ['four-quarters', 1, 58, 'spread', 'star', 'Dört mevsimlik', f => f.total >= 20 && f.quarters.every(q => q > 0), () => 'Yılın dört çeyreğine de uğradın. Her mevsimden bir iz kalmış.'],
  ['late-bloom', 1, 79, 'arc', 'rocket', 'İkinci yarı açıldı', f => f.spanMonths === 12 && f.total >= 100 && f.quarters[2] + f.quarters[3] >= f.total * .7, f => `Katkıların %${pct(f.quarters[2] + f.quarters[3], f.total)} payı yılın ikinci yarısında. Güzel açıldın.`],
  ['early-bird-year', 1, 78, 'arc', 'sun', 'Hızlı başlangıç', f => f.spanMonths === 12 && f.total >= 100 && f.quarters[0] + f.quarters[1] >= f.total * .7, f => `Katkıların %${pct(f.quarters[0] + f.quarters[1], f.total)} payı ilk yarıda. Yıla hızlı girmişsin.`],
  ['balanced-quarters', 1, 80, 'arc', 'gem', 'Denge ustası', f => f.spanMonths === 12 && f.total >= 100 && Math.min(...f.quarters) >= f.total * .18, () => 'Dört çeyreğin her biri yılın en az %18 payını taşımış. Terazi memnun.'],
  ['comeback', 1, 72, 'break', 'flame', 'Dönüşü güzel oldu', f => f.comebacks >= 1 && f.total >= 30, () => 'En az 14 günlük sessizlikten sonra takvim yeniden renklendi. Hoş geldin.'],
  ['dense-days', 1, 68, 'density', 'bolt', 'Dolu dolu günler', f => f.active >= 20 && f.total / f.active >= 8, f => `Aktif gün başına ortalama ${num(+(f.total / f.active).toFixed(1))} katkı. Uğrayınca dolu uğramışsın.`],
  ['light-steps', 1, 52, 'density', 'leaf', 'Az ve öz', f => f.active >= 30 && f.total / f.active <= 2, () => 'Aktif günlerde ortalama en çok iki katkı. Küçük adım da adımdır.'],
  ['year-fallback', 1, 10, 'volume', 'star', 'İlk ışıklar', f => f.total > 0, f => `${num(f.active)} günde ${num(f.total)} görünür katkı. Her kare hikâyeye dahil.`],
  ['year-empty', 1, 1, 'volume', 'moon', 'Sessiz sayfa', f => f.total === 0, () => 'Bu kapsamda görünür katkı yok. Boş kareler seni tanımlamaz.'],

  // 2: the busiest month
  ['month-half', 2, 95, 'share', 'bolt', 'Büyük patlama', f => f.total >= 50 && f.spanMonths >= 4 && f.best >= f.total * .5, f => `${MONTHS[f.topMonth]} tek başına katkıların %${pct(f.best, f.total)} payını aldı. Ne aydı ama!`],
  ['month-third', 2, 85, 'share', 'flame', 'Ayın ağır topu', f => f.total >= 50 && f.spanMonths >= 6 && f.best >= f.total / 3, f => `${MONTHS[f.topMonth]}, yıllık katkıların %${pct(f.best, f.total)} payıyla sahneyi kapmış.`],
  ['month-500', 2, 90, 'size', 'crown', 'Beş yüzlük ay', f => f.best >= 500, f => `En yoğun ayın ${MONTHS[f.topMonth]}: tam ${num(f.best)} görünür katkı.`],
  ['month-100', 2, 72, 'size', 'trophy', 'Üç haneli ay', f => f.best >= 100, f => `${MONTHS[f.topMonth]} ayında ${num(f.best)} katkı. O ayın kareleri boş durmamış.`],
  ['month-everyday', 2, 98, 'attendance', 'crown', 'Eksiksiz ay', f => f.activeByMonth.some((n, m) => n > 0 && n === new Date(Date.UTC(+f.days[0].date.slice(0,4),m+1,0)).getUTCDate()), () => 'En az bir ayın her gününde katkın var. O sayfada tek boşluk yok.'],
  ['month-20days', 2, 76, 'attendance', 'sun', 'Ayın sakini', f => f.activeByMonth[f.topMonth] >= 20, f => `${MONTHS[f.topMonth]} ayında ${f.activeByMonth[f.topMonth]} gün buradaydın. Adres gibi olmuş.`],
  ['month-tie', 2, 80, 'tie', 'gem', 'Zirve paylaşıldı', f => f.topTies > 1 && f.best >= 10, f => `${f.topTies} ay ${num(f.best)} katkıyla zirvede. Takvim seçim yapamamış.`],
  ['january', 2, 56, 'season', 'rocket', 'Ocak motoru', f => f.topMonth === 0 && f.topTies === 1 && f.spanMonths >= 4 && f.best >= 10, () => 'En yoğun ayın Ocak. Yeni yıl enerjisi bu kez lafta kalmamış.'],
  ['december', 2, 56, 'season', 'star', 'Final sahnesi', f => f.topMonth === 11 && f.topTies === 1 && f.best >= 10, () => 'En yoğun ayın Aralık. En kalabalık sahneyi finale saklamışsın.'],
  ['summer', 2, 54, 'season', 'sun', 'Yaz mesaisi', f => [5, 6, 7].includes(f.topMonth) && f.topTies === 1 && f.spanMonths >= 9 && f.best >= 10, f => `Zirve ayın ${MONTHS[f.topMonth]}. Takvimin yazın da ışıl ışılmış.`],
  ['winter', 2, 53, 'season', 'moon', 'Kış ışığı', f => f.topMonth === 1 && f.topTies === 1 && f.spanMonths >= 4 && f.best >= 10, () => 'Yılın en kısa ayı, senin en yoğun ayın: Şubat az günde çok iz almış.'],
  ['spring', 2, 52, 'season', 'leaf', 'Bahar filizi', f => [2, 3, 4].includes(f.topMonth) && f.topTies === 1 && f.spanMonths >= 6 && f.best >= 10, f => `${MONTHS[f.topMonth]} zirvede. Baharda commit değilse de katkı filizlenmiş.`],
  ['autumn', 2, 52, 'season', 'leaf', 'Sonbahar hasadı', f => [8, 9, 10].includes(f.topMonth) && f.topTies === 1 && f.spanMonths >= 11 && f.best >= 10, f => `Zirve ${MONTHS[f.topMonth]} ayında. Yapraklar düşerken kareler yükselmiş.`],
  ['month-fallback', 2, 10, 'size', 'star', 'Ayın parlayanı', f => f.total > 0, f => `${f.topTies > 1 ? 'Zirvelerden biri' : 'En yoğun ayın'} ${MONTHS[f.topMonth]}: ${num(f.best)} görünür katkı.`],
  ['month-empty', 2, 1, 'size', 'moon', 'Ay beklemede', f => f.total === 0, () => 'Henüz öne çıkan bir ay yok. Takvimde yer bol.'],

  // 3: streaks
  ['streak-365', 3, 100, 'length', 'crown', 'Aralıksız yıl', f => f.streak >= 365, f => `${f.streak} gün kesintisiz katkı. Takvim bile şapka çıkarır.`],
  ['streak-100', 3, 94, 'length', 'trophy', 'Yüz günlük seri', f => f.streak >= 100, f => `${f.streak} gün üst üste iz bıraktın. Bu artık uzun metraj.`],
  ['streak-30', 3, 86, 'length', 'flame', 'Ay boyu ateş', f => f.streak >= 30, f => `En uzun serin ${f.streak} gün. Alev bir aydan uzun dayanmış.`],
  ['streak-14', 3, 74, 'length', 'flame', 'İki hafta+', f => f.streak >= 14, f => `${f.streak} gün üst üste katkı: ritmi iki haftadan uzun taşıdın.`],
  ['streak-7', 3, 64, 'length', 'bolt', 'Yedide yedi', f => f.streak >= 7, f => `En uzun serin ${f.streak} gün. Hafta boyunca zinciri kırmamışsın.`],
  ['streak-3', 3, 44, 'length', 'leaf', 'Ritim yakalandı', f => f.streak >= 3, f => `${f.streak} gün art arda uğradın. Küçük ama hoş bir ritim.`],
  ['streak-heavy', 3, 80, 'load', 'bolt', 'Yoğun seri', f => f.streak >= 5 && f.streakSum / f.streak >= 10, f => `En uzun serinde ${num(f.streakSum)} katkı var. Hem uzun hem dolu.`],
  ['streak-bridge', 3, 66, 'bridge', 'rocket', 'Ay köprüsü', f => f.streak >= 7 && f.streakFrom.slice(5, 7) !== f.streakTo.slice(5, 7), () => 'En uzun serin ay sınırını aştı. Takvim sayfası çevirmek seni durdurmadı.'],
  ['streak-many', 3, 68, 'repeat', 'gem', 'Seri koleksiyoncusu', f => f.streaks3 >= 10, f => `En az üç günlük ${f.streaks3} ayrı seri kurdun. Güzel koleksiyon.`],
  ['streak-live', 3, 92, 'now', 'flame', 'Ateş hâlâ yanıyor', f => f.current >= 7, f => `Kapsamın son ${f.current} günü kesintisiz dolu. Veride alev sönmemiş.`],
  ['full-weeks', 3, 62, 'weeks', 'star', 'Tam haftalar', f => f.fullWeeks >= 4, f => `${f.fullWeeks} takvim haftasında yedi günün yedisi de dolu. Tertemiz sıra.`],
  ['steady-weeks', 3, 70, 'steady', 'sun', 'Haftalık uğrak', f => f.weekCount >= 12 && f.liveWeeks >= f.weekCount * .85, f => `${f.weekCount} haftanın ${f.liveWeeks} tanesinde katkın var. Sessiz ama sağlam ritim.`],
  ['short-bursts', 3, 34, 'length', 'star', 'Kıvılcım avcısı', f => f.streak < 3 && f.active >= 10, f => `${f.active} aktif gün, kısa seriler. Kıvılcımların kendi temposu var.`],
  ['streak-fallback', 3, 10, 'length', 'star', 'Bir ışık yeter', f => f.streak >= 1, f => `En uzun serin ${f.streak} gün. Her zincir ilk halkayla tanışır.`],
  ['streak-empty', 3, 1, 'length', 'moon', 'Seri uykuda', f => f.streak === 0, () => 'Bu kapsamda başlayan bir seri yok. İlk halka hazır olduğunda gelir.'],

  // 4: the record day
  ['peak-100', 4, 94, 'peak', 'crown', 'Yüzlük gün', f => f.peak?.n >= 100, f => `Rekor gününde ${num(f.peak.n)} görünür katkı. O kare hayli kalabalık.`],
  ['peak-50', 4, 86, 'peak', 'trophy', 'Elli ve ötesi', f => f.peak?.n >= 50, f => `Tek günde ${num(f.peak.n)} katkı. Takvimdeki o kare kendini belli ediyor.`],
  ['peak-20', 4, 72, 'peak', 'bolt', 'Turbo gün', f => f.peak?.n >= 20, f => `En yoğun gününde ${f.peak.n} katkı. Turbo kısa süreliğine açılmış.`],
  ['peak-10', 4, 56, 'peak', 'flame', 'Çift haneli gün', f => f.peak?.n >= 10, f => `Rekorun ${f.peak.n} katkı. Günlük sayaç çift haneyi görmüş.`],
  ['peak-giant', 4, 90, 'contrast', 'rocket', 'Sürpriz sıçrama', f => f.active >= 10 && f.peak?.n >= 10 && f.peak.n >= 5 * f.total / f.active, () => 'Rekor günün, ortalama aktif gününün en az beş katı. Ne sıçrama!'],
  ['peak-share', 4, 84, 'contrast', 'gem', 'Tek günde büyük pay', f => f.total >= 50 && f.peak.n >= f.total * .2, f => `Yıllık katkıların %${pct(f.peak.n, f.total)} payı tek güne sığmış.`],
  ['peak-tie', 4, 66, 'tie', 'star', 'Çifte zirve', f => f.peakTies >= 2 && f.peak?.n >= 5, f => `${f.peak.n} katkılık rekora ${f.peakTies} ayrı günde ulaştın.`],
  ['peak-weekend', 4, 64, 'when', 'sun', 'Hafta sonu rekoru', f => f.peakTies === 1 && f.peak.n >= 5 && [0, 6].includes(new Date(f.peak.date).getUTCDay()), f => `Tek rekor günün ${DAYS[new Date(f.peak.date).getUTCDay()]}. Hafta sonu sahne almış.`],
  ['peak-friday13', 4, 92, 'when', 'moon', '13. Cuma cesareti', f => f.peakTies === 1 && f.peak.n >= 3 && f.peak.date.endsWith('-13') && new Date(f.peak.date).getUTCDay() === 5, () => 'Tek rekor günün 13. Cuma. Uğursuzluk bu takvimi okumamış.'],
  ['peak-newyear', 4, 91, 'when', 'star', 'Yıla rekorla giriş', f => f.days.length >= 30 && f.peakTies === 1 && f.peak.n >= 3 && f.peak.date.endsWith('-01-01'), () => 'Tek rekor günün 1 Ocak. Açılış sahnesi iddialıymış.'],
  ['peak-finale', 4, 91, 'when', 'rocket', 'Son gün sürprizi', f => f.peakTies === 1 && f.peak.n >= 3 && f.peak.date.endsWith('-12-31'), () => 'Tek rekor günün 31 Aralık. Final jeneriği beklemek zorunda kalmış.'],
  ['peak-leap', 4, 93, 'when', 'gem', 'Artık gün yıldızı', f => f.peakTies === 1 && f.peak.n >= 3 && f.peak.date.endsWith('-02-29'), () => 'Rekorun 29 Şubat gününde. Dört yıllık bekleyişe yakışmış.'],
  ['peak-fallback', 4, 10, 'peak', 'star', 'Günün yıldızı', f => f.peak?.n > 0, f => `En yüksek gün: ${num(f.peak.n)} görünür katkı. O karenin yeri ayrı.`],
  ['peak-empty', 4, 1, 'peak', 'moon', 'Rekor seni bekler', f => !(f.peak?.n > 0), () => 'Bu kapsamda rekor günü yok. Boş kürsü de sabırlıdır.'],

  // 5: commits and repositories
  ['commits-2000', 5, 93, 'commits', 'crown', 'Commit fabrikası', f => f.commits >= 2000, f => `Aramada ${num(f.commits)} herkese açık commit var. Bant iyi çalışmış.`],
  ['commits-500', 5, 82, 'commits', 'trophy', 'Commit ustalığı', f => f.commits >= 500, f => `Aramada ${num(f.commits)} herkese açık commit. Geçmişin epey detaylı.`],
  ['commits-100', 5, 68, 'commits', 'code', 'Yüz küçük imza', f => f.commits >= 100, f => `${num(f.commits)} herkese açık commit: değişikliklerin altında imzan var.`],
  ['commits-some', 5, 30, 'commits', 'code', 'İz bırakıldı', f => f.commits > 0, f => `Aramada ${num(f.commits)} herkese açık commit görünüyor. Kod hatıra tutmuş.`],
  ['repo-solo', 5, 90, 'focus', 'heart', 'Tek aşk, tek repo', f => f.topRepo && f.size >= 20 && f.topCount === f.size, f => `Son ${f.size} commit örneğinin hepsi ${shortRepo(f.topRepo)} deposunda.`],
  ['repo-focus', 5, 86, 'focus', 'heart', 'Gözde depo', f => f.topRepo && f.size >= 20 && f.topCount >= f.size * .7, f => `Son ${f.size} commit içinde %${pct(f.topCount,f.size)} payla ${shortRepo(f.topRepo)} önde.`],
  ['repo-favorite', 5, 68, 'focus', 'gem', 'Sık uğranan liman', f => f.topRepo && f.size >= 20 && f.topCount >= f.size * .4, f => `Son ${f.size} commit: ${f.topCount} tanesiyle ${shortRepo(f.topRepo)} başı çekiyor.`],
  ['repo-explorer', 5, 74, 'focus', 'rocket', 'Depo gezgini', f => f.topRepo && f.size >= 30 && f.topCount > 0 && f.topCount <= f.size * .25, f => `Son ${f.size} commit tek depoda toplanmamış, en büyük pay %${pct(f.topCount, f.size)}.`],
  ['night-owl', 5, 95, 'clock', 'moon', 'Gece kuşu', f => f.timed >= 20 && f.night >= f.timed * .4, f => `Saati bilinen son ${f.timed} commit: ${f.night} tanesi 00.00–04.59 arası.`],
  ['night-visitor', 5, 72, 'clock', 'moon', 'Ay ışığı mesaisi', f => f.timed >= 20 && f.night >= f.timed * .2, f => `Saati bilinen son ${f.timed} commit: ${f.night} gece imzası var.`],
  ['early-riser', 5, 94, 'clock', 'sun', 'Güneşle commit', f => f.timed >= 20 && f.morning >= f.timed * .4, f => `Saati bilinen son ${f.timed} commit: ${f.morning} tanesi 05.00–08.59 arası.`],
  ['morning-visitor', 5, 71, 'clock', 'sun', 'Sabah selamı', f => f.timed >= 20 && f.morning >= f.timed * .2, f => `Saati bilinen son ${f.timed} commit: ${f.morning} sabah imzası var.`],
  ['daylight', 5, 60, 'clock', 'leaf', '09.00 sonrası', f => f.timed >= 30 && f.night + f.morning <= f.timed * .1, f => `Saati bilinen son ${f.timed} commit içinde en az %90 pay 09.00 sonrasında.`],
  ['repo-sample', 5, 20, 'focus', 'code', 'Depodan bir kare', f => f.topRepo && f.topCount > 0, f => `Son ${f.size} commit örneğinde öne çıkanlardan: ${shortRepo(f.topRepo)}.`],
  ['code-fallback', 5, 5, 'commits', 'code', 'Kod kulisi', f => !(f.commits > 0) && !(f.topRepo && f.topCount > 0), () => 'Gösterilecek commit ayrıntısı yok. Kulisi tahminle doldurmuyoruz.'],

  // 6: pull requests and weekly rhythm
  ['prs-200', 6, 95, 'prs', 'crown', 'PR santrali', f => f.prs >= 200, f => `${num(f.prs)} herkese açık PR açtın. İnceleme kuyruğu seni tanıyordur.`],
  ['prs-50', 6, 83, 'prs', 'rocket', 'PR postacısı', f => f.prs >= 50, f => `${num(f.prs)} herkese açık PR yola çıktı. Posta güvercinleri yoruldu.`],
  ['prs-10', 6, 67, 'prs', 'code', 'Çift haneli PR', f => f.prs >= 10, f => `${num(f.prs)} PR ile “bir bakar mısın?” demeyi ihmal etmedin.`],
  ['prs-first', 6, 42, 'prs', 'leaf', 'Kapıyı çaldın', f => f.prs > 0, f => `Aramada ${f.prs} herkese açık PR var. Her biri bir fikir daveti.`],
  ['merge-perfect', 6, 92, 'merge', 'gem', 'Hepsi limanda', f => f.prs >= 10 && f.merged === f.prs, f => `Açtığın ${num(f.prs)} herkese açık PR için birleşme sayısı da aynı.`],
  ['merge-high', 6, 85, 'merge', 'trophy', 'Birleştirme ustası', f => f.prs >= 10 && f.merged >= f.prs * .8, f => `${num(f.prs)} PR içinden ${num(f.merged)} tanesi birleşmiş. Güzel buluşmalar.`],
  ['merge-50', 6, 77, 'merge', 'heart', 'Elli mutlu son', f => f.merged >= 50, f => `${num(f.merged)} PR birleşmiş. “Merge” düğmesi boş kalmamış.`],
  ['merge-some', 6, 45, 'merge', 'heart', 'Ortak paydada', f => f.merged > 0, f => `Bu yıl açtığın PR’lardan ${num(f.merged)} tanesi birleşmiş görünüyor.`],
  ['weekend-hero', 6, 80, 'week', 'moon', 'Hafta sonu ruhu', f => f.total >= 50 && f.active >= 10 && f.weekend >= f.total * .5, f => `Katkıların %${pct(f.weekend, f.total)} payı hafta sonunda. İki gün epey dolmuş.`],
  ['weekday-rhythm', 6, 66, 'week', 'sun', 'Hafta içi ritmi', f => f.total >= 50 && f.active >= 10 && f.weekend <= f.total * .1, f => `Katkıların %${pct(f.total - f.weekend, f.total)} payı hafta içinde toplanmış.`],
  ['all-weekdays', 6, 48, 'spread', 'star', 'Yedi gün paleti', f => f.total >= 30 && f.week.every(n => n > 0), () => 'Haftanın yedi gününün hepsinde katkı var. Her günün rengi çıkmış.'],
  ['even-week', 6, 73, 'spread', 'gem', 'Haftalık denge', f => f.total >= 100 && f.active >= 30 && Math.min(...f.week) >= f.total * .1, () => 'Her hafta günü en az %10 pay almış. Günler arasında kavga yok.'],
  ['day-favorite', 6, 70, 'day', 'flame', 'Favori gün', f => f.total >= 50 && f.active >= 10 && f.dayTies === 1 && f.week[f.topDay] >= f.total * .25, f => `${DAYS[f.topDay]} katkıların %${pct(f.week[f.topDay], f.total)} payını topladı. Favori belli.`],
  ['day-leading', 6, 32, 'day', 'star', 'Haftanın yıldızı', f => f.total >= 14 && f.dayTies === 1, f => `En çok katkı ${DAYS[f.topDay]} gününde: ${num(f.week[f.topDay])}.`],
  ['week-fallback', 6, 8, 'week', 'leaf', 'Haftadan bir iz', f => f.total > 0, f => `${num(f.liveWeeks)} takvim haftasında görünür katkın var.`],
  ['week-empty', 6, 1, 'week', 'moon', 'Hafta beklemede', f => f.total === 0, () => 'Henüz haftalık ritim görünmüyor. Yorum için acelemiz yok.'],
]

const numEn = n => n.toLocaleString('en-US')
const many = (n, word) => `${numEn(n)} ${word}${n === 1 ? '' : 's'}`
const MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December']
const DAYS_EN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

// English title and message for each rule id above. Conditions and icons are shared.
const EN = {
  'total-4000': ['4K club', f => `You reached 4,000 with ${f.active} active days, averaging ${numEn(+(f.total/f.active).toFixed(1))} contributions each.`],
  'month-1000': ['Four-digit month', f => `${MONTHS_EN[f.topMonth]} alone reached four digits. ${numEn(f.best)} contributions in one month!`],
  'streak-28': ['Four weeks full', f => `You showed up for four straight weeks. Your streak added up to ${numEn(f.streakSum)}.`],
  'peak-pi': ['Pi Day', () => 'Your personal best landed on March 14. A fine way to celebrate Pi Day.'],
  'repo-tour': ['Repo tour', f => `Your last ${f.size} commits span ${f.sample.repositories} repos. We lost count of the tabs.`],
  'prs-100': ['Triple-digit PRs', f => `You hit triple digits with ${numEn(f.prs)} public pull requests this year.`],
  'total-5000': ['Square emperor', f => `${numEn(f.total)} visible contributions. The calendar put you on overtime.`],
  'total-2000': ['Two thousand club', f => `${numEn(f.total)} contributions: little squares made one very big year.`],
  'total-1000': ['Four-digit year', f => `The counter reached ${numEn(f.total)}. That fourth digit suits you.`],
  'total-365': ['One a day, on paper', f => `${numEn(f.total)} contributions: at least as many as there are days in a year.`],
  'total-100': ['Hello, triple digits', f => `${numEn(f.total)} contributions collected. The drops are becoming a lake.`],
  'active-300': ['Calendar landlord', f => `You left a mark on ${f.active} separate days. Here are your keys.`],
  'active-200': ['Regular', f => `You dropped by on ${f.active} separate days. The squares know you now.`],
  'active-100': ['A hundred days', f => `${f.active} active days: this year was more than one burst of excitement.`],
  'all-months': ['Twelve for twelve', () => 'You contributed in all twelve months. No page was left blank.'],
  'every-month-so-far': ['Full attendance', f => `You showed up in all ${f.spanMonths} months covered. Roll call complete.`],
  'four-quarters': ['All four quarters', () => 'You visited every quarter of the year. Each season kept a trace.'],
  'late-bloom': ['Second-half surge', f => `${pct(f.quarters[2] + f.quarters[3], f.total)}% of contributions landed in the second half. Nice warm-up.`],
  'early-bird-year': ['Flying start', f => `${pct(f.quarters[0] + f.quarters[1], f.total)}% of contributions came in the first half. Quick off the mark.`],
  'balanced-quarters': ['Balance keeper', () => 'Each quarter carried at least 18% of the year. The scales approve.'],
  'comeback': ['Nice comeback', () => 'After 14+ quiet days, the calendar lit up again. Welcome back.'],
  'dense-days': ['Packed days', f => `${numEn(+(f.total / f.active).toFixed(1))} contributions per active day. When you visit, you really visit.`],
  'light-steps': ['Small and steady', () => 'Two or fewer contributions per active day on average. Small steps count.'],
  'year-fallback': ['First lights', f => `${many(f.total, 'visible contribution')} over ${many(f.active, 'day')}. Every square counts.`],
  'year-empty': ['A quiet page', () => 'No visible contributions in this range. Empty squares do not define you.'],
  'month-half': ['Big bang', f => `${MONTHS_EN[f.topMonth]} alone took ${pct(f.best, f.total)}% of your contributions. What a month!`],
  'month-third': ['Heavyweight month', f => `${MONTHS_EN[f.topMonth]} stole the show with ${pct(f.best, f.total)}% of the year's contributions.`],
  'month-500': ['Five-hundred month', f => `Your busiest month, ${MONTHS_EN[f.topMonth]}: ${numEn(f.best)} visible contributions.`],
  'month-100': ['Triple-digit month', f => `${numEn(f.best)} contributions in ${MONTHS_EN[f.topMonth]}. Those squares stayed busy.`],
  'month-everyday': ['Perfect month', () => 'At least one month has a contribution on every single day. Zero gaps.'],
  'month-20days': ['Month resident', f => `You were here on ${f.activeByMonth[f.topMonth]} days in ${MONTHS_EN[f.topMonth]}. Practically your address.`],
  'month-tie': ['Shared summit', f => `${f.topTies} months tie at ${numEn(f.best)} contributions. The calendar can't choose.`],
  'january': ['January engine', () => 'January was your busiest month. New-year energy that actually shipped.'],
  'december': ['Grand finale', () => 'December was your busiest month. You saved the crowd scene for last.'],
  'summer': ['Summer shift', f => `${MONTHS_EN[f.topMonth]} was your peak month. Your calendar shone all summer.`],
  'winter': ['Winter light', () => 'The shortest month was your busiest: February packed a lot in.'],
  'spring': ['Spring sprout', f => `${MONTHS_EN[f.topMonth]} tops the chart. Your contributions bloomed in spring.`],
  'autumn': ['Autumn harvest', f => `Your peak was ${MONTHS_EN[f.topMonth]}. Leaves fell while the squares rose.`],
  'month-fallback': ['Shining month', f => `${f.topTies > 1 ? 'One top month' : 'Busiest month'}, ${MONTHS_EN[f.topMonth]}: ${many(f.best, 'visible contribution')}.`],
  'month-empty': ['Month on hold', () => 'No standout month yet. Plenty of room on the calendar.'],
  'streak-365': ['Unbroken year', f => `${f.streak} days of contributions without a gap. The calendar tips its hat.`],
  'streak-100': ['Hundred-day streak', f => `${f.streak} days in a row. That is a feature-length run.`],
  'streak-30': ['Month-long fire', f => `Your longest streak: ${f.streak} days. The flame outlasted a month.`],
  'streak-14': ['Two weeks plus', f => `${f.streak} days in a row: you held the rhythm past two weeks.`],
  'streak-7': ['Seven for seven', f => `Longest streak: ${f.streak} days. A whole week without breaking the chain.`],
  'streak-3': ['Found the rhythm', f => `You showed up ${f.streak} days running. A small, lovely rhythm.`],
  'streak-heavy': ['Heavy streak', f => `${numEn(f.streakSum)} contributions in your longest streak. Long and full.`],
  'streak-bridge': ['Month bridge', () => 'Your longest streak crossed a month line. Turning the page did not stop you.'],
  'streak-many': ['Streak collector', f => `${f.streaks3} separate streaks of three days or more. Nice collection.`],
  'streak-live': ['Still burning', f => `The last ${f.current} days in range are all filled. The flame is still on.`],
  'full-weeks': ['Full weeks', f => `${f.fullWeeks} calendar weeks with all seven days filled. A clean row.`],
  'steady-weeks': ['Weekly regular', f => `You contributed in ${f.liveWeeks} of ${f.weekCount} weeks. Quiet but solid rhythm.`],
  'short-bursts': ['Spark hunter', f => `${f.active} active days, short streaks. Your sparks keep their own tempo.`],
  'streak-fallback': ['One light is enough', f => `Longest streak: ${many(f.streak, 'day')}. Every chain meets a first link.`],
  'streak-empty': ['Sleeping streak', () => 'No streak started in this range. The first link can come when ready.'],
  'peak-100': ['Hundred-point day', f => `${numEn(f.peak.n)} visible contributions on your record day. Crowded square.`],
  'peak-50': ['Fifty and beyond', f => `${f.peak.n} contributions in one day. That square stands out.`],
  'peak-20': ['Turbo day', f => `${f.peak.n} contributions on your busiest day. Turbo, briefly engaged.`],
  'peak-10': ['Double-digit day', f => `Your record: ${f.peak.n}. The daily counter saw double digits.`],
  'peak-giant': ['Surprise leap', () => 'Your record day is at least five times your average active day. What a jump!'],
  'peak-share': ['One-day slice', f => `${pct(f.peak.n, f.total)}% of the year's contributions fit into a single day.`],
  'peak-tie': ['Twin peaks', f => `You hit your record of ${f.peak.n} on ${f.peakTies} separate days.`],
  'peak-weekend': ['Weekend record', f => `Your one record day was a ${DAYS_EN[new Date(f.peak.date).getUTCDay()]}. The weekend took the stage.`],
  'peak-friday13': ['Friday 13th nerve', () => 'Your record day was Friday the 13th. This calendar ignores bad luck.'],
  'peak-newyear': ['Record entrance', () => 'Your one record day was January 1. A bold opening scene.'],
  'peak-finale': ['Last-day surprise', () => 'Your one record day was December 31. No waiting for the credits.'],
  'peak-leap': ['Leap day star', () => 'Your record landed on February 29. Worth the four-year wait.'],
  'peak-fallback': ['Star of the day', f => `Highest day: ${many(f.peak.n, 'visible contribution')}. That square is special.`],
  'peak-empty': ['A record awaits', () => 'No record day in this range. An empty podium can be patient.'],
  'commits-2000': ['Commit factory', f => `Search shows ${numEn(f.commits)} public commits. The line ran well.`],
  'commits-500': ['Commit craft', f => `${numEn(f.commits)} public commits in search. A richly detailed history.`],
  'commits-100': ['A hundred autographs', f => `${numEn(f.commits)} public commits: your signature is under the changes.`],
  'commits-some': ['Mark made', f => `Search shows ${many(f.commits, 'public commit')}. The code kept a memento.`],
  'repo-solo': ['One love, one repo', f => `All ${f.size} sampled latest commits are in ${shortRepo(f.topRepo)}.`],
  'repo-focus': ['Favorite repo', f => `Last ${f.size} commits: ${pct(f.topCount,f.size)}% went to ${shortRepo(f.topRepo)}.`],
  'repo-favorite': ['Frequent harbor', f => `Last ${f.size} commits: ${shortRepo(f.topRepo)} leads with ${f.topCount}.`],
  'repo-explorer': ['Repo explorer', f => `Last ${f.size} commits are spread out; the biggest repo share is ${pct(f.topCount, f.size)}%.`],
  'night-owl': ['Night owl', f => `Last ${f.timed} commits with known time: ${f.night} fell 00:00–04:59.`],
  'night-visitor': ['Moonlight shift', f => `Last ${f.timed} commits with known time: ${f.night} signed at night.`],
  'early-riser': ['Sunrise commits', f => `Last ${f.timed} commits with known time: ${f.morning} fell 05:00–08:59.`],
  'morning-visitor': ['Morning hello', f => `Last ${f.timed} commits with known time: ${f.morning} morning signatures.`],
  'daylight': ['After nine', f => `Of the last ${f.timed} commits with known time, at least 90% came after 09:00.`],
  'repo-sample': ['A repo snapshot', f => `In the last ${many(f.size, 'sampled commit')}: ${shortRepo(f.topRepo)}.`],
  'code-fallback': ['Code backstage', () => 'No commit details to show. We will not fill backstage with guesses.'],
  'prs-200': ['PR switchboard', f => `You opened ${numEn(f.prs)} public PRs. The review queue knows your name.`],
  'prs-50': ['PR courier', f => `${numEn(f.prs)} public PRs sent out. The carrier pigeons need a rest.`],
  'prs-10': ['Double-digit PRs', f => `${f.prs} PRs: you were never shy about asking “mind taking a look?”`],
  'prs-first': ['Knock knock', f => `Search shows ${many(f.prs, 'public PR')}. Each one invites an idea.`],
  'merge-perfect': ['All in harbor', f => `The merged count matches all ${numEn(f.prs)} public PRs you opened.`],
  'merge-high': ['Merge master', f => `${numEn(f.merged)} of ${numEn(f.prs)} PRs got merged. Happy meetings.`],
  'merge-50': ['Fifty happy ends', f => `${numEn(f.merged)} PRs merged. The merge button stayed busy.`],
  'merge-some': ['Common ground', f => `${numEn(f.merged)} of the PRs you opened this year show as merged.`],
  'weekend-hero': ['Weekend spirit', f => `${pct(f.weekend, f.total)}% of contributions landed on weekends. Two very full days.`],
  'weekday-rhythm': ['Weekday rhythm', f => `${pct(f.total - f.weekend, f.total)}% of contributions gathered on weekdays.`],
  'all-weekdays': ['Seven-day palette', () => 'All seven weekdays have contributions. Every day got its color.'],
  'even-week': ['Weekly balance', () => 'Every weekday got at least 10%. No quarrels between the days.'],
  'day-favorite': ['Favorite day', f => `${DAYS_EN[f.topDay]} gathered ${pct(f.week[f.topDay], f.total)}% of contributions. Clear favorite.`],
  'day-leading': ['Star of the week', f => `Most contributions fell on ${DAYS_EN[f.topDay]}: ${numEn(f.week[f.topDay])}.`],
  'week-fallback': ['A trace of the week', f => `Visible contributions in ${many(f.liveWeeks, 'calendar week')}.`],
  'week-empty': ['Week on hold', () => 'No weekly rhythm visible yet. No rush to interpret it.'],
}

export const ruleCount = RULES.length

export function badges(data, lang = 'tr') {
  const f = facts(data)
  const result = []
  for (let chapter = 1; chapter <= 6; chapter++) {
    const used = new Set()
    let kept = 0
    const matches = RULES.filter(r => r[1] === chapter && r[6](f)).sort((a, b) => b[2] - a[2])
    for (const [id, , score, group, icon, title, , message] of matches) {
      // Low scores are fallbacks: shown only when nothing better matched.
      if (used.has(group) || kept >= PER_CHAPTER || (score <= 10 && kept)) continue
      used.add(group)
      kept++
      const [name, text] = lang === 'en' ? EN[id] : [title, message]
      result.push({ id, chapter, title: name, message: text(f), icon })
    }
  }
  return result
}
