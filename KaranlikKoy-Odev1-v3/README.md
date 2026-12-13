# 👻 Karanlık Köy: Cin Gecesi

MYE104 · Ödev 1 — Yapay zekâ (Claude) ile geliştirilmiş, **Expo Go**'da çalışan 3B korku oyunu.

**Snack linki:** `BURAYA_SNACK_LINKINI_YAPIŞTIR`

## Oyun nedir?
Gece bir Türk köyünü cin basmıştır. Etekli/şalvarlı teyzeler ve bastonlu/hırkalı dedelerden birini seçersin, köyde dolaşır, evlere girer, köylülerle konuşur ve cinden kaçarak görevleri tamamlarsın:

1. Meydandaki **Muhtar Dede** ile konuş
2. Yeşil evden **kandil**, mavi evden **tuz**, kırmızı evden **muska** bul
3. Cami avlusunda **Hoca Dede**'ye eşyaları ver
4. Çeşmenin başında **DUA ET** düğmesini basılı tutarak duayı bitir

Gün doğmadan (9 dk) görevleri bitirirsen **kazanırsın**; korku %100 olursa veya süre dolarsa **kaybedersin**. Sonuçta puanın **Supabase `skorlar`** tablosuna kaydedilir ve ilk 10 skor tabloda gösterilir.

### Kurallar ve özellikler
- 4 oynanabilir karakter, her birinin farklı özelliği (hız, cesaret, nefes, toparlanma)
- Cin her an peşinde; ara ara yanında belirir. Evlerin içinde yavaşlar, korku azalır
- Köylüyle konuşmak korkuyu azaltır; eşyalar bonus verir (kandil: ışık+az korku, tuz: cin yavaşlar, muska: cin vurunca az korkar)
- Koşunca nefes biter, kalp atışı ve vignette korkuyu hissettirir
- Sol yarı ekran: yürüme çubuğu · Sağ yarı: kamera · KOŞ ve eylem (KONUŞ / AL / DUA ET) düğmeleri

## Nasıl çalıştırılır
1. [snack.expo.dev](https://snack.expo.dev) → yeni Snack, `App.js` içeriğini yapıştır (`react-native-webview` istenirse *Add dependency*).
2. `App.js` başındaki `SUPABASE_URL` ve `SUPABASE_KEY` yerine kendi **Project URL** ve **publishable (`sb_publishable_...`)** anahtarını yaz. Secret / service_role anahtarını **asla** kullanma.
3. Supabase → SQL Editor'de `supabase.sql` dosyasını çalıştır (tablo + RLS + sadece okuma/ekleme izni).
4. Snack'i Public/Unlisted yap, telefondaki **Expo Go** ile QR'ı okut.

## Teknik
- Tek dosya: `App.js` (HTML/CSS/JS gömülü, `react-native-webview`)
- 3B: Three.js r128 (CDN), tüm karakterler koddan üretilen low-poly modeller
- Veritabanı: Supabase (`@supabase/supabase-js` CDN) — tablo `skorlar(id, oyuncu_adi, puan, sure, sonuc, karakter, created_at)`
- Güvenlik: RLS açık, anon rolüne sadece `select` ve `insert`

## Dosyalar
`App.js` · `package.json` · `app.json` · `assets/` · `prompts.md` · `supabase.sql` · `screenshots/` (şimdilik masaüstü önizleme; Expo Go ekran görüntüleriyle değiştirilecek)
