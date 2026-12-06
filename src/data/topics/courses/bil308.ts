import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL308_TOPICS: Topic[] = [
  {
    id: "bil308-t1",
    courseId: "bil308",
    order: 1,
    title: "Bellek Haritalı G/Ç (MMIO), Bit Maskeleme ve Kesme (Interrupt) Mimarisi",
    summary:
      "ARM Cortex-M MMIO register adresleme, çok bitli alanlarda C bit maskeleme, volatile derleyici optimizasyonu, IVT/NVIC kesme öncelikleri ve ISR tasarım kuralları.",
    estimatedMinutes: 45,
    difficulty: "orta",
    tags: ["MMIO", "Bit Maskeleme", "Interrupt", "NVIC", "ARM Cortex-M", "volatile"],
    sources: [
      {
        id: "s-308-1",
        title: "OMÜ Gömülü Sistemler Lab Kılavuzu",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
        year: 2025,
      },
      {
        id: "s-308-1b",
        title: "The x86 & ARM Microprocessors and Embedded Systems",
        author: "Muhammad Ali Mazidi",
        category: "ders-kitabi",
        year: 2020,
      },
    ],
    keyFormulas: [
      String.raw`\text{Set: } R \mathrel{|}= (1 \ll k), \qquad \text{Clear: } R \mathrel{\&}= \sim(1 \ll k), \qquad \text{Toggle: } R \mathrel{\wedge}= (1 \ll k)`,
      String.raw`T_{\text{tepki}} = T_{\text{stacking}} + T_{\text{IVT}} + T_{\text{ISR giriş}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Masaüstü bilgisayarlarda donanıma işletim sistemi sürücüleri (driver) üzerinden erişilirken, gömülü sistemlerde (ARM Cortex-M, AVR, RISC-V) mikrodenetleyici doğrudan donanım pinlerini, zamanlayıcıları ve ADC çeviricileri yönetir. İşlemci çekirdeğinin dış dünyayla haberleşebilmesi için her çevre biriminin (GPIO, UART, Timer) kontrol ve durum yazmaçları (registers) işlemcinin $4\text{ GB}$'lık adres uzayında belirli fiziksel adreslere haritalanır (**Memory-Mapped I/O — MMIO**).

Öte yandan, mikrodenetleyici bir butona basılmasını veya bir sensör verisinin hazır olmasını sürekli \`while\` döngüsünde yoklayarak (**Polling**) beklerse hem CPU çevrimlerini boşa harcar hem de pil ömrünü tüketir. **Kesme (Interrupt)** mimarisi, CPU'nun normal akışını veya uyku modunu yalnızca gerçek bir donanım olayı tetiklendiğinde mikrosaniyeler içinde duraklatıp acil işleyiciyi (**ISR**) çalıştırmasını sağlar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Bellek Haritalı G/Ç (MMIO) ve Read-Modify-Write Riski
MMIO mimarisinde çevre birimi yazmaçları sıradan RAM değişkeni gibi adreslenir, ancak değerleri donanım sinyalleri tarafından asenkron olarak değişebilir. Tek bir pini ayarlamak isterken \`GPIOA_ODR = 0x0020;\` yazmak **diğer $15$ pinin durumunu sıfırlayacağı için yanlıştır**. Bunun yerine yalnızca hedef bitleri etkileyen **Bit Maskeleme** (Read-Modify-Write) veya donanımın atomik \`BSRR\` (Bit Set/Reset Register) yazmacı kullanılır.

Derleyici (\`-O2\` optimizasyonunda) RAM değişkeninin döngü içinde değişmeyeceğini varsayıp değeri bir CPU yazmacında önbellekleyebilir. Donanım yazmaçları ve ISR ile paylaşılan bayraklar mutlaka **\`volatile\`** tanımlanmalıdır; bu anahtar sözcük derleyiciye her okumada gerçek bellek adresine gitmesini emreder.

### ARM Cortex-M Kesme (Interrupt) ve NVIC Mekanizması
Bir kesme isteği (IRQ) geldiğinde **NVIC (Nested Vectored Interrupt Controller)** şu adımları donanımsal olarak yürütür:
1. Mevcut komut tamamlanır; **8 temel yazmaç** (\`xPSR, PC, LR, R12, R3, R2, R1, R0\`) otomatik olarak Stack'e itilir (**Hardware Stacking** — Cortex-M'de tipik $12$ saat çevrimi).
2. **Kesme Vektör Tablosu (IVT)** üzerinden ilgili IRQ'nun **ISR (Interrupt Service Routine)** başlangıç adresi okunup \`PC\`'ye yüklenir.
3. Daha yüksek öncelikli (düşük sayısal priority değerine sahip) yeni bir kesme gelirse **Preemption** (yuvalanmış kesme) gerçekleşir; düşük öncelikli olan bekletilir.
4. ISR sonunda \`LR\` içindeki özel \`EXC_RETURN\` değeriyle donanım Stack'teki $8$ yazmacı geri yükler ve kesilen programa döner.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Çok Bitli Alan Maskeleme ve Atomik GPIO Kontrolü (C Kodu)
STM32 (ARM Cortex-M4) üzerinde \`GPIOA\` portunun **5. pinini Çıkış (Output = \`01\`)** yapalım (\`MODER\` yazmacında her pin $2$ bit kaplar: Pin 5 = bit \`11:10\`), ardından pini yakıp söndürelim ve **8. pinden** buton okuyalım:

\`\`\`c
#include <stdint.h>

#define GPIOA_MODER (*(volatile uint32_t *)0x40020000U)
#define GPIOA_IDR   (*(volatile uint32_t *)0x40020010U)
#define GPIOA_ODR   (*(volatile uint32_t *)0x40020014U)
#define GPIOA_BSRR  (*(volatile uint32_t *)0x40020018U)

void gpio_ayarla_ve_kullan(void) {
    // 1. MODER[11:10] alanini once temizle (0b11 = 0x3 maskesi)
    GPIOA_MODER &= ~(0x3U << (5 * 2));
    // 2. Output modu (0b01) yaz -> diger 15 pinin modu bozulmaz
    GPIOA_MODER |=  (0x1U << (5 * 2));

    // 3. Klasik RMW ile Pin 5'i yak / tersle
    GPIOA_ODR |=  (1U << 5);
    GPIOA_ODR ^=  (1U << 5);

    // 4. Kesme guvenli (Atomik) BSRR ile Pin 5'i Set (alt 16 bit) ve Reset (ust 16 bit)
    GPIOA_BSRR = (1U << 5);          // Pin 5 HIGH (tek yazma, RMW yok!)
    GPIOA_BSRR = (1U << (5 + 16));   // Pin 5 LOW

    // 5. Pin 8 girisini oku (yalnizca bit 8'i izole et)
    uint8_t buton_durumu = (uint8_t)((GPIOA_IDR >> 8) & 0x1U);
    (void)buton_durumu;
}
\`\`\`

### Örnek 2: \`volatile\` Eksikliği Hatası ve ISR Paylaşımlı Bayrak Çözümü
Aşağıdaki kodda \`-O2\` optimizasyonu açıkken \`sensor_hazir\` \`volatile\` yapılmazsa derleyici \`while (!sensor_hazir)\` satırını \`if (!sensor_hazir) while(1);\` şekline dönüştürür ve program sonsuza dek kilitlenir:

\`\`\`c
#include <stdint.h>
#include <stdbool.h>

// DOGRU: ISR ve main arasindaki paylasilan bayrak volatile olmalidir
static volatile bool sensor_hazir = false;
static volatile uint16_t son_ornek = 0;

void ADC_IRQHandler(void) {
    son_ornek = (uint16_t)(*(volatile uint32_t *)0x4001204CU); // ADC_DR oku
    sensor_hazir = true;  // ISR kisa tutulur, agir islem main'e birakilir
}

int main(void) {
    while (1) {
        if (sensor_hazir) {
            // Kritik bolge: 16-bit/32-bit tutarliligi icin gecici IRQ kapatma
            __asm volatile ("cpsid i");
            uint16_t kopya = son_ornek;
            sensor_hazir = false;
            __asm volatile ("cpsie i");

            veri_isle(kopya); // Yavas filtreleme veya UART gonderimi burada yapilir
        }
    }
}
\`\`\`

### Örnek 3: Kesme Tepki Süresi (Interrupt Latency) ve NVIC Öncelik Analizi
$72\text{ MHz}$ saat frekanslı bir Cortex-M3 işlemcisinde kesme giriş donanım maliyeti $12$ çevrimdir. \`EXTI0_IRQn\` (öncelik $2$) çalışırken içinde $10\text{ }\mu\text{s}$ süren bir işlem yapmaktadır. Tam $4.\text{ }\mu\text{s}$ anında \`TIM2_IRQn\` (öncelik $1$) tetikleniyor ve kendi ISR'si $5\text{ }\mu\text{s}$ sürüyor.
1. **Tek saat çevrimi süresi:** $T_{\text{clk}} = \frac{1}{72 \times 10^6} \approx 13.89\text{ ns}$.
2. **Donanım kesme gecikmesi:** $12 \times 13.89\text{ ns} \approx \mathbf{166.7\text{ ns}}$ (yaklaşık $0.17\text{ }\mu\text{s}$).
3. **Preemption Analizi:** ARM NVIC'te **düşük sayı daha yüksek önceliktir** ($1 > 2$). Dolayısıyla $t = 4\text{ }\mu\text{s}$'de \`TIM2_IRQn\`, \`EXTI0\`'ı keser (preempt eder).
4. **Toplam Bitiş Süresi:** \`EXTI0\` kalan $6\text{ }\mu\text{s}$'yi tamamlamadan önce \`TIM2\` $5\text{ }\mu\text{s}$ çalışır (+ $2 \times 0.17\text{ }\mu\text{s}$ bağlam geçişi). \`EXTI0\`'ın tamamlanması $10 + 5 + 0.34 \approx \mathbf{15.34\text{ }\mu\text{s}}$ sürer.

## 4. Karşılaştırma Tablosu ve Uygulama

| Kriter | Yoklama (Polling) | Kesme (Interrupt) | DMA (Direct Memory Access) |
| :--- | :--- | :--- | :--- |
| **CPU Kullanımı** | Yüksek (%100 meşgul döngü) | Düşük (yalnızca olay anında ISR) | **En Düşük** (transferi donanım yapar) |
| **Tepki Gecikmesi** | Döngü uzunluğuna bağlı, öngörülemez | Çok hızlı ($12$–$20$ çevrim) | Yalnızca blok bitiminde kesme |
| **Güç Tüketimi** | Yüksek (CPU uyuyamaz) | Düşük (\`WFI\` uyku modu uyumu) | Çok Düşük |
| **Ölçeklenebilirlik** | Çoklu sensörde karmaşık | NVIC öncelikleriyle ölçeklenir | Yüksek hızlı ADC/SPI akışında ideal |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Gömülü Sistem Sınav ve Laboratuvar Tuzakları:**
> 1. **ISR İçinde Bloklayıcı Çağrılar:** ISR içinde asla \`HAL_Delay()\`, \`malloc()\` veya yavaş \`printf()\` çağırmayın. Özellikle SysTick tabanlı \`HAL_Delay()\` SysTick kesmesi gerektirir; aynı veya daha yüksek öncelikli bir ISR içindeyseniz sistem **deadlock**'a girer!
> 2. **RMW ve Kesme Yarış Durumu (Race Condition):** Ana program \`GPIOA_ODR |= (1 << 5)\` yaparken okuma ile yazma arasına bir ISR girip \`GPIOA_ODR\`'nin 2. bitini değiştirirse, ana program eski okuduğu değeri geri yazarak ISR değişikliğini ezer. Bu nedenle donanımda mümkünse atomik \`BSRR\` kullanılmalıdır.
> 3. **\`const volatile\` Anlamı:** Bir \`IDR\` (Input Data Register) hem yazılımla değiştirilemez (\`const\`) hem de donanım tarafından anlık değişebilir (\`volatile\`) olduğundan \`const volatile uint32_t *\` olarak tanımlanır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $32$-bitlik \`PORTB_ODR\` yazmacının diğer tüm bitlerini koruyarak yalnızca $3., 4.$ ve $7.$ bitlerini aynı anda \`1\` yapmak, ardından $4.$ bitini \`0\` yapmak için tek satırlık C bit maskeleme ifadelerini yazın.
2. \`volatile\` anahtar sözcüğü neden çok iş parçacıklı (multi-threaded) ortamlarda tek başına **atomiklik** (atomicity) garantisi vermez?
3. NVIC'te iki kesmenin Preempt Priority değerleri eşit (örneğin ikisi de $2$) ama Subpriority değerleri farklı ise ($0$ ve $1$), ilk kesme çalışırken ikincisi gelirse kesme araya girebilir mi?

**Kısa Cevap Anahtarı:**
1. Set: \`PORTB_ODR |= (1U << 3) | (1U << 4) | (1U << 7);\` (veya \`0x98U\`), Clear: \`PORTB_ODR &= ~(1U << 4);\`.
2. \`volatile\` yalnızca bellekten okumayı zorlar (optimizasyonu engeller), ancak \`sayac++\` gibi Read-Modify-Write işlemlerini tek atomik komuta dönüştürmez; yarıda kesilebilir.
3. Hayır, Preempt Priority eşit olduğunda çalışan kesme **preempt edilmez**; Subpriority yalnızca aynı anda bekleyen iki kesmeden hangisinin önce gireceğini belirler.`,
  },
  {
    id: "bil308-t2",
    courseId: "bil308",
    order: 2,
    title: "Zamanlayıcılar (PWM) ve Seri Protokoller (UART / SPI / I2C)",
    summary:
      "Prescaler ve Auto-Reload ile PWM frekansı ve Duty Cycle hesabı, UART çerçeveleme ve Baud Rate bölümü, SPI saat kipleri ve I2C açık-kolektör adresleme mekanizması.",
    estimatedMinutes: 45,
    difficulty: "orta",
    tags: ["PWM", "Timer", "UART", "SPI", "I2C", "Baud Rate"],
    sources: [
      {
        id: "s-308-2",
        title: "Mazidi Embedded Systems (Ch. 9-12)",
        author: "Muhammad Ali Mazidi",
        category: "ders-kitabi",
        year: 2020,
      },
      {
        id: "s-308-3",
        title: "OMÜ Gömülü Sistemler Lab Kılavuzu: Seri İletişim ve Timer",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
        year: 2025,
      },
    ],
    keyFormulas: [
      String.raw`f_{\text{PWM}} = \frac{f_{\text{clk}}}{(\text{PSC} + 1)(\text{ARR} + 1)}, \qquad \text{Duty (\%)} = \frac{\text{CCR}}{\text{ARR} + 1} \times 100`,
      String.raw`T_{\text{UART}} = \frac{\text{Çerçeve Bit Sayısı}}{\text{Baud Rate}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Mikrodenetleyiciler doğası gereği yalnızca dijital \`0\` ($0\text{ V}$) ve \`1\` ($3.3\text{ V}$) üretebilirler. Peki bir DC motorun hızını kademeli olarak nasıl ayarlarız, bir LED'i nasıl kısarız veya bir servo motoru $45^\circ$ açıya nasıl döndürürüz? Gerçek bir DAC (Dijital-Analog Çevirici) kullanmadan ortalama gerilimi ve darbe genişliğini hassas biçimde kontrol etmenin yolu **Darbe Genişlik Modülasyonu (PWM)** ve donanım **Zamanlayıcılarıdır (Timers)**.

Benzer şekilde, gömülü sistemde işlemci sıcaklık sensöründen, IMU ivmeölçerden, SD karttan ve bilgisayardan veri almak zorundadır. Her bit için ayrı paralel kablo çekmek pin sayısını ve PCB maliyetini imkansız hale getirir. **UART, SPI ve I2C** seri haberleşme protokolleri, veriyi tek veya birkaç kablo üzerinden saat/çerçeve senkronizasyonuyla güvenilir biçimde taşımak için geliştirilmiştir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Donanım Zamanlayıcıları ve PWM Mekanizması
Bir genel amaçlı zamanlayıcının (Timer) kalbinde $16$-bit veya $32$-bitlik bir sayaç (\`CNT\`) bulunur ve üç temel yazmaçla yönetilir:
1. **Prescaler (\`PSC\`):** Sistem saatini ($f_{\text{clk}}$) $(\text{PSC} + 1)$'e bölerek sayacın artış frekansını belirler: $f_{\text{cnt}} = \frac{f_{\text{clk}}}{\text{PSC} + 1}$.
2. **Auto-Reload Register (\`ARR\`):** Sayacın ulaşacağı üst sınırı (periyodu) belirler. Sayaç $0$'dan \`ARR\`'ye kadar toplam $(\text{ARR} + 1)$ adım sayıp sıfırlanır.
3. **Capture/Compare Register (\`CCR\`):** PWM çıkışının ne kadar süre \`HIGH\` kalacağını belirler. \`CNT < CCR\` iken çıkış \`HIGH\`, aksi halde \`LOW\` tutulur.

### Seri İletişim Protokollerinin İç Mekanizması
- **UART (Universal Asynchronous Receiver-Transmitter):** Ortak saat hattı yoktur; gönderici ve alıcı aynı **Baud Rate** (ör. $115200\text{ bps}$) üzerinde anlaşır ve her baytı **1 Start biti (\`0\`) + 8 Veri biti (LSB önce) + opsiyonel Parity + 1 veya 2 Stop biti (\`1\`)** ile çerçeveler.
- **SPI (Serial Peripheral Interface):** Master tarafından üretilen \`SCLK\` saat sinyaliyle senkron ve **Full-Duplex** çalışır (\`MOSI\`, \`MISO\`). Her Slave için ayrı \`SS/CS\` (Chip Select) hattı gerekir. Saat kutupluluğu (**CPOL**) ve fazı (**CPHA**) için 4 çalışma kipi (Mode $0..3$) vardır.
- **I2C (Inter-Integrated Circuit):** Yalnızca 2 hat (**SDA** veri, **SCL** saat) kullanır; hatlar **Open-Drain (Açık Kolektör)** yapısında olduğundan dışarıdan **Pull-up dirençleri** ($2.2\text{ k}\Omega - 4.7\text{ k}\Omega$) gerektirir. Master \`START\` koşulu (SCL high iken SDA high$\to$low) üretir, $7$-bit cihaz adresi + $1$-bit R/W gönderir ve alıcının 9. saat darbesinde \`ACK\` (SDA low) vermesini bekler.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Servo Motor İçin $50\text{ Hz}$ PWM Tasarımı ve Görev Döngüsü Hesabı
Sistem saati $f_{\text{clk}} = 84\text{ MHz}$ olan bir mikrodenetleyicide standart bir servo motor için **$50\text{ Hz}$ ($T = 20\text{ ms}$)** PWM sinyali üreteceğiz. Servo $1.5\text{ ms}$ darbe genişliğinde orta konuma ($90^\circ$) gitmektedir. \`PSC\`, \`ARR\` ve \`CCR\` değerlerini bulalım:
1. **Sayaç saatini $1\text{ MHz}$ ($1\text{ }\mu\text{s}$ çözünürlük) seçelim:**
   $$\frac{84\text{ MHz}}{\text{PSC} + 1} = 1\text{ MHz} \implies \text{PSC} = 84 - 1 = \mathbf{83}$$
2. **$50\text{ Hz}$ periyot için \`ARR\` hesabı:**
   $$f_{\text{PWM}} = \frac{1\text{ MHz}}{\text{ARR} + 1} = 50\text{ Hz} \implies \text{ARR} + 1 = 20000 \implies \mathbf{\text{ARR} = 19999}$$
3. **$1.5\text{ ms}$ ($1500\text{ }\mu\text{s}$) darbe için \`CCR\` ve Duty Cycle:**
   - Her sayaç adımı $1\text{ }\mu\text{s}$ olduğundan $\mathbf{\text{CCR} = 1500}$.
   - $\text{Duty Cycle} = \frac{1500}{20000} \times 100\% = \mathbf{\%7.5}$.

### Örnek 2: UART Çerçeveleme, Baud Rate Hatası ve Aktarım Süresi Hesabı
$115200\text{ bps}$ hızında **8N1** (8 veri, Parity yok, 1 Stop) ayarıyla $4\text{ KB}$ ($4096\text{ byte}$) büyüklüğünde bir telemetri paketi gönderilecektir:
1. **Bir bayt için toplam bit:** $1\text{ (Start)} + 8\text{ (Veri)} + 1\text{ (Stop)} = \mathbf{10\text{ bit}}$.
2. **Protokol verimliliği:** $\frac{8}{10} = \%80$ (her baytta $\%20$ çerçeveleme yükü).
3. **Toplam iletim süresi:**
   $$T = \frac{4096 \times 10\text{ bit}}{115200\text{ bit/sn}} = \frac{40960}{115200} \approx \mathbf{0.3556\text{ saniye}} \; (355.6\text{ ms})$$
4. **Saat Toleransı:** UART'ta Start kenarından itibaren $10$ bit boyunca alıcı ve vericinin örnekleme noktası yarım bit ($0.5$) kaymamalıdır; bu nedenle toplam frekans sapması yaklaşık $\pm \%2$–$\%3$'ü geçmemelidir.

### Örnek 3: I2C Sensör Okuma Çerçevesi ve SPI Transfer Süresi Hesabı
**A) I2C Çerçeve Analizi:** $7$-bit adresi \`0x68\` (\`1101000\`) olan bir MPU6050 sensörünün \`0x75\` (WHO_AM_I) yazmacını okumak için hatta gerçekleşen bayt sırası:
1. \`START\` $\to$ \`(0x68 << 1) | 0\` = **\`0xD0\`** (Yazma modu) $\to$ Slave \`ACK\`
2. Yazmaç adresi **\`0x75\`** $\to$ Slave \`ACK\`
3. \`REPEATED START\` $\to$ \`(0x68 << 1) | 1\` = **\`0xD1\`** (Okuma modu) $\to$ Slave \`ACK\`
4. Slave \`0x68\` verisini döndürür $\to$ Master son bayt olduğu için **\`NACK\`** gönderir $\to$ \`STOP\`.

**B) SPI Transfer Süresi:** Aynı $4096\text{ byte}$ veri $10\text{ MHz}$ saat hızında SPI ile gönderilseydi (başlangıç/bitiş baytı yok, $8$ bit/byte):
$$T_{\text{SPI}} = \frac{4096 \times 8\text{ bit}}{10 \times 10^6\text{ bit/sn}} = \mathbf{3.277\text{ ms}}$$
(UART'a kıyasla $100$ kattan daha hızlıdır).

## 4. Karşılaştırma Tablosu ve Uygulama

| Özellik | UART | SPI | I2C |
| :--- | :--- | :--- | :--- |
| **Sinyal Hatları** | $2$ (\`TX, RX\`) | $3 + N$ (\`MOSI, MISO, SCLK, CS_i\`) | $2$ (\`SDA, SCL\`, Pull-up gerekli) |
| **Senkronizasyon** | **Asenkron** (Baud Rate uyumu) | Senkron (\`SCLK\`) | Senkron (\`SCL\`) |
| **İletişim Yönü** | Full-Duplex | Full-Duplex | Half-Duplex |
| **Donanım Onayı (ACK)** | Yok | Yok | **Var** (her bayt sonrası ACK/NACK) |
| **Adresleme / Cihaz Sayısı** | Noktadan noktaya ($2$ cihaz) | \`CS\` pini ile donanım seçimi | $7$-bit ($112$–$127$ cihaz) veya $10$-bit adres |
| **Tipik Hız** | $9600$ – $921600\text{ bps}$ | $10$ – $50+\text{ Mbps}$ | $100\text{ kbps}$ / $400\text{ kbps}$ / $3.4\text{ Mbps}$ |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Kritik Mühendislik ve Sınav Uyarıları:**
> 1. **\`PSC + 1\` ve \`ARR + 1\` Kuralı:** Timer yazmaçları $0$-tabanlıdır ($0$ yazılınca $1$'e böler). Hesaplamada $+1$ eklemeyi veya çıkarmayı unutmak frekansı özellikle düşük \`ARR\` değerlerinde ciddi oranda saptırır.
> 2. **I2C Pull-Up Direnci Unutulması:** I2C pinleri yalnızca hattı \`0\`'a çekebilir, \`1\`'e süremez! Pull-up direnci bağlanmazsa \`SDA\` ve \`SCL\` sürekli \`LOW\` kalır ve bus kilitlenir.
> 3. **I2C 7-bit vs 8-bit Adres Karışıklığı:** Veri sayfasında \`0x68\` olarak verilen $7$-bit adres, R/W biti eklendiğinde yazmada \`0xD0\`, okumada \`0xD1\` olarak gözükür; adres $1$ bit sola kaydırılmalıdır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $f_{\text{clk}} = 48\text{ MHz}$ saat hızında, $\text{PSC} = 47$ ve $\text{ARR} = 999$ ayarlı bir Timer'ın PWM frekansı kaç $\text{Hz}$'dir? %30 Duty Cycle için \`CCR\` kaç olmalıdır?
2. Aynı SPI hattına $4$ farklı sensör bağlamak için kaç adet \`MOSI\`, \`MISO\`, \`SCLK\` ve \`CS\` pini gerekir?
3. $9600\text{ bps}$ hızında **8E2** (8 veri, Even Parity, 2 Stop) yapılandırılmış bir UART hattında $1$ saniyede en fazla kaç **kullanıcı veri baytı** taşınabilir?

**Kısa Cevap Anahtarı:**
1. $f_{\text{PWM}} = \frac{48\text{ MHz}}{48 \times 1000} = \mathbf{1000\text{ Hz}}$ ($1\text{ kHz}$); %30 Duty için $\text{CCR} = 0.30 \times 1000 = \mathbf{300}$.
2. $1$ \`MOSI\`, $1$ \`MISO\`, $1$ \`SCLK\` (paylaşımlı) ve $4$ adet ayrı \`CS\` pini olmak üzere toplam $7$ pin gerekir.
3. Çerçeve $= 1\text{ Start} + 8\text{ Veri} + 1\text{ Parity} + 2\text{ Stop} = 12\text{ bit}$. Saniyede $\frac{9600}{12} = \mathbf{800\text{ byte/sn}}$ taşınır.`,
  },
];
