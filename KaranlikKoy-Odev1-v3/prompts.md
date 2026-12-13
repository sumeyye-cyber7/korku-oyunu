# prompts.md

**Kullanılan LLM:** Claude (Anthropic) — claude.ai üzerinden

## Prompt 1 (ilk fikir)
> Ödev kriterlerime göre bana korku oyunu yapar mısın. Korku oyunu yapalım, böyle cin vs çıksın. Bizim 3D karakterlerimiz olsun, Türk köy halkına vs benzesin: etekli şalvarlı teyzeler, bastonlu hırkalı dedeler vs olsun, onlardan seçip oyuna başlayalım. Hayaletten kaçarken karşımıza görevler çıksın, onu tamamlarsak kazanalım yoksa kaybedelim. En son sonuçlar skor tablosuna kaydedilsin, Supabase'e bağlayalım. Oyun bir köyde geçsin, köy evlerine girebilelim, cinden kaçalım, köylülerle konuşabilelim.

(Ödev PDF'i de prompta eklendi: tek App.js, WebView, Supabase CDN, yer tutucu anahtarlar, `skorlar` tablosu.)

## Hatalar ve çözümleri
| # | Hata | Çözüm |
|---|------|-------|
| 1 | Geliştirme testinde `SyntaxError`: nesne tanımında `{x:hx, z=hz}` yazılmıştı | `z=hz` → `z:hz` olarak düzeltildi |
| 2 | Kırmızı dev bir kutu ekranı kaplıyordu (evin içindeki halı 0.5 birim yüksekti) | Halı kalınlığı 0.04'e indirildi |
| 3 | Bastonlu dedeler öne eğik duruyordu | Gövde eğimi (`rotation.x`) kaldırıldı |
| 4 | Eşyalar ocağın içine denk geliyordu, yerleşim karışıktı | Üç eşya da sol duvardaki sandığın üstüne taşındı, köylü diyalogları buna göre güncellendi |

## Expo Go'da karşılaştığın hatalar (kendi telefonunda dolduracaksın)
| # | Hata mesajı | Hangi prompt'la çözüldü / çözüm |
|---|-------------|--------------------------------|
| | | |

> Not: "permission denied" alırsan `supabase.sql` içindeki `grant` satırlarını tekrar çalıştır. "Incompatible SDK" alırsan Snack'te SDK sürümünü güncelle.
