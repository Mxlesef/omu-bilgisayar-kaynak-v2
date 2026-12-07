# Veri Katmanı Katkı Rehberi (`src/data`)

OMÜ Bilgisayar Mühendisliği dersleri, konu anlatımları, sorular ve kaynak bağlantıları tek bir modüler veri katmanından yönetilir. Repoyu fork edip PR açarak kolayca yeni kaynak veya ders ekleyebilirsiniz.

## Dosya Yapısı

- `src/types/curriculum.ts` — `Course`, `Topic`, `Question`, `ExternalResource`, `ResourceType`, `CourseDomain` tipleri
- `src/data/courses.ts` — Yarıyıllara göre tüm ders tanımları (`OMU_COURSES`)
- `src/data/resources.ts` — Küratörlü kaynak kataloğu (`CURATED_RESOURCES` + `defineResource`)
- `src/data/topics/courses/<dersId>.ts` — Derse özel Markdown + KaTeX konu anlatımları
- `src/data/topics/index.ts` — Konu dosyalarının birleşim noktası
- `src/data/questions.ts` & `src/data/questions-extra.ts` — Sınav/çalışma soruları
- `src/data/index.ts` — Tüm veri katmanı ve yardımcı seçicilerin (`OMU_SEMESTERS`, `getResourcesForCourse`, vb.) tek giriş noktası

---

## 1. Yeni Kaynak Ekleme (En Hızlı PR Yolu)

`src/data/resources.ts` dosyasındaki `CURATED_RESOURCES` dizisine `defineResource(...)` ile yeni bir kayıt ekleyin:

```ts
defineResource({
  id: "ext-bil203-3",
  courseId: "bil203",
  courseCode: "BİL203",
  semester: 3,
  resourceType: "Çıkmış Sorular", // "Ders Notu" | "Çıkmış Sorular" | "Kod Örneği" | "Özet"
  title: "BİL203 2025 Güz Vize Çözümleri",
  description: "Bağlı liste ve stack sorularının adım adım çözümleri.",
  updatedAt: "2026-03-15",
  url: "https://github.com/kullanici/omu-bil203-cozumler",
  uploadedBy: "Ad Soyad",
}),
```

> **Güvenlik Notu:** `url` alanı yalnızca herkese açık geçerli `https://` adresleri (GitHub, Google Drive, OneDrive, Notion, MIT OCW vb.) veya dahili PDF stüdyosu için `"#pdf-studio"` olabilir.

---

## 2. Yeni Ders veya Konu Anlatımı Ekleme

1. **Ders ekleme:** `src/data/courses.ts` içinde ilgili yarıyıl bloğuna yeni `Course` nesnesini ekleyin (`id` ve `slug` küçük harf ve benzersiz olmalıdır, örn. `bil315`).
2. **Konu ekleme:** `src/data/topics/courses/<dersId>.ts` dosyasını oluşturup `Topic[]` export edin, ardından `src/data/topics/index.ts` içindeki `ALL_OMU_TOPICS` dizisine ekleyin.
3. **Doğrulama:** PR göndermeden önce yerelde tip ve derleme kontrolü yapın:

```bash
npx tsc --noEmit
npm run lint
npm run build
```
