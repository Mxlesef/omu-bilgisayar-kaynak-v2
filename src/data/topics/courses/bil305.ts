import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL305_TOPICS: Topic[] = [
  {
    id: "bil305-t1",
    courseId: "bil305",
    order: 1,
    title: "Boru Hattı (Pipelining), Veri/Kontrol Tehlikeleri ve Dallanma Tahmini",
    summary:
      "5 aşamalı MIPS pipeline zamanlama diyagramı, RAW/WAR/WAW bağımlılıkları, Forwarding yolları, Load-Use Stall ve 2-bit dallanma tahmincisi.",
    estimatedMinutes: 50,
    difficulty: "zor",
    tags: ["Pipeline", "Forwarding", "Branch Prediction", "Hazard", "CPI"],
    sources: [
      {
        id: "s-305-1",
        title: "Computer Architecture: A Quantitative Approach (Ch. 3 & App. C)",
        author: "Hennessy & Patterson",
        category: "ders-kitabi",
      },
      {
        id: "s-305-2",
        title: "OMÜ BİL305 Pipeline Ders Notu",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\text{Speedup}_{\text{ideal}} = \frac{T_{\text{tek döngü}}}{T_{\text{pipeline}}} \approx k \quad (\text{k aşama})`,
      String.raw`\text{CPI}_{\text{etkin}} = 1 + \text{Stall Çevrimi / Komut}`,
      String.raw`\text{Speedup}_{\text{gerçek}} = \frac{T_{\text{tek döngü}}}{T_{\text{saat, pipe}} \times \text{CPI}_{\text{etkin}}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Tek döngülü (Single-Cycle) bir işlemci tasarımında her komut, tek bir uzun saat vuruşu içinde baştan sona tamamlanır. Bu tasarımın temel darboğazı, saat periyodunun en yavaş komut olan \`lw\` (Instruction Fetch + Decode + ALU + Data Memory + Write Back) süresine eşitlenmek zorunda olmasıdır. Örneğin basit bir \`add\` komutu bellek erişimi gerektirmediği halde en uzun kritik yol kadar beklemek zorunda kalır ve donanım birimlerinin büyük bölümü çevrimin önemli kısmında atıl durur.

Boru hattı (**pipelining**) mimarisi, bir komutun bireysel yürütme süresini (**latency**) kısaltmaz; aksine aşamalar arası yazmaç gecikmeleri nedeniyle tek bir komutun bitiş süresi hafifçe uzayabilir. Buna karşın, montaj hattı mantığıyla birden fazla komutu farklı aşamalarda eşzamanlı yürüterek birim zamanda tamamlanan komut sayısını (**throughput**) katlar. İdeal bir $k$-aşamalı boru hattında her saat çevriminde bir komut tamamlanır ($\text{CPI} = 1$) ve hızlanma faktörü teorik olarak $k$'ya yaklaşır. Ancak komutlar arasındaki veri ve kontrol bağımlılıkları (**hazards**), bu ideal akışı bozarak duraksamalara (**stall / bubble**) yol açar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

Klasik 5 aşamalı MIPS boru hattı şu aşamalardan ve onları ayıran ara boru hattı yazmaçlarından (\`IF/ID\`, \`ID/EX\`, \`EX/MEM\`, \`MEM/WB\`) oluşur:

1. **IF (Instruction Fetch):** \`PC\` adresinden komutu bellekten getirir ve \`PC <- PC + 4\` hesaplar.
2. **ID (Instruction Decode):** Komutu çözer, kontrol sinyallerini üretir ve yazmaç dosyasından iki kaynak operandı (\`rs\`, \`rt\`) okur.
3. **EX (Execute):** ALU işlemini yürütür veya bellek erişim komutları için etkin adresi (\`base + sign_ext(offset)\`) hesaplar.
4. **MEM (Memory Access):** Yalnızca \`lw\` ve \`sw\` komutları için veri belleğine okuma/yazma yapar.
5. **WB (Write Back):** ALU veya bellekten gelen sonucu hedef yazmaca (\`rd\` veya \`rt\`) yazar.

Boru hattının saat periyodu en yavaş aşama süresi ile ara yazmaç (latch) gecikmesinin toplamıyla sınırlıdır:

$$T_{\text{saat, pipe}} = \max_{1 \le i \le k}(T_i) + T_{\text{yazmaç}}$$

### Tehlike (Hazard) Türleri ve İletim (Forwarding) Koşulları

- **Yapısal Tehlike (Structural Hazard):** İki farklı aşamanın aynı donanım kaynağını aynı çevrimde istemesidir. Çözüm: Ayrı L1 I-Cache ve D-Cache (Harvard erişimi) kullanmak ve yazmaç dosyasında çevrimin ilk yarısında WB yazıp ikinci yarısında ID okumaktır.
- **Veri Tehlikesi (Data Hazard):**
  - **RAW (Read After Write — Gerçek Bağımlılık):** Bir komut, önceki komutun henüz yazmadığı sonucu okumak ister.
  - **WAR (Write After Read)** ve **WAW (Write After Write):** Ad bağımlılıklarıdır; sıralı 5 aşamalı MIPS boru hattında oluşmazlar, sırasız (Out-of-Order) işlemcilerde *Register Renaming* ile giderilirler.
  - **Forwarding (Bypassing) Mantığı:** Bir veri \`EX/MEM\` veya \`MEM/WB\` ara yazmaçlarında zaten hesaplanmışsa WB beklenmeden doğrudan ALU girişine yönlendirilir. **EX Hazard** koşulu: \`EX/MEM.RegWrite && (EX/MEM.Rd != 0) && (EX/MEM.Rd == ID/EX.Rs veya Rt)\`. **MEM Hazard** koşulu ise yalnızca EX koşulu sağlanmadığında (en güncel değer önceliği!) \`MEM/WB.RegWrite && (MEM/WB.Rd != 0)\` ile tetiklenir.
  - **Load-Use Hazard:** \`lw\` komutu veriyi ancak **MEM** aşamasının sonunda bellekten okur. Hemen ardından gelen bağımlı komut o sırada **EX** aşamasına girmek zorunda olduğundan geriye dönük iletim yapılamaz; donanım **Hazard Detection Unit** aracılığıyla 1 çevrimlik \`stall\` (NOP kabarcığı) ekler.
- **Kontrol Tehlikesi (Control Hazard):** Dallanma (\`beq\`, \`bne\`) yönü ve hedef adresi bilinmeden sonraki komutların getirilmesi sorunudur. Karar ID aşamasına çekilse bile 1 çevrim kayıp doğar. Modern işlemciler **BTB (Branch Target Buffer)** ve **2-bit doygun sayaçlı BHT (Branch History Table)** kullanır. 2-bit sayaç (\`00\` Strongly Not Taken, \`01\` Weakly Not Taken, \`10\` Weakly Taken, \`11\` Strongly Taken), tahmin yönünü tersine çevirmek için **ardışık iki yanlış tahmin** gerektirerek döngü çıkışındaki çift hatayı tek hataya indirir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Forwarding Açık/Kapalı Boru Hattı Zamanlama Diyagramı
Aşağıdaki MIPS kod dizisinin 5 aşamalı boru hattında (dallanma yok, yazmaç dosyası aynı çevrimde yazıp okuyabiliyor) kaç çevrimde tamamlanacağını iki durum için bulalım:

1. \`lw  $t0, 0($s0)\`
2. \`add $t1, $t0, $s1\`
3. \`sub $t2, $t1, $s2\`
4. \`or  $t3, $t0, $t2\`

**Durum A — Forwarding Yok (Yalnızca Stall ile):**
- \`add\`, \`lw\`'nin WB sonucunu (C5 sonu; aynı çevrim ilk yarıda yazılır, C5'te ID okunabilir mi? Hayır, klasik WB -> ID yarım-çevrim kuralında C5'te yazılan veri C5 içinde ID'de okunur) beklemelidir. Dolayısıyla \`add\`'in ID aşaması en erken C5'te olabilir: \`lw\` C5'te WB yaparken \`add\` C5'te ID aşamasındadır (2 çevrim stall: C3 ve C4).
- Benzer şekilde \`sub\`, \`add\`'in WB aşaması (C8) ile aynı çevrimde ID yapmalıdır (C8'de ID).
- \`or\` ise \`sub\`'ın WB aşaması olan C11'de ID yapar ve C14'te WB ile biter. Toplam **14 çevrim** gerekir.

**Durum B — Tam Forwarding Birimi ile:**
- C1–C5: \`lw\` normal ilerler (\`IF, ID, EX, MEM, WB\`).
- \`add\`, \`lw\`'den hemen sonra \`$t0\`'ı okuduğu için **Load-Use Hazard** oluşur: C3'te ID sonrası Hazard Detection Unit \`add\`'i 1 çevrim bekletir (\`stall\`). \`lw\` C4'te MEM'den veriyi çıkarır ve **MEM/WB -> EX** forwarding yoluyla C5'te \`add\`'in EX aşamasına iletir.
- \`sub\`, \`add\`'in \`$t1\` sonucunu **EX/MEM -> EX** yoluyla C6'da doğrudan alır; ek stall gerekmez.
- \`or\`, \`$t0\`'ı yazmaç dosyasından (C5'te yazılmıştı), \`$t2\`'yi ise \`sub\`'dan **EX/MEM -> EX** forwarding ile C7'de alır.

\`\`\`text
Çevrim:           C1   C2   C3   C4   C5   C6   C7   C8   C9
lw  $t0, 0($s0)   IF   ID   EX   MEM  WB
add $t1, $t0,$s1       IF   ID  [STL] EX   MEM  WB      <-- MEM/WB -> EX (C5)
sub $t2, $t1,$s2            IF  [STL] ID   EX   MEM  WB <-- EX/MEM -> EX (C6)
or  $t3, $t0,$t2                 IF   --   ID   EX  MEM WB <-- EX/MEM -> EX (C7)
\`\`\`

Forwarding sayesinde program **14 çevrim yerine 9 çevrimde** tamamlanır (5 çevrim kazanç).

---

### Örnek 2: Gerçekçi İşlemcide Etkin CPI ve Speedup Hesabı
Tek döngülü bir işlemcinin saat periyodu $T_{\text{tek}} = 850\text{ ps}$'dir. Aynı mimari 5 aşamalı boru hattına bölündüğünde aşama süreleri sırasıyla $180, 140, 200, 190, 120\text{ ps}$ ve ara boru hattı yazmaç gecikmesi $T_{\text{reg}} = 20\text{ ps}$'dir. Program profili şu şekildedir:
- Komutların **%25**'i \`lw\` olup bunların **%40**'ında hemen sonraki komut sonucu kullanarak 1 çevrim load-use stall üretir.
- Komutların **%20**'si koşullu dallanmadır (\`beq\`). Dallanma tahmincisi **%85** doğrudur; yanlış tahminde **2 çevrim** ceza (flush) oluşur.
- Kalan **%55** komut stall üretmez.

**Adım 1 (Pipeline Saat Periyodu):**
$$T_{\text{saat, pipe}} = \max(180, 140, 200, 190, 120) + 20 = 200 + 20 = \mathbf{220\text{ ps}}$$

**Adım 2 (Komut Başına Stall ve Etkin CPI):**
- Load-use kaynaklı ortalama stall: $0.25 \times 0.40 \times 1 = 0.10\text{ çevrim/komut}$.
- Yanlış dallanma kaynaklı ortalama stall: $0.20 \times (1 - 0.85) \times 2 = 0.20 \times 0.15 \times 2 = 0.06\text{ çevrim/komut}$.
- $\text{CPI}_{\text{etkin}} = 1 + 0.10 + 0.06 = \mathbf{1.16}$.

**Adım 3 (Gerçek Hızlanma):**
$$\text{Speedup} = \frac{850\text{ ps}}{220\text{ ps} \times 1.16} = \frac{850}{255.2} \approx \mathbf{3.33\text{ kat}}$$

---

### Örnek 3: 1-Bit vs 2-Bit Dallanma Tahmincisi İzlemesi
Bir iç döngü her seferinde 4 kez alınıp (Taken — T) 5. adımda çıkmaktadır (Not Taken — NT). Gerçekleşen dallanma dizisi: \`T, T, T, T, NT, T, T, T, T, NT\` (10 dallanma).
- **1-Bit Tahminci** başlangıç durumu \`NT\` olsun:
  1. T -> tahmin NT (Yanlış, durum T)
  2. T -> tahmin T (Doğru)
  3. T -> tahmin T (Doğru)
  4. T -> tahmin T (Doğru)
  5. NT -> tahmin T (Yanlış, durum NT)
  6. T -> tahmin NT (Yanlış, durum T)  *(Döngüye tekrar girerken 2. kez yanıldı!)*
  7–9. T, T, T -> tahmin T (3 Doğru)
  10. NT -> tahmin T (Yanlış, durum NT)
  - Toplam: 6 doğru, 4 yanlış (**%60 doğruluk**).

- **2-Bit Doygun Sayaç** başlangıç durumu \`10\` (Weakly Taken — WT) olsun:
  1. T -> tahmin T (Doğru, durum \`11\` ST)
  2–4. T, T, T -> tahmin T (3 Doğru, durum \`11\` ST kalır)
  5. NT -> tahmin T (Yanlış, durum \`10\` WT'ye düşer — tahmin hâlâ T!)
  6. T -> tahmin T (**Doğru**, durum \`11\` ST'ye geri döner!)
  7–9. T, T, T -> tahmin T (3 Doğru, durum \`11\` ST)
  10. NT -> tahmin T (Yanlış, durum \`10\` WT)
  - Toplam: 8 doğru, 2 yanlış (**%80 doğruluk**). Uzun döngülerde 2-bit sayaç her dış döngü turunda yalnızca 1 yanlış yapar.

## 4. Karşılaştırma Tablosu ve Uygulama

| Tehlike Sınıfı | Kök Neden | Donanım Çözümü | Derleyici / Yazılım Çözümü |
| :--- | :--- | :--- | :--- |
| **Yapısal** | Aynı donanıma eşzamanlı erişim | Ayrı I-Cache / D-Cache, çift portlu bellek | Doğrudan donanımla çözülür |
| **Veri (RAW — ALU)** | Üretilen sonucun WB öncesi okunması | **EX/MEM -> EX** ve **MEM/WB -> EX** forwarding | Bağımsız komutları araya yerleştirme |
| **Veri (Load-Use)** | \`lw\` verisinin MEM sonunda hazır olması | Hazard Detection Unit ile **1 çevrim stall** | \`lw\` ile kullanan komut arasına bağımsız iş koyma |
| **Veri (WAR / WAW)** | Sırasız yürütmede aynı yazmaç adının yeniden kullanımı | **Register Renaming** (Tomasulo / ROB) | Farklı sanal yazmaç tahsisi |
| **Kontrol** | Dallanma hedef ve yönünün geç öğrenilmesi | **2-bit BHT**, BTB, erken ID karşılaştırma | Delayed Branch (MIPS), Loop Unrolling |

Modern yüksek başarımlı işlemcilerde (x86-64, ARM Cortex-A/Apple Silicon) bu 5 aşamalı temel yapı 14–20 aşamalı derin boru hatlarına (superpipelining), çevrim başına birden fazla komut getiren **superscalar** yürütmeye ve **TAGE** gibi gelişmiş dallanma tahmincilerine evrilmiştir.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzağı 1 (Double Data Hazard):** Hem \`EX/MEM\` hem de \`MEM/WB\` aşamalarındaki komutlar aynı hedef yazmaca yazıyorsa (ör. ardışık iki \`add $t1, ...\`), sonraki komut daima **en güncel değer** olan \`EX/MEM\` sonucunu almalıdır; \`MEM/WB\` ile ezilmemelidir.
>
> **Sınav Tuzağı 2 (\`sw\` Komutunda Veri vs Adres Bağımlılığı):** \`sw $t0, 0($s0)\` komutunda \`$s0\` (taban adres) EX aşamasında gerekirken, kaydedilecek veri olan \`$t0\` **MEM** aşamasında kullanılır. Dolayısıyla önceki bir \`lw $t0, ...\` hemen ardından \`sw $t0, ...\` gelirse **MEM -> MEM** (veya WB -> MEM) iletimi ile **stall olmadan** yürütülebilir.
>
> **Sınav Tuzağı 3 (Yanlış Stall Sayımı):** Forwarding birimi varken \`add\` sonrası hemen gelen \`sub\` için stall yazmayın; stall yalnızca \`lw\`'nin hedef yazmacının hemen bir sonraki komutta kaynak olarak kullanılması durumunda (1 çevrim) zorunludur.
>
> **Sınav Tuzağı 4:** Pipeline hızlanması hesaplanırken hem saat periyodunun en yavaş aşama + latch gecikmesine eşit olduğunu hem de $\text{CPI}_{\text{etkin}} > 1$ faktörünü paydaya çarpmayı unutmayın.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Bir MIPS işlemcisinde \`lw $s1, 4($t0)\` komutundan hemen sonra \`addi $s2, $s1, 10\` ve ardından \`sub $s3, $s2, $t1\` komutları geliyor. Tam forwarding varken toplam kaç çevrim sürer ve kaç stall eklenir?
2. Bir döngü dallanması 3 kez \`Taken\`, 1 kez \`Not Taken\` örüntüsüyle sürekli tekrarlanıyor. Başlangıç durumu \`01\` (Weakly NT) olan 2-bit doygun sayacın ilk 8 adımdaki tahmin doğruluğu nedir?
3. $T_{\text{tek}} = 1000\text{ ps}$, 5 aşamalı pipeline saat periyodu $240\text{ ps}$ ve programın $\text{CPI}_{\text{etkin}} = 1.25$ ise gerçek hızlanma kaç kattır?

**Kısa Cevap Anahtarı:**
1. \`lw\` -> \`addi\` arasında 1 çevrim load-use stall oluşur; \`addi\` -> \`sub\` EX/MEM forwarding ile stallsız geçer. Toplam 3 komut için $5 + (3 - 1) + 1\text{ (stall)} = 8$ çevrim.
2. İlk 2 adımda (\`01 -> 10 -> 11\`) 1 yanlış (\`01\`'de NT tahmini), ardından \`11\`'de kalarak her \`NT\` adımında yalnızca 1 yanlış (\`11 -> 10\`) ve sonraki \`T\` adımında tekrar doğru (\`10 -> 11\`) verir; ilk 8 adımda 3 yanlış, 5 doğru (%62.5).
3. $\text{Speedup} = 1000 / (240 \times 1.25) = 1000 / 300 = \mathbf{3.33\text{ kat}}$.`,
  },
  {
    id: "bil305-t2",
    courseId: "bil305",
    order: 2,
    title: "Önbellek (Cache) Mimarisi, 3C Iska Modeli ve AMAT Analizi",
    summary:
      "Direct-Mapped vs Set-Associative, 32-bit Tag/Index/Offset adımlı hesabı, Write-Back/Write-Through, çok seviyeli AMAT ve MESI tutarlılığı.",
    estimatedMinutes: 45,
    difficulty: "orta",
    tags: ["Cache", "AMAT", "Set-Associative", "MESI", "3C Model"],
    sources: [
      {
        id: "s-305-3",
        title: "Computer Architecture: A Quantitative Approach (Ch. 2)",
        author: "Hennessy & Patterson",
        category: "ders-kitabi",
      },
      {
        id: "s-305-4",
        title: "OMÜ BİL305 Bellek Hiyerarşisi Ders Notu",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\text{AMAT} = T_{\text{hit}, L1} + R_{\text{miss}, L1}\big(T_{\text{hit}, L2} + R_{\text{miss}, L2} \cdot P_{\text{miss}, L2}\big)`,
      String.raw`N_{\text{adres}} = \text{Tag} + \log_2(\text{Küme Sayısı}) + \log_2(\text{Blok Boyutu})`,
      String.raw`\text{Küme Sayısı} = \frac{\text{Önbellek Boyutu}}{\text{Blok Boyutu} \times \text{Yol Sayısı (Associativity)}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Modern işlemcilerin saat hızları nanosaniyenin altına inmişken, ana bellek (DRAM) erişim süresi hâlâ 50–100 nanosaniye (yüzlerce saat çevrimi) mertebesindedir. Bu hız uçurumuna **Bellek Duvarı (Memory Wall)** denir. Bir işlemci her komut ve veri için doğrudan DRAM'e gitseydi, boru hattı zamanının %95'inden fazlasını bellek bekleyerek geçirirdi.

Önbellek (**Cache**) mimarisi bu sorunu yazılımların **Yerellik İlkesi (Principle of Locality)** davranışından yararlanarak çözer:
- **Zamansal Yerellik (Temporal Locality):** Yakın zamanda erişilen bir veriye kısa süre sonra yeniden erişilme olasılığı yüksektir (ör. döngü sayaçları).
- **Uzamsal Yerellik (Spatial Locality):** Erişilen bir bellek adresinin hemen komşularına da yakın zamanda erişilme olasılığı yüksektir (ör. dizi elemanları, ardışık komutlar).

Küçük ama çok hızlı SRAM önbellekleri işlemci çekirdeğine yakın konumlandırarak (L1, L2, L3 hiyerarşisi), hem büyük bellek kapasitesi illüzyonu hem de SRAM hızına yakın ortalama erişim süresi elde edilir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

Bir $N$-bitlik fiziksel/sanal bellek adresi önbellekte arama yapılmak üzere üç alana bölünür:

$$\text{Adres} = \underbrace{\text{Tag}}_{N - s - b \text{ bit}} \;\Big|\; \underbrace{\text{Index}}_{s \text{ bit}} \;\Big|\; \underbrace{\text{Byte Offset}}_{b \text{ bit}}$$

- **Byte Offset ($b = \log_2 B$):** $B$ baytlık blok (cache line) içindeki spesifik baytı seçer.
- **Set Index ($s = \log_2 S$):** Önbellekteki $S = \frac{C}{B \times W}$ kümeden hangisine bakılacağını belirler ($C$: toplam veri kapasitesi, $W$: yol sayısı / associativity).
  - $W = 1$: **Doğrudan Eşlemeli (Direct-Mapped)** — Her bellek bloğunun önbellekte gidebileceği tek bir satır vardır.
  - $1 < W < C/B$: **$W$-Yollu Küme İlişkili ($W$-Way Set-Associative)** — Blok, Index ile seçilen kümedeki $W$ yoldan herhangi birine yerleşebilir (LRU/FIFO/Random ile değişim yapılır).
  - $W = C/B$ ($S = 1$, $s = 0$): **Tam İlişkili (Fully Associative)** — Blok herhangi bir satıra yerleşebilir; Index biti yoktur.
- **Tag:** Aynı kümeye düşebilen farklı bellek bloklarını birbirinden ayırt eder. Her önbellek satırı ayrıca \`Valid\` (1 bit) ve Write-Back politikasında \`Dirty\` (1 bit) durum bitleri taşır.

### 3C Iska (Miss) Modeli ve Yazma Politikaları
1. **Compulsory (Zorunlu / Cold Miss):** Bir bloğa ilk kez erişildiğinde mutlaka oluşur (blok boyutunu artırmak veya donanım prefetching azaltır).
2. **Capacity (Kapasite Iskası):** Önbelleğin toplam boyutu programın çalışma kümesini (working set) tutamadığında oluşur (yalnızca önbellek kapasitesini büyütmek azaltır).
3. **Conflict (Çakışma Iskası):** Küme-ilişkisiz veya düşük yollu önbelleklerde, toplam kapasite dolmadığı halde birden fazla bloğun aynı Index'e düşerek birbirini dışarı atmasıdır (**Associativity** artırılarak azaltılır).

Yazma işlemlerinde **Write-Through** veriyi aynı anda hem önbelleğe hem alt belleğe yazar (basit tutarlılık, *Write Buffer* gerekir); **Write-Back** ise yalnızca önbelleği günceller (\`Dirty = 1\`) ve bloğu ancak önbellekten çıkarılırken (eviction) alt belleğe yazar.

### Çok Seviyeli AMAT ve Çok Çekirdekli Tutarlılık (MESI)
Ortalama Bellek Erişim Süresi (**AMAT**), bir erişimin ortalama maliyetini verir. İki seviyeli önbellekte L2 ıska oranı ($R_{\text{miss}, L2}$), L1'den L2'ye düşen istekler içindeki **yerel (local) ıska oranı** ise:

$$\text{AMAT} = T_{\text{hit}, L1} + R_{\text{miss}, L1} \times \Big(T_{\text{hit}, L2} + R_{\text{miss}, L2} \times P_{\text{miss}, L2}\Big)$$

Çok çekirdekli sistemlerde her çekirdeğin özel L1 önbelleği olduğundan aynı bellek adresi farklı çekirdeklerde tutarsız kopyalar oluşturabilir. **MESI** protokolü her önbellek satırını dört durumdan birinde tutar: **M**odified (yalnızca bu çekirdekte ve kirli), **E**xclusive (yalnızca bu çekirdekte ve temiz), **S**hared (birden fazla çekirdekte ve temiz), **I**nvalid (geçersiz).

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: 32-Bit Adreste Tag / Index / Offset ve Toplam SRAM Maliyeti Hesabı
32-bit bellek adresi kullanan bir sistemde **128 KB** veri kapasiteli, **8-yollu küme-ilişkili**, **64 byte** blok boyutlu ve **Write-Back + LRU** politikası kullanan bir önbelleğin alan bitlerini ve toplam SRAM boyutunu (meta veri dahil) hesaplayalım:

1. **Byte Offset ($b$):** Blok boyutu $B = 64 = 2^6\text{ byte} \implies b = \mathbf{6\text{ bit}}$.
2. **Toplam Blok Sayısı:** $\frac{128\text{ KB}}{64\text{ B}} = \frac{128 \times 1024}{64} = 2048$ blok.
3. **Küme Sayısı ($S$) ve Index ($s$):** $S = \frac{2048}{8} = 256 = 2^8\text{ küme} \implies s = \mathbf{8\text{ bit}}$.
4. **Tag Uzunluğu:** $32 - 8 - 6 = \mathbf{18\text{ bit}}$.
5. **Satır Başına Meta Veri Bitleri:**
   - Tag: $18\text{ bit}$, Valid: $1\text{ bit}$, Dirty (Write-Back olduğu için): $1\text{ bit}$.
   - Toplam meta veri (LRU bitleri hariç): $18 + 1 + 1 = 20\text{ bit/satır}$.
   - Tüm önbellek için meta veri: $2048 \times 20\text{ bit} = 40\,960\text{ bit} = 5120\text{ byte} = \mathbf{5\text{ KB}}$.
   - **Toplam SRAM Boyutu:** $128\text{ KB} + 5\text{ KB} = \mathbf{133\text{ KB}}$.

---

### Örnek 2: Çok Seviyeli Önbellekte Yerel vs Küresel Iska Oranı ile AMAT Hesabı
Bir işlemcide L1 erişimi $1\text{ cycle}$, L1 ıska oranı $\%5$'tir. L2 erişim süresi $10\text{ cycle}$, L2 **yerel** ıska oranı $\%20$ (alternatif senaryo olarak **küresel** ıska oranı verilseydi nasıl değişirdi, ikisini de görelim) ve ana bellek erişim cezası $180\text{ cycle}$ olsun.

**A) Yerel (Local) L2 Iska Oranı = %20 Durumu:**
L2'ye gelen isteklerin %20'si L2'de bulunamaz ve RAM'e gider:
$$\text{AMAT} = 1 + 0.05 \times (10 + 0.20 \times 180) = 1 + 0.05 \times (10 + 36) = 1 + 0.05 \times 46 = \mathbf{3.30\text{ cycle}}$$

**B) Eğer Soru "Küresel (Global) Iska Oranı = %1" Deseydi:**
Küresel ıska oranı, **tüm CPU bellek erişimlerinin** kaçının RAM'e kadar gittiğidir: $R_{\text{global}, L2} = R_{\text{miss}, L1} \times R_{\text{local}, L2} = 0.01$.
Bu durumda formül doğrudan:
$$\text{AMAT} = T_{\text{hit}, L1} + R_{\text{miss}, L1} \cdot T_{\text{hit}, L2} + R_{\text{global}, L2} \cdot P_{\text{RAM}} = 1 + 0.05 \times 10 + 0.01 \times 180 = 1 + 0.5 + 1.8 = \mathbf{3.30\text{ cycle}}$$
Görüldüğü gibi $0.05 \times 0.20 = 0.01$ olduğundan iki ifade aynı gerçeği farklı parametrizasyonla ifade eder; sınavda "local" mi "global" mi verildiğine dikkat edilmelidir.

---

### Örnek 3: Doğrudan Eşlemeli vs 2-Yollu Küme-İlişkili Erişim İzlemesi (Conflict Miss)
4 blokluk (blok boyutu 1 kelime) bir önbelleğe şu blok adresleri sırayla gelsin: \`0, 4, 0, 4, 0, 4\`.

- **Durum 1 — Doğrudan Eşlemeli ($S = 4$, İndeks = $\text{Adres} \bmod 4$):**
  - \`0\` -> Küme 0 (Zorunlu Miss). İçerik: \`[0, -, -, -]\`
  - \`4\` -> Küme $4 \bmod 4 = 0$ (Çakışma Miss! \`0\` atılır). İçerik: \`[4, -, -, -]\`
  - \`0\` -> Küme 0 (Çakışma Miss! \`4\` atılır). İçerik: \`[0, -, -, -]\`
  - Sonraki \`4, 0, 4\` erişimlerinin tamamı Küme 0'da birbirini atar (**ping-pong / thrashing**).
  - Sonuç: **0 Hit, 6 Miss** (%100 ıska!).

- **Durum 2 — 2-Yollu Küme-İlişkili (LRU, $S = 4 / 2 = 2$, İndeks = $\text{Adres} \bmod 2$):**
  - \`0\` -> Küme 0, Yol 0 (Zorunlu Miss). Küme 0: \`{0}\`
  - \`4\` -> Küme $4 \bmod 2 = 0$, Yol 1 (Zorunlu Miss). Küme 0: \`{0, 4}\`
  - \`0\` -> Küme 0'da **HIT!** (LRU güncellenir, 0 en son kullanılan olur).
  - \`4, 0, 4\` -> Tümü Küme 0'da **HIT!**
  - Sonuç: **4 Hit, 2 Miss** (%33.3 ıska — tüm conflict miss'ler tamamen yok edildi).

## 4. Karşılaştırma Tablosu ve Uygulama

| Özellik / Politika | Doğrudan Eşlemeli (1-Yol) | $W$-Yollu Küme-İlişkili | Tam İlişkili |
| :--- | :--- | :--- | :--- |
| **Karşılaştırıcı Sayısı** | 1 (çok hızlı hit süresi) | $W$ adet paralel karşılaştırıcı | $C/B$ adet paralel karşılaştırıcı |
| **Index Bit Sayısı** | $\log_2(C/B)$ | $\log_2(C / (B \cdot W))$ | $0$ (Index alanı yok) |
| **Conflict Miss Riski** | Yüksek (Ping-pong etkisi) | Düşük ($W$ arttıkça düşer) | Sıfır (Conflict miss olmaz) |
| **Donanım ve Güç Maliyeti** | En düşük | Dengeli (L1/L2 standardı) | Çok yüksek (yalnızca küçük TLB'ler) |

**Yazma Politikası Karşılaştırması:**
- **Write-Through + No-Write-Allocate:** Yazma ıskasında bloğu önbelleğe getirmeden doğrudan alt belleğe yazar; akış verilerinde önbellek kirlenmesini önler.
- **Write-Back + Write-Allocate:** Yazma ıskasında bloğu önbelleğe getirir ve değişiklikleri önbellekte biriktirir; modern L1/L2/L3 veri önbelleklerinin neredeyse tamamı bu ikiliyi kullanır.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzağı 1 (Toplam Önbellek Boyutu vs Toplam SRAM):** "64 KB önbellek" dendiğinde bu her zaman **yalnızca veri** kapasitesidir; Tag, Valid ve Dirty bitleri bu 64 KB'ın içinde değildir, ayrıca üstüne eklenir.
>
> **Sınav Tuzağı 2 (Local vs Global Miss Rate):** İki seviyeli AMAT formülünde eğer "L2 global miss rate = %1" verilmişse, bunu sakın L1 miss rate ile bir daha çarpmayın; küresel oran zaten $R_{\text{miss}, L1} \times R_{\text{local}, L2}$ çarpımının kendisidir.
>
> **Sınav Tuzağı 3 (Associativity Artınca Tag Değişimi):** Toplam kapasite ($C$) ve blok boyutu ($B$) sabitken yol sayısını ($W$) 2 katına çıkarmak, küme sayısını yarıya indirir; yani **Index 1 bit azalır, Tag 1 bit artar**, Byte Offset ise değişmez.
>
> **Sınav Tuzağı 4:** 3C modelinde "İlk erişim" daima Compulsory'dir; "Tam ilişkili aynı boyutlu önbellekte de kaçırılıyorsa" Capacity, "Tam ilişkili aynı boyutlu önbellekte hit oluyorsa" Conflict miss'tir.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. 40-bit fiziksel adres kullanan bir sistemde **256 KB** kapasiteli, **4-yollu küme-ilişkili**, **64 byte** blok boyutlu önbelleğin Tag, Index ve Offset bit sayıları kaçtır?
2. $T_{\text{hit}, L1} = 1\text{ ns}$, $R_{\text{miss}, L1} = 0.04$, $T_{\text{hit}, L2} = 8\text{ ns}$, L2 yerel ıska oranı $0.25$ ve RAM cezası $100\text{ ns}$ ise AMAT kaç ns'dir?
3. MESI protokolünde iki çekirdeğin de aynı bloğu okuduğu (\`Shared\`) durumda Çekirdek 1 bu bloğa yazmak isterse diğer çekirdeğin kopyasına ne olur?

**Kısa Cevap Anahtarı:**
1. Offset: $\log_2(64) = 6$ bit. Blok sayısı: $256\text{ KB}/64\text{ B} = 4096$. Küme sayısı: $4096/4 = 1024 = 2^{10} \implies \text{Index} = 10$ bit. Tag: $40 - 10 - 6 = \mathbf{24\text{ bit}}$.
2. $\text{AMAT} = 1 + 0.04 \times (8 + 0.25 \times 100) = 1 + 0.04 \times 33 = \mathbf{2.32\text{ ns}}$.
3. Bus üzerinden Invalidate sinyali gönderilir; Çekirdek 2'deki satır **Invalid (I)** durumuna geçer, Çekirdek 1'deki satır **Modified (M)** olur.`,
  },
];
