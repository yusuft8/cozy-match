<div align="center">

<img src="assets/icon.png" width="120" alt="Cozy Match simgesi">

# Cozy Match

**Üçünü bul, tepsiyi boşalt!**

React Native ve Expo ile yazılmış, internetsiz oynanan üçlü eşleştirme oyunu.

![Expo SDK 55](https://img.shields.io/badge/Expo_SDK-55-000020?logo=expo&logoColor=white)
![React Native 0.83](https://img.shields.io/badge/React_Native-0.83-61DAFB?logo=react&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-yerel_kayıt-003B57?logo=sqlite&logoColor=white)

</div>

## Ekran görüntüleri

| Menü | Oyun | Bölüm sonu |
|:---:|:---:|:---:|
| <img src="docs/menu.png" width="240" alt="Bölüm seçme menüsü"> | <img src="docs/oyun.png" width="240" alt="Birinci bölüm, tepside iki nesne"> | <img src="docs/bolum-sonu.png" width="240" alt="Üç yıldızla biten bölüm"> |

## Nasıl oynanır?

1. Üstteki nesneye dokun, nesne yedi kutuluk tepsiye gider.
2. Tepside üç aynı nesne birleşip kaybolur. Yan yana olmaları gerekmez.
3. Tahtadaki bütün nesneleri temizlersen bölümü kazanırsın.
4. Yedi kutu üçlü oluşmadan dolarsa turu kaybedersin.

Köşedeki sayı, o konumda üst üste kaç nesne olduğunu gösterir.

## Özellikler

- 9 farklı nesne ve gittikçe zorlaşan 6 bölüm
- Arka arkaya eşleşmelerde artan seri puanı
- Yıldız, altın, can ve günlük ödül
- Yarım kalan oyuna kaldığın yerden devam etme
- Son 10 turun geçmişi
- Açılıp kapatılabilen ses ve titreşim

| Bölüm | 1 | 2 | 3 | 4 | 5 | 6 |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Nesne | 9 | 12 | 18 | 24 | 30 | 45 |
| Katman | 1 | 1 | 2 | 2 | 2 | 3 |

### Yardımlar

| Yardım | Altın | Ne yapar? |
|---|:---:|---|
| Geri al | 0 | Son hamleyi geri alır |
| İpucu | 2 | Uygun bir nesneyi işaretler |
| Karıştır | 3 | Görünen nesnelerin yerini değiştirir |
| Mıknatıs | 5 | Tepsideki ilk türü üçe tamamlar |

Yardım kullanmadan ve tepside en fazla dört nesne tutarak bitirirsen üç yıldız alırsın.

## Kurulum

Node.js 24 LTS önerilir.

```bash
git clone https://github.com/yusuft8/cozy-match.git
cd cozy-match
npm ci
npx expo start --go
```

Android telefonda ya da emülatörde **SDK 55 uyumlu Expo Go** gerekir. App Store yalnızca güncel Expo Go sürümünü sunduğu için bu sürüm iPhone'daki Expo Go ile açılmaz.

## Testler

```bash
npm test
```

18 test; eşleşme kurallarını, puanı, yardımları ve SQLite kaydını denetler. Testlerden biri altı bölümün her biri için 50 rastgele tahta kurup çözer.

## Proje yapısı

```text
App.js            Ekranları, sesi ve kaydı birbirine bağlar
src/engine.js     Oyun kuralları (React'ten bağımsız)
src/Board.js      Tahta ve tepsi
src/Item.js       Tek görselden nesne gösterimi
src/Home.js       Ana menü
src/Play.js       Oyun ekranı
src/Scores.js     Skor ekranı
src/store.js      SQLite kaydı
src/widgets.js    Düğme, panel ve animasyon
src/reward.js     Ödül penceresi (simülasyon)
src/rank.js       Sınıf sıralaması (kapalı)
test.cjs          Otomatik testler
```

Ödül penceresi gerçek reklam göstermez. Çevrim içi sınıf sıralaması bu sürümde kapalıdır.

---

Mobil Programlama dersi kapsamında, ders föyleri izlenerek hazırlanmıştır.
