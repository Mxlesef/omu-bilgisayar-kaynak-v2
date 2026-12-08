# Güvenlik Değerlendirmesi ve Sertleştirme Raporu

> Tarih: 2026-12-08 · Kapsam: `omu-bilgisayar-kaynak-v2` (Next.js 16 + Firebase, istemci taraflı veri erişimi)

Bu proje, Firebase SDK'sını **doğrudan istemciden** kullanan bir SPA'dır.
Bu mimaride Firebase Web API anahtarı (`NEXT_PUBLIC_FIREBASE_*`) bir sır
değildir ve olmak zorunda değildir; **güvenlik sınırı Firestore Güvenlik
Kurallarıdır**. Yapılan test ve incelemeler sonucunda bulunan açıklar ve
alınan önlemler aşağıda listelenmiştir.

---

## 1. Kritik — Firestore Güvenlik Kuralları hiç yoktu (EKLENDİ: `firestore.rules`)

Kod tabanında `firestore.rules` bulunmuyordu. Firebase projesi "test mode"
veya açık kurallarla yayınlandıysa bu, aşağıdaki saldırıların tamamına
açık kapıydı (ücretsiz Spark planında bile sömürülebilir):

| Saldırı senaryosu | Etki |
|---|---|
| Herkes `users/*` dokümanını okuyabilir | Tüm öğrencilerin **e-posta adreslerinin** dökülmesi (PII sızıntısı) |
| Herkes `users/{kendi}` dokümanındaki `role` alanını `admin` yapabilir | **Yetki yükseltme** → moderasyon panelinin ele geçirilmesi |
| `role: "admin"` yapıldıktan sonra `AuthContext` bu alanı güvenilir sayıyordu | İstemci tarafında otomatik admin görünümü (`/admin` ekranı açılır) |
| `warningCount` / `isBanned` alanlarını kullanıcı kendini sıfırlayabilir | Ban ve uyarı sisteminin devre dışı kalması |
| `topics/questions/resources` dokümanlarında `status: "approved"` yazılabilir | Onay kuyruğunun (moderasyonun) baypas edilmesi, müfredata istenmeyen içerik basılması |
| `notes/discussions` alanlarında `isHidden`/`reportCount` değiştirilebilir | Otomatik gizleme mekanizmasının baypas edilmesi |
| `reports/*` herkese açık | Bildiren e-postalarının ifşası, raporların silinmesi/doldurulması |
| `helpfulBy` listalarının sınırsız manipulation'u | Oy/enflasyon saldırısı |

### Alınan önlemler (`firestore.rules`)

- **Admin = Custom Claim**: Kurallar `request.auth.token.admin == true`
  claim'ine bakar; kullanıcı dokümanındaki `role` alanı sunucu tarafında
  yetki için **kullanılmaz**.
- Kullanıcı, kendi dokümanında `role`, `isBanned`, `warningCount`, `uid`,
  `email` alanlarını **değiştiremez**; bu alanları yalnızca admin yazar.
- Kullanıcı kayıtları ve içerik oluşturma yalnızca `@omu.edu.tr` /
  `@stu.omu.edu.tr` e-postalı oturumlarla sınırlıdır.
- Sıradan kullanıcı `topics/questions/resources` kayıtlarını yalnızca
  `status: "pending"` oluşturabilir; kendini onaylayamaz.
- `notes/discussions/replies` üzerinde sıradan kullanıcı **yalnızca kendi
  "faydalı" oyunu** ekleyip çıkarabilir (`affectedKeys().hasOnly(['helpfulBy'])`);
  moderasyon alanlarına dokunamaz.
- `reports`: yalnızca sahibi kendi kaydını okuyabilir, güncelleme/silme
  yalnızca admin; rapor kimliği sunucuda da deterministik zorlanır
  (tek kullanıcı = tek bildirim).
- `users/{uid}/progress/*` yalnızca sahibi tarafından okunur/yazılır.
- Alan uzunluk limitleri (başlık ≤ 200, içerik ≤ 20k, rapor açıklaması
  ≤ 1000 karakter vb.) sunucuda zorlanır → spam/depolama şişirme koruması.
- `resourceUrl` / kaynak `url` alanları sunucuda da `https://` ile
  başlamalı, `@` (userinfo) ve `javascript` içermemeli.

### Yayına alma adımları (MUTLAKA yapılmalı)

```bash
npm install -g firebase-tools   # veya npx firebase-tools
firebase login
firebase apps:create web         # yoksa, sonra .env değerlerini güncelleyin
npm run deploy:rules             # firestore.rules + indeksleri yayınlar
```

Admin atamak için (Custom Claim) — bir kez, Admin SDK veya Cloud Functions ile:

```js
// admin-sdk-set-admin.mjs  (yalnızca operatör çalıştırır, servis hesabıyla)
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
initializeApp(cert({ /* servis hesabı json */ }));
await getAuth().setCustomUserClaims("<uid>", { admin: true });
```

> Not: Custom claim verilmemiş, yalnızca doküman `role: "admin"` olan
> hesaplar paneli açmaya çalışırsa Firestore okumaları reddedilir.
> Admin'lere mutlaka claim verin.

## 2. Kuralların doğrulanması — saldırı senaryosu testleri (EKLENDİ: `tests/rules.test.mjs`)

`firestore.rules`, Firestore **emülatörü üzerinde çalışan 35 birim testle**
doğrulanmıştır (yetki yükseltme, onay kuyruğu baypası, authorId taklidi,
oy manipülasyonu, PII sızıntısı, ban etkisi vb.). Çalıştırma:

```bash
npm run test:rules   # Java 21+ gerekir (Firestore emülatörü)
```

Testler sırasında Firestore kural dilinin şu tuhaflıkları doğrulanmıştır
ve kurallar buna göre yazılmıştır (gelecekteki düzenlemelerde dikkat):

- `String.endsWith()` / `startsWith()` **yoktur** → `matches()` kullanın.
- `matches()` **tam eşleştirme** yapar; desen başına `.*` ekleyin.
- Kaybolan bir custom claim'e erişim (`token.admin`) hata üretir →
  önce `'admin' in request.auth.token` diye kontrol edin.
- Listelerde `difference()` / `affectedValues().added()` **yoktur** →
  `hasAll()` + `size()` + `in` kombinasyonu kullanılmıştır.
- Bir `get()` çağrısı sonucunda olmayan bir alana erişim hata üretir →
  `map.get('alan', varsayılan)` kullanın.

Ayrıca kurallar, istemcinin çalıştırdığı sorgularla (örn.
`where('status','==','approved')`) **tutarlı** olmak zorundadır:
Firestore'ta bir sorgunun eşleştirdiği TEK bir dokümanın okuması bile
reddedilirse tüm sorgu reddedilir.

## 3. Yüksek — Bağımlılıklardaki bilinen açıklar (GİDERİLDİ)

`npm audit` çıktıları `package.json → overrides` ile kapatıldı:

- `@grpc/grpc-js ≤ 1.13.5` (GHSA-m9gg-hp2v-232j, GHSA-f596-whhp-79r4) —
  `firebase → @firebase/firestore` üzerinden geliyordu; `^1.14.7`'ye sabitlendi.
- `katex ≤ 0.18.1` (GHSA-238p-pmpm-9mq7, prototip taşıma) —
  `rehype-katex`/`remark-math` içinden 0.16.x geliyordu; tüm ağaç `^0.19.1`'e çekildi.

## 4. Orta — Moderasyon/veri bütünlüğü düzeltmeleri

- `toggleHelpfulOnTarget` artık `arrayUnion`/`arrayRemove` ile **atomik**
  güncelliyor (read-modify-write yarışı → kayıp oy / liste ezme sorunu giderildi).
- `signOut` artık Firebase oturumunu her durumda kapatıyor (demo
  kullanıcı taklidi yapılırken gerçek oturumun açık kalma riski kaldırıldı).
- Sunucu limitleriyle birebir aynı istemci ön-doğrulaması eklendi
  (`CONTENT_LIMITS`): not/tartışma/yanıt/rapor uzunlukları.
- Yanıt gövdesi hem yerel hem Firestore yolunda artık `trim` edilerek
  saklanıyor (tutarlılık).
- Yerel moda eklenen konu katkısına `createdBy`/`status` alanları eklendi
  (Firestore yoluyla davranış parity'si).

## 5. Doğrulanan iyi uygulamalar (değişiklik gerekmedi)

- **XSS**: Markdownrender `react-markdown` + `rehype-raw` KULLANMIYOR (ham
  HTML render edilmiyor); bağlantılar `validateSafeHttpsUrl` (javascript:,
  data:, vbscript:, http, userinfo, özel/özel ağ IP'leri engellenir) ve
  `rel="noopener noreferrer"`; dış görseller engelleniyor.
- **CSP + sert başlıklar** `next.config.ts` içinde tanımlı (frame-ancestors,
  HSTS, nosniff, kısıtlı connect-src). `script-src 'unsafe-inline'` temanın
  FOUC önleme betiği içindir; nonce tabanlı CSP, tüm sayfaların statik
  üretildiği (cacheComponents) bu yapıda statik render'ı bozacağı için
  bilinçli olarak tercih edilmedi.
- OMÜ e-posta alan adı zorunluluğu hem kayıt/giriş akışında hem
  `onAuthStateChanged` içinde (Google ile giriş dahil) uygulanıyor.
- Ders/konu/soru verileri normalize edilirken tip/enum doğrulamasından
  geçiyor (`normalizeTopic`, `normalizeQuestion`, `normalizeCourse`).

## 6. Kalan riskler / öneriler

1. **Orantısız istek (rate limiting)**: Firebase istemci SDK'sında sunucu
   tarafı hız limiti yoktur. Not/soru/rapor spam'ini kurallar alan
   boyutlarıyla sınırlar; tam koruma için Cloud Functions + rate limiter
   gerekir.
2. **Banlı kullanıcının oturumu**: Ban, yazma kurallarında engellenir;
   ayrıca claim seviyesinde engellemek için ban anında custom claim'lerin
   temizlenmesi önerilir.
3. **Firestore kopyalama koruması**: `reports` oluşturma hedef
   dokümanlarınıza `reportCount` yazar; kurallar bu sayıyı sınırlamaz
   (istemci doğrulaması + 3'te otomatik gizleme yeterlidir, admin
   inceleme kuyruğu bunu dengeler).
4. **Vercel ortam değişkenleri**: `NEXT_PUBLIC_FIREBASE_*` değerleri
   kamuya açıktır; güvenlik için değil, proje yönlendirmesi içindir.
   Servis hesabı anahtarları ASLA istemci projesine eklenmemelidir.
