import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL121_TOPICS: Topic[] = [
  {
    id: "bil121-t1",
    courseId: "bil121",
    order: 1,
    title: "Önermeler Mantığı, İspat Teknikleri ve Matematiksel Tümevarım",
    summary:
      "Mantıksal eşdeğerlikler, doğruluk tabloları, niceleyiciler, 4 temel ispat yöntemi, çelişki ile √2 irrasyonelliği ve zayıf/güçlü tümevarım.",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["Mantık", "Tümevarım", "İspat Teknikleri", "Çelişki", "Niceleyiciler"],
    sources: [
      {
        id: "s-121-1",
        title: "Discrete Mathematics and Its Applications (Ch. 1 & 5)",
        author: "Kenneth H. Rosen",
        category: "ders-kitabi",
      },
      {
        id: "s-121-2",
        title: "MIT 6.042J Mathematics for Computer Science",
        author: "Lehman, Leighton & Meyer (MIT OCW)",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`p \rightarrow q \equiv \neg p \lor q \equiv \neg q \rightarrow \neg p`,
      String.raw`\neg(\forall x\, P(x)) \equiv \exists x\, \neg P(x), \quad \neg(\exists x\, P(x)) \equiv \forall x\, \neg P(x)`,
      String.raw`\sum_{i=1}^{n} i = \frac{n(n+1)}{2}, \quad \sum_{i=0}^{n} r^i = \frac{r^{n+1}-1}{r-1}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bilgisayar mühendisliğinde yazdığınız bir algoritmayı 100 farklı test verisiyle çalıştırıp doğru sonuç almanız, o algoritmanın **her girdi için** doğru çalışacağını kanıtlamaz. Edsger Dijkstra'nın ünlü sözüyle: *"Test etmek hataların varlığını gösterebilir, yokluğunu asla."* Doğal diller (Türkçe, İngilizce) belirsizliklerle doludur; oysa bir derleyici, bir işlemci doğrulama motoru veya bir veritabanı sorgu iyileştiricisi sıfır belirsizlik ister. **Önermeler ve yüklemler mantığı**, ifadeleri matematiksel bir dile çevirerek çelişkileri ve eşdeğerlikleri mekanik olarak denetlememizi sağlar.

**İspat teknikleri** ise sonsuz sayıdaki girdi için tek seferde kesinlik belgesi üretir. Özellikle **Matematiksel Tümevarım**, bilgisayar bilimindeki **özyineleme (recursion)** ve **döngü değişmezleri (loop invariants)** kavramlarının birebir matematiksel ikizidir: Bir domino taşının devrildiğini (taban adım) ve devrilen her taşın bir sonrakini devirdiğini (tümevarım adımı) kanıtladığınızda, sonsuz uzunluktaki bir zincirin tamamının devrileceğinden emin olursunuz.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Önermeler Mantığı ve Koşullu Önerme ($p \rightarrow q$)
Doğruluk değeri (Doğru \`D\` veya Yanlış \`Y\`) kesin olan bildirim cümlelerine **önerme** denir. $p \rightarrow q$ ("$p$ ise $q$") koşullu önermesi bir **sözleşme** gibidir: *"Eğer ödevini yaparsan ($p$), sana tam puan veririm ($q$)."* Bu sözleşme yalnızca öğrenci ödevini yaptığı halde ($p=\text{D}$) tam puan alamazsa ($q=\text{Y}$) bozulur. Öğrenci ödevini yapmadığında ($p=\text{Y}$) hocanın puan verip vermemesi sözleşmeyi ihlal etmez; bu nedenle $p=\text{Y}$ iken $p \rightarrow q$ **boşluktan doğru (vacuous truth)** kabul edilir.

Temel mantıksal eşdeğerlikler:
- **Koşullu Önerme Özdeşliği:** $p \rightarrow q \equiv \neg p \lor q$
- **De Morgan Yasaları:** $\neg(p \land q) \equiv \neg p \lor \neg q$ ve $\neg(p \lor q) \equiv \neg p \land \neg q$
- **Karşıt-Ters Denkliği:** $p \rightarrow q \equiv \neg q \rightarrow \neg p$

### Yüklemler Mantığı ve Niceleyiciler (Quantifiers)
Değişken içeren $P(x)$ açık önermeleri niceleyicilerle bağlanır:
- **Evrensel Niceleyici ($\forall x\, P(x)$):** Tanım kümesindeki *her* $x$ için $P(x)$ doğrudur. Tek bir karşı-örnek tüm ifadeyi yanlışlar.
- **Varlıksal Niceleyici ($\exists x\, P(x)$):** Tanım kümesinde $P(x)$'i sağlayan *en az bir* $x$ vardır. Tek bir örnek tüm ifadeyi doğrular.
- **Niceleyicilerde De Morgan:** $\neg(\forall x\, P(x)) \equiv \exists x\, \neg P(x)$ ve $\neg(\exists x\, P(x)) \equiv \forall x\, \neg P(x)$.
- **Sıra Duyarlılığı:** Farklı niceleyicilerin yeri değiştirilemez! Örneğin tam sayılarda $\forall x \exists y\, (x + y = 0)$ ("her sayının toplamsal tersi vardır") **Doğru** iken, $\exists y \forall x\, (x + y = 0)$ ("tüm sayılarla toplanınca sıfır veren tek bir evrensel $y$ vardır") **Yanlıştır**.

### Dört Temel İspat Yöntemi
$p \rightarrow q$ teoremini kanıtlamanın dört klasik yolu vardır:
1. **Doğrudan İspat (Direct Proof):** $p$'nin doğru olduğunu kabul edip tanımlar ve aksiyomlarla doğrudan $q$'ya ulaşılır.
2. **Karşıt-Ters ile İspat (Contrapositive):** $p \rightarrow q \equiv \neg q \rightarrow \neg p$ denkliğinden yararlanılır. $\neg q$ kabul edilip $\neg p$ gösterilir ($p$ karmaşık ama $\neg q$ somut bilgi veriyorsa idealdir).
3. **Çelişki ile İspat (Contradiction):** Teoremin yanlış olduğu, yani $p \land \neg q$ durumunun gerçekleştiği varsayılır; buradan imkansız bir çelişkiye ($r \land \neg r$) ulaşılıp varsayım çöker.
4. **Durum İncelemesi (Proof by Cases) / Karşı-Örnek:** Sonlu durumlar tek tek kanıtlanır ($n$ ya çifttir ya tektir); bir evrensel iddiayı çürütmek içinse tek bir karşı-örnek yeterlidir.

### Matematiksel Tümevarım (Zayıf ve Güçlü)
Bir $P(n)$ önermesini tüm $n \ge n_0$ tam sayıları için kanıtlamak üzere:
- **Zayıf Tümevarım:** (1) **Temel Adım:** $P(n_0)$ doğrulanır. (2) **Tümevarım Hipotezi (TH):** Keyfi bir $k \ge n_0$ için $P(k)$ doğru kabul edilir. (3) **Tümevarım Adımı:** TH kullanılarak $P(k+1)$ kanıtlanır.
- **Güçlü Tümevarım:** $P(k+1)$'i kanıtlarken yalnızca $P(k)$ yetmiyor, $P(n_0), P(n_0+1), \dots, P(k)$ ifadelerinin birden fazlasına ihtiyaç duyuluyorsa (örneğin bir sayının çarpanlara ayrılması veya ağaçların alt ağaçlara bölünmesi) tüm önceki adımlar hipotez olarak alınır.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Doğruluk Tablosu): $p \rightarrow q$ Türevlerinin Eşdeğerliği

| $p$ | $q$ | $p \rightarrow q$ | Karşıt-Ters ($\neg q \rightarrow \neg p$) | Karşıt ($q \rightarrow p$) | Ters ($\neg p \rightarrow \neg q$) |
| :---: | :---: | :---: | :---: | :---: | :---: |
| D | D | **D** | **D** | D | D |
| D | Y | **Y** | **Y** | D | D |
| Y | D | **D** | **D** | Y | Y |
| Y | Y | **D** | **D** | D | D |

Tabloda görüldüğü gibi **yalnızca $p \rightarrow q$ ile $\neg q \rightarrow \neg p$ sütunları birebir aynıdır**. Bir teorem doğruysa karşıtı ($q \rightarrow p$) doğru olmak zorunda değildir.

### Örnek 2 (Karşıt-Ters vs Çelişki ile İspat)
**A) Karşıt-Ters:** *"Eğer $n \in \mathbb{Z}$ için $n^2$ tek ise $n$ de tektir."*
Doğrudan $n^2 = 2k+1$ yazıp karekök almak zorlaşır. Bunun yerine karşıt-tersi olan *"Eğer $n$ çift ise $n^2$ de çifttir"* ifadesini kanıtlayalım:
- $n$ çift olsun $\implies n = 2k$ ($k \in \mathbb{Z}$).
- $n^2 = (2k)^2 = 4k^2 = 2(2k^2)$. $2k^2 \in \mathbb{Z}$ olduğundan $n^2$ çifttir. Karşıt-ters doğru olduğu için asıl önerme de doğrudur. $\blacksquare$

**B) Çelişki ile İspat:** *"$\sqrt{2}$ irrasyoneldir."*
1. Çelişki varsayımı: $\sqrt{2}$ rasyonel olsun. O halde aralarında asal ($\gcd(a,b)=1$) iki tam sayı ile $\sqrt{2} = \frac{a}{b}$ ($b \ne 0$) yazılabilir.
2. Karesini alalım: $2 = \frac{a^2}{b^2} \implies a^2 = 2b^2$.
3. $a^2$ çift olduğundan (yukarıdaki A şıkkı gereği) $a$ da çifttir; yani $a = 2m$ ($m \in \mathbb{Z}$).
4. Yerine koyalım: $(2m)^2 = 2b^2 \implies 4m^2 = 2b^2 \implies b^2 = 2m^2 \implies b$ de çifttir.
5. Hem $a$ hem $b$ çift çıktığı için $2 \mid \gcd(a,b)$ olur; bu durum $\gcd(a,b) = 1$ kabulüyle **çelişir**. Dolayısıyla $\sqrt{2}$ irrasyoneldir. $\blacksquare$

### Örnek 3 (Zayıf Tümevarım): Eşitsizlik İspatı
*"Tüm $n \ge 4$ tam sayıları için $2^n < n!$ olduğunu kanıtlayınız."*
1. **Temel Adım ($n = 4$):** $2^4 = 16 < 24 = 4!$. Sağlanır.
2. **Tümevarım Hipotezi:** Keyfi bir $k \ge 4$ için $2^k < k!$ doğru olsun.
3. **Tümevarım Adımı ($n = k+1$):** $k \ge 4$ olduğu için $k + 1 \ge 5 > 2$ eşitsizliği geçerlidir. Buna göre:
   $$2^{k+1} = 2 \cdot 2^k < 2 \cdot k! < (k+1) \cdot k! = (k+1)!$$
   İstenen $2^{k+1} < (k+1)!$ eşitsizliği elde edildi. $\blacksquare$

### Örnek 4 (İleri / Sınav Tipi — Güçlü Tümevarım): Madeni Para Problemi
*"12 TL ve üzerindeki her tam sayı tutarı $n \ge 12$, yalnızca 4 TL ve 5 TL'lik paralar kullanılarak ödenebilir."*
- **Temel Adımlar ($n = 12, 13, 14, 15$):** Adımımızda $k-3$'e geri döneceğimiz için **4 adet taban durum** kontrol edilmelidir:
  - $12 = 4 + 4 + 4$
  - $13 = 4 + 4 + 5$
  - $14 = 4 + 5 + 5$
  - $15 = 5 + 5 + 5$
- **Güçlü Tümevarım Hipotezi:** $12 \le j \le k$ aralığındaki tüm $j$ tutarlarının ($k \ge 15$) ödenebildiğini varsayalım.
- **Tümevarım Adımı ($k + 1$):** $k \ge 15$ olduğu için $(k+1) - 4 = k - 3 \ge 12$ ve $k - 3 \le k$'dır. Güçlü hipoteze göre $k - 3$ tutarı 4 ve 5 TL'liklerle ödenebilir; üzerine bir adet 4 TL eklenirse $(k - 3) + 4 = k + 1$ tutarı da ödenmiş olur. $\blacksquare$

## 4. Karşılaştırma Tablosu ve Uygulama

| İspat Yöntemi | Ne Zaman Kullanılır? | Kanıt İskeleti |
| :--- | :--- | :--- |
| **Doğrudan İspat** | $p$ doğrudan cebirsel formül veriyorsa | $p$'yi aç $\to$ cebirsel adım $\to$ $q$'ya var |
| **Karşıt-Ters** | $q$'nun değili ($\neg q$) $p$'den daha sade bilgi veriyorsa | $\neg q$ kabul et $\to$ $\neg p$'yi göster |
| **Çelişki ile İspat** | "Yoktur, irrasyoneldir, sonsuzdur" gibi negatif iddialarda | $p \land \neg q$ varsay $\to$ imkansız çelişki bul |
| **Zayıf Tümevarım** | $P(k+1)$ yalnızca bir önceki $P(k)$'ye bağlıysa | $P(n_0)$ göster, $P(k) \implies P(k+1)$ kanıtla |
| **Güçlü Tümevarım** | $P(k+1)$, $k-c$ veya çarpanlar gibi eski adımlara bağlıysa | $c$ adet taban göster, $\forall j \le k\; P(j) \implies P(k+1)$ |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: Döngüsel Akıl Yürütme (Circular Reasoning).** Tümevarım adımında kanıtlamak istediğiniz $P(k+1)$ eşitliğini doğruymuş gibi yazıp iki tarafı sadeleştirmeye çalışmayın! Her zaman sol taraftan başlayıp yalnızca $P(k)$ hipotezini yerine koyarak sağ tarafa ulaşın.

> **Hata 2: Güçlü Tümevarımda Eksik Taban Durum.** Örneğin 4 TL eklediğimiz madeni para probleminde yalnızca $n=12$'yi taban alsaydık $n=13$ için $13-4=9 < 12$ olduğundan hipoteze düşemezdik! Geriye kaç adım sıçrıyorsanız o kadar ardışık taban durum doğrulamanız gerekir.

> **Sınav İpucu:** Bir ifadenin yanlışlığını göstermek için sayfalarca denklem yazmanıza gerek yoktur; $\forall x\, P(x)$ ifadesini çürütmek için **tek bir somut karşı-örnek** bulmanız tam puan getirir (örneğin "$n^2 + n + 41$ her zaman asaldır" iddiası $n=41$ için $41^2+41+41 = 41 \cdot 43$ ile çürütülür).

## 6. Kendini Dene (Mini Kontrol Soruları)

1. "Eğer sunucu çalışıyorsa, ağ bağlantısı aktiftir" ($p \rightarrow q$) önermesinin **karşıt-tersini** ve **değilini ($\neg(p \rightarrow q)$)** yazınız.
2. $\forall x \in \mathbb{R},\; \exists y \in \mathbb{R},\; (x \cdot y = 1)$ önermesi doğru mudur? Yanlışsa karşı-örnekle açıklayınız.
3. Tüm $n \ge 1$ için $\sum_{i=1}^{n} (2i - 1) = n^2$ olduğunu zayıf tümevarımla gösteriniz.

**Kısa Cevap Anahtarı:**
1. Karşıt-ters: "Ağ bağlantısı aktif değilse sunucu çalışmıyordur" ($\neg q \rightarrow \neg p$). Değili: "Sunucu çalışıyor **ve** ağ bağlantısı aktif değildir" ($p \land \neg q$).
2. **Yanlıştır.** Karşı-örnek: $x = 0$ için $0 \cdot y = 1$ eşitliğini sağlayan hiçbir $y \in \mathbb{R}$ yoktur.
3. $n=1$: $1 = 1^2$. TH: $\sum_{i=1}^{k}(2i-1) = k^2$. Adım: $k^2 + (2(k+1)-1) = k^2 + 2k + 1 = (k+1)^2$. $\blacksquare$`,
  },
  {
    id: "bil121-t3",
    courseId: "bil121",
    order: 2,
    title: "Diziler, Toplam Formülleri ve Ayrık Matematikte Matrisler (0-1 Boolean Matrisler)",
    summary:
      "Aritmetik/geometrik diziler, özyineleme bağıntıları, sigma ve çift katlı toplamlar, teleskopik toplamlar, standart matris çarpımı, transpoz/simetri ve 0-1 Boolean matrislerde birleşim, kesişim, Boolean çarpım ve erişilebilirlik kuvvetleri.",
    estimatedMinutes: 60,
    difficulty: "orta",
    tags: ["Diziler", "Toplam Formülleri", "Matrisler", "Boolean Matris"],
    sources: [
      {
        id: "s-121-4",
        title: "Discrete Mathematics and Its Applications (Ch. 2.4 & 2.6)",
        author: "Kenneth H. Rosen",
        category: "ders-kitabi",
      },
      {
        id: "s-121-5",
        title: "MIT 6.042J Mathematics for Computer Science",
        author: "Lehman, Leighton & Meyer (MIT OCW)",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`\sum_{k=1}^{n} k = \frac{n(n+1)}{2}, \quad \sum_{k=1}^{n} k^2 = \frac{n(n+1)(2n+1)}{6}, \quad \sum_{k=0}^{n} ar^k = a\frac{r^{n+1}-1}{r-1}`,
      String.raw`(AB)_{ij} = \sum_{k=1}^{p} a_{ik} b_{kj}, \qquad (A \odot B)_{ij} = \bigvee_{k=1}^{p} (a_{ik} \land b_{kj})`,
      String.raw`A^{[r]} = A^{[r-1]} \odot A \quad (r \ge 2), \qquad (AB)^T = B^T A^T`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bilgisayar biliminde bir program ayrık (discrete) adımlarla ilerler: Bir \`for\` döngüsünün sayaç değerleri bir **dizi**, özyinelemeli fonksiyonların maliyetleri bir **özyineleme bağıntısı**, iç içe döngülerin toplam adım sayısı ise **sigma ($\sum$) toplamları** ile ifade edilir. Kapalı formülleri bilmeden bir algoritmanın maliyetini analitik olarak hesaplayamayız.

**Matrisler** ve özellikle **0-1 (Boolean) matrisler** ise bağıntıları ve graf ağlarını bellekte temsil etmenin temel yoludur. Yönlendirici ağlarında hangi düğümden hangisine bağlantı bulunduğu $0$ ve $1$'lerden oluşan komşuluk matrisinde tutulur; **Boolean çarpım ($A \odot B$)** ve kuvvetler ($A^{[r]}$) ise iki düğüm arasında tam $r$ adımda yol (multi-hop reachability) olup olmadığını mekanik olarak verir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Diziler ve Özyineleme Bağıntıları
Dizi, $\mathbb{Z}_{\ge 0}$ veya $\mathbb{Z}_{\ge 1}$'den reel sayılara tanımlı bir $\{a_n\}$ fonksiyonudur:
- **Aritmetik Dizi:** $a_n = a + nd$ ($n \ge 0$, ilk terim $a$, ortak fark $d$).
- **Geometrik Dizi:** $a_n = ar^n$ ($n \ge 0$, ilk terim $a$, ortak oran $r \ne 0$).
- **Özyineleme Bağıntısı:** $a_n$'nin önceki terimler cinsinden tanımı ve **başlangıç koşulu**dur. Örneğin $a_n = 2a_{n-1} + 1$, $a_0 = 0$ için geri yerine koyma ile $a_n = 2^n - 1$ bulunur.

### Sigma ($\sum$) Toplam Notasyonu ve Kapalı Formlar
$$\sum_{k=m}^{n} a_k = a_m + a_{m+1} + \dots + a_n \quad (\text{Terim sayısı: } n - m + 1)$$
- **Doğrusallık ve İndeks Kaydırma:** $\sum (c\,a_k + b_k) = c\sum a_k + \sum b_k$ ve $\sum_{k=m}^{n} a_k = \sum_{j=m+s}^{n+s} a_{j-s}$.
- **Temel Kuvvet Toplamları:** $\sum_{k=1}^{n} k = \frac{n(n+1)}{2}$, $\sum_{k=1}^{n} k^2 = \frac{n(n+1)(2n+1)}{6}$, $\sum_{k=1}^{n} k^3 = \left(\frac{n(n+1)}{2}\right)^2$.
- **Geometrik Toplam ($r \ne 1$):** $\sum_{k=0}^{n} ar^k = a\frac{r^{n+1}-1}{r-1}$ ($r=1$ ise $(n+1)a$).
- **Teleskopik Toplam:** $\sum_{k=1}^{n} (b_k - b_{k+1}) = b_1 - b_{n+1}$ (ara terimler birbirini götürür).
- **Çift Katlı Toplam:** $\sum_{i=1}^{n} \sum_{j=1}^{i} f(i,j)$ ifadesinde önce $i$ sabit tutularak iç toplam çözülür, sonuç dış toplama yazılır.

### Matrisler, Çarpım, Transpoz ve Simetri
- **Toplama:** Aynı boyuttaki ($m \times n$) matrislerde $(A+B)_{ij} = a_{ij} + b_{ij}$.
- **Matris Çarpımı:** $A$ ($m \times p$) ve $B$ ($p \times n$) için $(AB)_{ij} = \sum_{k=1}^{p} a_{ik}b_{kj}$ ($m \times n$). Birleşmelidir ($(AB)C = A(BC)$), değişmeli değildir ($AB \ne BA$).
- **Birim Matris ($I_n$):** Köşegende $1$, diğer yerlerde $0$; $I_m A = A I_n = A$.
- **Transpoz ($A^T$) ve Simetri:** $(A^T)_{ij} = a_{ji}$ ve $(AB)^T = B^T A^T$. Kare matriste $A = A^T$ ise $A$ **simetriktir**.

### 0-1 (Boolean) Matrisler ve Boolean Çarpım ($A \odot B$)
Elemanları $\{0, 1\}$ olan matrislerde $+$ yerine $\lor$ (VEYA), $\times$ yerine $\land$ (VE) kullanılır:
- **Birleşim (Join):** $(A \vee B)_{ij} = a_{ij} \lor b_{ij}$. **Kesişim (Meet):** $(A \wedge B)_{ij} = a_{ij} \land b_{ij}$.
- **Boolean Çarpım ($A \odot B$):** $A_{m \times p}$ ve $B_{p \times n}$ için:
  $$(A \odot B)_{ij} = \bigvee_{k=1}^{p} (a_{ik} \land b_{kj})$$
- **Boolean Kuvvetleri ($A^{[r]}$):** $A^{[0]} = I_n$, $A^{[1]} = A$, $A^{[r]} = A^{[r-1]} \odot A$. Komşuluk matrisi $A$ olan bir grafta $(A^{[r]})_{ij} = 1$ olması $i$'den $j$'ye **tam $r$ adımda** yol bulunduğunu gösterir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Dizi Genel Terimi ve Teleskopik Toplam
**A)** $a_0 = 3$, $a_n = a_{n-1} + 4$ ($n \ge 1$) için $a_1=7, a_2=11 \implies a_n = 3 + 4n$. Geometrik toplam $\sum_{k=0}^{4} 2 \cdot 3^k = 2 \cdot \frac{3^5 - 1}{3 - 1} = 242$.
**B)** $S_n = \sum_{k=1}^{n} \frac{1}{k(k+1)}$ toplamını bulalım:
- Kesirlere ayırma: $\frac{1}{k(k+1)} = \frac{1}{k} - \frac{1}{k+1}$.
- Açılım: $S_n = \left(1 - \frac{1}{2}\right) + \left(\frac{1}{2} - \frac{1}{3}\right) + \dots + \left(\frac{1}{n} - \frac{1}{n+1}\right) = 1 - \frac{1}{n+1} = \frac{n}{n+1}$.

### Örnek 2: Çift Katlı Toplam Hesaplama
$T = \sum_{i=1}^{n} \sum_{j=1}^{i} 3j$ toplamını kapalı forma dönüştürelim:
1. İç toplam ($i$ sabit): $\sum_{j=1}^{i} 3j = 3\frac{i(i+1)}{2} = \frac{3}{2}(i^2 + i)$.
2. Dış toplam: $T = \frac{3}{2}\left(\frac{n(n+1)(2n+1)}{6} + \frac{n(n+1)}{2}\right) = \frac{3}{2}\cdot\frac{n(n+1)}{6}(2n + 4) = \frac{n(n+1)(n+2)}{2}$.
*(Sağlama $n=3$: $3 + (3+6) + (3+6+9) = 30 = \frac{3 \cdot 4 \cdot 5}{2}$.)*

### Örnek 3: Matris Çarpımı ve $A A^T$ Simetrisi
$A = \begin{bmatrix} 1 & 0 & 2 \\ -1 & 3 & 1 \end{bmatrix}$ için $A^T = \begin{bmatrix} 1 & -1 \\ 0 & 3 \\ 2 & 1 \end{bmatrix}$ ($3 \times 2$). Çarpım $C = A A^T$ ($2 \times 2$):
- $c_{11} = 1^2+0^2+2^2 = 5$, $c_{12} = 1(-1)+0(3)+2(1) = 1$, $c_{21} = (-1)(1)+3(0)+1(2) = 1$, $c_{22} = (-1)^2+3^2+1^2 = 11$.
- $C = \begin{bmatrix} 5 & 1 \\ 1 & 11 \end{bmatrix} = C^T$ (simetrik). Genel kanıt: $(A A^T)^T = (A^T)^T A^T = A A^T$.

### Örnek 4 (Sınav Tipi): 0-1 Boolean Matrislerde $A \vee B$, $A \wedge B$, $A \odot B$ ve $A^{[2]}$
$$A = \begin{bmatrix} 1 & 0 & 1 \\ 0 & 1 & 0 \\ 1 & 1 & 0 \end{bmatrix}, \qquad B = \begin{bmatrix} 0 & 1 & 0 \\ 1 & 0 & 1 \\ 1 & 0 & 0 \end{bmatrix}$$
1. **Birleşim ve Kesişim:**
   $$A \vee B = \begin{bmatrix} 1 & 1 & 1 \\ 1 & 1 & 1 \\ 1 & 1 & 0 \end{bmatrix}, \qquad A \wedge B = \begin{bmatrix} 0 & 0 & 0 \\ 0 & 0 & 0 \\ 1 & 0 & 0 \end{bmatrix}$$
2. **Boolean Çarpım ($A \odot B$):** Satır-sütun eşleşmesinde $\times \to \land$ ve $+ \to \lor$ uygulanır:
   - 1. satır $(1, 0, 1)$ ile $B$'nin sütunları:
     - 1. sütun $(0,1,1)^T$: $(1\land 0)\lor(0\land 1)\lor(1\land 1) = 0\lor 0\lor 1 = 1$
     - 2. sütun $(1,0,0)^T$: $(1\land 1)\lor(0\land 0)\lor(1\land 0) = 1\lor 0\lor 0 = 1$
     - 3. sütun $(0,1,0)^T$: $(1\land 0)\lor(0\land 1)\lor(1\land 0) = 0$
   - 2. satır $(0, 1, 0)$ ile $B$'nin sütunları: $(0\land 0)\lor(1\land 1)\lor(0\land 1) = 1$, $(0\land 1)\lor(1\land 0)\lor(0\land 0) = 0$, $(0\land 0)\lor(1\land 1)\lor(0\land 0) = 1$.
   - 3. satır $(1, 1, 0)$ ile $B$'nin sütunları: sırasıyla $1,\; 1,\; 1$.
   $$A \odot B = \begin{bmatrix} 1 & 1 & 0 \\ 1 & 0 & 1 \\ 1 & 1 & 1 \end{bmatrix}$$
3. **2-Adımlı Erişilebilirlik ($A^{[2]} = A \odot A$):**
   Örneğin $(A^{[2]})_{12}$ hücresi $(1,0,1) \odot (0,1,1)^T = (1\land 0)\lor(0\land 1)\lor(1\land 1) = 1$ olur; tüm hücreler hesaplandığında:
   $$A^{[2]} = \begin{bmatrix} 1 & 1 & 1 \\ 0 & 1 & 0 \\ 1 & 1 & 1 \end{bmatrix}$$
   $A$'da $a_{12} = 0$ olsa da $1 \to 3$ ($a_{13}=1$) ve $3 \to 2$ ($a_{32}=1$) yolu sayesinde $(A^{[2]})_{12} = 1$ çıkar.

## 4. Karşılaştırma Tablosu ve Uygulama

### Kapalı Form Toplamlar ve Matris İşlemleri

| Toplam İfadesi | Kapalı Form | Not / Şart |
| :--- | :--- | :--- |
| $\sum_{k=m}^{n} c$ | $c(n - m + 1)$ | $m \le n$, sabit toplamı |
| $\sum_{k=1}^{n} k$ | $\frac{n(n+1)}{2}$ | Üçgensel döngü toplamı |
| $\sum_{k=1}^{n} k^2$ | $\frac{n(n+1)(2n+1)}{6}$ | Kareler toplamı |
| $\sum_{k=0}^{n} ar^k$ | $a\frac{r^{n+1}-1}{r-1}$ | $r \ne 1$ ($\lvert r \rvert < 1$ sonsuz seri: $\frac{a}{1-r}$) |

| Özellik | Standart Matris ($\mathbb{R}$) | 0-1 Boolean Matris ($\{0, 1\}$) |
| :--- | :--- | :--- |
| **Birleştirme** | $a_{ij} + b_{ij}$ | Join: $a_{ij} \lor b_{ij}$, Meet: $a_{ij} \land b_{ij}$ |
| **Çarpım** | $\sum_{k=1}^{p} a_{ik} b_{kj}$ ($+$, $\times$) | $\bigvee_{k=1}^{p} (a_{ik} \land b_{kj})$ ($\lor$, $\land$) |
| **$r$. Kuvvet** | $A^r_{ij}$: tam $r$ uzunluklu yol **sayısı** | $A^{[r]}_{ij} \in \{0,1\}$: $r$ adımda yol **varlığı** |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: Alt Sınır Kayması (Off-by-One).** $\sum_{k=1}^{n} 1 = n$ iken $\sum_{k=0}^{n} 1 = n + 1$'dir. Geometrik toplam $\sum_{k=0}^{n} r^k = \frac{r^{n+1}-1}{r-1}$ formülü $k=0$'dan başlar; $k=1$'den başlıyorsa $r^0=1$'i çıkarmayı unutmayın.

> **Hata 2: Boolean Çarpımda $+ / \times$ Kullanmak.** $A \odot B$ içinde $(1\land 1) + (1\land 1) = 2$ yazmayın! $1 \lor 1 = 1$'dir; Boolean matriste tüm hücreler $\{0, 1\}$ kümesinde kalır.

> **Hata 3: Boyut Uyumsuzluğu.** $A_{m \times p}$ ile $B_{q \times n}$ yalnızca $p = q$ ise çarpılır; $AB$ tanımlıyken $BA$ tanımsız olabilir.

> **Sınav İpucu:** Çift katlı bir $\sum_{i=1}^{n} \sum_{j=1}^{i} c$ toplamında iç sınır $i$'ye bağlıdır; sakın iç toplamı $c \cdot n$ gibi alıp doğrudan $c \cdot n^2$ yazmayın — $j$ değişkeni $i$'ye kadar gittiği için sonuç $c \cdot \frac{n(n+1)}{2}$ olur.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $\sum_{k=2}^{n} (2k + 1)$ toplamını $n \ge 2$ için kapalı formda hesaplayınız.
2. $A$ ($3 \times 4$) ve $B$ ($4 \times 2$) matrisleri için $AB$, $BA$ ve $B^T A^T$ çarpımlarından hangileri tanımlıdır ve boyutları nedir?
3. $M = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$ 0-1 matrisi için $M^{[2]}$ ve $M^{[3]}$ matrislerini bulunuz.

**Kısa Cevap Anahtarı:**
1. $\sum_{k=1}^{n}(2k+1) - 3 = (n(n+1)+n) - 3 = n^2 + 2n - 3 = (n+3)(n-1)$.
2. $AB$ tanımlı ($3 \times 2$); $BA$ tanımsız ($2 \ne 3$); $B^T A^T = (AB)^T$ tanımlı ($2 \times 3$).
3. $M^{[2]} = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix} = I_2$, $M^{[3]} = I_2 \odot M = M = \begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$.`,
  },
  {
    id: "bil121-t4",
    courseId: "bil121",
    order: 3,
    title: "Algoritmalar, Akış Diyagramları, Big-O Notasyonu ve Zaman Karmaşıklığı Analizi",
    summary:
      "Algoritmanın 7 özelliği, akış diyagramı şekilleri ve izleme tabloları, Big-O/Omega/Theta tanımları, tanık sabitleri (C, k) kanıtları, toplam/çarpım kuralları ile fonksiyonların Big-O analizi ve döngü zaman karmaşıklığı.",
    estimatedMinutes: 60,
    difficulty: "orta",
    tags: ["Algoritmalar", "Akış Diyagramları", "Big-O", "Zaman Karmaşıklığı"],
    sources: [
      {
        id: "s-121-6",
        title: "Discrete Mathematics and Its Applications (Ch. 3.1, 3.2, 3.3)",
        author: "Kenneth H. Rosen",
        category: "ders-kitabi",
      },
      {
        id: "s-121-7",
        title: "OMÜ BİL121 Ayrık Matematik Ders Notları",
        author: "OMÜ Bilgisayar Mühendisliği Bölümü",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`f(x) = O(g(x)) \iff \exists C > 0,\, \exists k,\; \forall x > k:\; |f(x)| \le C|g(x)|`,
      String.raw`(f_1 + f_2)(x) = O(\max(|g_1(x)|, |g_2(x)|)), \qquad (f_1 \cdot f_2)(x) = O(g_1(x)g_2(x))`,
      String.raw`\sum_{i=1}^{n} i = \Theta(n^2), \qquad \log(n!) = \Theta(n \log n), \qquad n! = O(n^n)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Aynı sıralama problemini çözen iki program düşünün: Birincisi $O(n^2)$ karmaşıklıkla 5 GHz'lik bir sunucuda, ikincisi $O(n \log n)$ ile eski bir dizüstü bilgisayarda çalışsın. Küçük girdilerde ($n=10$) donanım hızı birinciyi öne geçirebilir; ancak $n = 10^7$ olduğunda $n^2 = 10^{14}$ işlem saatler sürerken, $n \log_2 n \approx 2{,}3 \times 10^8$ işlem saniyeler içinde tamamlanır.

Bu nedenle algoritma kalitesi GHz cinsinden saat hızıyla değil, $n \to \infty$ iken büyüme hızıyla ölçülür. **Big-O notasyonu** donanım ve sabit çarpan gürültüsünü temizleyerek ölçeklenebilirliği karşılaştırır; **algoritma özellikleri** ve **akış diyagramları (flowcharts)** ise kodlamadan önce mantığı ve sonlanmayı kesinleştirir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Algoritmanın 7 Temel Özelliği ve Akış Diyagramları
Bir **algoritma**, iyi tanımlanmış bir problemi çözen sonlu ve kesin adımlar dizisidir; şu **7 özelliği** sağlamalıdır:
1. **Girdi:** Sıfır veya daha fazla tanımlı girdi alır.
2. **Çıktı:** En az bir sonuç üretir.
3. **Kesinlik (Definiteness):** Her adım yoruma kapalıdır (\`x = x + 1\`).
4. **Doğruluk:** Geçerli her girdi için doğru çıktıyı verir.
5. **Sonluluk (Finiteness):** Sonlu adımda mutlaka durur.
6. **Etkinlik (Effectiveness):** Her adım temel işlemlerle sonlu sürede yapılabilir.
7. **Genellik:** Tek bir örneğe değil tüm geçerli girdilere uygulanır.

**Akış Diyagramı Standart Şekilleri:**
- **Oval:** Başla / Bitir.
- **Paralelkenar:** Girdi / Çıktı (\`Oku N\`, \`Yaz max\`).
- **Dikdörtgen:** İşlem / Atama (\`i = i + 1\`).
- **Eşkenar Dörtgen:** Karar / Koşul (\`i <= N?\`, Evet/Hayır dalları ve döngü geri-dönüş okları).
- **Akış Okları:** Kontrol akış yönü.

### Asimptotik Gösterimler ve Tanık Sabitleri $(C, k)$
- **Big-O (Üst Sınır):** $\exists C > 0,\; \exists k,\; \forall x > k:\; \lvert f(x) \rvert \le C \lvert g(x) \rvert \implies f(x) = O(g(x))$. $(C, k)$ çiftine **tanık sabitleri** denir.
- **Big-Omega (Alt Sınır):** $\exists C > 0,\; \exists k,\; \forall x > k:\; \lvert f(x) \rvert \ge C \lvert g(x) \rvert \implies f(x) = \Omega(g(x))$.
- **Big-Theta (Sıkı Sınır):** Hem $O(g(x))$ hem $\Omega(g(x))$ sağlanıyorsa $f(x) = \Theta(g(x))$.
- **Tanık Bulma Yöntemi:** Polinomlarda genellikle $k = 1$ seçilir; çünkü $x > 1$ iken $1 < x < x^2 < \dots < x^m$ olduğundan tüm alt terimler $x^m$'ye büyütülüp katsayıların mutlak değer toplamı $C$ olarak alınır.

### Verilen Bir Fonksiyonun Big-O Gösterimini Bulma Kuralları
1. **Polinom Teoremi:** $a_m x^m + \dots + a_0 = O(x^m)$ (en büyük derece kalır, katsayı atılır).
2. **Toplam Kuralı:** $(f_1 + f_2)(x) = O\big(\max(\lvert g_1(x) \rvert, \lvert g_2(x) \rvert)\big)$.
3. **Çarpım Kuralı:** $(f_1 \cdot f_2)(x) = O\big(g_1(x) \cdot g_2(x)\big)$.
4. **Logaritma Taban Bağımsızlığı:** $\log_a n = \frac{\log_b n}{\log_b a}$ sabit çarpan ürettiğinden tüm tabanlarda $O(\log n)$ eşdeğerdir.
5. **Faktöriyel Üst Sınırı ve Hiyerarşi:** $n! \le n^n \implies n! = O(n^n)$ ve $\log(n!) = O(n \log n)$ (Stirling ile $\Theta(n \log n)$). Büyüme sırası:
   $$1 \prec \log n \prec \sqrt{n} \prec n \prec n \log n \prec n^2 \prec n^3 \prec 2^n \prec n! \prec n^n$$

### Zaman Karmaşıklığı Analizi (Time Complexity)
En kötü durumda yapılan **temel işlemlerin** (karşılaştırma, atama) sayısı $n$ cinsinden ölçülür:
- **Ardışık Bloklar:** Toplam kuralı ($T_1 + T_2 = O(\max(T_1, T_2))$).
- **Dikdörtgen İç İçe Döngüler:** $n \times m \implies \Theta(nm)$ (kare ise $\Theta(n^2)$).
- **Üçgensel İç İçe Döngüler:** $\sum_{i=1}^{n} i = \frac{n(n+1)}{2} = \Theta(n^2)$.
- **İkiye Bölen / Katlayan Döngüler:** Sayaç $2$ ile çarpılır veya bölünürse $\Theta(\log n)$. Akış diyagramında karar kutusunun geri-dönüş okunun tekrar sayısı karmaşıklığı verir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Akış Diyagramı, İzleme Tablosu ve Karmaşıklık
$A[1..N]$ dizisinde en büyük elemanı bulan akış diyagramı ve $A=[4,9,2,7]$ ($N=4$) izlemesi:

\`\`\`text
[Oval: BAŞLA] -> [Paralelkenar: Oku N, A[1..N]] -> [Dikdörtgen: max = A[1], i = 2]
                                                           |
                                                           v
[Oval: BİTİR] <- [Paralelkenar: Yaz max] <-(Hayır)-- <Karar: i <= N ?> <--+
                                                           | (Evet)       |
                                                           v              |
                         +--(Hayır)-- <Karar: A[i] > max ?>               |
                         |                  | (Evet)                      |
                         |                  v                             |
                         +-----> [Dikdörtgen: max = A[i]] -> [i = i + 1] -+
\`\`\`

| Adım | $i$ | $i \le 4$ | $A[i]$ | $A[i] > \text{max}$ | Yeni $\text{max}$ |
| :---: | :---: | :---: | :---: | :---: | :---: |
| Başlangıç | $2$ | — | — | — | $4$ |
| 1. Tur | $2$ | Evet | $9$ | $9 > 4$ (Evet) | $9$ |
| 2. Tur | $3$ | Evet | $2$ | $2 > 9$ (Hayır) | $9$ |
| 3. Tur | $4$ | Evet | $7$ | $7 > 9$ (Hayır) | $9$ |
| Çıkış | $5$ | Hayır | — | \`Yaz 9\` | $9$ |

Döngü $N-1$ kez döndüğü ve her turda sabit işlem yaptığı için karmaşıklık **$\Theta(N)$**'dir.

### Örnek 2: Tanık Sabitleri $(C, k)$ Kanıtı ve Aksini Gösterme
**A)** $f(x) = 3x^3 + 5x^2 + 10x + 7 = O(x^3)$ kanıtı:
- $k = 1$ seçelim. $x > 1$ için $x^2 < x^3$, $x < x^3$, $1 < x^3$ geçerlidir:
  $$\lvert f(x) \rvert \le 3x^3 + 5x^3 + 10x^3 + 7x^3 = 25x^3$$
- Yani **$C = 25,\; k = 1$** geçerli tanıktır.

**B)** $x^2 \ne O(x)$ kanıtı (çelişki):
- $x^2 = O(x)$ olsaydı $\exists C > 0, \exists k$ için $\forall x > k: x^2 \le Cx \implies x \le C$ ($x>0$) olurdu.
- $x_0 = \max(k, C) + 1$ seçilirse hem $x_0 > k$ hem $x_0 > C$ olur; çelişki! $\blacksquare$

### Örnek 3: Karmaşık Fonksiyonların En Sıkı Big-O Gösterimi
- **A)** $f(n) = (n^2 \log n + 5n^3)(n + 2^n)$:
  - İlk parantez: $n^2 \log n = O(n^3) \implies n^2 \log n + 5n^3 = O(n^3)$ (Toplam Kuralı).
  - İkinci parantez: $n + 2^n = O(2^n)$.
  - Çarpım Kuralı: **$f(n) = O(n^3 \cdot 2^n)$**.
- **B)** $g(n) = (n \log n + 1)^2 + (\log n + 1)(n^2 + 1)$:
  - İlk terim: $(O(n \log n))^2 = O(n^2 \log^2 n)$.
  - İkinci terim: $O(\log n) \cdot O(n^2) = O(n^2 \log n)$.
  - Toplam Kuralı: $\log^2 n > \log n \implies$ **$g(n) = O(n^2 \log^2 n)$**.

### Örnek 4: Sözde Kod (Pseudocode) Döngü Karmaşıklıkları

\`\`\`text
// Yapı A (Üçgensel)       // Yapı B (Geometrik İç)      // Yapı C (Ardışık)
for i = 1 to n:            for i = 1 to n:                for i = 1 to n: sum += i
  for j = i to n:            j = 1                        k = n
    count += 1               while j < n: j = j * 2       while k > 1: k = k / 2
\`\`\`

- **Yapı A:** $\sum_{i=1}^{n}(n - i + 1) = \frac{n(n+1)}{2} = \Theta(n^2)$.
- **Yapı B:** Dış döngü $n$, iç döngü $2^t \ge n \implies \lceil \log_2 n \rceil$ adım; çarpım kuralıyla $\Theta(n \log n)$.
- **Yapı C:** Döngüler ardışık (iç içe değil): $\Theta(n) + \Theta(\log n) = \Theta(n)$.

## 4. Karşılaştırma Tablosu ve Uygulama

### Büyüme Hiyerarşisi ($n = 10^6$ İçin Yaklaşık İşlem Sayısı)

| Karmaşıklık | Adı | $n = 10^6$ İşlem Sayısı | Tipik Örnek |
| :--- | :--- | :--- | :--- |
| $O(1)$ | Sabit | $1$ | Dizi indeks erişimi (\`A[i]\`) |
| $O(\log n)$ | Logaritmik | $\approx 20$ | İkili arama (Binary Search) |
| $O(\sqrt{n})$ | Karekök | $1\,000$ | Basit asallık testi |
| $O(n)$ | Doğrusal | $10^6$ | Sırasız dizide maksimum bulma |
| $O(n \log n)$ | Doğrusal-Log | $\approx 2 \times 10^7$ | Merge Sort, Heap Sort |
| $O(n^2)$ | Karesel | $10^{12}$ | Bubble Sort, tüm çiftleri kıyaslama |
| $O(2^n)$ | Üstel | $2^{10^6}$ (Pratik dışı) | Alt küme toplamı (brute-force) |
| $O(n!)$ | Faktöriyel | $(10^6)!$ (Hesaplanamaz) | Brute-force Gezgin Satıcı (TSP) |

### Akış Diyagramı Şekilleri ve Döngü Kalıpları

| Şekil / Döngü Kalıbı | İşlevi | Karmaşıklık |
| :--- | :--- | :--- |
| **Oval / Paralelkenar / Dikdörtgen** | Başla-Bitir / Girdi-Çıktı / Atama | Geri ok yoksa $O(1)$ |
| **Eşkenar Dörtgen + Geri Ok** | Koşul ve döngü kontrolü | Geri okun tekrar sayısı |
| **Sabit adımlı döngü (\`i += 1\`)** | Doğrusal / iç içe tarama | Tek $\Theta(n)$, ikili $\Theta(n^2)$ |
| **Çarpım/bölme döngüsü (\`i *= 2\`)** | Logaritmik bölme/katlama | Tek $\Theta(\log n)$, \`for\` içi $\Theta(n \log n)$ |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: Big-O'yu "Kesin En Kötü Durum" Sanmak.** Big-O yalnızca **üst sınırdır**. $5n = O(n^2)$ matematiksel olarak **doğrudur**, ancak sınavlarda her zaman en sıkı üst sınır olan $O(n)$ istenir.

> **Hata 2: Üs İçindeki Sabitleri Yanlış Atmak.** $2^{n+1} = 2 \cdot 2^n = O(2^n)$ doğrudur; ancak **$2^{2n} = 4^n \ne O(2^n)$**'dir! Üstteki çarpımsal sabit $2$ atılamaz.

> **Hata 3: $\log(n^2)$ ile $(\log n)^2$'yi Karıştırmak.** $\log(n^2) = 2\log n = O(\log n)$ iken, $\log^2 n \ne O(\log n)$'dir.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $f(n) = (3n + 2^n)(n^2 + n \log n) + (n^4 + 10n^2)$ fonksiyonunun en sıkı Big-O gösterimini bulunuz.
2. $f(x) = 4x^2 + 3x + 9 = O(x^2)$ olduğunu geçerli bir $(C, k)$ tanık çiftiyle gösteriniz.
3. Dış döngüsü \`for i = 1 to n\`, iç döngüsü \`j = 1; while (j <= i) j = j * 2;\` olan kodun karmaşıklığı $\Theta$ cinsinden nedir?

**Kısa Cevap Anahtarı:**
1. $O(2^n) \cdot O(n^2) + O(n^4) = O(n^2 2^n + n^4) = \mathbf{O(n^2 2^n)}$.
2. $x > 1$ iken $3x < 3x^2$ ve $9 < 9x^2 \implies \lvert f(x) \rvert \le (4+3+9)x^2 = 16x^2$; yani **$k = 1,\; C = 16$**.
3. Her $i$ için $\lfloor \log_2 i \rfloor + 1$ adım: $\sum_{i=1}^{n} (\lfloor \log_2 i \rfloor + 1) \approx \log_2(n!) + n = \mathbf{\Theta(n \log n)}$.`,
  },
  {
    id: "bil121-t2",
    courseId: "bil121",
    order: 4,
    title: "Bağıntılar, Sayma İlkeleri ve Graf Teorisine Giriş",
    summary:
      "Yansıma, simetri, ters simetri, geçişlilik, denklik sınıfları, Hasse diyagramı, Güvercin Yuvası ve Euler/Hamilton çizgeleri.",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["Bağıntılar", "Denklik", "POSET", "Hasse", "Graf Teorisi"],
    sources: [
      {
        id: "s-121-3",
        title: "Discrete Mathematics (Ch. 6, 9, 10)",
        author: "Kenneth H. Rosen",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\sum_{v \in V} \deg(v) = 2|E|`,
      String.raw`|V| - |E| + |F| = 2 \quad (\text{Bağlı Düzlemsel Graf})`,
      String.raw`\text{Güvercin Yuvası: } \exists \text{ kutu } \ge \lceil N / k \rceil`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bir bilgisayar mühendisi sürekli olarak **nesneler arasındaki ilişkileri** modeller: İlişkisel veritabanlarında (SQL) tablolar birer bağıntıdır; bir derleme aracının (\`make\`, \`CMake\`) hangi dosyayı hangisinden önce derleyeceği veya ders önkoşul zincirleri birer **kısmi sıralamadır (POSET)**; özet tablolarında (Hash Table) aynı kovaya düşen anahtarlar ise birer **denklik sınıfı** oluşturur.

Sayma ilkelerinden **Güvercin Yuvası İlkesi**, kulağa çocukça gelse de bilgisayar biliminde imkansızlık kanıtlarının baş silahıdır: Örneğin hiçbir kayıpsız sıkıştırma algoritmasının *her* dosyayı küçültemeyeceğini veya hash çakışmalarının matematiksel olarak kaçınılmaz olduğunu bu ilkeyle kanıtlarız. **Graf Teorisi** ise 1736'da Leonhard Euler'in Königsberg'deki 7 köprü problemini çözmesiyle doğmuş olup günümüzde internet yönlendirme protokollerinden (OSPF) GPS navigasyonuna ve sosyal ağ analizine kadar her yerdedir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Bağıntı Özellikleri, Denklik Sınıfları ve Hasse Diyagramı
$A$ kümesi üzerinde tanımlı $R \subseteq A \times A$ ikili bağıntısının dört temel özelliği vardır:
- **Yansıyan (Reflexive):** $\forall a \in A,\; (a,a) \in R$ (yönlü grafta her düğümde kendi döngüsü vardır).
- **Simetrik (Symmetric):** $\forall a,b \in A,\; (a,b) \in R \implies (b,a) \in R$ (iki yönlü oklar).
- **Ters Simetrik (Antisymmetric):** $\forall a,b \in A,\; [(a,b) \in R \land (b,a) \in R] \implies a = b$. Dikkat: Ters simetri, "simetrik olmama" değildir; köşegen üzerindeki $(a,a)$ çiftlerine izin verir, ancak farklı iki eleman arasında karşılıklı ok olmasını yasaklar!
- **Geçişken (Transitive):** $\forall a,b,c \in A,\; [(a,b) \in R \land (b,c) \in R] \implies (a,c) \in R$.

Bu özelliklerin iki büyük bileşimi vardır:
1. **Denklik Bağıntısı (Y + S + G):** Elemanları birbirinin "aynısı/eşi" sayar. $a \in A$ elemanının **denklik sınıfı** $[a]_R = \{x \in A \mid (a,x) \in R\}$ olarak tanımlanır. **Temel Teorem:** Bir denklik bağıntısının farklı denklik sınıfları $A$ kümesini boş olmayan, ikişer ikişer ayrık alt kümelere böler (**bölüntü / partition**).
2. **Kısmi Sıralama / POSET (Y + TS + G):** Bazı elemanlar birbiriyle kıyaslanabilirken bazıları kıyaslanamayabilir (örneğin $\{1,2,3\}$ alt kümelerinde $\{1\}$ ile $\{2\}$ arasında $\subseteq$ sırası yoktur). Bir POSET'i sade biçimde çizmek için **Hasse Diyagramı** şu 3 kuralla oluşturulur:
   - Tüm yansıma döngüleri $(a,a)$ silinir.
   - Geçişkenlikten türeyen atlama kenarları (örneğin $a \prec b \prec c$ varken $a \to c$) silinir.
   - Küçük eleman aşağı, büyük eleman yukarı gelecek şekilde ok ucu çizilmeden bağlanır.

### Genelleştirilmiş Güvercin Yuvası İlkesi (Pigeonhole Principle)
$N$ adet nesne $k$ adet kutuya yerleştirildiğinde, en az bir kutuda $\lceil N / k \rceil$ veya daha fazla nesne bulunur.
- **İspat (Çelişkiyle):** Her kutuda en fazla $\lceil N/k \rceil - 1$ nesne olsaydı, toplam nesne sayısı en fazla $k(\lceil N/k \rceil - 1) < k \cdot (N/k) = N$ olurdu; bu da elimizde $N$ nesne olmasıyla çelişir.
- **Ters Form:** $k$ kutudan en az birinde mutlaka $m$ nesne bulunmasını garantilemek için gereken minimum nesne sayısı **$k(m - 1) + 1$**'dir.

### Çizge (Graf) Teorisi, El Sıkışma Teoremi ve Euler/Hamilton
Yönsüz bir basit grafta $G = (V, E)$, bir $v$ düğümüne bağlı kenar sayısı o düğümün derecesi $\deg(v)$'dir.
- **El Sıkışma Teoremi (Handshaking):** Her kenar iki ucun derecesine 1 katkıda bulunduğu için:
  $$\sum_{v \in V} \deg(v) = 2|E|$$
  **Sonuç:** Her grafta **tek dereceli düğüm sayısı daima çifttir** (tek sayıların toplamının çift olabilmesi için çift sayıda tek terim gerekir).
- **Euler Devresi (Tüm kenarlardan 1 kez geçip başa dönme):** Gerek ve yeter şart: Graf **bağlı** olmalı ve **tüm düğümlerin derecesi çift** olmalıdır.
- **Euler Yolu (Farklı uçlarla tüm kenarlardan 1 kez geçme):** Gerek ve yeter şart: Graf **bağlı** olmalı ve **tam olarak 2 adet tek dereceli** düğüm bulunmalıdır (yol bu iki tek dereceli düğüm arasında gerçekleşir).
- **Hamilton Devresi (Tüm düğümlerden tam 1 kez geçme):** Kenar değil düğüm odaklıdır. Genel basit ve hızlı bir gerek-yeter şartı yoktur (**NP-Tam** problemdir). Yalnızca yeter şartlar bilinir; örneğin **Dirac Teoremi:** $|V| \ge 3$ için her düğümün $\deg(v) \ge |V|/2$ ise graf mutlaka Hamilton devresi içerir.
- **Düzlemsel Graflar:** Kenarları kesişmeden düzleme çizilebilen bağlı bir grafta ($|V|$ düğüm, $|E|$ kenar, $|F|$ yüz): $|V| - |E| + |F| = 2$.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel — Denklik Sınıfları): Modüler Aritmetik Bölüntüsü
$A = \{0, 1, 2, 3, 4, 5, 6\}$ üzerinde $R = \{(a,b) \mid a \equiv b \pmod 3\}$ bağıntısını inceleyelim:
- **Yansıyan:** $a - a = 0 = 3 \cdot 0 \implies (a,a) \in R$.
- **Simetrik:** $3 \mid (a-b) \implies 3 \mid (b-a)$.
- **Geçişken:** $a-b=3k$ ve $b-c=3m \implies a-c=3(k+m)$.
Dolayısıyla $R$ bir denklik bağıntısıdır. Denklik sınıfları:
- $[0]_R = \{0, 3, 6\}$
- $[1]_R = \{1, 4\}$
- $[2]_R = \{2, 5\}$
Bu üç küme ikişer ikişer ayrıktır ve birleşimleri tam olarak $A$'yı verir.

### Örnek 2 (POSET ve Hasse Diyagramı): Bölünebilme Sıralaması
$S = \{1, 2, 3, 4, 6, 8, 12\}$ kümesi üzerinde bölünebilme bağıntısı $(S, \mid)$:
1. Her sayı kendini böler (Yansıyan), $a \mid b$ ve $b \mid a \implies a = b$ pozitif tam sayılarda doğrudur (Ters Simetrik), $a \mid b \land b \mid c \implies a \mid c$ (Geçişken). Yani POSET'tir.
2. **Hasse Diyagramı Kenarları (yalnızca doğrudan kapsayan üstler):**
   - Katman 1 (en alt): $1$
   - Katman 2: $2$ (1'e bağlı), $3$ (1'e bağlı)
   - Katman 3: $4$ (2'ye bağlı), $6$ (hem 2'ye hem 3'e bağlı)
   - Katman 4 (en üst): $8$ (4'e bağlı), $12$ (hem 4'e hem 6'ya bağlı)
   *(Not: $1 \to 4$, $1 \to 6$, $2 \to 8$, $2 \to 12$ geçişkenlikten dolayı Hasse diyagramından çıkarılır!)*
3. **Özel Elemanlar:** Minimal eleman $= \{1\}$ (tek olduğu için **en küçük eleman** $1$'dir). Maksimal elemanlar $= \{8, 12\}$ (birden fazla olduğu için **en büyük eleman yoktur**).

### Örnek 3 (Güvercin Yuvası ve Veri Sıkıştırma İmkansızlığı)
- **A) Kart Problemi:** 52 kartlık bir destede 4 renk vardır ($k = 4$). Aynı renkten en az $m = 3$ kart çekmeyi garantilemek için en az $k(m-1)+1 = 4(3-1)+1 = \mathbf{9}$ kart çekilmelidir.
- **B) Veri Sıkıştırma Teoremi:** Neden her $n$-bit dosyayı mutlaka daha kısa ($< n$ bit) hale getiren kayıpsız bir algoritma yazılamaz? Çünkü $n$ bitlik $2^n$ adet farklı dosya vardır (güvercinler). Buna karşılık $0$'dan $(n-1)$'e kadar uzunluktaki tüm sıkıştırılmış dosyaların sayısı $\sum_{i=0}^{n-1} 2^i = 2^n - 1$ adettir (yuvalar). Güvercin Yuvası İlkesi gereği en az iki farklı dosya aynı kısa çıktıya eşlenmek zorunda kalır ve geri açma (decompression) imkansızlaşır!

### Örnek 4 (İleri / Sınav Tipi — El Sıkışma, Euler ve Hamilton Analizi)
- **Königsberg Köprüleri:** 4 kara parçası (düğüm) ve 7 köprü (kenar) vardır; dereceler sırasıyla $3, 3, 3, 5$'tir.
  - El Sıkışma kontrolü: $3 + 3 + 3 + 5 = 14 = 2 \times 7$.
  - Tek dereceli düğüm sayısı $4$ olduğu için ($0$ veya $2$ değil) ne **Euler devresi** ne de **Euler yolu** vardır!
- **Derece Problemi:** 7 düğümlü ve her düğümünün derecesi $3$ olan basit bir graf çizilebilir mi?
  - El Sıkışma Teoremi gereği $\sum \deg(v) = 7 \times 3 = 21 = 2|E|$. Ancak $21$ tek sayı olduğundan $|E| = 10.5$ tam sayı değildir; **böyle bir graf var olamaz!**

## 4. Karşılaştırma Tablosu ve Uygulama

### Euler vs Hamilton Çizge Problemleri

| Özellik | Euler Yolu / Devresi | Hamilton Yolu / Devresi |
| :--- | :--- | :--- |
| **Kapsam Şartı** | Her **kenardan** tam 1 kez geç | Her **düğümden** tam 1 kez geç |
| **Gerek-Yeter Kriter** | Bağlı + Tüm dereceler çift (devre) veya 2 tek (yol) | Bilinen kolay bir kriter yok |
| **Algoritmik Zorluk** | Polinom zamanlı — $O(\lvert V \rvert + \lvert E \rvert)$ (Hierholzer) | **NP-Tam** (üstel arama gerekir) |
| **CS Uygulaması** | DNA dizileme (De Bruijn grafları), çöp kamyonu rotası | Gezgin Satıcı Problemi (TSP), devre yerleşimi |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: Ters Simetriyi "Simetrik Olmama" ile Karıştırmak.** $A = \{1, 2\}$ üzerinde $R = \{(1,1), (2,2)\}$ eşitlik bağıntısı **hem simetrik hem de ters simetriktir** (hem denklik bağıntısıdır hem de POSET'tir). Simetrik olmamak (*non-symmetric*) ile ters simetrik (*antisymmetric*) kavramları farklıdır.

> **Hata 2: Euler Teoreminde Bağlılık Şartını Unutmak.** İki ayrı ayrık üçgenden oluşan 6 düğümlü bir grafta her düğümün derecesi $2$ (çift) olmasına rağmen graf **bağlı olmadığı için** Euler devresi içermez!

> **Sınav İpucu:** Bir graf sorusunda "tüm kenarlardan geçme" deniyorsa Euler ($O(E)$, derece say), "tüm düğümlerden geçme" deniyorsa Hamilton (NP-Tam, küçük graflarda derece $\ge 2$ ve kesme köşelerini analiz et) istendiğini unutmayın.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $A = \{a, b, c\}$ kümesi üzerinde tanımlı $R = \{(a,a), (b,b), (c,c), (a,b), (b,c)\}$ bağıntısı denklik bağıntısı mıdır? Değilse hangi özellikler eksiktir?
2. 367 öğrencinin bulunduğu bir fakültede yılın aynı gününde doğmuş en az kaç öğrenci bulunması **kesindir**?
3. 10 kenarlı bağlı bir düzlemsel grafta 6 düğüm varsa ($|V|=6, |E|=10$), graf düzlemi kaç bölgeye (yüze) böler?

**Kısa Cevap Anahtarı:**
1. Hayır. $(a,b) \in R$ ama $(b,a) \notin R$ (**simetrik değil**); ayrıca $(a,b), (b,c) \in R$ ama $(a,c) \notin R$ (**geçişken değil**).
2. Artık yıl dahil 366 olası doğum günü vardır; $\lceil 367 / 366 \rceil = \mathbf{2}$ öğrenci aynı günde doğmuştur.
3. $|V| - |E| + |F| = 2 \implies 6 - 10 + |F| = 2 \implies |F| = \mathbf{6}$ yüz.`,
  },
];
