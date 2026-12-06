import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL101_TOPICS: Topic[] = [
  {
    id: "bil101-t1",
    courseId: "bil101",
    order: 1,
    title: "Sayı Sistemleri, İkiye Tümleyen ve Tek Noktalı Kaydırma (IEEE 754 Kayan Nokta)",
    summary:
      "Taban dönüşümleri, taşma (overflow) analizli ikiye tümleyen aritmetiği ve Tek Noktalı Kaydırma (32-bit IEEE 754 kayan noktalı sayı) standardının tam çözümü.",
    estimatedMinutes: 45,
    difficulty: "kolay",
    tags: ["Sayı Sistemleri", "Two's Complement", "IEEE 754", "Tek Noktalı Kaydırma", "Overflow"],
    sources: [
      {
        id: "s-101-1",
        title: "OMÜ BİL101 Hafta 2-3 Ders Notu",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
        year: 2025,
      },
      {
        id: "s-101-2",
        title: "Computer Science: An Overview (13th Ed.)",
        author: "J. Glenn Brookshear & Dennis Brylow",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`N_{10} = \sum_{i=-k}^{n-1} d_i \cdot b^i`,
      String.raw`\text{n-bit Two's Complement Aralığı} = [-2^{n-1},\; 2^{n-1}-1]`,
      String.raw`V = (-1)^S \times (1 + M) \times 2^{E - 127}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

İnsanlar günlük yaşamda 10 parmağa sahip olmanın tarihsel mirası olarak onluk (decimal) sayı sistemini kullanır. Ancak modern bir işlemcinin içinde sayıları saklayan birimler mekanik dişliler değil, milyarlarca mikroskobik transistördür. Bir devrede 10 farklı voltaj seviyesini (örneğin 0.1 V, 0.2 V, ..., 1.0 V) gürültüden etkilenmeden ayırt etmek fiziksel olarak çok zordur; oysa yalnızca iki durumu (**düşük voltaj = 0**, **yüksek voltaj = 1**) ayırt etmek hem son derece hızlı hem de elektriksel parazite karşı dayanıklıdır.

İkili sistem tek başına yalnızca pozitif tam sayıları ifade edebilir. Oysa bir bilgisayar mühendisinin çözmesi gereken üç temel temsil problemi vardır:
1. **Büyük ikili dizilerin okunabilirliği:** 32 tane \`0\` ve \`1\`'i yan yana okumak hata yapmaya açıktır; bu yüzden her 4 biti tek sembolde toplayan onaltılı (hexadecimal) sistem bellek adresleri ve hata ayıklamada standartlaşmıştır.
2. **Negatif tam sayılar ve tek devre ile çıkarma:** Sayının başına yalnızca bir eksi biti koymak ($+0$ ve $-0$ ikiliği yaratır) yerine, **modüler saat aritmetiği** mantığına dayanan *ikiye tümleyen (two's complement)* yöntemi kullanılır. Bir analog saatte 3 birim geri gitmekle 9 birim ileri gitmek aynı noktaya varır; donanım da çıkarmayı ekstra devre kurmadan toplamaya dönüştürür.
3. **Çok küçük ve çok büyük reel sayılar:** Atom çekirdeğinin yarıçapı ($10^{-15}\text{ m}$) ile galaksiler arası mesafeyi ($10^{26}\text{ m}$) sabit noktalı bir biçimde saklamak mümkün değildir. Bu nedenle bilimsel gösterimin ikili karşılığı olan **IEEE 754 kayan nokta standardı** geliştirilmiştir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Konumsal Sayı Sistemleri ve Taban Dönüşümleri
Tabanı $b$ olan bir sayının ondalık değeri, her basamağın konumsal ağırlığıyla çarpımının toplamıdır:

$$N_{10} = \sum_{i=-k}^{n-1} d_i \cdot b^i, \qquad d_i \in \{0, 1, \dots, b-1\}$$

Ondalık bir sayıyı $b$ tabanına çevirirken tam ve kesirli kısımlar ayrı işlenir:
- **Tam kısım:** Sürekli $b$'ye bölünür, elde edilen kalanlar **sondan başa** (ilk kalan en sağa / LSB) yazılır.
- **Kesirli kısım:** Sürekli $b$ ile çarpılır, her adımda oluşan tam kısım ayrılır ve **baştan sona** yazılır; kalan kesir $0$ olana veya istenen bit hassasiyetine ulaşılana kadar sürer.
- **Hızlı gruplama:** $8 = 2^3$ olduğu için her 3 ikili bit 1 sekizli (octal) basamağa; $16 = 2^4$ olduğu için her 4 ikili bit 1 onaltılı (hex) basamağa birebir karşılık gelir.

### İşaretli Tam Sayılar ve İkiye Tümleyen (Two's Complement)
$n$ bitlik ikiye tümleyen sistemde en anlamlı bit (MSB, $b_{n-1}$) $-2^{n-1}$ ağırlığına sahiptir. Buna göre $b_{n-1}b_{n-2}\dots b_0$ bit dizisinin sayısal değeri:

$$V = -b_{n-1} \cdot 2^{n-1} + \sum_{i=0}^{n-2} b_i \cdot 2^i$$

Bu tanımdan şu sonuçlar çıkar:
- **Temsil aralığı:** $[-2^{n-1},\; 2^{n-1} - 1]$ (örneğin 8 bit için $[-128, +127]$, 32 bit \`int\` için $[-2^{31}, 2^{31}-1]$).
- **Sıfır tektir:** $+0$ ve $-0$ ayrımı yoktur; \`00000000\` tek sıfır kodudur. Ekstra kalan \`10000000\` kodu en küçük negatif sayı olan $-128$'e atanır (asimetrik aralık).
- **İşaret değiştirme (Negation):** $-x \equiv 2^n - x = (2^n - 1 - x) + 1 = \bar{x} + 1 \pmod{2^n}$. Yani tüm bitleri tersleyip $1$ eklemek sayıyı negatife çevirir. Kısa yol olarak sağdan sola ilerleyip ilk \`1\`'e kadar (o \`1\` dahil) bitleri koruyup solundaki tüm bitleri tersleyebilirsiniz.
- **Taşma (Overflow) Teoremi:** İşaretli $n$-bit toplama işleminde taşma, **yalnızca aynı işaretli iki sayının toplamı zıt işaretli bir sonuç ürettiğinde** gerçekleşir. Donanım düzeyinde bu durum, işaret bitine giren elde ($C_{\text{in}}$) ile işaret bitinden çıkan eldenin ($C_{\text{out}}$) farklı olmasıyla ($V_{\text{overflow}} = C_{\text{in}} \oplus C_{\text{out}}$) tespit edilir. İşaretsiz (unsigned) toplamadaki elde taşması ($C_{\text{out}} = 1$) tek başına işaretli taşma anlamına gelmez.

### IEEE 754 Tek Duyarlıklı (32-bit \`float\`) Standardı
> **Terminoloji Notu:** Ders notlarında ve sınavlarda bu standart **tek duyarlıklı gösterim** veya **tek noktalı kaydırma gösterimi** olarak da adlandırılır; buradaki "kaydırma" ifadesi ikili noktanın $1.\text{xxxx} \times 2^e$ biçiminde normalleştirilmesini (floating-point normalization) vurgular.

32 bit şu üç alana bölünür: **Sign ($S$, 1 bit)**, **Exponent ($E$, 8 bit, yanlı/biased gösterim, $\text{bias} = 127$)** ve **Mantissa / Fraction ($M$, 23 bit)**. Normal sayılarda kesir noktasının solundaki \`1\` her zaman mevcut olduğu için bellekte saklanmaz (**gizli bit / implicit leading 1**):

$$V = (-1)^S \times (1 + M) \times 2^{E - 127}, \qquad M = \sum_{j=1}^{23} m_{-j} \cdot 2^{-j}$$

Üs değeri $E$'nin işaretsiz $0 \dots 255$ aralığında tutulması, iki kayan noktalı sayının büyüklük karşılaştırmasının donanımda tam sayı karşılaştırması kadar hızlı yapılmasını sağlar. Üs alanının uç değerleri özel durumlara ayrılmıştır:
- $E = 0, M = 0 \implies \pm 0$
- $E = 0, M \ne 0 \implies (-1)^S \times (0 + M) \times 2^{-126}$ (**Denormal/Subnormal** sayılar; sıfıra çok yakın değerlerde ani hassasiyet düşüşünü önler)
- $E = 255, M = 0 \implies \pm \infty$
- $E = 255, M \ne 0 \implies \text{NaN}$ (Not a Number, örneğin $0/0$ veya $\sqrt{-1}$)

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): Kesirli Taban Dönüşümü ($27.625_{10} \to$ İkili ve Onaltılı)
1. **Tam kısım ($27$):**
   - $27 \div 2 = 13$ kalan \`1\`
   - $13 \div 2 = 6$ kalan \`1\`
   - $6 \div 2 = 3$ kalan \`0\`
   - $3 \div 2 = 1$ kalan \`1\`
   - $1 \div 2 = 0$ kalan \`1\`
   Kalanlar sondan başa okunur: $27_{10} = 11011_2$.
2. **Kesirli kısım ($0.625$):**
   - $0.625 \times 2 = \mathbf{1}.25 \to$ bit \`1\`
   - $0.25 \times 2 = \mathbf{0}.50 \to$ bit \`0\`
   - $0.50 \times 2 = \mathbf{1}.00 \to$ bit \`1\` (kesir sıfırlandı)
   Baştan sona okunur: $0.625_{10} = .101_2$.
3. **Birleştirme ve Onaltılı Dönüşüm:**
   $27.625_{10} = 11011.101_2$. Noktadan itibaren sola ve sağa 4'lü gruplar (eksik bitler sıfırla tamamlanarak) oluşturulur:
   \`0001 1011 . 1010\` $= \text{1B.A}_{16}$.
   Sağlama: $1 \cdot 16^1 + 11 \cdot 16^0 + 10 \cdot 16^{-1} = 16 + 11 + 0.625 = 27.625$.

### Örnek 2 (İkiye Tümleyen Aritmetiği ve Taşma Analizi)
**A) Çıkarma işlemi ($45 - 62$ in 8-bit):**
- $+45 = 0010\,1101_2$
- $+62 = 0011\,1110_2$. Bitleri tersle: \`1100 0001\`, $+1$ ekle: $-62 = 1100\,0010_2$.
- Toplama: \`0010 1101 + 1100 0010 = 1110 1111\` (elde $C_{\text{out}} = 0$, işaret bitine giren elde $C_{\text{in}} = 0$).
- Farklı işaretli sayılar toplandığı için taşma yoktur. MSB = \`1\` (negatif). Büyüklük için tersle $+1$: \`0001 0000 + 1 = 0001 0001\` $= 17$. Sonuç: **$-17$**.

**B) Taşma karşı-örneği ($90 + 55$ in 8-bit işaretli):**
- $+90 = 0101\,1010_2$, $+55 = 0011\,0111_2$.
- Toplama: \`0101 1010 + 0011 0111 = 1001 0001\`.
- İki pozitif sayı toplanmasına rağmen sonuç negatif ($\text{MSB} = 1$, yorumlanan değer $-111$) çıktı! Çünkü gerçek toplam $145 > 127$ olup 8-bit işaretli aralığın dışındadır. Burada $C_{\text{in}} = 1$, $C_{\text{out}} = 0$ olduğu için $C_{\text{in}} \oplus C_{\text{out}} = 1 \implies$ **Overflow**.

### Örnek 3 (İleri / Sınav Tipi): IEEE 754 Kodlama ve Çözme
**A) $-13.625_{10}$ sayısının 32-bit IEEE 754 Hex karşılığı:**
1. İşaret: Sayı negatif olduğu için $S = 1$.
2. İkili dönüşüm: $13_{10} = 1101_2$, $0.625_{10} = .101_2 \implies 13.625_{10} = 1101.101_2$.
3. Normalizasyon: Noktayı 3 basamak sola kaydırarak $1.\text{xxxx}$ biçimine getiririz: $1.101101_2 \times 2^3$.
4. Yanlı üs: $E = 3 + 127 = 130_{10} = 10000010_2$.
5. Mantis ($M$): Gizli \`1.\` atıldıktan sonraki kısım 23 bite sıfırla doldurulur: \`10110100000000000000000\`.
6. Birleştirme: \`1 10000010 10110100000000000000000\`.
7. 4'lü Hex gruplar: \`1100 0001 0101 1010 0000 0000 0000 0000\` $\implies$ **\`0xC15A0000\`**.

**B) Ters dönüşüm (\`0x42288000\` $\to$ Ondalık):**
1. İkili açılım: \`0100 0010 0010 1000 1000 0000 0000 0000\`.
2. Alanlar: $S = 0$ (pozitif), $E = 10000100_2 = 132_{10}$, $M = 010100010\dots_2$.
3. Gerçek üs: $132 - 127 = 5$.
4. Değer: $+(1.01010001_2) \times 2^5 = 101010.001_2 = (32 + 8 + 2) + 2^{-3} = 42 + 0.125 = \mathbf{42.125}$.

### Örnek 4 (Hassasiyet Kaybı): Ondalık $0.1_{10}$ Neden İkili Sistemde Bozulur?
$0.1 \times 2 = \mathbf{0}.2$, $0.2 \times 2 = \mathbf{0}.4$, $0.4 \times 2 = \mathbf{0}.8$, $0.8 \times 2 = \mathbf{1}.6$, $0.6 \times 2 = \mathbf{1}.2$, $0.2 \times 2 = \mathbf{0}.4 \dots$
$0.1_{10} = 0.0\overline{0011}_2$ biçiminde sonsuz devirli bir kesirdir. 23 bitlik mantise sığdırılırken yuvarlama yapıldığı için bellekte tam $0.1$ değil yaklaşık $0.100000001490116119384765625$ tutulur.

## 4. Karşılaştırma Tablosu ve Uygulama

### 8-Bit Tam Sayı Temsillerinin Karşılaştırması

| Özellik | İşaretsiz (Unsigned) | İşaret-Büyüklük | Bire Tümleyen | İkiye Tümleyen |
| :--- | :--- | :--- | :--- | :--- |
| **Aralık (8-bit)** | $[0, 255]$ | $[-127, +127]$ | $[-127, +127]$ | $[-128, +127]$ |
| **Sıfır Kodu** | Tek (\`00000000\`) | Çift ($+0, -0$) | Çift ($+0, -0$) | Tek (\`00000000\`) |
| **Donanım Toplaması** | Standart Toplayıcı | Ayrı işaret mantığı | Uçtan elde (End-around carry) | Standart Toplayıcı (ek devre yok) |
| **Taşma Kuralı** | $C_{\text{out}} = 1$ | Büyüklük taşması | $C_{\text{in}} \oplus C_{\text{out}} = 1$ | $C_{\text{in}} \oplus C_{\text{out}} = 1$ |

\`\`\`c
#include <stdio.h>
#include <math.h>
#include <stdint.h>
#include <string.h>

int main(void) {
    float f = -13.625f;
    uint32_t ham_bitler;
    memcpy(&ham_bitler, &f, sizeof(f));
    printf("IEEE 754 Hex: 0x%08X\\n", ham_bitler); // 0xC15A0000

    double a = 0.1 + 0.2;
    printf("Dogrudan esitlik: %d\\n", a == 0.3);             // 0 (Yanlis!)
    printf("Toleransli kontrol: %d\\n", fabs(a - 0.3) < 1e-9); // 1 (Dogru)
    return 0;
}
\`\`\`

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: Carry-out ile Overflow'u Karıştırmak.** İki negatif sayıyı (\`11111111 + 11111111 = -1 + -1 = -2\`) ikiye tümleyende topladığınızda dışarı \`1\` eldesi çıkar ($C_{\text{out}} = 1$), ancak sonuç olan \`11111110\` ($-2$) tamamen doğrudur ve **taşma yoktur** ($C_{\text{in}} = 1, C_{\text{out}} = 1 \implies 1 \oplus 1 = 0$).

> **Hata 2: IEEE 754 Normalizasyonunda Gizli Biti Unutmak.** Normal sayılarda ($1 \le E \le 254$) mantis alanına noktanın solundaki \`1\` yazılmaz, geri çözerken de mutlaka \`1 + M\` olarak eklenir. Yalnızca $E = 0$ (denormal) durumda \`0 + M\` ve üs $-126$ kullanılır.

> **Sınav İpucu:** Büyük sayılarla küçük sayıları kayan noktalı toplarken ($10^9 + 10^{-3}$) küçük sayı mantisin 23 bitlik penceresinden düşüp tamamen yutulabilir (**absorption**). Bu nedenle bilimsel hesaplamalarda küçük sayılar önce kendi aralarında toplanır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $-53_{10}$ ve $-84_{10}$ sayılarını 8-bit ikiye tümleyen gösteriminde toplayınız. İşlem sonucunda taşma (overflow) oluşur mu? Nedenini $C_{\text{in}}$ ve $C_{\text{out}}$ ya da işaret kuralıyla açıklayınız.
2. 32-bit IEEE 754 gösteriminde \`0xC0B00000\` onaltılı kodunun karşılık geldiği ondalık değer nedir?
3. $19.375_{10}$ sayısını önce ikili tabana, ardından 32-bit IEEE 754 onaltılı koda çeviriniz.

**Kısa Cevap Anahtarı:**
1. $-53 = 1100\,1011_2$, $-84 = 1010\,1100_2$. Toplam: \`(1) 0111 0111\` ($+119$). İki negatif sayıdan pozitif sonuç çıktığı için ($-137 < -128$) **taşma vardır** ($C_{\text{in}} = 0, C_{\text{out}} = 1$).
2. $S=1$, $E=10000001_2 = 129 \implies$ üs $129-127=2$, $M=011_2$. Değer: $-(1.011_2) \times 2^2 = -101.1_2 = \mathbf{-5.5}$.
3. $19.375_{10} = 10011.011_2 = 1.0011011_2 \times 2^4$. $S=0, E=131=10000011_2$. Kod: **\`0x419B0000\`**.`,
  },
  {
    id: "bil101-t3",
    courseId: "bil101",
    order: 2,
    title: "Bilgisayar Donanım Bileşenleri, Görevleri ve Sistem Veriyolları",
    summary:
      "CPU (ALU, CU, yazmaçlar), anakart ve sistem veriyolları (Adres/Veri/Kontrol), birincil bellekler (RAM, SRAM Cache, ROM/UEFI), ikincil depolama (NVMe SSD, HDD), GPU, PSU ve kesme/DMA mekanizması.",
    estimatedMinutes: 45,
    difficulty: "kolay",
    tags: ["Donanım", "CPU", "RAM", "Anakart", "Veriyolu", "SSD", "GPU"],
    sources: [
      {
        id: "s-101-5",
        title: "OMÜ BİL101 Bilgisayar Donanımı ve Veriyolları Ders Notu",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
        year: 2025,
      },
      {
        id: "s-101-6",
        title: "Computer Organization and Design (6th Ed.)",
        author: "David A. Patterson & John L. Hennessy",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\text{Maks. Adreslenebilir Bellek} = 2^{W_{\text{adres}}} \text{ (byte-adreslenebilir sistemde byte)}`,
      String.raw`\text{Veriyolu Bant Genişliği} = \frac{W_{\text{veri}}}{8} \times f_{\text{aktarım}}`,
      String.raw`\text{İşlemci Verimi (Komut/sn)} = f_{\text{saat}} \times \text{IPC} \times N_{\text{çekirdek}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bir bilgisayar kasasının içinde silisyum işlemciden kapasitörlü RAM'e, flash SSD'den güç kaynağına kadar farklı teknolojiler bir arada bulunur; çünkü **fiziksel dünyada tek bir bileşen hız, kapasite, kalıcılık ve paralelliği aynı anda sunamaz.**

Her parça belirli bir darboğazı çözer:
1. **Hız vs Kapasite:** CPU yazmaçları nanosaniye altında çalışır ama sadece birkaç KB tutar; GB'larca aktif veri için **DRAM (RAM)** gerekir.
2. **Hız vs Kalıcılık:** RAM/önbellekler **uçucudur (volatile)**; kalıcı veri için **SSD/HDD**, ilk açılış kodu için **ROM/UEFI Flash** zorunludur.
3. **Seri vs Paralel:** CPU çekirdeği dallanmalı seri mantık için, binlerce küçük çekirdekli **GPU** ise piksel/matris paralelliği için tasarlanır.
4. **Bağlantı ve Güç:** Senkron iletişim **Anakart/Veriyolları**, kararlı DC besleme **PSU** ile sağlanır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Merkezi İşlem Birimi (CPU): ALU, CU, Yazmaçlar, Saat ve IPC
- **ALU:** Aritmetik ve mantıksal (\`AND\`, \`OR\`, \`XOR\`) işlemleri yürütür; durum bayraklarını (\`Z\`, \`N\`, \`C\`, \`V\`) günceller.
- **CU (Kontrol Birimi):** \`IR\` içindeki komutu çözer, yazmaç ve bellek sinyallerini zamanlar.
- **Yazmaçlar:** CPU içi en hızlı hücrelerdir (\`PC\`, \`IR\`, \`MAR\`, \`MDR\`, \`SP\` ve genel amaçlılar).

**Saat Frekansı (GHz) vs IPC:** $4\text{ GHz}$ saniyede $4 \times 10^9$ çevrim demektir; ancak gerçek hız yalnızca GHz'e değil çevrim başına tamamlanan komut sayısına (**IPC**), önbelleğe ve çekirdek sayısına bağlıdır.

### Anakart, Yonga Seti ve Sistem Veriyolları
Anakart bileşenleri birbirine bağlayan PCB kartıdır; **Sistem Veriyolu** üç gruptur:
- **Adres Yolu:** **Tek yönlüdür** (CPU $\to$ Bellek/G-Ç). Genişliği $W$ bit ise byte-adreslenebilir sınır:
  $$M_{\text{maks}} = 2^W \text{ byte}$$
- **Veri Yolu:** **Çift yönlüdür** (CPU $\leftrightarrow$ Bellek/G-Ç). Veriyi taşır; genişliği (ör. 64 bit) bant genişliğini belirler.
- **Kontrol Yolu:** \`MEM_READ\`, \`MEM_WRITE\`, \`CLOCK\`, \`IRQ\` ve \`BUS_REQ/GRANT\` sinyallerini taşır.

Modern sistemlerde bellek denetleyicisi ve hızlı **PCIe** hatları CPU içindedir; **Yonga Seti (PCH)** ise USB, SATA, ses, ağ ve UEFI'yi yönetir.

### Birincil Bellekler: RAM (DRAM), Önbellek (SRAM) ve ROM / UEFI Flash
- **RAM (DRAM):** Her biti 1 transistör + 1 kapasitörle saklar. Kapasitör yükünü kaybettiği için milisaniyede bir tazelenir (**Dynamic**); güç kesilince silinir (**uçucu**).
- **Önbellek (SRAM Cache):** 6 transistörlü flip-flop yapısıdır; tazeleme gerektirmez, çok hızlıdır (L1/L2/L3) ancak maliyeti yüksektir.
- **ROM / UEFI Flash:** Kalıcı (**non-volatile**) bellektir. Bilgisayar açıldığında RAM boş olduğundan CPU ilk komutları UEFI Flash'tan okur, **POST** donanım testini yapar ve önyükleyiciyi (Bootloader) diskten RAM'e yükler.

### İkincil Depolama: HDD vs SATA SSD vs NVMe SSD
- **HDD:** Dönen manyetik plakalar (5400–7200 RPM) ve mekanik okuma/yazma kafası kullanır; kafa hareketi nedeniyle erişim süresi $5\text{–}10\text{ ms}$ mertebesindedir.
- **SATA SSD:** Hareketli parçası olmayan NAND Flash yongalardır, ancak SATA/AHCI arayüzünün tek kuyruklu yapısı hızı ~600 MB/s ile sınırlar.
- **NVMe SSD:** Doğrudan PCIe hatlarına bağlanır, on binlerce paralel I/O kuyruğu sunar ve mikrosaniye gecikmeyle $3.5\text{–}14\text{ GB/s}$ hızlara ulaşır.

### GPU, PSU, G/Ç Denetleyicileri, Kesmeler ve DMA
- **GPU:** CPU az sayıda güçlü çekirdekle seri/dallanmalı işleri çözerken, GPU binlerce küçük **SIMD/SIMT** çekirdeği ve kendi yüksek bant genişlikli **VRAM**'i ile piksel işleme ve matris/tensör hesaplarını paralel yürütür.
- **PSU (Güç Kaynağı):** Şebeke 220V AC voltajını donanım rayları için kararlı $+12\text{V}$, $+5\text{V}$ ve $+3.3\text{V}$ DC akıma dönüştürür.
- **Kesmeler (Interrupts) ve DMA:** CPU'nun sürekli aygıt yoklaması (**Polling**) yerine aygıt hazır olduğunda Kontrol Yolundan \`IRQ\` sinyali göndermesi kesme mekanizmasıdır. Büyük veri aktarımlarında ise **DMA (Direct Memory Access)** denetleyicisi veriyolunu devralıp veriyi CPU'yu meşgul etmeden doğrudan disk/ağ kartından RAM'e yazar ve bitince tek kesme gönderir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): Adres Yolu ve Veri Yolu Bant Genişliği Hesabı
**A)** Byte-adreslenebilir bir sistemde **32-bit** adres yolu ile **36-bit** adres yolu arasındaki maksimum RAM farkı:
- 32-bit: $2^{32}\text{ byte} = 4\text{ GiB}$.
- 36-bit: $2^{36}\text{ byte} = 64\text{ GiB}$ ($2^4 = \mathbf{16\text{ kat}}$ artış).

**B)** **64-bit** genişliğinde, $3200\text{ MT/s}$ hızında tek kanallı DDR4 veri yolunun tepe bant genişliği:
- Aktarım başına byte: $64 / 8 = 8\text{ byte}$.
- Bant genişliği: $8\text{ byte} \times 3.2 \times 10^9\text{/sn} = \mathbf{25.6\text{ GB/s}}$ (Dual-Channel 128-bit ile **51.2 GB/s**).

### Örnek 2 (Sistem Akışı): Program Simgesine Çift Tıklama Adımları
1. **G/Ç Kesmesi:** Fare tıklaması USB denetleyicisi üzerinden \`IRQ\` üretir; işletim sistemi tıklamayı işler.
2. **SSD $\to$ DMA $\to$ RAM:** İşletim sistemi program dosyasını NVMe SSD'den ister; **DMA** veriyi CPU'yu kilitlemeden PCIe üzerinden **RAM**'e aktarır.
3. **Cache $\to$ CPU:** Komutlar **L3 $\to$ L2 $\to$ L1-I** önbelleklerine çekilir; CPU Fetch-Decode-Execute döngüsünü işletir.
4. **GPU $\to$ Ekran:** Çizim komutları ve dokular PCIe ile GPU **VRAM**'ine aktarılır; GPU çekirdekleri pikselleri hesaplayıp ekrana gönderir.

### Örnek 3 (Mühendislik Kararı): Darboğaza Göre Donanım Yükseltme
- **8 GB RAM + NVMe SSD sistemde çoklu sekme/IDE açılınca disk %100 kilitleniyor:** RAM dolup SSD takas alanı (**Swap**) olarak kullanılmaktadır $\implies$ **RAM artırımı (16/32 GB)** gerekir.
- **64 GB RAM + 16 çekirdek CPU'da yapay zeka matris eğitimi çok yavaş:** Darboğaz paralel kayan nokta matris çarpımıdır $\implies$ **Yüksek VRAM'li GPU** gerekir.
- **32 GB RAM'li eski sistemde açılış 90 sn ve derleme dosya taraması yavaş:** Mekanik kafa gecikmesi darboğazıdır $\implies$ **HDD yerine NVMe SSD** gerekir.

## 4. Karşılaştırma Tablosu ve Uygulama

### Donanım Bileşenlerinin Özeti

| Bileşen | Fiziksel Teknoloji | Uçucu mu? | Temel Görevi |
| :--- | :--- | :--- | :--- |
| **CPU (ALU, CU, Yazmaç)** | Silikon CMOS mantık + Flip-Flop | Evet | Komut getirme/çözme, aritmetik ve mantık yürütme |
| **Önbellek (L1/L2/L3)** | 6-Transistörlü SRAM | Evet | CPU-RAM hız açığını kapatan ultra hızlı tampon |
| **Ana Bellek (RAM)** | 1T1C Kapasitörlü DRAM | Evet | Çalışan işletim sistemi ve aktif program verileri |
| **ROM / UEFI Flash** | NOR/NAND Kalıcı Flash | Hayır | Açılış donanım testi (POST) ve önyükleyici |
| **NVMe / SATA SSD** | NAND Flash yongalar | Hayır | Hızlı kalıcı sistem ve dosya depolama |
| **Mekanik HDD** | Dönen manyetik disk plakaları | Hayır | Yüksek kapasiteli, düşük maliyetli arşiv |
| **GPU** | Binlerce SIMD/SIMT çekirdek + VRAM | Evet | Grafik, paralel matris ve yapay zeka hesaplama |
| **Anakart ve Veriyolları** | Çok katmanlı PCB (Adres/Veri/Kontrol) | — | Bileşenler arası adres, veri ve kontrol iletimi |
| **PSU (Güç Kaynağı)** | Anahtarlamalı güç dönüştürücü | — | AC şebeke elektriğini +12V, +5V, +3.3V DC'ye çevirme |

### Uçucu (Volatile) vs Kalıcı (Non-Volatile) Bellek Karşılaştırması

| Özellik | Uçucu Bellek (SRAM, DRAM, VRAM) | Kalıcı Depolama (UEFI Flash, SSD, HDD) |
| :--- | :--- | :--- |
| **Güç Kesilince** | Veri anında silinir | Veri kalıcı olarak korunur |
| **Tipik Gecikme** | Nanosaniye ($0.5\text{–}90\text{ ns}$) | Mikrosaniye – Milisaniye ($50\text{ µs} - 10\text{ ms}$) |
| **CPU Doğrudan Erişimi** | Evet (komut/veri doğrudan okunur) | Hayır (önce DMA ile RAM'e yüklenmelidir) |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: RAM Kapasitesi ile SSD Alanını Karıştırmak.** "1 TB SSD'im var ama bellek yetersiz hatası alıyorum" yanılgısı yanlıştır. CPU komutları doğrudan SSD'den çalıştıramaz; aktif programlar **RAM**'de yaşar.

> **Hata 2: Tek Başına GHz Değerini Hız Sanmak.** Yüksek saat hızı bellek beklemesi (stall) varsa tek başına hız sağlamaz; **IPC**, önbellek boyutu ve çekirdek mimarisi birlikte değerlendirilmelidir.

> **Sınav İpucu: Veriyolu Yönleri.** **Adres Yolu** tek yönlüdür (CPU $\to$ Bellek), **Veri Yolu** ise çift yönlüdür (okuma/yazma). Byte-adreslenebilir $W$-bit adres yolu $2^W$ byte adresler.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Byte-adreslenebilir **28-bit** adres yolu ve **32-bit** veri yolu bulunan bir sistem en fazla kaç MiB RAM adresleyebilir ve tek çevrimde kaç byte veri taşır?
2. Ağ kartı 500 MB veriyi RAM'e yazarken neden **Polling** yerine **DMA + Kesme** kullanır?
3. Açılışta çalışan POST/Bootloader kodu neden RAM yerine anakarttaki Flash/ROM yongasında tutulur?

**Kısa Cevap Anahtarı:**
1. $2^{28}\text{ byte} = \mathbf{256\text{ MiB}}$ RAM; tek aktarımda $32/8 = \mathbf{4\text{ byte}}$ veri.
2. Polling CPU'yu meşgul eder; DMA veriyi doğrudan RAM'e aktarır ve bitince tek kesme göndererek CPU zamanını korur.
3. RAM uçucu olduğundan açılışta boştur; kalıcı ROM/UEFI Flash güç kesilse de başlangıç kodunu saklar.`,
  },
  {
    id: "bil101-t2",
    courseId: "bil101",
    order: 3,
    title: "Von Neumann Mimarisi, Komut Döngüsü ve Bellek Hiyerarşisi",
    summary:
      "Saklı program konsepti, CPU yazmaçları (PC, IR, MAR, MDR, AC), Fetch-Decode-Execute çevriminin adım adım izlenmesi ve Bellek Hiyerarşisi.",
    estimatedMinutes: 40,
    difficulty: "kolay",
    tags: ["Von Neumann", "CPU", "Fetch-Decode-Execute", "Harvard"],
    sources: [
      {
        id: "s-101-3",
        title: "OMÜ BİL101 Bilgisayar Organizasyonuna Giriş",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
      {
        id: "s-101-4",
        title: "Computer Science: An Overview Ch. 2",
        author: "Brookshear & Brylow",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\text{AMAT} = T_{\text{hit}} + \text{Miss Rate} \times \text{Miss Penalty}`,
      String.raw`\text{CPU Zamanı} = \text{Komut Sayısı} \times \text{CPI} \times T_{\text{saat}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

İlk elektronik bilgisayarlardan ENIAC'ı yeni bir problemi çözecek hale getirmek için mühendislerin günlerce fiziksel kabloları ve anahtarları yeniden bağlaması gerekiyordu; çünkü program donanımın kendi bağlantılarında sabitlenmişti. 1945'te John von Neumann ve ekibinin EDVAC raporuyla yaygınlaştırdığı **Saklı Program (Stored-Program) Mimarisi** bu paradigmayı kökten değiştirdi: **Komutlar da tıpkı sayılar ve metinler gibi ikili veri olarak aynı ana bellekte (RAM) tutulabilir.** Böylece donanıma hiç dokunmadan yalnızca bellekteki bitleri değiştirerek aynı makineyi hem bir derleyiciye hem bir oyun motoruna dönüştürmek mümkün hale geldi.

Ancak bu mimari beraberinde fiziksel bir ikilem getirdi: İşlemci (CPU) nanosaniyenin altında işlem yapabilirken, ana belleğe (DRAM) gidip veri getirmek onlarca nanosaniye sürer. Üstelik komut ve veri aynı veriyolunu (bus) paylaştığında işlemci zamanının büyük kısmını bekleyerek geçirir (**Von Neumann Darboğazı**). Bu açığı kapatmak için bilgisayar mühendisleri mutfak benzetmesine benzer bir **Bellek Hiyerarşisi** kurar: Yazmaçlar aşçının elleri (en hızlı ama çok küçük), önbellekler tezgah (L1/L2/L3), RAM kiler ve SSD ise depodur.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Von Neumann Bileşenleri ve Özel CPU Yazmaçları
Bir Von Neumann makinesi beş temel birimden oluşur: Kontrol Birimi (CU), Aritmetik Mantık Birimi (ALU), Ana Bellek, Giriş/Çıkış (I/O) ve bunları birbirine bağlayan Sistem Veriyolu (Adres, Veri ve Kontrol yolları). CPU içindeki kritik yazmaçlar (registers) şunlardır:
- **PC (Program Counter / Komut Sayacı):** Bellekte sıradaki yürütülecek komutun adresini tutar.
- **MAR (Memory Address Register):** CPU'nun okuma/yazma yapacağı bellek adresini adres yoluna koyar.
- **MDR / MBR (Memory Data/Buffer Register):** Bellekten gelen veya belleğe yazılacak veriyi geçici olarak tutar.
- **IR (Instruction Register):** Bellekten getirilen ve o anda çözümlenen komutun ikili kodunu saklar.
- **AC (Accumulator) / Genel Amaçlı Yazmaçlar:** ALU'nun işlediği verileri ve ara sonuçları tutar.
- **SR / Flags (Durum Yazmacı):** Sıfır (Z), Negatif (N), Elde (C) ve Taşma (V) bayraklarını saklar; koşullu dallanmalar bu bayraklara bakar.

### Fetch – Decode – Execute Döngüsü (RTL Gösterimi)
İşlemci güç aldığı sürece şu üç fazlı döngüyü kesintisiz çalıştırır (her komutun 4 byte olduğu varsayımıyla):
1. **Fetch (Getir):** Sıradaki komutu bellekten çeker ve \`PC\`'yi bir sonraki komuta ilerletir:
   $$\text{MAR} \leftarrow \text{PC}, \quad \text{MDR} \leftarrow \text{Memory}[\text{MAR}], \quad \text{IR} \leftarrow \text{MDR}, \quad \text{PC} \leftarrow \text{PC} + 4$$
2. **Decode (Çöz):** Kontrol Birimi \`IR\` içindeki **Opcode** (işlem kodu) ve **Operand** (adres/yazmaç) bitlerini ayırarak hangi devrelerin tetikleneceğine karar verir.
3. **Execute (Yürüt):** İşlem gerçekleştirilir (ALU hesaplaması, bellekten veri okuma/yazma veya koşullu atlama durumunda \`PC\`'nin değiştirilmesi).

### Bellek Hiyerarşisi, Yerellik İlkesi ve AMAT
Önbelleklerin (Cache) küçük boyutlarına rağmen %90'ın üzerinde isabet (hit) oranına ulaşabilmesi **Yerellik İlkesine (Principle of Locality)** dayanır:
- **Zamansal Yerellik (Temporal Locality):** Yakın zamanda erişilen bir veri veya komuta (örneğin döngü sayacı) kısa süre içinde tekrar erişilmesi olasıdır.
- **Uzamsal Yerellik (Spatial Locality):** Erişilen bir bellek adresinin hemen yanındaki adreslere (örneğin dizi elemanları \`arr[0], arr[1], arr[2]\`) yakında erişilmesi olasıdır.

Bellek sisteminin ortalama erişim süresi **AMAT (Average Memory Access Time)** formülüyle ölçülür:

$$\text{AMAT} = T_{\text{hit}} + \text{Miss Rate} \times \text{Miss Penalty}$$

Çok katmanlı önbellekte (L1 $\to$ L2 $\to$ RAM) Miss Penalty, alt katmanın kendi AMAT değerine eşittir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): Fetch–Decode–Execute Döngüsünün İzlenmesi
Başlangıçta $\text{PC} = \texttt{0x100}$, $\text{Memory}[\texttt{0x200}] = 15$, $\text{Memory}[\texttt{0x204}] = 27$ olsun. Bellekte ardışık şu komutlar bulunsun:
- \`0x100\`: \`LOAD 0x200\` (adresteki veriyi AC'ye yükle)
- \`0x104\`: \`ADD 0x204\` (adresteki veriyi AC'ye ekle)
- \`0x108\`: \`STORE 0x208\` (AC değerini adrese yaz)

| Çevrim ve Faz | Gerçekleşen Mikro-İşlem | PC | IR | MAR | MDR | AC |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Başlangıç** | — | \`0x100\` | \`-\` | \`-\` | \`-\` | \`0\` |
| **1. Fetch** | \`IR <- Mem[0x100]\`, \`PC += 4\` | \`0x104\` | \`LOAD 0x200\` | \`0x100\` | \`LOAD 0x200\` | \`0\` |
| **1. Decode** | CU \`LOAD\` ve \`0x200\` çözer | \`0x104\` | \`LOAD 0x200\` | \`0x100\` | \`LOAD 0x200\` | \`0\` |
| **1. Execute** | \`AC <- Mem[0x200]\` | \`0x104\` | \`LOAD 0x200\` | \`0x200\` | \`15\` | **\`15\`** |
| **2. Fetch** | \`IR <- Mem[0x104]\`, \`PC += 4\` | \`0x108\` | \`ADD 0x204\` | \`0x104\` | \`ADD 0x204\` | \`15\` |
| **2. Decode** | CU \`ADD\` ve \`0x204\` çözer | \`0x108\` | \`ADD 0x204\` | \`0x104\` | \`ADD 0x204\` | \`15\` |
| **2. Execute** | \`AC <- AC + Mem[0x204]\` | \`0x108\` | \`ADD 0x204\` | \`0x204\` | \`27\` | **\`42\`** |
| **3. Fetch** | \`IR <- Mem[0x108]\`, \`PC += 4\` | \`0x10C\` | \`STORE 0x208\` | \`0x108\` | \`STORE 0x208\` | \`42\` |
| **3. Execute** | \`Mem[0x208] <- AC\` (42) | \`0x10C\` | \`STORE 0x208\` | \`0x208\` | \`42\` | \`42\` |

### Örnek 2 (Dallanma / Döngü İzleme): Koşullu Atlama \`PC\`'yi Nasıl Değiştirir?
Bir \`while\` döngüsünün makine kodunda \`0x300: SUB 0x400\`, \`0x304: JZ 0x310\` (Zero bayrağı 1 ise \`0x310\`'a atla), \`0x308: JMP 0x300\` komutları yer alsın.
- \`SUB 0x400\` sonucu $0$ çıkarsa ALU durum yazmacındaki **Zero (Z) bayrağını \`1\`** yapar.
- \`0x304\` komutunun **Fetch** adımında \`PC\` otomatik olarak \`0x308\` değerini alır (atlama olmazsa çalışacak komut).
- Ancak **Execute** adımında CU \`Z == 1\` olduğunu görür ve \`PC <- 0x310\` yazar; böylece bir sonraki Fetch \`0x308\` yerine \`0x310\` adresinden devam ederek döngüden çıkar.

### Örnek 3 (İleri / Sınav Tipi): Çok Katmanlı Önbellekte AMAT Hesabı
Bir sistemde L1 önbellek erişim süresi $1\text{ ns}$ (isabet oranı %94), L2 önbellek erişim süresi $8\text{ ns}$ (L1'de bulunamayan isteklerin %80'ini karşılıyor) ve RAM erişim süresi $90\text{ ns}$ olsun. Ortalama bellek erişim süresini (AMAT) hesaplayalım:
1. L1 kaçırma oranı: $\text{MR}_{L1} = 1 - 0.94 = 0.06$.
2. L2 kaçırma oranı (yerel): $\text{MR}_{L2} = 1 - 0.80 = 0.20$.
3. L2 seviyesinin ortalama süresi (L1'in Miss Penalty'si):
   $$\text{AMAT}_{L2} = T_{L2} + \text{MR}_{L2} \times T_{\text{RAM}} = 8 + 0.20 \times 90 = 8 + 18 = 26\text{ ns}$$
4. Toplam sistem AMAT değeri:
   $$\text{AMAT} = T_{L1} + \text{MR}_{L1} \times \text{AMAT}_{L2} = 1 + 0.06 \times 26 = 1 + 1.56 = \mathbf{2.56\text{ ns}}$$
Önbellek olmasaydı her erişim $90\text{ ns}$ sürecekti; hiyerarşi ortalama erişimi yaklaşık **35 kat** hızlandırmıştır.

## 4. Karşılaştırma Tablosu ve Uygulama

### İşlemci Mimarilerinin Karşılaştırılması

| Özellik | Saf Von Neumann | Saf Harvard | Modifiye Harvard (Modern CPU) |
| :--- | :--- | :--- | :--- |
| **Bellek Düzeni** | Tek bellek, tek veriyolu | Fiziksel olarak ayrı komut ve veri belleği | Tek RAM + çekirdek içi ayrı L1-I ve L1-D önbellek |
| **Darboğaz** | Komut getirme ve veri erişimi çakışır | Aynı çevrimde hem komut hem veri çekilir | Önbellek isabetinde paralel erişim sağlar |
| **Esneklik** | Yüksek (derleyici çıktılarını RAM'e yazar) | Düşük (komut belleği genelde salt okunur) | Yüksek (RAM'den derlenen kod L1-I'ya yüklenir) |
| **Kullanım Alanı** | Erken dönem bilgisayarlar, basit CPU'lar | Mikrodenetleyiciler (AVR, PIC), DSP'ler | x86-64, ARM Cortex-A (masaüstü ve mobil) |

### Bellek Hiyerarşisi Özeti

| Katman | Tipik Boyut | Gecikme | Teknoloji | Yönetim |
| :--- | :--- | :--- | :--- | :--- |
| CPU Yazmaçları | ~1–4 KB | $< 1\text{ ns}$ (1 çevrim) | Flip-Flop | Derleyici |
| L1 / L2 / L3 Önbellek | 64 KB – 64 MB | $1\text{–}15\text{ ns}$ | SRAM | Donanım (Cache Controller) |
| Ana Bellek (RAM) | 8 – 128 GB | $50\text{–}100\text{ ns}$ | DRAM | İşletim Sistemi (MMU) |
| Kalıcı Depolama | 512 GB – 8 TB | $50\text{ µs} - 5\text{ ms}$ | NVMe SSD / HDD | İşletim Sistemi (Dosya Sistemi) |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: \`PC\` Artışını Execute Sonrasında Sanmak.** \`PC\`, komut henüz **Fetch** edilirken artırılır (\`PC <- PC + 4\`). Bunun kritik sonucu şudur: Execute aşamasında bir altprogram çağrısı (\`CALL\`) yapıldığında dönüş adresi olarak kaydedilen \`PC\` değeri zaten bir sonraki komutu gösterir.

> **Hata 2: MAR ve MDR Görevlerini Karıştırmak.** \`MAR\` (*Address*) yalnızca bellekteki **konumu/adresi** tutar ve tek yönlüdür (CPU'dan belleğe). \`MDR\` (*Data*) ise o adresteki **içeriği** taşır ve çift yönlüdür (hem okuma hem yazma).

> **Sınav İpucu:** Bir C programında \`N x N\` boyutlu matrisi satır yerine sütun öncelikli gezdiğinizde işlemci sayısı değişmese bile çalışma süresinin katlanarak artmasının nedeni **uzamsal yerelliğin (spatial locality)** bozulup L1 önbellek kaçırma oranının sıçramasıdır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Bir komut \`0x400\` adresinden çekilip yürütüldükten sonra (\`JMP\` içermeyen 4 byte'lık bir \`ADD\` komutu), bir sonraki Fetch başlamadan hemen önce \`PC\` ve \`IR\` yazmaçlarının durumu nedir?
2. Bir sistemde yalnızca L1 önbellek ($T_{\text{hit}} = 2\text{ ns}$, isabet oranı %90) ve RAM ($T_{\text{RAM}} = 100\text{ ns}$) varsa sistemin AMAT değeri kaç nanosaniyedir?
3. Modern x86/ARM işlemcilerin saf Harvard yerine **Modifiye Harvard** mimarisini tercih etmesinin temel sebebi nedir?

**Kısa Cevap Anahtarı:**
1. \`PC = 0x404\` (Fetch aşamasında 4 arttı), \`IR\` ise hala \`0x400\` adresinden çekilen \`ADD\` komutunu tutmaktadır.
2. $\text{Miss Rate} = 1 - 0.90 = 0.10 \implies \text{AMAT} = 2 + 0.10 \times 100 = \mathbf{12\text{ ns}}$.
3. Hem L1-I/L1-D önbelleklerini ayırarak komut ve veri çakışmasını (Von Neumann darboğazını) önlemek hem de RAM'i ortak tutarak dinamik program yükleme/derleme esnekliğini korumaktır.`,
  },
  {
    id: "bil101-t4",
    courseId: "bil101",
    order: 4,
    title: "Dallanma (Branching), Makine Komutları ve Programın Bellek Kullanımı",
    summary:
      "Koşullu ve koşulsuz dallanma komutları (JMP, JZ, BEQ, BNE), PC-relative adresleme, Text/Data/Heap/Stack program bellek yerleşimi, CALL/RET dönüş adresi yönetimi ve Branch Misprediction maliyeti.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Branching", "Dallanma", "Bellek Kullanımı", "Stack", "Heap", "Program Counter"],
    sources: [
      {
        id: "s-101-7",
        title: "OMÜ BİL101 Makine Dili, Dallanma ve Bellek Yerleşimi Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
        year: 2025,
      },
      {
        id: "s-101-8",
        title: "Computer Systems: A Programmer's Perspective (3rd Ed.)",
        author: "Randal E. Bryant & David R. O'Hallaron",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\text{Hedef Adres} = (\text{PC}_{\text{komut}} + 4) + \text{Offset} \times 4`,
      String.raw`\text{Dallanma Cezası (CPI)} = f_{\text{branch}} \times p_{\text{mispredict}} \times N_{\text{flush}}`,
      String.raw`\text{Etkin CPI} = \text{CPI}_{\text{temel}} + \text{Dallanma Cezası}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Gerçek programlar yemek tarifi gibi düz bir çizgide akmaz. Bir parola kontrolünde farklı yola sapmak (\`if-else\`), binlerce veriyi tekrarlamak (\`for\`/\`while\`) veya bir fonksiyonu çağırıp kaldığı yere dönmek (\`CALL\`/\`RET\`) gerekir. Oysa işlemci normalde \`PC\` yazmacını her seferinde 4 byte artırarak bellekte sırayla ilerler. Akışın bu doğrusal sırayı kırıp başka bir bellek adresine sıçramasını sağlayan mekanizmaya **Dallanma (Branching)** denir.

Aynı anda çalışan bir program (süreç / process), RAM içinde rastgele durmaz: makine komutları, global değişkenler, \`malloc\` ile ayrılan dinamik diziler ve fonksiyonların yerel değişkenleri ayrı bellek bölgelerinde (**Text**, **Data/BSS**, **Heap**, **Stack**) tutulur. Dallanmayı ve süreç bellek yerleşimini bilmek; döngüleri, **Stack Overflow** hatalarını, bellek sızıntılarını ve işlemci boru hattı (pipeline) duraksamalarını anlamak için şarttır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Dallanma (Branching) ve Durum Bayrakları
Sıralı yürütmede $\text{PC} \leftarrow \text{PC} + 4$ işler. Dallanma komutları ise Execute aşamasında \`PC\`'yi değiştirir:
- **Koşulsuz Dallanma (\`JMP\`, \`B\`):** Şarta bakmadan \`PC\`'yi hedef adrese atar (\`else\` bloğunu atlamak veya döngü başına dönmek için).
- **Koşullu Dallanma (\`JZ\`/\`JE\`, \`JNZ\`/\`JNE\`, \`BEQ\`, \`BNE\`, \`BLT\`):**
  1. *Bayrak Tabanlı (x86/ARM):* Önceki \`CMP a, b\` ($a - b$) veya \`SUB\` komutu ALU'nun durum bayraklarını günceller: **Z** (Zero), **N** (Negative), **C** (Carry), **V** (Overflow). Ardından \`JZ\` yalnızca \`Z == 1\` ise, \`JNZ\` yalnızca \`Z == 0\` ise atlar (**Taken**); aksi halde sıradaki komuta geçilir (**Not Taken**).
  2. *Yazmaç Karşılaştırmalı (RISC-V/MIPS):* İki yazmacı doğrudan kıyaslayıp atlar (\`BEQ R1, R2, hedef\`).

Derleyici \`if (cond) A; else B;\` yapısını makine koduna çevirirken ters koşulu test edip \`else\`'e atlar, \`A\`'nın sonuna da \`B\`'yi atlayan koşulsuz \`JMP\` koyar.

### PC-Relative Branching (Göreli Dallanma Adreslemesi)
32-bit bir makine komutu içine tam 32/64-bit mutlak adres sığmaz ve program RAM'de farklı adreslere yüklenebilir. Bu yüzden Fetch aşamasında zaten güncellenmiş olan $\text{PC}_{\text{komut}} + 4$ değeri referans alınarak işaretli bir kaydırma (**Offset**) kullanılır:

$$\text{Hedef Adres} = (\text{PC}_{\text{komut}} + 4) + \text{Offset} \times 4$$

Komutlar 4-byte hizalı olduğundan son 2 adres biti daima \`00\`dır; \`Offset\`'i 4 ile çarpmak aynı bit alanıyla 4 kat uzak menzil sağlar ve kodu konumdan bağımsız (**Position-Independent Code**) kılar.

### Programın Bellek Kullanımı (Süreç Sanal Bellek Yerleşimi)
İşletim sistemi her sürece düşük adresten yüksek adrese doğru dört ana bölge ayırır:
1. **Text (Code) Segmenti:** Makine komutlarını ve dallanma hedeflerini tutar. Güvenlik için **Salt Okunur ve Çalıştırılabilir**dir; kodun üzerine yazılmasını engeller.
2. **Data ve BSS Segmentleri:** Global ve \`static\` değişkenler program boyunca burada yaşar. İlk değerli olanlar (\`int n = 10;\`) **Data**'da, sıfırlanmış/ilk değer verilmemişler (\`int arr[50];\`) **BSS**'de yer alır.
3. **Heap:** \`malloc\` / \`new\` ile çalışma anında ayrılan dinamik bloklardır; **düşük adresten yüksek adrese büyür**. Serbest bırakılmazsa **Memory Leak** oluşur.
4. **Stack (Yığıt):** \`CALL\` ile çağrılan her fonksiyon için açılan **Stack Frame**'leri (parametreler, yerel değişkenler, korunmuş yazmaçlar ve **Return Address**) LIFO düzeninde tutar; **yüksek adresten düşük adrese büyür** (\`SP\` azalır). Sonsuz özyineleme sınırı aşarsa **Stack Overflow** oluşur.

### Dallanma Maliyeti, Pipeline ve Önbellek Etkisi
Modern CPU'lar **Instruction Pipeline** ile birden fazla komutu aynı anda farklı aşamalarda işler. Koşullu bir dallanmanın sonucu Execute aşamasına kadar belli olmadığından CPU durmamak için **Branch Prediction** yapar: **Statik tahmin** sabit kurallar uygular (geriye atlama = Taken, ileri = Not Taken); **Dinamik tahmin** ise donanım tablosunda (BHT) geçmiş atlamaları izleyerek %95+ doğruluk sağlar.

Yanlış tahminde (**Branch Misprediction**), boru hattına alınmış tüm spekülatif komutlar iptal edilir (**Pipeline Flush**) ve $N_{\text{flush}}$ çevrim ceza ödenir. Ayrıca öngörülemez atlamalar **L1-I Önbelleğinin uzamsal yerelliğini** bozarak komut önbelleği kaçırmalarını artırır.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): \`while\` Döngüsünün Dallanma İzlemesi
\`x = 3, sum = 0\` için \`while (x > 0) { sum += x; x--; }\` makine kodunu izleyelim:
- \`0x100: CMP R1, #0\` | \`0x104: JLE 0x114\` | \`0x108: ADD R2, R2, R1\` | \`0x10C: SUB R1, R1, #1\` | \`0x110: JMP 0x100\` | \`0x114: HALT\`

| Adım | Adres | Komut | R1 (\`x\`) | R2 (\`sum\`) | Bayraklar (\`Z, N\`) | Karar ve Sonraki \`PC\` |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | \`0x100\` | \`CMP R1, #0\` | \`3\` | \`0\` | \`Z=0, N=0\` | Sıralı $\to$ \`0x104\` |
| 2 | \`0x104\` | \`JLE 0x114\` | \`3\` | \`0\` | \`Z=0, N=0\` | $3 > 0$ (Not Taken) $\to$ \`0x108\` |
| 3 | \`0x108–0x10C\` | \`ADD\`, \`SUB\` | \`2\` | \`3\` | \`Z=0, N=0\` | Sıralı $\to$ \`0x110\` |
| 4 | \`0x110\` | \`JMP 0x100\` | \`2\` | \`3\` | — | Taken $\to$ \`0x100\` |
| ... | ... | (x=2, x=1 turları) | \`0\` | \`6\` | — | \`JMP 0x100\` $\to$ \`0x100\` |
| 5 | \`0x100–0x104\` | \`CMP\`, \`JLE 0x114\` | \`0\` | \`6\` | \`Z=1, N=0\` | \`Z==1\` (Taken) $\to$ **\`0x114\`** |

### Örnek 2 (PC-Relative): İleri ve Geriye Atlama Hesabı
- **İleri Atlama:** \`0x200\` adresindeki \`BEQ\` komutunda \`Offset = +5\` ise:
  $\text{PC}_{\text{sonraki}} = \texttt{0x200} + 4 = \texttt{0x204}$. Hedef: $\texttt{0x204} + (5 \times 4) = \texttt{0x204} + \texttt{0x14} = \mathbf{\texttt{0x218}}$.
- **Geriye Döngü:** \`0x420\` adresindeki \`BNE\`, \`0x404\`'e dönmek istiyor:
  $\text{PC}_{\text{sonraki}} = \texttt{0x424}$. Fark: $\texttt{0x404} - \texttt{0x424} = -32\text{ byte}$. \`Offset\`: $-32 / 4 = \mathbf{-8}$ (8-bit ikiye tümleyen: \`11111000\` = **\`0xF8\`**).

### Örnek 3 (Bellek Yerleşimi ve Altprogram): \`CALL\` / \`RET\` İzleme
Bir C programında \`int g_sayac = 10;\` (**Data**), \`int g_buf[50];\` (**BSS**), \`int *p = malloc(64);\` (\`p\` **Stack**'te, 64 byte **Heap**'te) olsun. \`main\` \`0x00401020\` adresinde \`CALL topla\` çalıştırırken \`SP = 0x7FFFFFF0\` ise:
1. **Fetch:** \`PC\` otomatik olarak \`0x00401024\` olur (dönüş adresi \`RA\`).
2. **\`CALL\`:** \`SP\` aşağı iner (\`0x7FFFFFE8\`), \`0x00401024\` **Stack**'e yazılır ve \`PC <- topla\`.
3. **\`topla\` içi:** Yerel değişkenler \`SP\` altındaki yeni Stack çerçevesinde yaşar.
4. **\`RET\`:** Stack tepesindeki \`0x00401024\` çekilip \`PC\`'ye yazılır, \`SP\` \`0x7FFFFFF0\`'a döner.

### Örnek 4 (Performans): Branch Misprediction CPI Hesabı
$\text{CPI}_{\text{temel}} = 1.2$, dallanma oranı $f_{\text{branch}} = 0.20$ ve boru hattı boşaltma cezası $N_{\text{flush}} = 12$ çevrim olsun:
- **Statik Tahmin (%65 doğruluk $\implies p = 0.35$):** $\text{CPI} = 1.2 + (0.20 \times 0.35 \times 12) = \mathbf{2.04}$
- **Dinamik Tahmin (%95 doğruluk $\implies p = 0.05$):** $\text{CPI} = 1.2 + (0.20 \times 0.05 \times 12) = \mathbf{1.32}$ ($1.55\text{ kat}$ daha hızlı).

## 4. Karşılaştırma Tablosu ve Uygulama

### Süreç Sanal Bellek Bölümleri

| Bölüm | Tutulan İçerik | Büyüme Yönü ve Ömür | Erişim İzni |
| :--- | :--- | :--- | :--- |
| **Text (Code)** | Makine komutları ve dallanma hedefleri | Sabit; program süresince kalıcı | Okuma + Çalıştırma |
| **Data / BSS** | İlk değerli (Data) ve sıfırlı (BSS) globaller | Sabit; program süresince kalıcı | Okuma + Yazma |
| **Heap** | \`malloc\` / \`new\` dinamik blokları | Düşükten yükseğe büyür; \`free\` ile biter | Okuma + Yazma |
| **Stack** | Yerel değişkenler, parametreler, dönüş adresi | Yüksekten düşüğe büyür; \`RET\` ile silinir | Okuma + Yazma |

### Temel Dallanma Komutları

| Komut | Koşul / Bayrak | PC ve Stack Etkisi | Kullanım |
| :--- | :--- | :--- | :--- |
| **\`JMP\` / \`B\`** | Koşulsuz | \`PC <- Hedef\` | \`else\` atlama, döngü başı |
| **\`JZ\` / \`BEQ\`** | \`Z == 1\` veya \`R1 == R2\` | Doğruysa \`PC <- Hedef\` | Eşitlik ve sıfır kontrolü |
| **\`JNZ\` / \`BNE\`** | \`Z == 0\` veya \`R1 != R2\` | Doğruysa \`PC <- Hedef\` | Sıfırdan farklı döngü koşulu |
| **\`CALL\` / \`RET\`** | Altprogram çağrı / dönüş | \`CALL\`: \`RA\` Stack'e itilir; \`RET\`: \`PC\`'ye çekilir | Fonksiyon ve özyineleme |

\`\`\`c
#include <stdio.h>
#include <stdlib.h>

int g_init = 42; // Data
int g_uninit;    // BSS

void rec(int d) {
    int yerel = d; // Stack (her cagrida adres azalir)
    if (d > 0) { printf("Stack: %p\n", (void *)&yerel); rec(d - 1); }
}
int main(void) {
    int *dyn = malloc(40); // Heap
    printf("Text:%p Data:%p Heap:%p\n", (void *)main, (void *)&g_init, (void *)dyn);
    rec(2);
    free(dyn);
    return 0;
}
\`\`\`

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: PC-Relative Hesapta \`PC + 4\`'ü Unutmak.** Execute anında \`PC\` çoktan \`PC_komut + 4\` değerindedir; \`Offset\` daima bu adrese göre hesaplanır.

> **Hata 2: Stack ve Heap'i Karıştırmak.** \`Stack\` **yüksekten düşük adrese** büyür ve \`RET\` ile silinir (\`return &yerel;\` tanımsız davranıştır). \`Heap\` **düşükten yükseğe** büyür ve \`free\` edilene kadar yaşar.

> **Sınav İpucu: Text Segmenti ve Branchless Kod.** Yerel değişkenler \`Text\`'te değil \`Stack\`'tedir; \`Text\` salt okunur komutlardır. Öngörülemez dallanmalarda \`CMOV\` ile dallanmasız kod yazmak Pipeline Flush cezasını önler.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. \`0x00400100\` adresindeki 4 byte'lık \`BNE\` komutunda \`Offset = -4\` ise dallanma gerçekleştiğinde \`PC\` ne olur?
2. Bir fonksiyon içindeki \`static int s = 0;\` ile \`int k = 5;\` hangi segmentlerde tutulur?
3. $\text{CPI}_{\text{temel}} = 1.0$, dallanma oranı %25, yanlış tahmin %10 ve flush cezası 10 çevrim ise etkin CPI nedir?

**Kısa Cevap Anahtarı:**
1. $\text{PC}_{\text{sonraki}} = \texttt{0x00400104}$. Hedef: $\texttt{0x00400104} - 16 = \mathbf{\texttt{0x004000F4}}$.
2. \`s\` **BSS** segmentinde kalıcıdır; \`k\` **Stack**'te tutulur ve \`RET\` ile silinir.
3. $\text{CPI}_{\text{etkin}} = 1.0 + (0.25 \times 0.10 \times 10) = \mathbf{1.25}$.`,
  },
];
