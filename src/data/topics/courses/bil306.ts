import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL306_TOPICS: Topic[] = [
  {
    id: "bil306-t1",
    courseId: "bil306",
    order: 1,
    title: "Yazılım Yaşam Döngüsü, Çevik/Scrum ve Gereksinim Mühendisliği",
    summary:
      "Şelale, Spiral ve Çevik/Scrum modelleri, Scrum rolleri ve Sprint kapasite hesabı, IEEE 830 / ISO 29148 gereksinim yazımı ve UML Sınıf/Sıra diyagramları.",
    estimatedMinutes: 40,
    difficulty: "kolay",
    tags: ["Scrum", "SDLC", "Gereksinim Mühendisliği", "UML", "IEEE 830"],
    sources: [
      {
        id: "s-306-1",
        title: "Software Engineering (10th Ed., Ch. 2-5)",
        author: "Ian Sommerville",
        category: "ders-kitabi",
        year: 2016,
      },
      {
        id: "s-306-1b",
        title: "The Scrum Guide",
        author: "Ken Schwaber & Jeff Sutherland",
        category: "akademik-makale",
        year: 2020,
      },
    ],
    keyFormulas: [
      String.raw`\text{Sprint Hızı (Velocity)} = \frac{\sum \text{Tamamlanan Story Point}}{\text{Sprint Sayısı}}`,
      String.raw`\text{Kalan İş} = \text{Toplam Backlog} - \text{Kümülatif Tamamlanan Puan}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Küçük bir betik yazarken tek bir geliştirici doğrudan kodlamaya geçebilir; ancak onlarca mühendisin aylarca çalıştığı kurumsal bir yazılımda asıl maliyet satır yazmak değil, **yanlış anlaşılan gereksinimleri düzeltmek** ve değişen iş kurallarına ayak uydurmaktır. Endüstri araştırmaları, gereksinim aşamasında yapılan bir hatanın üretim ortamında düzeltilmesinin başlangıç aşamasına göre $50$ ila $100$ kat daha maliyetli olduğunu gösterir.

Bu nedenle **Yazılım Yaşam Döngüsü (SDLC)** modelleri işin akışını ve risk yönetimini disipline ederken, **Gereksinim Mühendisliği** müşterinin belirsiz isteklerini test edilebilir teknik şartnamelere dönüştürür. **UML (Unified Modeling Language)** ise farklı ekiplerin kodu yazmadan önce sistemin statik yapısını ve dinamik etkileşimini aynı ortak görsel dilde tartışmasını sağlar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Yazılım Süreç Modelleri
1. **Şelale (Waterfall):** Gereksinim $\to$ Tasarım $\to$ Kodlama $\to$ Test $\to$ Bakım aşamaları sıralıdır ve geri dönüş maliyetlidir. Gereksinimleri baştan kesin ve yasal mevzuata bağlı projelerde (savunma, tıbbi cihaz yazılımı) tercih edilir.
2. **Spiral Model (Barry Boehm):** Her iterasyon dört çeyrekten oluşur: Hedef belirleme, **Risk analizi**, Geliştirme/Doğrulama ve Sonraki fazı planlama. Yüksek riskli büyük sistemlerde prototiplemeyi zorunlu kılar.
3. **Çevik (Agile) ve Scrum Çerçevesi:** Değişimi kucaklayan, $1$–$4$ haftalık **Sprint** döngüleriyle çalışabilir ürün artımı (Increment) üreten ampirik süreçtir.
   - **Product Owner (PO):** Ürün iş listesini (**Product Backlog**) yönetir, yatırım getirisine (ROI) göre önceliklendirme yapar.
   - **Scrum Master:** Scrum kurallarının uygulanmasını sağlar ve ekibin önündeki organizasyonel engelleri (impediments) kaldırır.
   - **Geliştirme Ekibi (Developers):** Kendi kendini yöneten (self-managing), çapraz fonksiyonlu uzmanlardır; bir işin teknik olarak nasıl yapılacağına ve Sprint Backlog'a ne kadar iş alınacağına yalnızca ekip karar verir.

### Gereksinim Türleri (ISO/IEC/IEEE 29148)
- **Fonksiyonel Gereksinimler (FR):** Sistemin girdilere karşılık vereceği somut davranış ve iş kurallarıdır ("Kullanıcı ne yapabilmeli?").
- **Fonksiyonel Olmayan Gereksinimler (NFR):** Sistemin kalite özniteliklerini ve kısıtlarını belirler (performans, ölçeklenebilirlik, güvenlik, erişilebilirlik). İyi yazılmış bir gereksinim **ATOMİK, ÖLÇÜLEBİLİR, TUTARLI ve DOĞRULANABİLİR** olmalıdır.

### UML Sınıf Diyagramı İlişki Mekanizması
- **Association (İlişkilendirme):** İki sınıf arasındaki genel yapısal bağ (ör. \`Ogrenci\` — \`Ders\`).
- **Aggregation (İçi Boş Elmas $\diamond$ — Zayıf Sahiplik):** "Has-a" ilişkisi; bütün silindiğinde parça bağımsız yaşamaya devam eder (ör. \`Bolum\` $\diamond$— \`OgretimUyesi\`).
- **Composition (Dolu Elmas $\blacklozenge$ — Güçlü Sahiplik):** Yaşam döngüsü bağımlılığı; bütün silindiğinde parçalar da bellekten/veritabanından silinir (ör. \`Siparis\` $\blacklozenge$— \`SiparisKalemi\`).
- **Generalization (İçi Boş Üçgen Ok):** Kalıtım / "Is-a" ilişkisi (\`KrediKartiOdeme\` $\to$ \`OdemeYontemi\`).

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Belirsiz İstekten IEEE 29148 Uyumlu Gereksinime Dönüşüm
**Ham Müşteri İsteği:** "Öğrenciler ders notlarını hızlıca indirebilsin ve sistem güvenli olsun."

**Mühendislik Dönüşümü:**
1. **FR-01 (Fonksiyonel):** Kimliği doğrulanmış \`Ogrenci\` rolündeki kullanıcı, kayıtlı olduğu dersin \`PDF\` formatındaki materyalini \`GET /api/materials/:id/download\` uç noktası üzerinden indirebilmelidir.
2. **NFR-01 (Performans):** $10\text{ MB}$ boyutundaki bir ders notu indirme isteğinin ilk bayta kadar geçen süresi (TTFB), $500$ eşzamanlı kullanıcı altında $95.$ yüzdelikte ($p95$) $\le 200\text{ ms}$ olmalıdır.
3. **NFR-02 (Güvenlik):** İndirme uç noktası yalnızca geçerli bir \`JWT\` taşıyan ve ilgili derse kayıtlı kullanıcıların erişimine izin vermeli; yetkisiz denemelerde \`HTTP 403 Forbidden\` döndürmeli ve denetim kaydına (audit log) yazmalıdır.

### Örnek 2: Scrum Sprint Kapasite, Velocity ve Teslimat Tahmini
Bir geliştirme ekibi son $3$ Sprint'te sırasıyla $28$, $34$ ve $31$ Story Point (SP) tamamlamıştır. Ürün Backlog'unda toplam $186$ SP değerinde iş kalmıştır.
1. **Ortalama Hız (Velocity):**
   $$V = \frac{28 + 34 + 31}{3} = \frac{93}{3} = \mathbf{31\text{ SP / Sprint}}$$
2. **Kalan Sprint Sayısı:** $\frac{186}{31} = \mathbf{6\text{ Sprint}}$.
3. **Kapasite Düşümü (İzin Durumu):** 4. Sprint'te 5 kişilik ekibin 1 üyesi 2 haftalık Sprint'in tamamında yıllık izinde olacaktır. Kapasite $4/5 = \%80$'e düşer:
   $$\text{Hedeflenen Sprint 4 Kapasitesi} = 31 \times 0.80 = 24.8 \approx \mathbf{24\text{ SP}}$$
   Bu durumda PO, Sprint Planning toplantısında en kritik $24$ SP'lik kullanıcı hikayesini seçer; kalan işleri zorlamaz.

### Örnek 3: UML Sınıf Diyagramı İlişkilerinin TypeScript ile Modellenmesi
Bir üniversite ders kayıt sisteminde \`Universite\` — \`Bolum\` (Composition) ve \`Bolum\` — \`OgretimUyesi\` (Aggregation) ilişkilerini kodla doğrulayalım:

\`\`\`typescript
class OgretimUyesi {
  constructor(public readonly sicilNo: string, public adSoyad: string) {}
}

class Bolum {
  // Aggregation: OgretimUyesi disaridan gelir, Bolum silinse de yasamaya devam eder
  private uyeler: OgretimUyesi[] = [];
  constructor(public readonly kod: string, public ad: string) {}

  uyeEkle(hoca: OgretimUyesi): void {
    this.uyeler.push(hoca);
  }
}

class Universite {
  // Composition: Bolum nesneleri Universite icinde olusturulur ve ona bagimlidir
  private bolumler: Bolum[] = [];

  bolumKur(kod: string, ad: string): Bolum {
    const yeniBolum = new Bolum(kod, ad);
    this.bolumler.push(yeniBolum);
    return yeniBolum;
  }
}
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

| Kriter | Şelale (Waterfall) | Spiral Model | Scrum (Çevik) |
| :--- | :--- | :--- | :--- |
| **Gereksinim Esnekliği** | Düşük (baştan dondurulur) | Orta (her döngüde güncellenir) | **Yüksek** (her Sprint'te güncellenir) |
| **Risk Yönetimi** | Geç (genelde entegrasyonda) | **Merkezi** (her iterasyonda zorunlu) | Erken ve sürekli (kısa teslimatlarla) |
| **Müşteri Geri Bildirimi** | Proje sonunda | Her spiral döngüsü sonunda | Her Sprint Review ($1$–$4$ haftada bir) |
| **Dokümantasyon Yükü** | Ağır ve kapsamlı | Yüksek | Yeterli ve yaşayan dokümantasyon |
| **İdeal Kullanım Alanı** | Sabit kapsamlı gömülü sistemler | Büyük ölçekli Ar-Ge / savunma | Web, mobil ve SaaS ürün geliştirme |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavlarda Dikkat Edilecek Kritik Noktalar:**
> 1. **Aggregation vs Composition Ayrımı:** Sınav sorularında "Bütün yok edildiğinde parça anlamını ve varlığını kaybediyor mu?" sorusunu sorun. *Ev – Oda* ve *Fatura – Fatura Satırı* **Composition** (dolu elmas), *Takım – Oyuncu* ve *Sepet – Ürün* **Aggregation** (boş elmas) ilişkisidir.
> 2. **Story Point Saat Değildir:** Story Point geliştiricinin saat cinsinden süresini değil; **karmaşıklık, belirsizlik ve eforun** göreli büyüklüğünü (Fibonacci: $1, 2, 3, 5, 8, 13$) ölçer.
> 3. **Scrum Master Patron Değildir:** Scrum Master görev atamaz veya kod incelemesi onaylamaz; görev dağılımını Geliştirme Ekibi kendi içinde yapar.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Bir e-ticaret sisteminde \`Sepet\` ile \`SepetKalemi\` arasındaki ilişki Composition mıdır yoksa Aggregation mıdır? Peki \`SepetKalemi\` ile \`Urun\` arasındaki ilişki hangisidir?
2. Bir projede tüm gereksinimler başlangıçta %100 net olmasına rağmen, kullanılacak yeni bir donanım sürücüsünde ciddi belirsizlik ve performans riski vardır. Şelale yerine neden Spiral model tercih edilmelidir?
3. Fonksiyonel bir gereksinim ile Fonksiyonel Olmayan bir gereksinimin (NFR) test edilme biçimleri arasındaki temel fark nedir?

**Kısa Cevap Anahtarı:**
1. \`Sepet\` $\blacklozenge$— \`SepetKalemi\` **Composition**'dır (sepet silinince kalem satırı yok olur). \`SepetKalemi\` $\diamond$— \`Urun\` ise **Aggregation/Association**'dır (sepet silinse de ürün katalogda kalır).
2. Spiral modelin her döngüsünde yer alan risk analizi ve prototipleme adımı, donanım sürücüsü belirsizliğini tüm proje bitmeden erken aşamada doğrular.
3. Fonksiyonel gereksinimler birim/kabul testleriyle (beklenen çıktı üretildi mi?) doğrulanırken; NFR'ler yük testi, sızma testi veya erişilebilirlik denetimi gibi ölçüm araçlarıyla (p95 gecikme, şifreleme standardı) doğrulanır.`,
  },
  {
    id: "bil306-t2",
    courseId: "bil306",
    order: 2,
    title: "Yazılım Mimarisi, GoF Tasarım Desenleri ve Test Piramidi",
    summary:
      "Katmanlı/MVC/Mikroservis mimarileri, SOLID prensipleri, Strategy/Observer/Factory Method GoF desenlerinin tam kodları, Test Piramidi ve Döngüsel Karmaşıklık.",
    estimatedMinutes: 45,
    difficulty: "orta",
    tags: ["Design Patterns", "SOLID", "Strategy", "Observer", "Test Piramidi", "Cyclomatic Complexity"],
    sources: [
      {
        id: "s-306-2",
        title: "Design Patterns: Elements of Reusable Object-Oriented Software",
        author: "Erich Gamma, Richard Helm, Ralph Johnson & John Vlissides",
        category: "ders-kitabi",
        year: 1994,
      },
      {
        id: "s-306-3",
        title: "Software Engineering (10th Ed., Ch. 6-8)",
        author: "Ian Sommerville",
        category: "ders-kitabi",
        year: 2016,
      },
    ],
    keyFormulas: [
      String.raw`V(G) = E - N + 2P = d + 1 \quad (\text{McCabe Döngüsel Karmaşıklığı})`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Çalışan ama her yeni özellikte başka bir modülü kıran ("spaghetti") kodların temel nedeni, değişime açık noktaların soyutlanmamış olmasıdır. Örneğin yeni bir ödeme yöntemi veya bildirim kanalı eklendiğinde mevcut sınıfların içine sürekli \`if / else if\` blokları eklemek **Açık-Kapalı Prensibini (Open-Closed Principle)** ihlal eder ve regresyon hatalarına davetiye çıkarır.

**Yazılım Mimarisi** sistemin makro düzeydeki katmanlarını ve bileşen sınırlarını belirlerken, **GoF Tasarım Desenleri (Design Patterns)** nesne yönelimli tasarımda tekrarlayan problemlere denenmiş, esnek çözümler sunar. Bu mimarinin zaman içinde güvenle evrimleşebilmesi ise doğru kurgulanmış bir **Test Piramidi** ve ölçülebilir **Beyaz Kutu (White-Box)** test kapsamına bağlıdır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Mimari Stiller ve SOLID Bağlantısı
- **Katmanlı Mimari (Layered / N-Tier):** Sunum (UI), İş Mantığı (Domain/Service) ve Veri Erişim (Repository) katmanları yalnızca bir alt katmana bağımlıdır.
- **MVC (Model-View-Controller):** Veri/durumu (\`Model\`), arayüzü (\`View\`) ve kullanıcı girdi akışını (\`Controller\`) birbirinden ayırır.
- **Mikroservisler:** Her iş alanının (bounded context) kendi veritabanı ve bağımsız dağıtılabilir servisiyle çalıştığı dağıtık mimaridir; ağ gecikmesi ve dağıtık tutarlılık maliyeti getirir.

### GoF Desenlerinin Üç Ana Kategorisi
1. **Yaratımsal (Creational):** Nesne oluşturma mekanizmasını istemci kodundan gizler (\`Singleton\`, \`Factory Method\`, \`Abstract Factory\`, \`Builder\`).
2. **Yapısal (Structural):** Sınıfları ve nesneleri daha büyük yapılar halinde birleştirir (\`Adapter\`, \`Decorator\`, \`Facade\`, \`Proxy\`).
3. **Davranışsal (Behavioral):** Nesneler arası sorumluluk dağılımını ve iletişimi düzenler (\`Strategy\`, \`Observer\`, \`Command\`, \`State\`).

### Test Piramidi ve McCabe Döngüsel Karmaşıklığı
Mike Cohn'un **Test Piramidi**, testlerin hız ve maliyetine göre oranını belirler: Tabanda çok sayıda hızlı **Birim Testi (Unit)**, ortada modüller arası **Entegrasyon Testi (Integration)**, tepede az sayıda kritik akışı doğrulayan **Uçtan Uca (E2E)** testler bulunur.

Bir fonksiyonun kontrol akış grafiğinde (CFG) bağımsız yürütme yollarının sayısı **McCabe Döngüsel Karmaşıklığı** ile ölçülür:
$$V(G) = E - N + 2P$$
Tek bir fonksiyon için $P = 1$'dir ve formül ikili karar düğümü sayısı $d$ cinsinden $V(G) = d + 1$ olur. $V(G)$ değeri, %100 **Dal Kapsamı (Branch Coverage)** elde etmek için gereken minimum test senaryosu sayısının üst sınırını verir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Strategy Deseni ile OCP Uyumlu Kargo Ücreti Hesabı (TypeScript)
\`if (type === "express") ... else if (type === "standart")\` zinciri yerine çalışma zamanında değiştirilebilir strateji arayüzü kuralım:

\`\`\`typescript
interface KargoStratejisi {
  hesapla(agirlikKg: number): number;
}

class StandartKargo implements KargoStratejisi {
  hesapla(agirlikKg: number): number {
    return 30 + agirlikKg * 5;
  }
}

class HizliKargo implements KargoStratejisi {
  hesapla(agirlikKg: number): number {
    return 75 + agirlikKg * 12;
  }
}

class SiparisHesaplayici {
  constructor(private strateji: KargoStratejisi) {}

  stratejiDegistir(yeniStrateji: KargoStratejisi): void {
    this.strateji = yeniStrateji;
  }

  tutarGetir(agirlikKg: number): number {
    return this.strateji.hesapla(agirlikKg);
  }
}
// Yeni bir "DroneKargo" eklemek icin SiparisHesaplayici degistirilmez (OCP!).
\`\`\`

### Örnek 2: Observer ve Factory Method Deseni Birlikte Kullanımı (TypeScript)
Bir stok takip sisteminde ürün stok düştüğünde farklı dinleyicileri bilgilendiren **Observer** ve bildirim nesnesi üreten **Factory Method** yapısını yazalım:

\`\`\`typescript
interface StokDinleyici {
  guncelle(urunKodu: string, kalanStok: number): void;
}

class EpostaBildirimi implements StokDinleyici {
  guncelle(urunKodu: string, kalanStok: number): void {
    console.log("[E-POSTA] Urun: " + urunKodu + " kritik stok: " + kalanStok);
  }
}

class StokKonusu {
  private dinleyiciler: StokDinleyici[] = [];

  aboneOl(dinleyici: StokDinleyici): void {
    this.dinleyiciler.push(dinleyici);
  }

  stokGuncelle(urunKodu: string, adet: number): void {
    if (adet < 5) {
      for (const d of this.dinleyiciler) {
        d.guncelle(urunKodu, adet);
      }
    }
  }
}
\`\`\`

### Örnek 3: McCabe Döngüsel Karmaşıklığı ve Birim Test Senaryosu Çıkarımı
Aşağıdaki Java/TypeScript fonksiyonunun kontrol akış karmaşıklığını ve minimum test sayısını bulalım:

\`\`\`typescript
function indirimOrani(tutar: number, uyeMi: boolean, kuponVarMi: boolean): number {
  let oran = 0;
  if (tutar >= 500 && uyeMi) {       // Karar noktasi 1 ve 2 (kisa devre && iki dal)
    oran = 0.20;
  } else if (kuponVarMi) {           // Karar noktasi 3
    oran = 0.10;
  }
  return oran;
}
\`\`\`

1. **Karar düğümleri ($d$):** Atomik koşullar sayıldığında \`tutar >= 500\` ($1$), \`uyeMi\` ($1$), \`kuponVarMi\` ($1$) $\implies d = 3$.
2. **Döngüsel Karmaşıklık:** $V(G) = d + 1 = 3 + 1 = \mathbf{4}$.
3. **%100 Koşul/Dal Kapsamı İçin 4 Test Girdisi:**
   - Test 1: \`(600, true, false)\` $\to$ ilk koşul doğru $\implies 0.20$.
   - Test 2: \`(300, true, true)\` $\to$ ilk koşul \`tutar >= 500\` yüzünden yanlış, \`kuponVarMi\` doğru $\implies 0.10$.
   - Test 3: \`(600, false, false)\` $\to$ \`tutar >= 500\` doğru ama \`uyeMi\` yanlış, \`kuponVarMi\` yanlış $\implies 0$.
   - Test 4: \`(200, false, false)\` $\to$ tüm koşullar yanlış $\implies 0$.

## 4. Karşılaştırma Tablosu ve Uygulama

| Tasarım Deseni | Kategori | Temel Amacı | Ne Zaman Kullanılır? |
| :--- | :--- | :--- | :--- |
| **Singleton** | Yaratımsal | Sınıftan yalnızca $1$ örnek üretir | Konfigürasyon yöneticisi, bağlantı havuzu |
| **Factory Method** | Yaratımsal | Üretilecek alt sınıf kararını alt sınıfa bırakır | Farklı sürücü/belge okuyucu üretimi |
| **Decorator** | Yapısal | Kalıtım olmadan çalışma zamanında sorumluluk ekler | Stream I/O sarmalayıcıları, HTTP middleware |
| **Adapter** | Yapısal | Uyumsuz arayüzü beklenen arayüze çevirir | Eski (legacy) servisi yeni API'ye bağlama |
| **Strategy** | Davranışsal | Algoritmayı kapsülleyip değiştirilebilir yapar | Sıralama, ödeme, fiyatlandırma kuralları |
| **Observer** | Davranışsal | Bire-çok bağımlılıkta otomatik olay yayımı | UI olayları, Pub/Sub bildirim sistemleri |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Mühendislik ve Sınav Tuzakları:**
> 1. **Ters Test Piramidi (Dondurma Külahı Anti-Deseni):** Az birim testi yazıp tüm uygulamayı yavaş ve kırılgan E2E arayüz testleriyle doğrulamaya çalışmak CI/CD sürelerini dakikalardan saatlere çıkarır.
> 2. **Strategy vs State Deseni:** İkisinin UML sınıf diyagramı neredeyse aynıdır; ancak **Strategy**'de istemci dışarıdan hangi algoritmayı kullanacağını seçerken, **State**'te nesne kendi iç durumuna göre bir sonraki duruma kendisi geçiş yapar.
> 3. **Singleton Aşırı Kullanımı:** Her yeri global Singleton yapmak birim testlerinde sahte nesne (Mock) enjekte etmeyi imkansızlaştırır; bunun yerine **Dependency Injection (DI)** tercih edilmelidir.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Mevcut bir \`AudioPlayer\` sınıfına dokunmadan yalnızca \`MP4\` formatını destekleyen yeni bir kütüphaneyi uyumlu hale getirmek için hangi GoF desenini kullanırsınız?
2. Bir \`Kahve\` nesnesinin üzerine dinamik olarak \`Sut\`, \`Karamel\` ve \`Krema\` maliyetlerini eklemek için alt sınıf patlaması yaşamadan hangi yapısal desen seçilmelidir?
3. $6$ düğüm ve $8$ kenardan oluşan tek giriş-tek çıkışlı bir kontrol akış grafiğinin McCabe Döngüsel Karmaşıklığı $V(G)$ kaçtır?

**Kısa Cevap Anahtarı:**
1. **Adapter** deseni (uyumsuz arayüzü \`AudioPlayer\`'ın beklediği arayüze sarar).
2. **Decorator** deseni (her eklenti temel bileşeni sarmalar ve maliyete kendi bedelini ekler).
3. $V(G) = E - N + 2P = 8 - 6 + 2(1) = \mathbf{4}$.`,
  },
];
