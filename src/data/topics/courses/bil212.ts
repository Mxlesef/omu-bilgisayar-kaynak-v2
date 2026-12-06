import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL212_TOPICS: Topic[] = [
  {
    id: "bil212-t1",
    courseId: "bil212",
    order: 1,
    title: "MIPS ISA, Yazmaç Mimarisi ve Komut Kodlama (R / I / J Format)",
    summary:
      "MIPS 32-bit mimarisi, yazmaç kuralları ($t, $s, $a, $v, $sp, $ra), bit düzeyinde makine koduna çevirme ve bellek/döngü Assembly kodu.",
    estimatedMinutes: 40,
    difficulty: "orta",
    tags: ["MIPS", "ISA", "Assembly", "Machine Code"],
    sources: [
      {
        id: "s-212-1",
        title: "Computer Organization and Design (Ch. 2)",
        author: "David A. Patterson & John L. Hennessy",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\text{R-Type: } \text{op}(6)\;|\;\text{rs}(5)\;|\;\text{rt}(5)\;|\;\text{rd}(5)\;|\;\text{shamt}(5)\;|\;\text{funct}(6)`,
      String.raw`\text{Branch Target} = (\text{PC} + 4) + (\text{sign\_ext}(\text{imm}_{16}) \times 4)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Yazılım geliştiricilerin yazdığı yüksek seviyeli C veya Java kodları ile silikon yonga üzerindeki transistörler arasındaki resmi sözleşmeye **Komut Kümesi Mimarisi (Instruction Set Architecture — ISA)** denir. Karmaşık uzunlukta yüzlerce komuta sahip CISC mimarilerinin (x86 gibi) aksine **MIPS (RISC)** mimarisi dört temel donanım tasarım ilkesi üzerine kuruludur: *düzenlilik donanımı basitleştirir* (tüm komutlar sabit 32-bit), *küçük daha hızlıdır* (yalnızca 32 yazmaç), *sık kullanılan durumu hızlandır* ve *iyi tasarım dengeli ödünleşim gerektirir* (yalnızca 3 komut formatı).

MIPS'in **Load-Store** (Yükle-Sakla) mimarisi, aritmetik işlemlerin doğrudan bellek adresleri üzerinde değil yalnızca hızlı CPU yazmaçları üzerinde çalışmasını zorunlu kılar; belleğe yalnızca \`lw\` ve \`sw\` komutları erişir. Bu yapı boru hattı (pipelining) tasarımını son derece düzenli kılar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

MIPS işlemcisinde her biri 32 bit genişliğinde 32 adet genel amaçlı yazmaç bulunur. Prosedür çağrılarında uyum için **Yazmaç Sözleşmesi (Calling Convention)** uygulanır:
- **\`$zero\` (\`0\`):** Donanımsal olarak daima \`0\` değerini döndürür.
- **\`$v0-$v1\` (\`2-3\`):** Fonksiyon dönüş değerleri.
- **\`$a0-$a3\` (\`4-7\`):** Fonksiyona geçirilen ilk 4 argüman.
- **\`$t0-$t9\` (\`8-15, 24-25\`):** Geçici yazmaçlar (*caller-saved*; çağrılan fonksiyon bunları korumak zorunda değildir).
- **\`$s0-$s7\` (\`16-23\`):** Korunan yazmaçlar (*callee-saved*; kullanan fonksiyon çıkışta eski değerini yığından geri yüklemelidir).
- **\`$sp\` (\`29\`), \`$ra\` (\`31\`):** Yığın işaretçisi (yüksek adresten düşük adrese büyür) ve dönüş adresi (\`jal\` komutu \`PC+4\`'ü buraya yazar).

**Bellek Adresleme:** Bellek bayt adreslidir (byte-addressable); 32-bitlik her kelime (**word**) $4$ bayt kapladığından ardışık dizi elemanları \`4\`'ün katlarında hizalanır (word alignment).

**Üç Sabit 32-Bit Komut Formatı:**
1. **R-Type (Yazmaç-Yazmaç):** \`opcode(6) | rs(5) | rt(5) | rd(5) | shamt(5) | funct(6)\`. \`opcode = 0\` olup işlemi \`funct\` belirler (\`add=32, sub=34, sll=0, slt=42, jr=8\`).
2. **I-Type (Anlık / Bellek / Dallanma):** \`opcode(6) | rs(5) | rt(5) | immediate(16)\`. \`lw/sw\` ve \`addi\` 16-bit sabiti **işaret genişletmesi (sign-extension)** ile 32 bite çıkarır; \`andi/ori\` ise **sıfır genişletmesi (zero-extension)** yapar. Koşullu dallanmada (\`beq/bne\`) hedef adres **PC-göreli (PC-relative)** hesaplanır:
   $$\text{Hedef Adres} = (\text{PC} + 4) + (\text{sign\_ext}(\text{imm}_{16}) \times 4)$$
3. **J-Type (Doğrudan Atlama):** \`opcode(6) | address(26)\`. Sadece kelime adresi tutulduğu için alt 2 bit (\`00\`) atılır, üst 4 bit ise \`PC+4\`'ten alınır (**pseudo-direct addressing**):
   $$\text{Hedef Adres} = (\text{PC} + 4)_{31..28} \;\parallel\; \text{address}_{25..0} \;\parallel\; 00_2$$

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: R-Tipi, I-Tipi Kodlama ve Makine Kodu Çözme
1. **\`add $t0, $s1, $s2\` kodlaması:**
   - \`opcode = 0\` (\`000000\`), \`rs = $s1 = 17\` (\`10001\`), \`rt = $s2 = 18\` (\`10010\`), \`rd = $t0 = 8\` (\`01000\`), \`shamt = 0\` (\`00000\`), \`funct = 32\` (\`100000\`).
   - 32-bit dizilim: \`000000 10001 10010 01000 00000 100000\`
   - 4'lü gruplar (hex): \`0000 0010 0011 0010 0100 0000 0010 0000\` $\implies$ **\`0x02324020\`**.
2. **\`lw $t1, -16($s0)\` kodlaması:**
   - \`opcode(lw) = 35\` (\`100011\`), \`rs = $s0 = 16\` (\`10000\`), \`rt = $t1 = 9\` (\`01001\`).
   - \`-16\` değerinin 16-bit ikinin tümleyeni: $+16 = \text{0x0010} \implies$ bitleri çevir + 1 ekle = \`1111 1111 1111 0000\` (\`0xFFF0\`).
   - Birleştirme: \`100011 10000 01001 1111111111110000\` $\implies$ **\`0x8E09FFF0\`**.
3. **\`0x00095080\` makine kodunu çözme:**
   - İkili: \`0000 0000 0000 1001 0101 0000 1000 0000\`.
   - Alanlar: \`op=0\`, \`rs=0\` (\`$zero\`), \`rt=9\` (\`$t1\`), \`rd=10\` (\`$t2\`), \`shamt=2\`, \`funct=0\` (\`sll\`).
   - Assembly karşılığı: **\`sll $t2, $t1, 2\`** (\`$t2 = $t1 << 2\`).

### Örnek 2: PC-Göreli Dallanma (\`beq\`) ve Atlama (\`j\`) Adres Hesabı
\`0x00400020\` adresinde \`beq $s0, $s1, L1\` komutu bulunsun ve \`L1\` etiketi \`0x00400040\` adresinde olsun (\`opcode(beq)=4\`, \`$s0=16\`, \`$s1=17\`):
1. Dallanma referansı \`PC + 4 = 0x00400024\`'tür.
2. Bayt farkı: \`0x00400040 - 0x00400024 = 0x1C = 28\` bayt.
3. Komutlar 4 bayt olduğundan \`imm = 28 / 4 = +7\` (\`0x0007\`) yazılır (geriye sıçramada negatif ofset kullanılır).
4. Makine kodu: \`000100 10000 10001 0000000000000111\` $\implies$ **\`0x12110007\`**.
5. Aynı bölgede \`j 0x00400100\` (\`opcode(j)=2\`) için hedef adres 2 bit sağa kaydırılır (\`0x00400100 >> 2 = 0x00100040\`); 26 bit olarak alana yazılır $\implies$ \`000010 00000100000000000001000000\` = **\`0x08100040\`**.

### Örnek 3: Yığın (Stack) Yönetimli Prosedür ve Dizi Döngüsü Çevirisi
Bir C fonksiyonunun \`$s0\` ve başka bir fonksiyonu çağırdığı için \`$ra\` yazmacını koruyarak dizi toplaması:
\`\`\`mips
# int sumArray(int A[], int n) -> $a0 = &A[0], $a1 = n, dönüş = $v0
sumArray:
    addi $sp, $sp, -8       # 2 yazmaç için yığında 8 bayt yer aç
    sw   $ra, 4($sp)        # Dönüş adresini sakla
    sw   $s0, 0($sp)        # Callee-saved $s0 değerini sakla
    addi $v0, $zero, 0      # sum = 0
    addi $s0, $zero, 0      # i = 0
loop:
    slt  $t0, $s0, $a1      # i < n ise $t0 = 1
    beq  $t0, $zero, exit   # değilse döngüden çık
    sll  $t1, $s0, 2        # $t1 = i * 4 (kelime bayt ofseti)
    add  $t1, $t1, $a0      # $t1 = &A[i]
    lw   $t2, 0($t1)        # $t2 = A[i]
    add  $v0, $v0, $t2      # sum += A[i]
    addi $s0, $s0, 1        # i++
    j    loop
exit:
    lw   $s0, 0($sp)        # $s0 eski değerini geri yükle
    lw   $ra, 4($sp)        # $ra geri yükle
    addi $sp, $sp, 8        # Yığını temizle
    jr   $ra                # Çağırana dön
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

| Format | Bit Dağılımı | Adresleme Modu | Erişim / Sabit Sınırı | Örnek Komutlar |
| :--- | :--- | :--- | :--- | :--- |
| **R-Type** | \`op(6)\|rs(5)\|rt(5)\|rd(5)\|shamt(5)\|funct(6)\` | Yazmaç / Kaydırma | \`shamt\`: $0..31$ | \`add, sub, and, slt, sll, jr\` |
| **I-Type** | \`op(6)\|rs(5)\|rt(5)\|immediate(16)\` | Taban+Ofset / PC-Göreli | Sabit: $[-2^{15}, 2^{15}-1]$; Dal: $\pm 2^{15}$ komut | \`addi, andi, lw, sw, beq, bne\` |
| **J-Type** | \`op(6)\|address(26)\` | Sözde-Doğrudan (Pseudo-Direct) | Aynı $256\text{ MB}$ blok içi ($2^{28}$ bayt) | \`j, jal\` |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavda Dikkat Edilecek Noktalar:**
> 1. **Assembly vs Makine Kodu Yazmaç Sırası:** Assembly'de \`add rd, rs, rt\` sırası yazılır; ancak 32-bit ikili kodda sıralama daima **\`rs\` önce, \`rt\` sonra, \`rd\` en sonda** gelir! I-tipi \`lw $t1, 8($s0)\` komutunda ise taban adres \`$s0\` (\`rs\`), hedef yazmaç \`$t1\` (\`rt\`) alanına yerleşir.
> 2. **\`PC + 4\` Tuzağı:** \`beq\` ofseti hesaplanırken mevcut komutun \`PC\` adresi değil, donanım zaten bir sonraki komuta ilerlediği için **\`PC + 4\`** baz alınır.
> 3. **Dizi İndeksinde \`4\` Çarpanı:** \`lw $t2, i($s3)\` yazmak bayt adresiyle kaydırır; 32-bit \`int\` dizisinde \`A[i]\` için mutlaka \`sll $t1, $s0, 2\` ile $4$ katı alınmalıdır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. \`0x00400010\` adresinde bulunan \`bne $t0, $t1, -3\` komutunun atlayacağı hedef adres nedir?
2. Bir yaprak olmayan (non-leaf) fonksiyon içinde \`$t0\` ve \`$s0\` değerlerinin korunmasından sırasıyla kim sorumludur?
3. 32-bit tek bir \`addi\` komutu ile doğrudan yüklenemeyen \`0x12345678\` sabiti iki MIPS komutuyla bir yazmaca nasıl yüklenir?

**Cevap Anahtarı:**
1. $\text{Hedef} = (\text{0x00400010} + 4) + (-3 \times 4) = \text{0x00400014} - \text{0x0C} = \mathbf{\text{0x00400008}}$.
2. \`$t0\` *caller-saved* olduğundan çağıran fonksiyon; \`$s0\` *callee-saved* olduğundan çağrılan fonksiyon sorumludur.
3. Önce üst 16 bit yüklenir: \`lui $t0, 0x1234\`, ardından alt 16 bit eklenir: \`ori $t0, $t0, 0x5678\`.`,
  },
  {
    id: "bil212-t2",
    courseId: "bil212",
    order: 2,
    title: "İşlemci Başarım Denklemi, Amdahl Yasası ve Veri Yolu (Datapath)",
    summary:
      "IC, CPI, saat frekansı ile CPU süresi hesabı, Amdahl hızlanma limiti çözümlü örnekleri ve tek döngülü vs çok döngülü veri yolu.",
    estimatedMinutes: 35,
    difficulty: "orta",
    tags: ["Amdahl Yasası", "CPI", "Datapath", "ALU"],
    sources: [
      {
        id: "s-212-2",
        title: "Patterson & Hennessy (Ch. 1 & 4)",
        author: "Patterson & Hennessy",
        category: "ders-kitabi",
      },
      {
        id: "s-212-3",
        title: "MIT 6.004 Computation Structures",
        author: "Chris Terman (MIT OCW)",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`\text{CPU Time} = \text{IC} \times \text{CPI} \times T_{\text{clock}} = \frac{\text{IC} \times \text{CPI}}{f_{\text{clock}}}`,
      String.raw`S_{\text{toplam}} = \frac{1}{(1 - f) + \frac{f}{s}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

İki işlemciyi yalnızca saat frekansına (GHz) bakarak kıyaslamak **"Megahertz Efsanesi"** olarak bilinen klasik bir mühendislik hatasıdır. Bir işlemci yüksek saat hızına sahip olsa bile aynı işi yapmak için daha fazla komut çalıştırıyor (yüksek IC) veya komut başına daha çok saat çevrimi harcıyorsa (yüksek CPI) gerçekte daha yavaş olabilir.

Benzer şekilde, bir işlemcinin veya yazılımın yalnızca bir alt bileşenini (örneğin yalnızca kayan nokta birimini veya GPU çekirdeğini) sonsuz hızlandırsak bile programın geri kalan seri kısmı toplam hızlanmayı sınırlar. **İşlemci Başarım Denklemi**, **Amdahl Yasası** ve **Veri Yolu (Datapath)** analizi, donanım mimarlarının bu üç çarpan arasındaki ödünleşimleri sayısal olarak ölçmesini sağlar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

**Klasik İşlemci Başarım Denklemi (Iron Law):** Bir programın gerçek çalışma süresi üç bağımsız faktörün çarpımıdır:
$$\text{CPU Süresi} = \text{IC} \times \text{CPI}_{\text{ort}} \times T_{\text{clock}} = \frac{\text{IC} \times \text{CPI}_{\text{ort}}}{f_{\text{clock}}}$$
- **$\text{IC}$ (Instruction Count):** Derleyici ve ISA tarafından belirlenen dinamik komut sayısı.
- **$\text{CPI}_{\text{ort}}$ (Cycles Per Instruction):** Komut sınıflarının ağırlıklı ortalama çevrim sayısı ($\sum_{i} \text{oran}_i \times \text{CPI}_i$).
- **$T_{\text{clock}}$ (Saat Periyodu):** Donanım kritik yol (critical path) gecikmesine bağlı çevrim süresi ($1/f_{\text{clock}}$).

**Amdahl Yasası:** Toplam çalışma süresinin $f \in [0, 1]$ oranındaki bir kısmı $s > 1$ kat hızlandırılırsa elde edilen toplam hızlanma ($S_{\text{toplam}} = T_{\text{eski}} / T_{\text{yeni}}$):
$$S_{\text{toplam}} = \frac{1}{(1 - f) + \frac{f}{s}}, \qquad \lim_{s \to \infty} S_{\text{toplam}} = \frac{1}{1 - f}$$

**MIPS Veri Yolu (Datapath) Aşamaları:** Bir komut 5 temel donanım aşamasından geçer:
1. **IF (Instruction Fetch):** \`PC\` adresinden komut belleğinden (IMem) komutu oku, \`PC = PC + 4\`.
2. **ID (Instruction Decode):** Komutu çöz, yazmaç dosyasından \`rs\` ve \`rt\`'yi oku, 16-bit sabiti işaret genişlet.
3. **EX (Execute):** ALU ile aritmetik işlem, bellek adresi (\`base + offset\`) veya \`beq\` karşılaştırması yap.
4. **MEM (Memory Access):** Yalnızca \`lw\` (oku) ve \`sw\` (yaz) için veri belleğine (DMem) eriş.
5. **WB (Write Back):** ALU veya DMem sonucunu hedef yazmaca (\`rd\` veya \`rt\`) yaz.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: İşlemci Başarım Denklemi ve Derleyici Kıyaslaması
$4\text{ GHz}$ frekanslı bir işlemcide bir programın komut dağılımı şöyledir: $\%50$ ALU ($\text{CPI}=1$), $\%30$ Load/Store ($\text{CPI}=4$), $\%20$ Branch ($\text{CPI}=2$). Toplam dinamik komut sayısı $\text{IC} = 10^9$'dur.
1. $\text{CPI}_{\text{ort}} = (0.50 \times 1) + (0.30 \times 4) + (0.20 \times 2) = 0.5 + 1.2 + 0.4 = \mathbf{2.1}$.
2. $\text{CPU Süresi} = \frac{10^9 \times 2.1}{4 \times 10^9\text{ Hz}} = \mathbf{0.525\text{ saniye}}$.

Şimdi yeni bir derleyici ALU komutlarının sayısını yarıya indirip toplam komut sayısını $0.75 \times 10^9$'a düşürsün, ancak kalan komutların yeni oranları $\%33.3$ ALU, $\%40$ Load/Store, $\%26.7$ Branch olsun:
- Yeni $\text{CPI}_{\text{ort}} = (0.333 \times 1) + (0.40 \times 4) + (0.267 \times 2) \approx 2.467$ (CPI yükseldi!).
- Ancak $\text{CPU Süresi}_{\text{yeni}} = \frac{0.75 \times 10^9 \times 2.467}{4 \times 10^9} \approx \mathbf{0.463\text{ saniye}}$ olduğundan yeni derleyici $\%11.8$ daha hızlıdır!

### Örnek 2: Amdahl Yasası (Doğrudan ve Ters Çözüm)
1. **Ters Problem:** Bir işlemcinin kayan nokta (FP) birimi $10\times$ hızlandırıldığında ($s=10$) toplam program $2.5\times$ hızlanıyor. Programın yüzde kaçı FP işlemleridir?
   $$2.5 = \frac{1}{(1 - f) + \frac{f}{10}} \implies 1 - 0.9f = \frac{1}{2.5} = 0.4 \implies 0.9f = 0.6 \implies f = \mathbf{\%66.7}$$
2. **İmkânsızlık Sınırı:** Bir programın $\%40$'ı paralelleştirilebilir ($f = 0.40$), geri kalan $\%60$'ı kesinlikle seridir. Sonsuz çekirdekle ($s \to \infty$) bile elde edilebilecek en büyük hızlanma:
   $$S_{\max} = \frac{1}{1 - 0.40} = \frac{1}{0.60} \approx \mathbf{1.67\times}$$
   Dolayısıyla bu programda ne kadar çekirdek eklenirse eklensin $2\times$ hızlanmaya **ulaşılamaz**.

### Örnek 3: Tek Döngülü vs Çok Döngülü Veri Yolu Kritik Yol Analizi
Donanım birim gecikmeleri: IMem $= 200\text{ ps}$, RegFile (okuma veya yazma) $= 100\text{ ps}$, ALU $= 150\text{ ps}$, DMem $= 200\text{ ps}$, diğer birimler ihmal edilsin.
- **Tek Döngülü (Single-Cycle) Yollar:**
  - R-Type: $200 + 100 + 150 + 100 = 550\text{ ps}$
  - \`lw\`: $200 + 100 + 150 + 200 + 100 = \mathbf{750\text{ ps}}$ (Kritik yol!)
  - \`sw\`: $200 + 100 + 150 + 200 = 650\text{ ps}$
  - \`beq\`: $200 + 100 + 150 = 450\text{ ps}$
  Her komut 1 çevrimde bittiği için saat periyodu en yavaş komuta eşitlenmelidir: $T_{\text{tek}} = \mathbf{750\text{ ps}}$ ($1.33\text{ GHz}$).
- **Çok Döngülü (Multi-Cycle) Tasarım:** En yavaş aşama $200\text{ ps}$ olduğundan $T_{\text{çok}} = 200\text{ ps}$ ($5\text{ GHz}$) seçilir. Çevrim sayıları \`lw\`=5, \`sw\`=4, R-Type=4, \`beq\`=3 olur. Komut dağılımı $\%40$ R, $\%25$ \`lw\`, $\%15$ \`sw\`, $\%20$ \`beq\` ise:
  $$\text{CPI}_{\text{ort}} = 0.40(4) + 0.25(5) + 0.15(4) + 0.20(3) = 4.05 \implies \text{Ortalama Süre} = 4.05 \times 200 = 810\text{ ps}$$
  Boru hattı (pipelining) olmadan çok döngülü tasarım tek döngülüden biraz daha yavaş bile çıkabilir; ancak **5 aşamalı boru hattı** $T = 200\text{ ps}$ ve $\text{CPI} \approx 1$ ile $750/200 = \mathbf{3.75\times}$ hızlanma sağlar!

## 4. Karşılaştırma Tablosu ve Uygulama

**Ana Kontrol Sinyalleri Doğruluk Tablosu (Tek Döngülü MIPS):**

| Komut | \`RegDst\` | \`ALUSrc\` | \`MemtoReg\` | \`RegWrite\` | \`MemRead\` | \`MemWrite\` | \`Branch\` | \`ALUOp\` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **R-Type** | \`1\` (\`rd\`) | \`0\` (\`rt\`) | \`0\` (ALU) | \`1\` | \`0\` | \`0\` | \`0\` | \`10\` |
| **\`lw\`** | \`0\` (\`rt\`) | \`1\` (\`imm\`) | \`1\` (Mem) | \`1\` | \`1\` | \`0\` | \`0\` | \`00\` (Toplama) |
| **\`sw\`** | \`X\` | \`1\` (\`imm\`) | \`X\` | \`0\` | \`0\` | \`1\` | \`0\` | \`00\` (Toplama) |
| **\`beq\`** | \`X\` | \`0\` (\`rt\`) | \`X\` | \`0\` | \`0\` | \`0\` | \`1\` | \`01\` (Çıkarma) |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavda Dikkat Edilecek Noktalar:**
> 1. **Tek Başına CPI veya GHz Kıyaslaması Yapmayın:** Örnek 1'de görüldüğü gibi bir derleyici $\text{CPI}_{\text{ort}}$ değerini artırsa bile $\text{IC}$'yi daha çok düşürerek toplam süreyi iyileştirebilir. Her zaman üç çarpanı ($\text{IC} \times \text{CPI} \times T_{\text{clock}}$) birlikte değerlendirin.
> 2. **Amdahl Yasasında $f$ Payı:** Hızlandırılan kısmın oranı $f$, **iyileştirme öncesi (eski)** toplam sürenin yüzdesidir; yeni sürenin yüzdesi değildir!
> 3. **Kontrol Sinyallerinde \`MemtoReg\` ile \`RegWrite\`:** \`sw\` ve \`beq\` yazmaca yazma yapmadığı için \`RegWrite = 0\`'dır; bu durumda \`RegDst\` ve \`MemtoReg\` sinyalleri *"Umursanmaz (Don't Care — X)"* olur.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Bir programın çalışma süresinin $\%75$'i bellek erişimlerinden kaynaklanmaktadır. Bellek hızını $3\times$ artırırsak toplam hızlanma ne olur?
2. İşlemci A ($3\text{ GHz}$, $\text{CPI}=1.5$) ile İşlemci B ($2.5\text{ GHz}$, $\text{CPI}=1.0$) aynı programı aynı komut sayısı ($\text{IC}$) ile çalıştırıyor. Hangisi kaç kat hızlıdır?
3. Tek döngülü MIPS veri yolunda \`RegWrite\` sinyali donanımsal bir arıza nedeniyle sürekli \`0\`'a takılı kalırsa hangi komutlar doğru çalışmaya devam eder?

**Cevap Anahtarı:**
1. $S = \frac{1}{(1 - 0.75) + 0.75 / 3} = \frac{1}{0.25 + 0.25} = \mathbf{2.0\times}$.
2. İşlemci A süresi $\propto 1.5 / 3 = 0.50$; İşlemci B süresi $\propto 1.0 / 2.5 = 0.40$. İşlemci B, $0.50 / 0.40 = \mathbf{1.25\times}$ daha hızlıdır.
3. Yazmaç dosyasına yazmayan komutlar (**\`sw\`**, **\`beq\`** ve **\`j\`**) doğru çalışmaya devam eder; R-type ve \`lw\` sonuçlarını kaydedemez.`,
  },
];
