import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL108_TOPICS: Topic[] = [
  {
    id: "bil108-t1",
    courseId: "bil108",
    order: 1,
    title: "Lineer Denklem Sistemleri, Gauss-Jordan ve Vektör Uzayları",
    summary:
      "Satır indirgenmiş basamak form (RREF), çözüm varlığı/tekliği analizi, lineer bağımsızlık, baz ve boyut, dört temel alt uzay ve Rank-Nullity Teoremi.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Gauss-Jordan", "RREF", "Rank-Nullity", "Vektör Uzayı"],
    sources: [
      {
        id: "s-108-0",
        title: "MIT 18.06 Linear Algebra (Ch. 1-3)",
        author: "Gilbert Strang",
        category: "mit-ocw",
      },
      {
        id: "s-108-0b",
        title: "OMÜ BİL108 Lineer Cebir Ders Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\operatorname{rank}(A) + \operatorname{nullity}(A) = n \quad (A \in \mathbb{R}^{m \times n})`,
      String.raw`\mathbf{x} = \mathbf{x}_p + \mathbf{x}_h \quad (A\mathbf{x}_p = \mathbf{b},\; A\mathbf{x}_h = \mathbf{0})`,
      String.raw`\dim C(A) = \dim C(A^T) = r`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bilgisayar mühendisliğinde karşımıza çıkan neredeyse her büyük hesaplama problemi, çok sayıda bilinmeyenin aynı anda birbirine bağlı olduğu bir denge sistemine indirgenir: bir veri ağındaki paket akışları, 3 boyutlu oyun motorlarında kamera ve nesne dönüşümleri, elektrik devrelerindeki düğüm gerilimleri veya yapay zeka modellerindeki en küçük kareler regresyonu. İki bilinmeyeni yerine koyma yöntemiyle çözebilirsiniz; ancak 5.000 düğümlü bir ağda veya milyonlarca piksellik bir görüntü rekonstrüksiyonunda sistematik, mekanik ve bilgisayara kodlanabilir bir algoritma gerekir. **Gauss-Jordan yok etme yöntemi**, Cramer kuralının $O(n!)$ gibi imkansız maliyetine karşılık $O(n^3)$ zamanda kesin çözüm üreten temel motorumuzdur.

**Vektör uzayları, baz ve boyut** kavramları ise veri temsilinin ekonomisini açıklar. Bir ekrandaki milyonlarca rengi tek tek saklamak yerine üç temel bileşenin (Kırmızı, Yeşil, Mavi) doğrusal birleşimiyle ifade ederiz. Benzer şekilde yüksek boyutlu bir veri kümesindeki gereksiz (birbirinin tekrarı olan) özellikleri atıp yalnızca **lineer bağımsız** temel eksenleri (**baz**) seçmek, hem bellek tasarrufu hem de model genelleştirmesi sağlar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

$m$ denklem ve $n$ bilinmeyenli bir lineer sistem $A\mathbf{x} = \mathbf{b}$ biçiminde yazılır ($A \in \mathbb{R}^{m \times n}$). Genişletilmiş matris $[A \mid \mathbf{b}]$ üzerinde uygulanan üç **Temel Satır İşlemi** (iki satırı yer değiştirme, bir satırı sıfır olmayan bir $c \neq 0$ sabitiyle çarpma, bir satırın $c$ katını başka bir satıra ekleme), tersinir temel matrislerle soldan çarpmaya ($E_k \cdots E_1 [A \mid \mathbf{b}]$) eşdeğer olduğu için **çözüm kümesini kesinlikle değiştirmez**.

### Satır İndirgenmiş Basamak Form (RREF) Şartları
Bir matris aşağıdaki 4 koşulu sağlıyorsa **RREF** biçimindedir:
1. Tamamı sıfırlardan oluşan satırlar en alttadır.
2. Sıfır olmayan her satırın ilk sıfır olmayan elemanı (**pivot**) $1$'dir.
3. Her alt satırın pivotu, üst satırın pivotundan daha sağdaki bir sütunda yer alır.
4. Pivot içeren her sütunda, pivotun **hem altındaki hem üstündeki** tüm elemanlar $0$'dır.

### Vektör Uzayları, Baz ve Rank-Nullity Teoremi
- **Alt Uzay (Subspace):** $W \subseteq \mathbb{R}^n$ boş olmayan bir küme iken $\mathbf{u}, \mathbf{v} \in W$ ve $c \in \mathbb{R}$ için $\mathbf{u} + \mathbf{v} \in W$ ile $c\mathbf{u} \in W$ sağlanıyorsa $W$ bir alt uzaydır (dolayısıyla $\mathbf{0} \in W$ zorunludur).
- **Lineer Bağımsızlık ve Baz:** $c_1\mathbf{v}_1 + \dots + c_k\mathbf{v}_k = \mathbf{0}$ denkleminin tek çözümü $c_1 = \dots = c_k = 0$ ise vektörler lineer bağımsızdır. Hem $V$'yi geren (span) hem de lineer bağımsız olan vektör kümesine **baz** denir; bazdaki vektör sayısı uzayın **boyutudur ($\dim V$)**.
- **Rank-Nullity (Rank-Sıfırlık) Teoremi:** $A \in \mathbb{R}^{m \times n}$ matrisinin RREF formundaki pivot sayısı $r = \operatorname{rank}(A)$ olsun. Sütun uzayının boyutu $\dim C(A) = r$ (pivot sütunları sayısı) ve sıfır uzayı $N(A) = \{\mathbf{x} \in \mathbb{R}^n \mid A\mathbf{x} = \mathbf{0}\}$'ın boyutu serbest değişken sayısı $n - r$ olduğundan:

$$\operatorname{rank}(A) + \operatorname{nullity}(A) = \dim C(A) + \dim N(A) = n$$

Ayrıca **Rouché–Capelli Teoremi** gereği $A\mathbf{x} = \mathbf{b}$ sisteminin tutarlı (en az bir çözümlü) olması için gerek ve yeter şart $\operatorname{rank}(A) = \operatorname{rank}([A \mid \mathbf{b}])$ eşitliğidir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): Gauss-Jordan ile RREF ve Genel Çözüm
Aşağıdaki sistemi çözelim:
$$\begin{aligned}
x_1 + 2x_2 - x_3 + 3x_4 &= 4 \\
2x_1 + 4x_2 - x_3 + 7x_4 &= 9 \\
-x_1 - 2x_2 + 2x_3 - 2x_4 &= -3
\end{aligned}$$

1. **Genişletilmiş matris ve 1. sütun sıfırlama** ($R_2 \leftarrow R_2 - 2R_1$, $R_3 \leftarrow R_3 + R_1$):
   $$\begin{bmatrix} 1 & 2 & -1 & 3 & \big| & 4 \\ 2 & 4 & -1 & 7 & \big| & 9 \\ -1 & -2 & 2 & -2 & \big| & -3 \end{bmatrix} \longrightarrow \begin{bmatrix} 1 & 2 & -1 & 3 & \big| & 4 \\ 0 & 0 & 1 & 1 & \big| & 1 \\ 0 & 0 & 1 & 1 & \big| & 1 \end{bmatrix}$$
2. **2. pivot ve üstü/altını sıfırlama** ($R_3 \leftarrow R_3 - R_2$, ardından $R_1 \leftarrow R_1 + R_2$):
   $$\text{RREF} = \begin{bmatrix} \mathbf{1} & 2 & 0 & 4 & \big| & 5 \\ 0 & 0 & \mathbf{1} & 1 & \big| & 1 \\ 0 & 0 & 0 & 0 & \big| & 0 \end{bmatrix}$$
3. **Pivot ve serbest değişkenler:** Pivotlar $x_1$ ve $x_3$ sütunlarında ($r=2$); serbest değişkenler $x_2 = s$, $x_4 = t$ ($n - r = 2$ adet).
4. **Genel çözüm ($\mathbf{x} = \mathbf{x}_p + \mathbf{x}_h$):** $x_1 = 5 - 2s - 4t$, $x_3 = 1 - t$ olduğundan:
   $$\mathbf{x} = \begin{bmatrix} 5 \\ 0 \\ 1 \\ 0 \end{bmatrix} + s\begin{bmatrix} -2 \\ 1 \\ 0 \\ 0 \end{bmatrix} + t\begin{bmatrix} -4 \\ 0 \\ -1 \\ 1 \end{bmatrix}, \quad s, t \in \mathbb{R}$$

### Örnek 2 (Tablo/İzleme): Parametreli Sistem Analizi
$x + y + z = 2$, $2x + 3y + 2z = 5$, $x + 2y + (k^2 - 3)z = k + 1$ sistemini $k \in \mathbb{R}$ parametresine göre inceleyelim:

| İndirgeme Aşaması | İşlem | Elde Edilen Matris |
| :--- | :--- | :--- |
| Başlangıç | $[A \mid \mathbf{b}]$ | $\begin{bmatrix} 1 & 1 & 1 & \mid & 2 \\ 2 & 3 & 2 & \mid & 5 \\ 1 & 2 & k^2-3 & \mid & k+1 \end{bmatrix}$ |
| 1. Sütun temizleme | $R_2 \leftarrow R_2 - 2R_1$, $R_3 \leftarrow R_3 - R_1$ | $\begin{bmatrix} 1 & 1 & 1 & \mid & 2 \\ 0 & 1 & 0 & \mid & 1 \\ 0 & 1 & k^2-4 & \mid & k-1 \end{bmatrix}$ |
| 2. Sütun temizleme | $R_3 \leftarrow R_3 - R_2$ | $\begin{bmatrix} 1 & 1 & 1 & \mid & 2 \\ 0 & 1 & 0 & \mid & 1 \\ 0 & 0 & k^2-4 & \mid & k-2 \end{bmatrix}$ |

Son satır $(k - 2)(k + 2)z = k - 2$ denklemini verir:
- **$k \neq 2$ ve $k \neq -2$:** $k^2 - 4 \neq 0$, üç pivot var $\implies$ **Tek çözüm**.
- **$k = 2$:** Son satır $[0\; 0\; 0 \mid 0]$ olur, $z$ serbest kalır $\implies$ **Sonsuz çözüm**.
- **$k = -2$:** Son satır $[0\; 0\; 0 \mid -4]$ olur, $0 = -4$ çelişkisi çıkar $\implies$ **Çözümsüz**.

### Örnek 3 (İleri/Sınav Tipi): Dört Temel Alt Uzay ve Baz Bulma
Örnek 1'deki $A = \begin{bmatrix} 1 & 2 & -1 & 3 \\ 2 & 4 & -1 & 7 \\ -1 & -2 & 2 & -2 \end{bmatrix}$ matrisi için alt uzay bazlarını çıkaralım:
- **Sütun Uzayı $C(A) \subseteq \mathbb{R}^3$:** RREF'te 1. ve 3. sütunlar pivot sütunudur. Dolayısıyla **orijinal $A$ matrisinin** 1. ve 3. sütunları $C(A)$ için baz oluşturur ($\dim C(A) = 2$):
  $$\mathcal{B}_{C(A)} = \left\{ \begin{bmatrix} 1 \\ 2 \\ -1 \end{bmatrix}, \begin{bmatrix} -1 \\ -1 \\ 2 \end{bmatrix} \right\}$$
- **Sıfır Uzayı $N(A) \subseteq \mathbb{R}^4$:** Örnek 1'deki homojen çözüm vektörleri baz oluşturur ($\dim N(A) = 2$):
  $$\mathcal{B}_{N(A)} = \left\{ \begin{bmatrix} -2 \\ 1 \\ 0 \\ 0 \end{bmatrix}, \begin{bmatrix} -4 \\ 0 \\ -1 \\ 1 \end{bmatrix} \right\}$$
- **Satır Uzayı $C(A^T) \subseteq \mathbb{R}^4$:** RREF'in sıfır olmayan ilk iki satırı $\{(1,2,0,4)^T, (0,0,1,1)^T\}$ baz oluşturur ($\dim C(A^T) = 2$).
- **Doğrulama:** $\operatorname{rank}(A) + \operatorname{nullity}(A) = 2 + 2 = 4 = n$.

### Örnek 4 (Baz Koordinat Dönüşümü)
$\mathbf{v}_1 = (1, 1, 0)^T$, $\mathbf{v}_2 = (1, 0, 1)^T$, $\mathbf{v}_3 = (0, 1, 1)^T$ vektörlerinin $\mathbb{R}^3$ için baz olduğunu gösterip $\mathbf{w} = (4, 6, 8)^T$ vektörünün bu bazdaki koordinatlarını bulalım:
- $\det[\mathbf{v}_1\; \mathbf{v}_2\; \mathbf{v}_3] = 1(0-1) - 1(1-0) + 0 = -2 \neq 0$ olduğundan vektörler lineer bağımsızdır ve $\mathbb{R}^3$'ü geren bir bazdır.
- $c_1\mathbf{v}_1 + c_2\mathbf{v}_2 + c_3\mathbf{v}_3 = \mathbf{w}$ sistemi $c_1+c_2=4$, $c_1+c_3=6$, $c_2+c_3=8$ verir. Üçünü toplarsak $2(c_1+c_2+c_3) = 18 \implies c_1+c_2+c_3 = 9$. Buradan $c_3 = 5$, $c_2 = 3$, $c_1 = 1$ elde edilir; yani $[\mathbf{w}]_{\mathcal{B}} = (1, 3, 5)^T$.

## 4. Karşılaştırma Tablosu ve Uygulama

### Lineer Sistemlerin Çözüm Sınıflandırması ($A \in \mathbb{R}^{m \times n}$, $r = \operatorname{rank}(A)$)

| Durum | Rank Koşulu | RREF Göstergesi | Çözüm Kümesi |
| :--- | :--- | :--- | :--- |
| **Tek Çözüm** | $r = \operatorname{rank}([A\mid\mathbf{b}]) = n$ | Her değişkende pivot var | Tek nokta $\mathbf{x}_p$ ($N(A)=\{\mathbf{0}\}$) |
| **Sonsuz Çözüm** | $r = \operatorname{rank}([A\mid\mathbf{b}]) < n$ | $n - r$ adet serbest değişken | $\mathbf{x}_p + N(A)$ (boyutu $n-r$ olan hiper-düzlem) |
| **Çözümsüz (Tutarsız)** | $\operatorname{rank}(A) < \operatorname{rank}([A\mid\mathbf{b}])$ | $[0\; \dots\; 0 \mid c]$ ($c \neq 0$) satırı | Boş küme ($\emptyset$) |

### Mühendislik Uygulaması: Veri Ağı Akış Analizi
Bir ağ yönlendirici topolojisinde Düğüm 1'e saniyede $100\text{ MB}$ veri girsin ve Düğüm 3'ten $100\text{ MB}$ çıksın. Bağlantı akışları $f_1$ ($1 \to 2$), $f_2$ ($1 \to 3$), $f_3$ ($2 \to 3$) olsun. Her düğümde **Giren Akış = Çıkan Akış** ilkesi uygulanır:
- Düğüm 1: $f_1 + f_2 = 100$
- Düğüm 2: $f_1 - f_3 = 0 \implies f_1 = f_3$
- Düğüm 3: $f_2 + f_3 = 100$

RREF'e indirgediğimizde 3. denklem diğer ikisinin birleşimi olduğu için sıfırlanır ($r = 2 < 3 = n$). Serbest değişken $f_3 = t$ seçilirse $f_1 = t$ ve $f_2 = 100 - t$ bulunur. Fiziksel akış negatif olamayacağından ($f_i \ge 0$), yönlendiricinin yük dengeleme aralığı $0 \le t \le 100$ olarak kesin biçimde belirlenir.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **1. Sütun Uzayı Bazında RREF Sütunlarını Almak:** En yaygın sınav hatasıdır! Satır işlemleri sütun uzayını değiştirdiği için, RREF'teki pivot sütun indekslerini bulduktan sonra baz vektörlerini RREF matrisinden değil, mutlaka **orijinal $A$ matrisinin** aynı indeksli sütunlarından almalısınız.

> **2. Serbest Değişken Sayısını $m - r$ Sanmak:** Serbest değişken sayısı satır sayısına ($m$) değil, sütun (bilinmeyen) sayısına ($n$) bağlıdır: $\dim N(A) = n - r$. Örneğin $3 \times 5$ boyutunda ve rankı $3$ olan bir matriste $m - r = 0$ olmasına rağmen $5 - 3 = 2$ serbest değişken vardır.

> **3. Homojen Çözümü Unutmak:** $A\mathbf{x} = \mathbf{b}$ sisteminin tüm çözümleri tek bir $\mathbf{x}_p$ özel çözümüne eklenen sıfır uzayı $\mathbf{x}_h \in N(A)$ vektörlerinden oluşur. Sıfır vektörü $\mathbf{0}$ ise yalnızca homojen sistemin ($A\mathbf{x} = \mathbf{0}$) alt uzay olma şartını sağlar; $\mathbf{b} \neq \mathbf{0}$ iken çözüm kümesi bir alt uzay değildir.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $A \in \mathbb{R}^{4 \times 6}$ boyutlu bir matrisin sıfır uzayının boyutu $\dim N(A) = 3$ ise $\operatorname{rank}(A)$ ve $\dim C(A^T)$ kaçtır? Bu matris için $A\mathbf{x} = \mathbf{b}$ her $\mathbf{b} \in \mathbb{R}^4$ adına çözülebilir mi?
2. $\mathbf{u}_1 = (1, 2, -1)^T$, $\mathbf{u}_2 = (2, 4, -2)^T$ ve $\mathbf{u}_3 = (0, 1, 3)^T$ vektörlerinin gerdiği alt uzayın boyutu nedir?
3. RREF matrisinde en son satır $[0\; 0\; 0\; 0 \mid 0]$ çıkarsa bu durum sistemin kesinlikle sonsuz çözümü olduğu anlamına mı gelir?

**Kısa Cevap Anahtarı:**
1. Rank-Nullity gereği $\operatorname{rank}(A) = 6 - 3 = \mathbf{3}$ ve $\dim C(A^T) = \operatorname{rank}(A) = \mathbf{3}$. Hayır, $C(A)$ boyutu $3 < 4$ olduğu için tüm $\mathbb{R}^4$'ü geremez; bazı $\mathbf{b}$ vektörleri için sistem çözümsüzdür.
2. $\mathbf{u}_2 = 2\mathbf{u}_1$ lineer bağımlı, $\mathbf{u}_1$ ile $\mathbf{u}_3$ bağımsız olduğundan gerilen uzayın boyutu **2**'dir.
3. Hayır; eğer $r = n$ (tüm bilinmeyen sütunlarında pivot varsa) ve yalnızca fazladan denklem ($m > n$) elenmişse yine **tek çözüm** vardır.`,
  },
  {
    id: "bil108-t2",
    courseId: "bil108",
    order: 2,
    title: "Özdeğerler, Köşegenleştirme ve SVD (Tekil Değer Ayrıştırması)",
    summary:
      "Karakteristik polinom det(A - λI) = 0, cebirsel/geometrik katlılık, A = PDP⁻¹ köşegenleştirme, simetrik matrisler için Spektral Teorem ve kare olmayan matrislerde tam SVD ayrıştırması.",
    estimatedMinutes: 55,
    difficulty: "zor",
    tags: ["Özdeğer", "Özvektör", "Köşegenleştirme", "SVD", "PCA"],
    sources: [
      {
        id: "s-108-1",
        title: "MIT 18.06 Linear Algebra (Ch. 6 & 7)",
        author: "Gilbert Strang",
        category: "mit-ocw",
      },
      {
        id: "s-108-2",
        title: "Introduction to Linear Algebra (6th Ed.)",
        author: "Gilbert Strang",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`A\mathbf{v} = \lambda\mathbf{v} \iff \det(A - \lambda I) = 0`,
      String.raw`A = P D P^{-1} \implies A^k = P D^k P^{-1}`,
      String.raw`A = U \Sigma V^T = \sum_{i=1}^{r} \sigma_i \mathbf{u}_i \mathbf{v}_i^T`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bir kare matris $A$, uzaydaki bir $\mathbf{x}$ vektörüyle çarpıldığında genellikle vektörün hem uzunluğunu değiştirir hem de yönünü döndürür. Ancak neredeyse her doğrusal dönüşümün içinde dönüşümden yön olarak hiç etkilenmeyen, yalnızca uzayan veya kısalan ayrıcalıklı doğrultular vardır. Bunu dönen bir dünyanın kutup eksenine benzetebilirsiniz: üzerindeki her nokta dönerken dönme ekseni doğrultusunu korur. İşte yönünü koruyan bu özel vektörlere **özvektör ($\mathbf{v}$)**, ölçekleme katsayısına ise **özdeğer ($\lambda$)** denir.

Bu kavram bilgisayar mühendisliğinde dinamik sistemlerin uzun vadeli davranışını tahmin etmenin anahtarıdır. Bir Markov zincirinde veya Google PageRank algoritmasında $1000$ adım sonraki durumu bulmak için $A^{1000}\mathbf{x}_0$ hesabı yapmak yerine matrisi köşegenleştirdiğimizde ($A^k = P D^k P^{-1}$) matris çarpımı skaler üs almaya iner. Kare olmayan $m \times n$ veri matrislerinde ise özdeğer ayrıştırması doğrudan çalışmaz; bu noktada devreye **Tekil Değer Ayrıştırması (SVD)** girer. SVD, görüntü sıkıştırmadan öneri sistemlerine (Netflix/Spotify) ve Temel Bileşen Analizi'ne (PCA) kadar veri biliminin evrensel omurgasıdır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Özdeğer ve Özvektör Denklemi
$A \in \mathbb{R}^{n \times n}$ için sıfır olmayan $\mathbf{v} \neq \mathbf{0}$ vektörü ve $\lambda \in \mathbb{C}$ skalerinin $A\mathbf{v} = \lambda\mathbf{v}$ eşitliğini sağlaması $(A - \lambda I)\mathbf{v} = \mathbf{0}$ homojen sisteminin önemsiz (non-trivial) çözüme sahip olması demektir. Bunun gerek ve yeter şartı matrisin tekil (determinantının sıfır) olmasıdır:

$$p(\lambda) = \det(A - \lambda I) = 0 \quad \text{(Karakteristik Denklem)}$$

Her $\lambda_i$ özdeğeri için $\lambda_i$'nin karakteristik polinomdaki kök tekrar sayısına **cebirsel katlılık ($m_a$)**, özuzayın boyutu $\dim N(A - \lambda_i I)$'e ise **geometrik katlılık ($m_g$)** denir. Daima $1 \le m_g \le m_a$ geçerlidir.

### Köşegenleştirme ($A = P D P^{-1}$) ve Spektral Teorem
$A$ matrisinin $n$ adet lineer bağımsız özvektörü $\mathbf{v}_1, \dots, \mathbf{v}_n$ varsa (yani tüm özdeğerler için $m_g = m_a$ ise; özellikle tüm özdeğerler birbirinden farklıysa bu kesinlikle sağlanır), sütunları $\mathbf{v}_i$ olan $P$ matrisi tersinirdir ve:

$$AP = PD \implies A = P D P^{-1}, \qquad A^k = P D^k P^{-1}$$

Burada $D = \operatorname{diag}(\lambda_1, \dots, \lambda_n)$'dir. **Spektral Teorem**'e göre $A = A^T$ reel simetrik bir matris ise:
1. Tüm özdeğerleri kesinlikle reeldir,
2. Farklı özdeğerlere karşılık gelen özvektörler birbirine diktir ($\mathbf{v}_i^T \mathbf{v}_j = 0$),
3. Birimleştirilmiş özvektörlerden oluşan $Q$ ortogonal ($Q^{-1} = Q^T$) matrisiyle $A = Q \Lambda Q^T$ yazılır.

### Tekil Değer Ayrıştırması (SVD) Mekanizması
Herhangi bir $A \in \mathbb{R}^{m \times n}$ matrisi (kare olması gerekmez) daima şu üç matrisin çarpımı olarak ayrıştırılabilir:

$$A = U \Sigma V^T = \sum_{i=1}^{r} \sigma_i \mathbf{u}_i \mathbf{v}_i^T$$

- $V \in \mathbb{R}^{n \times n}$ ortogonal matrisinin sütunları (sağ tekil vektörler $\mathbf{v}_i$), simetrik yarı-pozitif tanımlı $A^T A$ matrisinin birim özvektörleridir: $A^T A = V (\Sigma^T \Sigma) V^T$.
- Tekil değerler azalan sırada $\sigma_1 \ge \sigma_2 \ge \dots \ge \sigma_r > 0$ olup $\sigma_i = \sqrt{\lambda_i(A^T A)}$ ile bulunur.
- Sol tekil vektörler $1 \le i \le r$ için $\mathbf{u}_i = \frac{1}{\sigma_i} A \mathbf{v}_i$ formülüyle (veya $A A^T$'nin özvektörlerinden) elde edilir. **Eckart–Young–Mirsky Teoremi** gereği yalnızca ilk $k < r$ terimi tutan $A_k = \sum_{i=1}^k \sigma_i \mathbf{u}_i \mathbf{v}_i^T$, Frobenius ve spektral norm anlamında $A$'ya en yakın rank-$k$ matristir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): $2 \times 2$ Özdeğer, Özvektör ve $A^k$ Hesabı
$A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$ matrisini köşegenleştirip $A^5$'i ifade edelim:
1. **Karakteristik Denklem:**
   $$\det(A - \lambda I) = (4-\lambda)(3-\lambda) - 2 = \lambda^2 - 7\lambda + 10 = (\lambda - 5)(\lambda - 2) = 0$$
   Özdeğerler: $\lambda_1 = 5$, $\lambda_2 = 2$. *(Doğrulama: $\operatorname{tr}(A) = 4+3 = 7 = 5+2$; $\det(A) = 12-2 = 10 = 5 \cdot 2$.)*
2. **Özvektörler:**
   - $\lambda_1 = 5$: $(A - 5I)\mathbf{v}_1 = \begin{pmatrix} -1 & 1 \\ 2 & -2 \end{pmatrix}\mathbf{v}_1 = \mathbf{0} \implies \mathbf{v}_1 = \begin{pmatrix} 1 \\ 1 \end{pmatrix}$.
   - $\lambda_2 = 2$: $(A - 2I)\mathbf{v}_2 = \begin{pmatrix} 2 & 1 \\ 2 & 1 \end{pmatrix}\mathbf{v}_2 = \mathbf{0} \implies \mathbf{v}_2 = \begin{pmatrix} 1 \\ -2 \end{pmatrix}$.
3. **Köşegenleştirme ve $A^5$:**
   $$P = \begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix}, \quad P^{-1} = -\frac{1}{3}\begin{pmatrix} -2 & -1 \\ -1 & 1 \end{pmatrix} = \frac{1}{3}\begin{pmatrix} 2 & 1 \\ 1 & -1 \end{pmatrix}, \quad D = \begin{pmatrix} 5 & 0 \\ 0 & 2 \end{pmatrix}$$
   $$A^5 = P D^5 P^{-1} = \frac{1}{3}\begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix}\begin{pmatrix} 3125 & 0 \\ 0 & 32 \end{pmatrix}\begin{pmatrix} 2 & 1 \\ 1 & -1 \end{pmatrix} = \begin{pmatrix} 2094 & 1031 \\ 2062 & 1063 \end{pmatrix}$$

### Örnek 2 (Tablo/İzleme): Köşegenleştirilemeyen (Eksik) Matris Analizi
$B = \begin{pmatrix} 3 & 1 & 0 \\ 0 & 3 & 0 \\ 0 & 0 & 2 \end{pmatrix}$ üst üçgen matrisinin köşegenleştirilebilirliğini inceleyelim:

| Özdeğer | Cebirsel Katlılık ($m_a$) | $B - \lambda I$ Matrisi | Geometrik Katlılık ($m_g = 3 - \operatorname{rank}$) | Durum |
| :--- | :--- | :--- | :--- | :--- |
| $\lambda = 3$ | $2$ | $\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 0 \\ 0 & 0 & -1 \end{pmatrix}$ ($\operatorname{rank}=2$) | $3 - 2 = \mathbf{1}$ | $m_g < m_a$ (Eksik!) |
| $\lambda = 2$ | $1$ | $\begin{pmatrix} 1 & 1 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 0 \end{pmatrix}$ ($\operatorname{rank}=2$) | $3 - 2 = \mathbf{1}$ | $m_g = m_a$ |

Toplam yalnızca $1 + 1 = 2 < 3$ lineer bağımsız özvektör bulunduğu için $B$ matrisi **köşegenleştirilemez**.

### Örnek 3 (İleri/Sınav Tipi): Kare Olmayan Matriste Tam SVD Hesabı
$A = \begin{pmatrix} 3 & 2 & 2 \\ 2 & 3 & -2 \end{pmatrix} \in \mathbb{R}^{2 \times 3}$ matrisinin $A = U \Sigma V^T$ ayrıştırmasını bulalım:
1. $A A^T$ ($2 \times 2$ daha küçük olduğu için önce $U$ ve $\sigma_i$'leri bulmak çok pratiktir):
   $$A A^T = \begin{pmatrix} 17 & 8 \\ 8 & 17 \end{pmatrix}$$
   Karakteristik denklem: $(17-\lambda)^2 - 64 = \lambda^2 - 34\lambda + 225 = (\lambda - 25)(\lambda - 9) = 0$.
   Tekil değerler: $\sigma_1 = \sqrt{25} = \mathbf{5}$, $\sigma_2 = \sqrt{9} = \mathbf{3}$.
2. **Sol tekil vektörler ($U$):**
   - $\lambda_1 = 25 \implies (A A^T - 25I)\mathbf{u}_1 = \begin{pmatrix} -8 & 8 \\ 8 & -8 \end{pmatrix}\mathbf{u}_1 = \mathbf{0} \implies \mathbf{u}_1 = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix}$.
   - $\lambda_2 = 9 \implies (A A^T - 9I)\mathbf{u}_2 = \begin{pmatrix} 8 & 8 \\ 8 & 8 \end{pmatrix}\mathbf{u}_2 = \mathbf{0} \implies \mathbf{u}_2 = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ -1 \end{pmatrix}$.
3. **Sağ tekil vektörler ($V$) — $\mathbf{v}_i = \frac{1}{\sigma_i} A^T \mathbf{u}_i$ ilişkisiyle:**
   - $\mathbf{v}_1 = \frac{1}{5} \begin{pmatrix} 3 & 2 \\ 2 & 3 \\ 2 & -2 \end{pmatrix}\frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \\ 0 \end{pmatrix}$.
   - $\mathbf{v}_2 = \frac{1}{3} \begin{pmatrix} 3 & 2 \\ 2 & 3 \\ 2 & -2 \end{pmatrix}\frac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ -1 \end{pmatrix} = \frac{1}{3\sqrt{2}}\begin{pmatrix} 1 \\ -1 \\ 4 \end{pmatrix}$.
   - $\mathbf{v}_3$ ise $N(A)$ (yani $\mathbf{v}_1$ ve $\mathbf{v}_2$'ye dik birim vektör) içinden bulunur: $x + y = 0$ ve $x - y + 4z = 0 \implies \mathbf{v}_3 = \frac{1}{3}\begin{pmatrix} -2 \\ 2 \\ 1 \end{pmatrix}$.
4. **Sonuç:**
   $$U = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}, \quad \Sigma = \begin{pmatrix} 5 & 0 & 0 \\ 0 & 3 & 0 \end{pmatrix}, \quad V^T = \begin{pmatrix} 1/\sqrt{2} & 1/\sqrt{2} & 0 \\ 1/(3\sqrt{2}) & -1/(3\sqrt{2}) & 4/(3\sqrt{2}) \\ -2/3 & 2/3 & 1/3 \end{pmatrix}$$

## 4. Karşılaştırma Tablosu ve Uygulama

### Matris Ayrıştırmaları Karşılaştırması

| Özellik | Özdeğer Ayrıştırması ($P D P^{-1}$) | Spektral Ayrıştırma ($Q \Lambda Q^T$) | SVD ($U \Sigma V^T$) |
| :--- | :--- | :--- | :--- |
| Matris Koşulu | Kare ve $n$ bağımsız özvektörlü | Kare ve **simetrik** ($A=A^T$) | **Her $m \times n$ matris** (koşulsuz) |
| Baz Vektörleri | Genel (ortogonal olmak zorunda değil) | Ortogonal ($Q^T = Q^{-1}$) | Çift taraflı ortogonal ($U, V$) |
| Değerler | Karmaşık olabilir ($\lambda_i \in \mathbb{C}$) | Reel ($\lambda_i \in \mathbb{R}$) | Reel ve negatif olmayan ($\sigma_i \ge 0$) |

### Mühendislik Uygulaması: SVD ile Görüntü Sıkıştırma Maliyeti
$1000 \times 1000$ piksellik gri tonlamalı bir görüntüyü (matris $A$) doğrudan saklamak $1{,}000{,}000$ kayan nokta sayısı gerektirir. SVD uygulanıp yalnızca en büyük $k = 50$ tekil değer ($A_{50} = \sum_{i=1}^{50} \sigma_i \mathbf{u}_i \mathbf{v}_i^T$) saklandığında gereken sayı adedi $k(m + n + 1) = 50 \times (1000 + 1000 + 1) = 100{,}050$'ye düşer. Bu yöntemle görsel kalitenin büyük bölümü korunarak yaklaşık **%90 bellek sıkıştırması** elde edilir.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **1. İz ve Determinant ile Hızlı Özdeğer Kontrolü:** Karakteristik denklemi çözdükten sonra mutlaka $\sum_{i=1}^n \lambda_i = \operatorname{tr}(A)$ (köşegen toplamı) ve $\prod_{i=1}^n \lambda_i = \det(A)$ eşitliklerini test edin. Saniyeler içinde işaret hatası yakalamanızı sağlar.

> **2. $P$ Sütun Sırası ile $D$ Sırasının Eşleşmemesi:** $A = P D P^{-1}$ yazarken $D$'nin 1. köşegen elemanına $\lambda_1$'i koyduysanız $P$'nin 1. sütunu mutlaka $\lambda_1$'e ait özvektör olmalıdır; sütun sırası değişirse $D$'deki köşegen sırası da aynı biçimde değişmelidir.

> **3. SVD'de İşaret ve Birimleştirme Hatası:** $U$ ve $V$ ortogonal matrisler olduğu için $\mathbf{u}_i$ ve $\mathbf{v}_i$ vektörleri **mutlaka birim uzunlukta** ($\|\mathbf{u}_i\| = \|\mathbf{v}_i\| = 1$) olmalıdır. Ayrıca $\mathbf{u}_i$ ile $\mathbf{v}_i$'yi ayrı ayrı keyfi işaretlerle seçerseniz $A\mathbf{v}_i = -\sigma_i \mathbf{u}_i$ çıkıp çarpımı bozar; daima $\mathbf{u}_i = \frac{1}{\sigma_i} A \mathbf{v}_i$ (veya $\mathbf{v}_i = \frac{1}{\sigma_i} A^T \mathbf{u}_i$) bağıntısıyla tutarlılığı garanti altına alın.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $A$ matrisinin özdeğerleri $\lambda_1 = 3$ ve $\lambda_2 = -1$ ise $A^2 + 2I$ matrisinin özdeğerleri ve determinantı nedir?
2. Rankı $1$ olan $A = \begin{pmatrix} 3 \\ 4 \end{pmatrix}\begin{pmatrix} 1 & 2 & 2 \end{pmatrix}$ matrisinin sıfır olmayan tekil değeri $\sigma_1$ kaçtır? (Karakteristik polinom çözmeden bulunuz.)
3. Herhangi bir $A$ matrisinin sıfır özdeğere ($\lambda = 0$) sahip olması matrisin tersinirliği hakkında ne söyler?

**Kısa Cevap Anahtarı:**
1. $A\mathbf{v} = \lambda\mathbf{v} \implies (A^2 + 2I)\mathbf{v} = (\lambda^2 + 2)\mathbf{v}$ olduğundan özdeğerler $3^2+2 = \mathbf{11}$ ve $(-1)^2+2 = \mathbf{3}$; determinant ise $11 \times 3 = \mathbf{33}$'tür.
2. $\mathbf{x} = (3, 4)^T$ normu $5$, $\mathbf{y} = (1, 2, 2)^T$ normu $3$'tür. Birim vektörler $\mathbf{u}_1 = \mathbf{x}/5$ ve $\mathbf{v}_1 = \mathbf{y}/3$ yazılırsa $A = 15 \mathbf{u}_1 \mathbf{v}_1^T$, yani $\sigma_1 = \mathbf{15}$'tir.
3. $\det(A - 0\cdot I) = \det(A) = 0$ demektir; yani $A$ **tekildir (tersinir değildir)** ve $N(A) \neq \{\mathbf{0}\}$'dır.`,
  },
];
