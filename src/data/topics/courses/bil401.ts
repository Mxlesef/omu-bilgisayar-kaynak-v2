import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL401_TOPICS: Topic[] = [
  {
    id: "bil401-t1",
    courseId: "bil401",
    order: 1,
    title: "Mühendislik Tasarım Süreci, Gereksinim Şartnamesi ve Gerçekçi Kısıtlar",
    summary:
      "Problem tanımı, IEEE 830 / ISO 29148 SRS formatı, Mimari Karar Kayıtları (ADR), ağırlıklı karar matrisi ve MÜDEK gerçekçi kısıtlar/standartlar entegrasyonu.",
    estimatedMinutes: 40,
    difficulty: "kolay",
    tags: ["Bitirme Projesi", "SRS", "ADR", "MÜDEK", "Karar Matrisi"],
    sources: [
      {
        id: "s-401-1",
        title: "OMÜ Mühendislik Fakültesi Bitirme Tezi Yazım Kılavuzu",
        author: "OMÜ Mühendislik Fakültesi",
        category: "omu-notu",
        year: 2025,
      },
      {
        id: "s-401-1b",
        title: "ISO/IEC/IEEE 29148 Systems and Software Engineering — Requirements Engineering",
        author: "IEEE Standards Association",
        category: "ders-kitabi",
        year: 2018,
      },
    ],
    keyFormulas: [
      String.raw`S_j = \sum_{i=1}^{k} w_i \cdot p_{ij}, \qquad \sum_{i=1}^{k} w_i = 1`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bitirme projesi, öğrencinin dört yıl boyunca öğrendiği algoritmaları, veritabanını, ağları ve yazılım mühendisliği ilkelerini tek bir gerçek dünya probleminde birleştirdiği zirve çalışmadır. Ancak birçok bitirme projesi "akla gelen bir fikri hemen kodlamaya başlamak" nedeniyle tez savunmasında şu eleştiriyle karşılaşır: *Bu sistem hangi ölçülebilir sorunu çözüyor, neden başka bir teknoloji yerine bunu seçtiniz ve hangi mühendislik kısıtlarını gözettiniz?*

Mühendislik tasarımını sıradan programlamadan ayıran temel fark **gerekçelendirme ve kısıt altında optimizasyondur**. Ekonomi, güvenlik, gizlilik, sürdürülebilirlik ve standartlara uyum gibi **gerçekçi kısıtları (MÜDEK ölçütleri)** tasarımın ilk gününden itibaren **Yazılım Gereksinim Şartnamesi (SRS)** ve **Mimari Karar Kayıtları (ADR)** ile belgelemek, hem projenin kapsam kaymasını önler hem de akademik tezin metodolojik omurgasını kurar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### IEEE 830 / ISO 29148 Gereksinim Kalite Kriterleri
Her gereksinim cümlesi belirsiz sıfatlardan ("hızlı", "kullanıcı dostu", "güvenli") arındırılarak beş zorunlu niteliği sağlamalıdır:
1. **Tekil ve Atomik:** Her madde tek bir doğrulanabilir davranış tanımlar.
2. **Ölçülebilir (Quantifiable):** Sayısal eşikler içerir (ör. gecikme $\le 150\text{ ms}$, kontrast oranı $\ge 4.5:1$).
3. **Doğrulanabilir (Verifiable):** Hangi testle (birim, yük, sızma testi) kanıtlanacağı bellidir.
4. **İzlenebilir (Traceable):** Her gereksinimin benzersiz bir kimliği (\`FR-01\`, \`NFR-02\`) vardır ve tezdeki test tablosuyla eşleşir.
5. **Tasarım-Bağımsız (FR için):** Ne yapılacağını söyler, kodun iç detayına gereksiz kilit vurmaz.

### Mimari Karar Kaydı (ADR) ve Ağırlıklı Karar Matrisi
Her kritik teknoloji seçimi (veritabanı, mesaj kuyruğu, yapay zeka modeli) sezgisel beğeniyle değil, **Bağlam $\to$ Karar $\to$ Alternatifler $\to$ Sonuçlar** şablonundaki bir ADR ile ve çok ölçütlü bir **Ağırlıklı Karar Matrisi** ile gerekçelendirilir:
$$S_j = \sum_{i=1}^{k} w_i \cdot p_{ij}$$
Burada $w_i$ ölçütün önem ağırlığı, $p_{ij}$ ise $j$. adayın $i$. ölçütteki puanıdır.

### MÜDEK Gerçekçi Kısıtlar ve Standartlar Çerçevesi
Mühendislik tasarımlarında şu boyutların somutlaştırılması beklenir: **Ekonomi/Maliyet**, **Çevresel Sürdürülebilirlik**, **Üretilebilirlik/Bakım**, **Etik ve Gizlilik (KVKK/GDPR)**, **Sağlık/Güvenlik (OWASP/ISO 27001)** ve **Erişilebilirlik (WCAG 2.1)**.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Zayıf Proje Fikrinden ISO 29148 Uyumlu Gereksinimlere Dönüşüm
**Problem:** Kampüs içi akıllı ring otobüs takip ve yoğunluk tahmin sistemi tasarlanacaktır.
- **Zayıf ifade:** "Uygulama haritada otobüsleri canlı ve güvenli göstersin."
- **Mühendislik SRS Dönüşümü:**
  1. \`FR-01\`: Araç içi IoT modülü her $5\text{ saniyede}$ bir GPS enlem/boylam ve hız verisini \`MQTT/TLS\` üzerinden sunucuya iletmelidir.
  2. \`NFR-01 (Gecikme)\`: Konum güncellemesinin istemci haritasına yansıma süresi $1000$ eşzamanlı kullanıcı altında $p95 \le 1.5\text{ saniye}$ olmalıdır.
  3. \`NFR-02 (Gizlilik & KVKK)\`: Durak yoğunluk tahmini için kamera görüntüsü işleniyorsa yüz verisi kenar cihazda (Edge) anonimleştirilip yalnızca kişi sayısı sunucuya gönderilmeli; ham görüntü diskte saklanmamalıdır.
  4. \`NFR-03 (Erişilebilirlik)\`: Mobil/web arayüzünde renk körlüğü uyumu için yalnızca renk koduna değil ikon ve metin etiketine yer verilmeli, metin kontrastı $\ge 4.5:1$ (WCAG 2.1 AA) olmalıdır.

### Örnek 2: Ağırlıklı Karar Matrisi ile Veritabanı Seçimi Hesabı
Projemizde araç telemetrisi ve öğrenci kullanıcı ilişkilerini saklamak için üç aday değerlendiriliyor: **PostgreSQL+TimescaleDB ($A_1$)**, **MongoDB ($A_2$)** ve **Firestore ($A_3$)**. Kriter ağırlıkları: Zaman serisi sorgu hızı ($w_1 = 0.35$), İlişkisel tutarlılık/ACID ($w_2 = 0.30$), Aylık bulut maliyeti ($w_3 = 0.20$), Geliştirme hızı ($w_4 = 0.15$). $10$ üzerinden puanlar:

| Ölçüt ($w_i$) | PostgreSQL ($A_1$) | MongoDB ($A_2$) | Firestore ($A_3$) |
| :--- | :---: | :---: | :---: |
| Zaman Serisi Hızı ($0.35$) | $9$ | $7$ | $5$ |
| ACID Tutarlılığı ($0.30$) | $10$ | $6$ | $7$ |
| Maliyet Kontrolü ($0.20$) | $9$ | $8$ | $6$ |
| Geliştirme Hızı ($0.15$) | $7$ | $8$ | $9$ |

- $S_{A_1} = 0.35(9) + 0.30(10) + 0.20(9) + 0.15(7) = 3.15 + 3.00 + 1.80 + 1.05 = \mathbf{9.00}$
- $S_{A_2} = 0.35(7) + 0.30(6) + 0.20(8) + 0.15(8) = 2.45 + 1.80 + 1.60 + 1.20 = \mathbf{7.05}$
- $S_{A_3} = 0.35(5) + 0.30(7) + 0.20(6) + 0.15(9) = 1.75 + 2.10 + 1.20 + 1.35 = \mathbf{6.40}$
Sonuç olarak, sayısal puanlamayla **PostgreSQL + TimescaleDB ($9.00$)** seçimi nesnel biçimde gerekçelendirilmiştir.

### Örnek 3: Mimari Karar Kaydı (ADR-001) Tam Şablonu
\`\`\`markdown
# ADR-001: Gercek Zamanli Konum Iletimi Icin WebSocket vs HTTP Polling
- Durum: Kabul Edildi
- Baglam: 1000 istemciye her 5 sn'de bir 20 otobusun konumunu dagitmak gerekiyor.
- Alternatifler:
  1. Short Polling (Her 5 sn'de GET): 200 req/sn gereksiz HTTP baslik yuku.
  2. Server-Sent Events (SSE): Tek yonlu akis, HTTP/2 uzerinde cok hafif.
  3. WebSocket: Cift yonlu, kalici TCP baglantisi.
- Karar: Istemciden sunucuya sadece baslangic aboneligi gerektigi icin SSE secildi.
- Sonuc: Sunucu bellek tuketimi WebSocket'e gore %28 azaldi; yeniden baglanma tarayici tarafinda otomatik saglandi.
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

| MÜDEK Boyutu | Tezde Yapılan Klasik Hata | Beklenen Mühendislik Uygulaması | İlgili Standart |
| :--- | :--- | :--- | :--- |
| **Ekonomi** | "Proje ücretsizdir" demek | Sunucu RAM/CPU, API kota ve lisans maliyeti analizi | MIT / Apache-2.0 / GPL |
| **Güvenlik** | "Şifreler şifrelendi" yazmak | Argon2id/bcrypt parametreleri, RBAC ve OWASP kontrolü | OWASP ASVS / ISO 27001 |
| **Sürdürülebilirlik** | Tek monolitik dosya yazmak | Modüler mimari, düşük enerji/CPU profili, CI/CD | ISO/IEC 25010 |
| **Gizlilik & Hukuk** | Gerçek kişisel veriyle test etmek | Anonimleştirilmiş test verisi, açık rıza ve veri silme | KVKK (6698) / GDPR |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Jüri Savunması ve Tez Yazımı İçin Kritik Uyarılar:**
> 1. **Kapsam Enflasyonu (Scope Creep):** Bitirme projesinde "her şeyi yapan" yarım yamalak bir uygulama yerine, net tanımlanmış $4$–$5$ çekirdek gereksinimi uçtan uca doğrulayan ve yük testi yapılmış bir sistem her zaman daha yüksek not alır.
> 2. **Literatür Taraması Eksikliği:** Çözümünüzü sunmadan önce en az $3$ mevcut akademik çalışma veya endüstriyel ürünü kıyaslayıp kendi sisteminizin farkını tablo halinde gösterin.
> 3. **Kısıtları Sonradan Uydurmak:** Standartlar (IEEE, OWASP, WCAG, KVKK) tez yazılırken son gün eklenen süs cümleleri değil, mimariyi şekillendiren baştaki tasarım girdileridir.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. "Sistem kullanıcı dostu ve hızlı bir arayüze sahip olmalıdır" ifadesini ISO 29148 standartlarına göre iki ayrı ölçülebilir NFR maddesine nasıl dönüştürürsünüz?
2. Bir Mimari Karar Kaydında (ADR) reddedilen alternatifleri ve olası olumsuz sonuçları (trade-off) neden açıkça yazarız?
3. Ticari bir bitirme projesinde \`GPL-3.0\` lisanslı bir kütüphaneyi doğrudan kendi kapalı kaynaklı yazılımınızın içine bağlamak hangi gerçekçi kısıt boyutunda sorun yaratır?

**Kısa Cevap Anahtarı:**
1. Etkileşim hızı için "İlk anlamlı boyama (FCP) $\le 1.2\text{ sn}$ ve API yanıtı $p95 \le 150\text{ ms}$ olmalıdır"; kullanılabilirlik için "Yeni kullanıcı temel görevi $\le 3$ adımda tamamlayabilmeli ve WCAG 2.1 AA kontrastını sağlamalıdır" biçiminde yazılır.
2. Gelecekteki geliştiricilerin veya jürinin aynı yanlış alternatifleri tekrar denemesini önlemek ve kararın hangi kısıtlar altında verildiğini şeffaf biçimde kanıtlamak için yazılır.
3. **Hukuki/Ekonomik kısıt (Lisans uyumu):** GPL-3.0 güçlü copyleft lisans olduğundan türev çalışmanın da GPL-3.0 ile açılmasını zorunlu kılar; kapalı kaynaklı ticari dağıtımı engeller.`,
  },
  {
    id: "bil401-t2",
    courseId: "bil401",
    order: 2,
    title: "Sistem Doğrulama, Yük Testi Metrikleri ve Mühendislik Etiği",
    summary:
      "Doğrulama vs Geçerleme (V&V), p50/p95/p99 kuyruk gecikmesi, Little Yasası, MTBF/MTTR kullanılabilirlik hesabı, IEEE/ACM mühendislik etiği ve tez raporlama.",
    estimatedMinutes: 40,
    difficulty: "kolay",
    tags: ["Doğrulama", "Yük Testi", "p95", "MTBF", "IEEE Etik", "Tez Yazımı"],
    sources: [
      {
        id: "s-401-2",
        title: "OMÜ Bitirme Tezi Kılavuzu & ACM/IEEE Code of Ethics",
        author: "OMÜ & IEEE/ACM",
        category: "omu-notu",
        year: 2025,
      },
      {
        id: "s-401-2b",
        title: "Site Reliability Engineering (Ch. 4: Service Level Objectives)",
        author: "Beyer, Jones, Petoff & Murphy",
        category: "ders-kitabi",
        year: 2016,
      },
    ],
    keyFormulas: [
      String.raw`\text{Throughput } (\lambda) = \frac{N_{\text{tamamlanan}}}{T_{\text{toplam}}}, \qquad L = \lambda \cdot W \;\; (\text{Little Yasası})`,
      String.raw`\text{Availability} = \frac{\text{MTBF}}{\text{MTBF} + \text{MTTR}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bir yazılım geliştiricisinin kendi bilgisayarında "bende çalışıyor" demesi, sistemin gerçek kullanıcı yükü altında çökmeyeceği veya bilimsel olarak doğru sonuç ürettiği anlamına gelmez. Ortalama gecikmesi $40\text{ ms}$ görünen bir API, isteklerin %5'inde ($p95$) veritabanı kilidi yüzünden $4\text{ saniyeye}$ çıkıyorsa, her $20$ sayfadan birinde kullanıcı ciddi bir donma yaşar.

Bu bölüm, bitirme projesinin **Test, Doğrulama ve Bulgular** aşamasını bilimsel zemine oturtur. Sistemin teknik şartnameye uyup uymadığını (**Verification**), son kullanıcının gerçek sorununu çözüp çözmediğini (**Validation**), yük altında kuyruk gecikmelerinin nasıl raporlanacağını ve tüm bu süreçte uyulması gereken **IEEE/ACM Mühendislik Etiği** ilkelerini ele alır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Doğrulama (Verification) vs Geçerleme (Validation) — V&V
- **Verification ("Ürünü doğru biçimde mi inşa ediyoruz?"):** Statik analiz, birim testleri, entegrasyon testleri ve protokol uyumluluk kontrolleriyle yazılımın **SRS şartnamesindeki kurallara** uyduğunu kanıtlar.
- **Validation ("Doğru ürünü mü inşa ediyoruz?"):** Gerçek saha testleri, kullanıcı kabul testleri (UAT) ve A/B deneyleriyle ürünün **gerçek dünya amacına** hizmet ettiğini kanıtlar.

### Performans ve Güvenilirlik Metrikleri
- **Yüzdelik Gecikme ($p50, p95, p99$):** Ortalama (mean) aşırı uç değerlerden etkilenir ve dağılımı gizler. $p95 = 120\text{ ms}$ demek, tüm isteklerin $\%95$'inin $120\text{ ms}$ veya daha kısa sürede yanıtlandığı anlamına gelir.
- **Little Yasası ($L = \lambda \cdot W$):** Kararlı durumdaki bir sistemde ortalama eşzamanlı aktif istek sayısı ($L$), saniyedeki istek varış hızı ($\lambda$) ile ortalama sistemde kalış süresinin ($W$) çarpımına eşittir.
- **Kullanılabilirlik (Availability):** Sistemin arızalar arası ortalama süresi (**MTBF**) ve ortalama onarım süresi (**MTTR**) üzerinden $A = \frac{\text{MTBF}}{\text{MTBF} + \text{MTTR}}$ ile hesaplanır.

### IEEE / ACM Yazılım Mühendisliği Etik Kuralları
1. **Kamu Yararı:** Yazılımın toplum sağlığına, güvenliğine ve gizliliğine zarar vermemesini önceliklendirmek.
2. **Dürüstlük ve Şeffaflık:** Test sonuçlarını manipüle etmemek, yapay zeka modellerindeki veri yanlılıklarını (bias) ve bilinen güvenlik açıklarını açıkça raporlamak.
3. **Fikri Mülkiyet ve İntihal Disiplini:** Başkalarının koduna, veri kümesine ve akademik bulgularına eksiksiz atıf yapmak.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Yük Testi Verilerinin Little Yasası ve Yüzdeliklerle Analizi
Bir bitirme projesinde geliştirilen REST API üzerinde \`k6\` veya \`Locust\` ile $60\text{ saniyelik}$ yük testi yapılmış ve şu veriler elde edilmiştir:
- Toplam tamamlanan istek: $18{,}000$, Başarısız (HTTP 5xx): $90$ istek.
- Gecikme yüzdelikleri: $p50 = 35\text{ ms}$, $p95 = 180\text{ ms}$, $p99 = 640\text{ ms}$, Ortalama ($W$) $= 0.08\text{ sn}$.

**Hesaplamalar:**
1. **Throughput ($\lambda$):** $\lambda = \frac{18000}{60} = \mathbf{300\text{ req/sn}}$.
2. **Hata Oranı:** $\frac{90}{18000} \times 100\% = \mathbf{\%0.50}$.
3. **Eşzamanlı İşlenen Ortalama İstek Sayısı (Little Yasası):**
   $$L = \lambda \cdot W = 300 \times 0.08 = \mathbf{24\text{ eşzamanlı istek}}$$
4. **Kapasite Darboğazı Yorumu:** Eğer veritabanı bağlantı havuzu (connection pool) yalnızca $20$ bağlantıya izin veriyorsa, $L = 24$ olduğunda $4$ istek kuyrukta bekler ve bu durum $p99$'un $640\text{ ms}$'ye sıçramasını doğrudan açıklar!

### Örnek 2: SLA Kullanılabilirlik ve Hata Bütçesi (Error Budget) Hesabı
Projenin \`NFR-05\` gereksinimi yıllık **%99.9 ("Three Nines")** erişilebilirlik hedeflemektedir.
1. **Yıllık İzin Verilen Maksimum Kesinti (Hata Bütçesi):**
   - $1\text{ yıl} = 365 \times 24 \times 60 = 525{,}600\text{ dakika}$.
   - İzin verilen kesinti: $525{,}600 \times (1 - 0.999) = \mathbf{525.6\text{ dakika/yıl}} \approx 8.76\text{ saat/yıl}$ (ayda $\approx 43.8\text{ dakika}$).
2. **MTBF / MTTR Senaryosu:** Sistem ortalama $2000\text{ saatte}$ bir çöküyor ($\text{MTBF} = 2000\text{ sa}$) ve otomatik Kubernetes yeniden başlatmasıyla ortalama $1.5\text{ saatte}$ düzeliyorsa ($\text{MTTR} = 1.5\text{ sa}$):
   $$A = \frac{2000}{2000 + 1.5} = \frac{2000}{2001.5} \approx 0.99925 = \mathbf{\%99.925}$$
   Bu değer $\%99.9$ hedefini karşılar.

### Örnek 3: Etik ve Bilimsel Dürüstlük Vaka Çözümü
**Senaryo:** Bir öğrenci tıbbi görüntü sınıflandırma bitirme projesinde veri setindeki $1000$ hastanın MR görüntülerini rastgele %80 eğitim / %20 test olarak bölmüştür. Ancak aynı hastaya ait farklı kesitler hem eğitim hem test kümesine düşmüş (**Data Leakage**) ve model %98 doğruluk vermiştir; hasta bazlı bölündüğünde ise doğruluk %81'e düşmektedir.
- **Yanlış Yaklaşım:** Yüksek görünen %98 sonucunu tezde raporlamak (hem bilimsel geçersizlik hem hasta güvenliğini tehlikeye atan **etik ihlal**).
- **Doğru Mühendislik Çözümü:**
  1. Veriyi **Patient-Level Split (GroupKFold)** ile hasta kimliğine göre ayırmak.
  2. Gerçek genelleme başarımı olan **%81** değerini, yanlış pozitif/negatif maliyetleriyle (Precision/Recall) birlikte şeffaf biçimde sunmak.
  3. İlk denemede neden %98 çıktığını **Tartışma** bölümünde veri sızıntısı dersi olarak açıklamak.

## 4. Karşılaştırma Tablosu ve Uygulama

| Test / Doğrulama Türü | Odaklandığı Soru | Araç / Yöntem Örneği | Tezdeki Yeri |
| :--- | :--- | :--- | :--- |
| **Birim & Entegrasyon (Verification)** | Kod şartnameye uygun mu? | Jest, Pytest, JUnit, CI Pipeline | Tasarım ve Gerçekleştirim |
| **Yük & Stres Testi** | Kapasite sınırı ve kuyruk gecikmesi nedir? | k6, Locust, Apache JMeter | Bulgular ve Başarım Analizi |
| **Kullanıcı Kabul / Saha (Validation)** | Gerçek kullanıcının işini çözüyor mu? | SUS anketi, kör test, saha ölçümü | Değerlendirme ve Sonuç |
| **Güvenlik & Statik Analiz** | Bilinen zafiyet ve kod kokusu var mı? | OWASP ZAP, SonarQube, Semgrep | Kısıtlar ve Doğrulama |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Tez ve Deney Raporlamasında Kaçınılacak Hatalar:**
> 1. **Tek Sayıyla Övünmek:** "Sistemimiz $25\text{ ms}$'de yanıt veriyor" cümlesi eksiktir. Hangi eşzamanlı kullanıcı sayısında ($N$), hangi donanım üzerinde ve hangi yüzdelikte ($p50/p95/p99$) olduğu mutlaka belirtilmelidir.
> 2. **Baseline (Taban Çizgisi) Eksikliği:** Kendi algoritmanızın hızını veya başarımını sunarken en az bir mevcut yöntemle (taban model / baseline) aynı veri kümesi ve donanım üzerinde kıyaslama yapın.
> 3. **Yapay Zeka ve Kaynak İntihali:** Başka araştırmacıların ağırlıklarını, veri kümelerini veya açık kaynak kodlarını kaynak göstermeden kendi üretiminiz gibi sunmak etik ihlaldir ve tezin reddini gerektirir.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Bir e-ticaret ödeme servisi tüm birim ve entegrasyon testlerinden %100 geçmesine rağmen, canlıya alındığında kullanıcılar ödeme butonunu bulamadığı için sepeti terk ediyor. Burada **Verification** mı yoksa **Validation** mı başarısız olmuştur?
2. Saniyede $\lambda = 120$ istek alan bir sunucuda ortalama yanıt süresi $W = 250\text{ ms}$ ise, sistem içinde aynı anda aktif olarak işlenen ortalama istek sayısı ($L$) kaçtır?
3. Bir sistemin $\text{MTBF}$ değeri $99\text{ saat}$, $\text{MTTR}$ değeri $1\text{ saat}$ ise Kullanılabilirlik oranı yüzde kaçtır?

**Kısa Cevap Anahtarı:**
1. **Validation** başarısız olmuştur (ürün teknik olarak doğru inşa edilmiş ancak kullanıcının gerçek ihtiyacına/beklentisine uygun tasarlanmamıştır).
2. $L = \lambda \cdot W = 120 \times 0.25 = \mathbf{30\text{ istek}}$.
3. $A = \frac{99}{99 + 1} = 0.99 = \mathbf{\%99.0}$.`,
  },
];
