import {
  detectResourceProvider,
  RESOURCE_PROVIDER_META,
} from "@/lib/resource-links";
import {
  RESOURCE_TYPE_META,
  type Course,
  type ExternalResource,
  type ResourceType,
  type SourceCategory,
} from "@/types/curriculum";

/**
 * Fork + PR ile yeni kaynak eklerken kullanılan sade giriş şeması.
 * `defineResource` diğer teknik alanları (`provider`, `category`, `createdAt`, `fileName`) otomatik üretir.
 */
export interface ResourceContributionInput {
  id: string;
  courseId: string;
  courseCode: string;
  semester: Course["semester"];
  resourceType: ResourceType;
  title: string;
  description: string;
  updatedAt: string;
  url: string;
  category?: SourceCategory;
  uploadedBy?: string;
  fileName?: string;
  fileSizeLabel?: string;
}

export function defineResource(
  input: ResourceContributionInput
): ExternalResource {
  const provider = detectResourceProvider(input.url);
  const providerLabel = RESOURCE_PROVIDER_META[provider].label;

  return {
    id: input.id,
    courseId: input.courseId,
    courseCode: input.courseCode,
    semester: input.semester,
    resourceType: input.resourceType,
    title: input.title,
    description: input.description,
    category: input.category ?? RESOURCE_TYPE_META[input.resourceType].defaultCategory,
    fileName: input.fileName ?? `${input.courseCode}-${providerLabel}`,
    fileSizeLabel:
      input.fileSizeLabel ??
      (input.url === "#pdf-studio"
        ? "PDF Stüdyo"
        : `${providerLabel} Bağlantısı`),
    url: input.url,
    uploadedBy: input.uploadedBy ?? "OMÜ Bilgisayar Mühendisliği Arşivi",
    createdAt: input.updatedAt,
    updatedAt: input.updatedAt,
    provider,
    status: "approved",
  };
}

export const CURATED_RESOURCES: ExternalResource[] = [
  // ===================== 1. YARIYIL =====================
  defineResource({
    id: "ext-bil103-1",
    courseId: "bil103",
    courseCode: "BİL103",
    semester: 1,
    resourceType: "Kod Örneği",
    title: "BİL103 Ruby Temelleri, Bloklar ve Enumerable Uygulama Örnekleri",
    description:
      "Diziler, Hash yapıları, blok/iteratör pratikleri ve laboratuvar çözüm şablonları.",
    updatedAt: "2026-02-14",
    url: "https://docs.ruby-lang.org/en/",
    uploadedBy: "Ruby Resmi Dokümantasyonu",
  }),
  defineResource({
    id: "ext-bil121-1",
    courseId: "bil121",
    courseCode: "BİL121",
    semester: 1,
    resourceType: "Ders Notu",
    title: "BİL121 Ayrık Matematik — Algoritma Analizi ve Big-O Çalışma Föyü",
    description:
      "Önermeler mantığı, tümevarım ispatları, akış diyagramları ve asimptotik büyüme (Big-O, Big-Omega, Big-Theta) çözümlü örnekleri.",
    updatedAt: "2026-02-18",
    url: "https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/",
    category: "mit-ocw",
    uploadedBy: "MIT 6.042J Referans Arşivi",
  }),
  defineResource({
    id: "ext-bil121-2",
    courseId: "bil121",
    courseCode: "BİL121",
    semester: 1,
    resourceType: "Özet",
    title: "BİL121 Birleşik Vize-Final Formül ve Big-O Kıyaslama Özeti",
    description:
      "Mantık eşdeğerlik tabloları, toplam formülleri ve karmaşıklık sınıfları tek sayfa özet çıktısı.",
    updatedAt: "2026-02-10",
    url: "#pdf-studio",
    fileName: "OMU-BIL121-Ozet.pdf",
    fileSizeLabel: "1.1 MB",
  }),
  defineResource({
    id: "ext-tbmat111-1",
    courseId: "tbmat111",
    courseCode: "TBMAT111",
    semester: 1,
    resourceType: "Ders Notu",
    title: "TBMAT111 Kalkülüs I — Limit, Türev ve İntegral Problem Setleri",
    description:
      "Ters trigonometrik fonksiyonlar, logaritmik türev, optimizasyon ve belirli integral çözüm föyleri.",
    updatedAt: "2026-01-28",
    url: "https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/",
    category: "mit-ocw",
    uploadedBy: "MIT 18.01SC Arşivi",
  }),
  defineResource({
    id: "ext-tbfiz111-1",
    courseId: "tbfiz111",
    courseCode: "TBFİZ111",
    semester: 1,
    resourceType: "Özet",
    title: "TBFİZ111 Fizik I (Mekanik) — Kinematik, İş-Enerji ve Dönme Özeti",
    description:
      "Serbest cisim diyagramları, momentum korunumu, çarpışmalar ve eylemsizlik momenti formül özeti.",
    updatedAt: "2026-02-05",
    url: "https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/",
    category: "mit-ocw",
    uploadedBy: "MIT 8.01SC Referans Notu",
  }),

  // ===================== 2. YARIYIL =====================
  defineResource({
    id: "ext-bil104-1",
    courseId: "bil104",
    courseCode: "BİL104",
    semester: 2,
    resourceType: "Kod Örneği",
    title: "BİL104 C Pointer, Struct ve Dinamik Bellek Laboratuvar Örnekleri",
    description:
      "malloc/calloc/realloc/free kalıpları, çift göstericiler ve ikili dosya G/Ç C kaynak kodları.",
    updatedAt: "2026-03-02",
    url: "https://ocw.mit.edu/courses/6-s096-introduction-to-c-and-c-january-iap-2013/",
    category: "mit-ocw",
    uploadedBy: "MIT 6.S096 C/C++ Materyalleri",
  }),
  defineResource({
    id: "ext-tbmat112-1",
    courseId: "tbmat112",
    courseCode: "TBMAT112",
    semester: 2,
    resourceType: "Ders Notu",
    title: "TBMAT112 Kalkülüs II — Seriler ve Çok Değişkenli Analiz Notları",
    description:
      "Taylor/Maclaurin açılımları, yakınsaklık testleri, gradyan vektörü ve çok katlı integraller.",
    updatedAt: "2026-02-22",
    url: "https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/",
    category: "mit-ocw",
    uploadedBy: "MIT 18.02SC Arşivi",
  }),
  defineResource({
    id: "ext-tbfiz112-1",
    courseId: "tbfiz112",
    courseCode: "TBFİZ112",
    semester: 2,
    resourceType: "Ders Notu",
    title: "TBFİZ112 Fizik II — Elektrostatik, Devreler ve Manyetizma Notları",
    description:
      "Gauss yasası simetri çözümleri, RC devre zaman sabiti, Ampere ve Faraday indüksiyon örnekleri.",
    updatedAt: "2026-02-25",
    url: "https://ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-spring-2007/",
    category: "mit-ocw",
    uploadedBy: "MIT 8.02 Referans Notu",
  }),

  // ===================== 3. YARIYIL =====================
  defineResource({
    id: "ext-bil203-1",
    courseId: "bil203",
    courseCode: "BİL203",
    semester: 3,
    resourceType: "Özet",
    title: "BİL203 Veri Yapıları – Hafta 1-14 Birleşik Ders Özeti",
    description:
      "Bağlı listeler, ağaçlar, heap ve hashing özet çalışma föyü (PDF stüdyosundan üretilebilir).",
    updatedAt: "2025-10-12",
    url: "#pdf-studio",
    fileName: "OMU-BIL203-Ders-Ozeti.pdf",
    fileSizeLabel: "1.4 MB",
  }),
  defineResource({
    id: "ext-bil203-2",
    courseId: "bil203",
    courseCode: "BİL203",
    semester: 3,
    resourceType: "Kod Örneği",
    title: "BİL203 Bağlı Liste, AVL Ağacı ve Heap C/C++ Uygulama Örnekleri",
    description:
      "Tek/çift yönlü bağlı liste, AVL dengeli döndürme ve ikili yığın (Binary Heap) referans implementasyonları.",
    updatedAt: "2026-01-19",
    url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/",
    category: "mit-ocw",
    uploadedBy: "MIT 6.006 Referans Kodu",
  }),

  // ===================== 4. YARIYIL =====================
  defineResource({
    id: "ext-bil204-1",
    courseId: "bil204",
    courseCode: "BİL204",
    semester: 4,
    resourceType: "Ders Notu",
    title: "MIT 6.046J Dinamik Programlama & Amortize Analiz Ek Notu",
    description: "Master Teoremi, açgözlü stratejiler ve DP örnek çözümleri.",
    updatedAt: "2025-11-04",
    url: "https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/",
    category: "mit-ocw",
    fileName: "MIT-6046J-DP-Notes.pdf",
    fileSizeLabel: "2.1 MB",
    uploadedBy: "MIT OpenCourseWare",
  }),

  // ===================== 5. YARIYIL =====================
  defineResource({
    id: "ext-bil311-1",
    courseId: "bil311",
    courseCode: "BİL311",
    semester: 5,
    resourceType: "Ders Notu",
    title: "OSTEP – Sanal Bellek ve Eşzamanlılık Özet Bölümleri",
    description: "Sayfalama, TLB ve semafor kalıpları.",
    updatedAt: "2025-09-20",
    url: "https://pages.cs.wisc.edu/~remzi/OSTEP/",
    category: "akademik-makale",
    fileName: "OSTEP-Concurrency-VM.pdf",
    fileSizeLabel: "1.8 MB",
    uploadedBy: "OSTEP Açık Kitap",
  }),
  defineResource({
    id: "ext-bil311-2",
    courseId: "bil311",
    courseCode: "BİL311",
    semester: 5,
    resourceType: "Çıkmış Sorular",
    title: "BİL311 İşletim Sistemleri — CPU Zamanlama ve Sayfa Değiştirme Çıkmışları",
    description:
      "FCFS, SJF, Round Robin Gantt şemaları, Banker algoritması ve LRU/FIFO sayfa hatası sınav çözümleri.",
    updatedAt: "2026-01-15",
    url: "#pdf-studio",
    fileName: "OMU-BIL311-Cikmis-Sorular.pdf",
    fileSizeLabel: "1.2 MB",
  }),

  // ===================== 6. YARIYIL =====================
  defineResource({
    id: "ext-bil308-1",
    courseId: "bil308",
    courseCode: "BİL308",
    semester: 6,
    resourceType: "Ders Notu",
    title: "BİL308 Gömülü Sistemler — MMIO, Kesmeler (ISR) ve UART/SPI/I2C Özeti",
    description:
      "ARM Cortex-M/AVR kayıtçıları, kesme vektör tablosu, PWM zamanlayıcıları ve seri haberleşme zaman diyagramları.",
    updatedAt: "2026-03-08",
    url: "#pdf-studio",
    fileName: "OMU-BIL308-Gomulu-Notlar.pdf",
    fileSizeLabel: "1.5 MB",
  }),
  defineResource({
    id: "ext-bil308-2",
    courseId: "bil308",
    courseCode: "BİL308",
    semester: 6,
    resourceType: "Kod Örneği",
    title: "BİL308 Mikrodenetleyici GPIO, Timer PWM ve UART C Sürücü Şablonları",
    description:
      "Bitmask ile kayıtçı manipülasyonu, kesme tabanlı UART ring-buffer ve I2C sensör okuma örnekleri.",
    updatedAt: "2026-03-10",
    url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/",
    category: "mit-ocw",
    uploadedBy: "MIT 6.004 Donanım Referansı",
  }),
];
