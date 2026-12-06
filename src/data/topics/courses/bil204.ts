import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL204_TOPICS: Topic[] = [
  {
    id: "bil204-t1",
    courseId: "bil204",
    order: 1,
    title: "Böl ve Yönet (Divide & Conquer) ve Genişletilmiş Master Teoremi",
    summary:
      "Özyineleme ağacı, Master Teoreminin 3 durumu ve genişletilmiş Durum 2, MergeSort/QuickSort/Strassen analizleri ve Ω(n log n) alt sınırı.",
    estimatedMinutes: 45,
    difficulty: "zor",
    tags: ["Master Teoremi", "MergeSort", "QuickSort", "Alt Sınır"],
    sources: [
      {
        id: "s-204-1",
        title: "CLRS Chapter 4 & 7-8",
        author: "Cormen, Leiserson, Rivest & Stein",
        category: "ders-kitabi",
      },
      {
        id: "s-204-2",
        title: "MIT 6.046J Design and Analysis of Algorithms",
        author: "Erik Demaine & Srinivas Devadas (MIT OCW)",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`T(n) = aT\!\left(\frac{n}{b}\right) + f(n), \quad c_{\text{crit}} = \log_b a`,
      String.raw`\log_2(n!) = \Omega(n \log n)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Klasik sıralama veya matris çarpımı gibi problemleri doğrudan iç içe döngülerle çözmeye çalıştığımızda genellikle $O(n^2)$ veya $O(n^3)$ maliyetle karşılaşırız. Büyük veri ölçeklerinde ($n = 10^6$) $n^2$ işlem kabul edilemez derecede yavaştır. **Böl ve Yönet (Divide and Conquer)** paradigması, büyük bir problemi birbirinden bağımsız daha küçük alt problemlere parçalayarak çalışma süresini $O(n \log n)$ veya daha alt seviyelere çekmeyi amaçlar.

Ancak özyinelemeli (recursive) bir algoritmanın maliyetini satır sayarak doğrudan belirleyemeyiz; çünkü maliyet fonksiyonu $T(n)$, kendisinin daha küçük girdilerdeki değerlerine bağlı bir **özyineleme bağıntısı (recurrence relation)** oluşturur. Master Teoremi ve Özyineleme Ağacı yöntemleri, her seferinde uzun tümevarım ispatlarına girmeden bu bağıntıların asimptotik karmaşıklığını kesin olarak hesaplamak için geliştirilmiştir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

Böl ve Yönet yaklaşımı üç aşamadan oluşur:
1. **Böl (Divide):** Boyutu $n$ olan problemi, her biri $n/b$ boyutunda $a$ adet alt probleme ayır.
2. **Yönet (Conquer):** Alt problemleri özyinelemeli çöz; boyut taban duruma ($n \le c$) indiğinde $O(1)$ sürede doğrudan yanıtla.
3. **Birleştir (Combine):** Alt çözümleri birleştirerek ana problemin çözümünü üret. Bölme ve birleştirme maliyetlerinin toplamı $f(n)$ ile gösterilir:

$$T(n) = a\,T\!\left(\frac{n}{b}\right) + f(n) \qquad (a \ge 1,\; b > 1)$$

**Özyineleme Ağacı Mekanizması:** Ağacın $i$. derinlik seviyesinde ($0 \le i < \log_b n$) her biri $n/b^i$ boyutunda $a^i$ düğüm vardır ve bu seviyenin toplam işi $a^i f(n/b^i)$ kadardır. En alt seviyedeki ($i = \log_b n$) yaprak sayısı $a^{\log_b n} = n^{\log_b a}$ olduğundan toplam iş:

$$T(n) = \Theta\!\left(n^{\log_b a}\right) + \sum_{i=0}^{\log_b n - 1} a^i f\!\left(\frac{n}{b^i}\right)$$

**Genişletilmiş Master Teoremi:** Kök işi $f(n)$ ile yaprak bütçesi $n^{\log_b a}$ ($c_{\text{crit}} = \log_b a$) arasındaki polinom veya logaritmik farka göre üç durum ortaya çıkar:

- **Durum 1 (Yapraklar Baskın):** $\exists \epsilon > 0$ için $f(n) = O(n^{\log_b a - \epsilon})$ ise maliyet yapraklarda yoğunlaşır: $T(n) = \Theta(n^{\log_b a})$.
- **Durum 2 (Dengeli — Genişletilmiş):** $\exists k \ge 0$ için $f(n) = \Theta(n^{\log_b a} \log^k n)$ ise tüm seviyeler eşit veya logaritmik ağırlıklı katkı verir: $T(n) = \Theta(n^{\log_b a} \log^{k+1} n)$.
- **Durum 3 (Kök Baskın):** $\exists \epsilon > 0$ için $f(n) = \Omega(n^{\log_b a + \epsilon})$ ve düzenlilik şartı $a f(n/b) \le c f(n)$ ($\exists c < 1$, yeterince büyük $n$ için) sağlanıyorsa işin tamamını kök belirler: $T(n) = \Theta(f(n))$.

**Karşılaştırmalı Sıralama Alt Sınırı Teoremi:** Yalnızca eleman çiftlerini ($a_i < a_j$) kıyaslayan her deterministik sıralama algoritması, $n!$ olası permütasyonu ayırt edebilmek için yüksekliği $h$ olan bir ikili karar ağacı oluşturur. İkili ağaçta yaprak sayısı en fazla $2^h$ olduğundan $2^h \ge n! \implies h \ge \log_2(n!) = \Omega(n \log n)$ zorunludur.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Genişletilmiş Master Teoremi Uygulamaları
Aşağıdaki dört özyinelemeyi adım adım çözelim:

1. **$T(n) = 4T(n/2) + n^2 \log n$:**
   $a = 4, b = 2 \implies n^{\log_2 4} = n^2$. Kök işi $f(n) = n^2 \log^1 n$ şeklindedir. Durum 2 ($k=1$) tam olarak sağlanır. Sonuç: $T(n) = \mathbf{\Theta(n^2 \log^2 n)}$.
2. **$T(n) = 7T(n/2) + n^2$ (Strassen Matris Çarpımı):**
   $a = 7, b = 2 \implies n^{\log_2 7} \approx n^{2.807}$. $f(n) = n^2 = O(n^{2.807 - 0.8})$ olduğundan $\epsilon = 0.8$ ile Durum 1 geçerlidir. Sonuç: $T(n) = \mathbf{\Theta(n^{\log_2 7})}$.
3. **$T(n) = 3T(n/4) + n \log n$:**
   $a = 3, b = 4 \implies n^{\log_4 3} \approx n^{0.792}$. $f(n) = n \log n = \Omega(n^{0.792 + 0.2})$ olduğundan Durum 3 adayıdır. Düzenlilik şartını kontrol edelim:
   $$3 \cdot \frac{n}{4} \log\!\left(\frac{n}{4}\right) \le \frac{3}{4} n \log n \quad (c = 3/4 < 1)$$
   Şart sağlandığı için $T(n) = \mathbf{\Theta(n \log n)}$.

### Örnek 2: Master Teoreminin Başarısız Olduğu Durum ve Özyineleme Ağacı
$T(n) = 2T(n/2) + \frac{n}{\log_2 n}$ bağıntısını inceleyelim. Burada $n^{\log_2 2} = n$'dir. Oran $\frac{f(n)}{n} = \frac{1}{\log_2 n}$ ne $n^{-\epsilon}$ kadar küçüktür (Durum 1 bozulur) ne de $\log^k n$ ($k \ge 0$) formundadır (Durum 2 bozulur). Dolayısıyla Master Teoremi **uygulanamaz**.

Özyineleme ağacını kuralım ($n = 2^m$ varsayalım):
- $i = 0$ seviyesi: $1$ düğüm, maliyet $\frac{n}{\log_2 n} = \frac{n}{m}$.
- $i = 1$ seviyesi: $2$ düğüm, toplam maliyet $2 \cdot \frac{n/2}{\log_2(n/2)} = \frac{n}{m-1}$.
- $i$. seviye ($0 \le i \le m-1$): $2^i$ düğüm, toplam maliyet $\frac{n}{m-i}$.
- Yaprak seviyesi ($i = m$): $2^m = n$ düğüm, toplam maliyet $\Theta(n)$.

Tüm seviyeleri toplarsak ($j = m - i$ dönüşümü ile):
$$T(n) = \Theta(n) + \sum_{j=1}^{m} \frac{n}{j} = \Theta(n) + n \cdot H_m = \Theta(n) + \Theta(n \ln m) = \mathbf{\Theta(n \log \log n)}$$
Burada $H_m = \sum_{j=1}^{m} \frac{1}{j} = \Theta(\ln m)$ harmonik serisidir ve $m = \log_2 n$ olduğu için $\ln m = \Theta(\log \log n)$ elde edilir.

### Örnek 3: Dengesiz Bölünme ve QuickSort Analizi
Dengesiz bir bölünme üreten $T(n) = T(n/3) + T(2n/3) + c n$ bağıntısında Master Teoremi doğrudan kullanılamaz (alt boyutlar eşit değil). Özyineleme ağacında her tam seviyenin toplam maliyeti $cn$'dir:
- En kısa dal (sol): $n / 3^h = 1 \implies h_{\min} = \log_3 n$.
- En uzun dal (sağ): $n \cdot (2/3)^H = 1 \implies H_{\max} = \log_{3/2} n$.
Her seviyede maliyet en fazla $cn$ ve seviye sayısı $\Theta(\log n)$ olduğundan alt sınır $c n \log_3 n$ ve üst sınır $c n \log_{3/2} n$ elde edilir; sonuç $\mathbf{T(n) = \Theta(n \log n)}$ olur. QuickSort algoritmasında pivot her zaman en küçük eleman seçilirse bölünme $T(n-1) + \Theta(n)$ şeklini alır; bu durumda ağaç derinliği $n$ olur ve maliyet $\sum_{k=1}^n k = \mathbf{\Theta(n^2)}$ seviyesine bozulur.

## 4. Karşılaştırma Tablosu ve Uygulama

| Algoritma | Özyineleme Bağıntısı | Master Durumu / Yöntem | Zaman Karmaşıklığı | Ek Bellek |
| :--- | :--- | :--- | :--- | :--- |
| **Binary Search** | $T(n) = T(n/2) + \Theta(1)$ | Durum 2 ($k=0$) | $\Theta(\log n)$ | $O(1)$ iteratif |
| **MergeSort** | $T(n) = 2T(n/2) + \Theta(n)$ | Durum 2 ($k=0$) | $\Theta(n \log n)$ *(her zaman)* | $O(n)$ |
| **QuickSort (Rastgele)** | $T(n) = T(k) + T(n-k-1) + \Theta(n)$ | Beklenen değer analizi | $\Theta(n \log n)$ *(beklenen)* | $O(\log n)$ yığın |
| **Strassen Çarpımı** | $T(n) = 7T(n/2) + \Theta(n^2)$ | Durum 1 | $\Theta(n^{2.807})$ | $O(n^2)$ |
| **Karatsuba Çarpımı** | $T(n) = 3T(n/2) + \Theta(n)$ | Durum 1 | $\Theta(n^{1.585})$ | $O(n)$ |

\`\`\`cpp
// Böl ve Yönet: T(n) = 2T(n/2) + Theta(n) -> Theta(n log n)
void mergeSort(std::vector<int>& arr, int left, int right) {
    if (left >= right) return;
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right); // O(n) birleştirme
}
\`\`\`

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Kritik Uyarılar ve İpuçları:**
> 1. **Durum 3 Düzenlilik Şartını Unutmayın:** $f(n)$ polinom olarak $n^{\log_b a}$'dan büyük görünse bile ($a f(n/b) \le c f(n)$) şartı salınımlı fonksiyonlarda (ör. $f(n) = n(2 - \cos n)$) bozulabilir. Sınavda Durum 3 cevabı verirken düzenlilik eşitsizliğini mutlaka açıkça yazın.
> 2. **Negatif $k$ Tuzağı:** Genişletilmiş Durum 2 yalnızca $k \ge 0$ için geçerlidir. $f(n) = \frac{n^{\log_b a}}{\log n}$ durumunda $k = -1$ olduğu için Durum 2 **kullanılamaz**; özyineleme ağacına geçin.
> 3. **Sabit $a$ ve $b$ Koşulu:** $T(n) = 2^n T(n/2) + n^n$ veya $T(n) = T(\sqrt{n}) + 1$ gibi ifadelerde $a$ sabit değildir veya bölme $n/b$ biçiminde değildir. Bu sorularda değişken değiştirme ($n = 2^m$) uyguladıktan sonra Master Teoremini çalıştırın.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $T(n) = 8T(n/2) + n^3 \log^2 n$ özyinelemesinin sıkı asimptotik sınırını ($\Theta$) bulunuz.
2. $T(n) = T(\sqrt{n}) + \Theta(1)$ bağıntısını değişken değiştirme ($n = 2^m$) kullanarak çözünüz.
3. Karşılaştırma tabanlı olmayan Counting Sort veya Radix Sort neden $\Omega(n \log n)$ alt sınırını aşarak $O(n)$ sürede çalışabilir?

**Cevap Anahtarı:**
1. $n^{\log_2 8} = n^3$, $f(n) = n^3 \log^2 n$ ($k=2$). Genişletilmiş Durum 2 ile $\Theta(n^3 \log^3 n)$.
2. $S(m) = T(2^m)$ tanımıyla $S(m) = S(m/2) + \Theta(1) \implies S(m) = \Theta(\log m)$. $m = \log_2 n$ yerine yazılırsa $T(n) = \Theta(\log \log n)$.
3. Bu algoritmalar elemanları ikili karar ağacında karşılaştırmak yerine doğrudan anahtar bitlerini/basamaklarını indeks olarak kullanır; dolayısıyla karar ağacı varsayımı geçersizdir.`,
  },
  {
    id: "bil204-t2",
    courseId: "bil204",
    order: 2,
    title: "Dinamik Programlama (DP): 0/1 Knapsack ve LCS",
    summary:
      "Memoization vs Tabulation, 0/1 Sırt Çantası adım adım DP tablosu ve geri izleme, 1D uzay optimizasyonu ve En Uzun Ortak Alt Dizi (LCS).",
    estimatedMinutes: 45,
    difficulty: "zor",
    tags: ["Dinamik Programlama", "Knapsack", "LCS", "Python"],
    sources: [
      {
        id: "s-204-3",
        title: "CLRS Chapter 14: Dynamic Programming",
        author: "Cormen et al.",
        category: "ders-kitabi",
      },
      {
        id: "s-204-4",
        title: "OMÜ BİL204 Çıkmış DP Soruları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "cikmis-soru",
      },
    ],
    keyFormulas: [
      String.raw`dp[i][w] = \max\big(dp[i-1][w],\; v_i + dp[i-1][w - w_i]\big)`,
      String.raw`LCS[i][j] = \begin{cases} 1 + LCS[i-1][j-1] & X_i = Y_j \\ \max(LCS[i-1][j],\, LCS[i][j-1]) & X_i \ne Y_j \end{cases}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Saf özyineleme ile çözülen birçok optimizasyon probleminde aynı alt problemler tekrar tekrar hesaplanır ve çalışma zamanı üssel ($O(2^n)$) hale gelir. Örneğin 0/1 Sırt Çantası (Knapsack) probleminde her eşya için "al" veya "alma" kararı $2^n$ dallanma doğurur. Açgözlü (Greedy) strateji ise birim ağırlık değerine ($v_i/w_i$) göre seçim yaptığında çantada boşluk bırakarak alt-optimal sonuç verebilir (kesirli çantada çalışsa da 0/1 çantada çalışmaz).

**Dinamik Programlama (DP)**, aynı alt problemleri bir kez çözüp sonucunu tabloda saklayarak üstel karmaşıklığı polinom veya sözde-polinom düzeye indirger. Böl ve Yönet'ten temel farkı, DP'nin alt problemlerinin bağımsız değil **birbiriyle örtüşen (overlapping)** yapıda olmasıdır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

Bir problemin DP ile çözülebilmesi için iki yapısal şart sağlanmalıdır:
1. **Optimal Alt Yapı (Optimal Substructure):** Ana problemin optimal çözümü, alt problemlerin optimal çözümlerinden kurulabilmelidir.
2. **Örtüşen Alt Problemler (Overlapping Subproblems):** Özyineleme ağacında aynı alt durumlar defalarca tekrar etmelidir.

**Uygulama Biçimleri:**
- **Yukarıdan Aşağıya (Top-Down / Memoization):** Doğal özyinelemeyi korur, hesaplanan değerleri önbelleğe yazar; yalnızca erişilen durumları hesaplar ancak çağrı yığını (stack) maliyeti taşır.
- **Aşağıdan Yukarıya (Bottom-Up / Tabulation):** Alt problemleri topolojik sırada (küçükten büyüğe) döngüyle doldurur; özyineleme yükü yoktur ve bellek sıkıştırma (rolling array) yapılabilir.

**0/1 Sırt Çantası Durum Geçişi:** İlk $i$ eşya ve $w$ kapasite için en yüksek değer $dp[i][w]$:
$$dp[i][w] = \begin{cases} dp[i-1][w], & w_i > w \\ \max\!\big(dp[i-1][w],\; v_i + dp[i-1][w - w_i]\big), & w_i \le w \end{cases}$$

**En Uzun Ortak Alt Dizi (LCS):** $X[1..m]$ ve $Y[1..n]$ dizileri için $L[i][j]$, $X[1..i]$ ve $Y[1..j]$ öneklerinin LCS uzunluğudur:
$$L[i][j] = \begin{cases} 0, & i=0 \text{ veya } j=0 \\ 1 + L[i-1][j-1], & X_i = Y_j \\ \max(L[i-1][j],\; L[i][j-1]), & X_i \ne Y_j \end{cases}$$

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: 0/1 Sırt Çantası Tam Tablo ve Geri İzleme
Kapasite $W = 5$, eşyalar: $1:(w_1=2, v_1=3)$, $2:(w_2=3, v_2=4)$, $3:(w_3=4, v_3=5)$. Tabloyu satır satır dolduralım:

| Eşya $(w_i, v_i)$ | $w=0$ | $w=1$ | $w=2$ | $w=3$ | $w=4$ | $w=5$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| $i=0$ (Boş) | 0 | 0 | 0 | 0 | 0 | 0 |
| $i=1\;(2, 3)$ | 0 | 0 | 3 | 3 | 3 | 3 |
| $i=2\;(3, 4)$ | 0 | 0 | 3 | 4 | 4 | **7** |
| $i=3\;(4, 5)$ | 0 | 0 | 3 | 4 | 5 | **7** |

- $i=2, w=5$: $\max(dp[1][5]=3,\; 4 + dp[1][5-3]=4+3) = 7$.
- $i=3, w=4$: $\max(dp[2][4]=4,\; 5 + dp[2][0]=5) = 5$.
- $i=3, w=5$: $\max(dp[2][5]=7,\; 5 + dp[2][1]=5) = 7$.

**Geri İzleme (Traceback):** Sağ alttan ($i=3, w=5$) başlanır:
1. $dp[3][5] = 7 = dp[2][5]$ olduğundan 3. eşya **seçilmez**, $(2, 5)$'e çıkılır.
2. $dp[2][5] = 7 \ne dp[1][5] = 3$ olduğundan 2. eşya **seçilir**, kalan kapasite $5 - 3 = 2$, konum $(1, 2)$ olur.
3. $dp[1][2] = 3 \ne dp[0][2] = 0$ olduğundan 1. eşya **seçilir**. Seçilen küme: $\{1, 2\}$, toplam ağırlık $5$, toplam değer $\mathbf{7}$.

### Örnek 2: LCS Tam Matris ve Alt Dizi Çıkarımı
$X = \text{"ABCBD"}$ ($m=5$) ve $Y = \text{"BDCAB"}$ ($n=5$) dizilerinin LCS'sini bulalım:

| $X_i \backslash Y_j$ | $\varepsilon$ | \`B\` ($1$) | \`D\` ($2$) | \`C\` ($3$) | \`A\` ($4$) | \`B\` ($5$) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| $\varepsilon$ ($0$) | 0 | 0 | 0 | 0 | 0 | 0 |
| \`A\` ($1$) | 0 | 0 | 0 | 0 | **1** ($\nwarrow$) | 1 ($\leftarrow$) |
| \`B\` ($2$) | 0 | **1** ($\nwarrow$) | 1 ($\leftarrow$) | 1 ($\leftarrow$) | 1 ($\uparrow$) | **2** ($\nwarrow$) |
| \`C\` ($3$) | 0 | 1 ($\uparrow$) | 1 ($\uparrow$) | **2** ($\nwarrow$) | 2 ($\leftarrow$) | 2 ($\leftarrow$) |
| \`B\` ($4$) | 0 | **1** ($\nwarrow$) | 1 ($\uparrow$) | 2 ($\uparrow$) | 2 ($\uparrow$) | **3** ($\nwarrow$) |
| \`D\` ($5$) | 0 | 1 ($\uparrow$) | **2** ($\nwarrow$) | 2 ($\leftarrow$) | 2 ($\leftarrow$) | 3 ($\uparrow$) |

**Geri İzleme ($i=5, j=5$):**
- $(5,5)$: \`D\` $\ne$ \`B\`, $L[4][5]=3 > L[5][4]=2 \implies$ Yukarı $(4,5)$.
- $(4,5)$: \`B\` $=$ \`B\` $\implies$ **\`B\`** karakterini al, çapraz $(3,4)$'e git.
- $(3,4)$: \`C\` $\ne$ \`A\`, $L[3][3]=2 > L[2][4]=1 \implies$ Sola $(3,3)$.
- $(3,3)$: \`C\` $=$ \`C\` $\implies$ **\`C\`** karakterini al, çapraz $(2,2)$'ye git.
- $(2,2)$: \`B\` $\ne$ \`D\`, $L[2][1]=1 > L[1][2]=0 \implies$ Sola $(2,1)$.
- $(2,1)$: \`B\` $=$ \`B\` $\implies$ **\`B\`** karakterini al, $(1,0)$'da dur.
Tersten okuduğumuzda LCS = **\`"BCB"\`** (uzunluk $3$) bulunur.

### Örnek 3: 1D Bellek Optimizasyonu ve Ters Döngü İzlemesi
$dp[i][w]$ yalnızca bir önceki satıra ($i-1$) bağımlı olduğu için bellek $O(nW)$ yerine $O(W)$ boyutlu tek diziye düşürülebilir. Örnek 1 için $dp = [0, 0, 0, 0, 0, 0]$ başlatalım:
- Eşya $1\;(2,3)$, $w = 5 \to 2$ **azalan** sırada: $dp = [0, 0, 3, 3, 3, 3]$.
- Eğer $w = 2 \to 5$ **artan** sırada yazılsaydı $dp[4] = 3 + dp[2] = 6$ olurdu; bu da 1. eşyanın iki kez alınması (Unbounded Knapsack) hatasına yol açardı!
- Eşya $2\;(3,4)$, $w = 5 \to 3$ azalan sırada: $dp[5] = \max(3, 4+dp[2]=7)=7$, $dp[4]=4$, $dp[3]=4 \implies dp = [0,0,3,4,4,7]$.

## 4. Karşılaştırma Tablosu ve Uygulama

| Problem / Yaklaşım | Zaman Karmaşıklığı | Uzay Karmaşıklığı | Temel Özellik |
| :--- | :--- | :--- | :--- |
| **Kesirli Sırt Çantası (Greedy)** | $O(n \log n)$ | $O(1)$ | Eşya bölünebilir, $v_i/w_i$ sıralaması yeterlidir |
| **0/1 Sırt Çantası (2D DP)** | $O(n W)$ | $O(n W)$ | Sözde-polinom zaman; tam çözüm geri izlenebilir |
| **0/1 Sırt Çantası (1D DP)** | $O(n W)$ | $O(W)$ | Ters döngü şarttır; geri izleme tablosu tutmaz |
| **LCS (2D DP)** | $O(m \cdot n)$ | $O(m \cdot n)$ *(veya $O(\min(m,n))$)* | Polinom zaman; alt dizi bitişik olmak zorunda değildir |

\`\`\`python
def knapsack_1d(W: int, weights: list[int], values: list[int]) -> int:
    dp = [0] * (W + 1)
    for w_i, v_i in zip(weights, values):
        # 0/1 kısıtı için aynı satırın üzerine yazmamak adına ters döngü zorunludur
        for w in range(W, w_i - 1, -1):
            dp[w] = max(dp[w], v_i + dp[w - w_i])
    return dp[W]
\`\`\`

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavda Dikkat Edilecek Noktalar:**
> 1. **Sözde-Polinom (Pseudo-Polynomial) Tuzak:** 0/1 Knapsack için $O(nW)$ süresi gerçek polinom zaman **değildir**; çünkü girdi boyutu $W$ değerinin kendisi değil bit uzunluğu $b = \log_2 W$'dir ($W = 2^b$ olduğundan $O(n 2^b)$ üsseldir).
> 2. **Alt Dizi (Subsequence) vs Alt Katar (Substring):** LCS'de karakterler arası boşluk olabilir; bitişik ortak alt katar (Longest Common Substring) istendiğinde $X_i \ne Y_j$ durumunda $\max$ alınmaz, doğrudan \`0\` yazılır.
> 3. **1D Döngü Yönü:** 0/1 Knapsack'ta $w$ döngüsü mutlaka \`W\`'den \`w_i\`'ye **geriye** dönmelidir; Unbounded Knapsack'ta ise **ileriye** gider.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $W = 4$ kapasiteli çantaya $(w=1, v=15)$, $(w=3, v=20)$, $(w=4, v=30)$ eşyaları konduğunda Greedy ($v/w$ oranı) ve 0/1 DP hangi değerleri verir?
2. $X = \text{"AGGTAB"}$ ve $Y = \text{"GXTXAYB"}$ dizilerinin LCS uzunluğu kaçtır ve bu alt dizi nedir?
3. LCS uzunluğunu hesaplarken yalnızca uzunluk isteniyorsa bellek karmaşıklığını $O(\min(m, n))$ düzeyine nasıl düşürürsünüz?

**Cevap Anahtarı:**
1. Greedy oranlara ($15, 6.67, 7.5$) göre 1. eşyayı alıp kalan 3 kapasiteye 2. eşyayı koyar ve $15+20=35$ bulur; bu örnekte ikisi de $35$ verir, ancak $(1, 15)$ yerine $(2, 20), (2, 20), (3, 28)$ gibi oranlarda $(3,28)$'i seçen Greedy $28$'de kalırken DP $40$ bulur.
2. Uzunluk $4$, alt dizi \`"GTAB"\`.
3. Yalnızca bir önceki satırı (ve $L[i-1][j-1]$ için tek bir \`prev\` değişkenini) tutan 1D dizi kullanıp kısa diziyi sütun yaparak $O(\min(m,n))$ bellekte hesaplanır.`,
  },
  {
    id: "bil204-t3",
    courseId: "bil204",
    order: 3,
    title: "Açgözlü Algoritmalar ve Graf Algoritmaları (Dijkstra, Bellman-Ford, MST)",
    summary:
      "Etkinlik seçimi, Huffman kodlaması, Dijkstra gevşetme izlemesi, Bellman-Ford negatif döngü tespiti, Kruskal (Union-Find) ve Prim algoritmaları.",
    estimatedMinutes: 45,
    difficulty: "orta",
    tags: ["Greedy", "Dijkstra", "Bellman-Ford", "Kruskal", "Prim"],
    sources: [
      {
        id: "s-204-5",
        title: "MIT 6.006 Shortest Paths & MST",
        author: "MIT OCW",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`\text{Dijkstra (Binary Heap)} = O((V + E)\log V), \quad \text{Bellman-Ford} = O(VE)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Dinamik programlama tüm alt seçenekleri değerlendirerek global optimumu garanti ederken, bazı problemlerde her adımda yalnızca o an için en avantajlı görünen tek bir tercihi yapmak da global optimuma ulaşmak için yeterlidir. Bu **Açgözlü (Greedy)** strateji geri dönüş (backtracking) yapmadığı için çok daha hızlıdır.

Graf algoritmalarında ise ağ yönlendirme (en kısa yol) ve fiber/elektrik şebekesi tasarımı (en düşük maliyetli kapsayan ağaç — MST) gibi gerçek dünya problemleri iki temel açgözlü/gevşetme mekanizmasına dayanır: en kısa yol için **kenar gevşetme (edge relaxation)** ve MST için **kesim özelliği (cut property)**. Ancak negatif kenar ağırlıkları devreye girdiğinde açgözlü varsayım bozulur ve Bellman-Ford gibi iteratif yöntemlere ihtiyaç duyulur.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

**Açgözlü Seçim Özelliği (Greedy Choice Property):** Yerel optimal bir seçimin daima global optimal bir çözümün parçası olabilmesidir. Örneğin **Etkinlik Seçiminde** bitiş zamanı ($f_i$) en erken olan etkinliği seçmek, geri kalan zaman aralığını maksimize ettiği için kanıtlanabilir biçimde optimaldir. **Huffman Kodlamasında** ise en düşük frekanslı iki sembolü birleştirmek ortalama bit uzunluğunu ($\sum f_i d_i$) minimize eder.

**Kenar Gevşetme (Relaxation):** Kaynak $s$'den $v$'ye bilinen en kısa mesafe tahmini $d[v]$ olsun. $(u, v)$ kenarı üzerinden $u$'dan geçmek daha kısaysa güncelleme yapılır:
$$\text{if } d[u] + w(u, v) < d[v] \implies d[v] \leftarrow d[u] + w(u, v),\quad \pi[v] \leftarrow u$$

- **Dijkstra Algoritması:** Tüm ağırlıklar negatif değilken ($w(u,v) \ge 0$), Min-Heap'ten çekilen en küçük $d[u]$ değerine sahip düğümün mesafesi kesinleşmiştir; çünkü diğer hiçbir açık düğüm üzerinden daha kısa bir yol geri dönemez.
- **Bellman-Ford Algoritması:** Tüm $|E|$ kenarı $|V|-1$ tur boyunca gevşetir (en kısa basit yol en fazla $|V|-1$ kenar içerir). Ardından $|V|$. turda hâlâ gevşeyen kenar varsa, kaynaktan erişilebilen **negatif ağırlıklı bir döngü** mevcuttur.
- **MST Kesim Özelliği (Cut Property):** Çizgeyi $(S, V \setminus S)$ biçiminde ikiye bölen herhangi bir kesimi çaprazlayan en hafif kenar mutlaka bir MST'ye aittir. **Kruskal** bu özelliği kenarları artan ağırlıkta sıralayıp **Union-Find** (Path Compression + Union by Rank, işlem başına $O(\alpha(V))$) ile döngü kontrolü yaparak uygular; **Prim** ise tek bir başlangıç düğümünden büyüyen $S$ kümesine en yakın komşuyu Min-Heap ile ekler.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Dijkstra En Kısa Yol Adım İzlemesi
Düğümler: $\{S, A, B, C, D\}$. Yönlü ağırlıklı kenarlar: $S \to A(4)$, $S \to B(2)$, $B \to A(1)$, $B \to C(5)$, $B \to D(8)$, $A \to C(3)$, $A \to D(7)$, $C \to D(2)$. Kaynak $S$'den başlayalım:

| Adım | Seçilen Düğüm | $d[S]$ | $d[A]$ | $d[B]$ | $d[C]$ | $d[D]$ | Yapılan Gevşetmeler |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| Başlangıç | — | **0** | $\infty$ | $\infty$ | $\infty$ | $\infty$ | $d[S]=0$ |
| 1. Tur | $S\;(0)$ | **0** | 4 | 2 | $\infty$ | $\infty$ | $A \leftarrow 4,\; B \leftarrow 2$ |
| 2. Tur | $B\;(2)$ | 0 | **3** | **2** | 7 | 10 | $2+1<4 \Rightarrow A \leftarrow 3$, $C \leftarrow 7$, $D \leftarrow 10$ |
| 3. Tur | $A\;(3)$ | 0 | **3** | 2 | **6** | 10 | $3+3<7 \Rightarrow C \leftarrow 6$, $3+7=10$ (değişmez) |
| 4. Tur | $C\;(6)$ | 0 | 3 | 2 | **6** | **8** | $6+2<10 \Rightarrow D \leftarrow 8$ |
| 5. Tur | $D\;(8)$ | 0 | 3 | 2 | 6 | **8** | Tüm düğümler kesinleşti |

Sonuç en kısa yol $S \to B \to A \to C \to D$ olup toplam maliyeti $\mathbf{8}$'dir.

### Örnek 2: Negatif Kenarlı Grafta Dijkstra Hatası vs Bellman-Ford
Kenarlar: $S \to A(5)$, $S \to B(2)$, $A \to B(-4)$. Dijkstra önce $B(2)$'yi çıkarıp kesinleştirir (çünkü $2 < 5$), ardından $A(5)$'i işlediğinde $B$ zaten kapalı (visited) kabul edildiği için $d[B] = 2$ hatalı kalır! **Bellman-Ford** ise:
- Tur 1 sonunda ($S \to A$, $S \to B$, $A \to B$ sırasıyla): $d[A]=5$, $d[B]=\min(2, 5 + (-4)) = \mathbf{1}$ değerini doğru bulur.
- Toplam $|V|-1 = 2$ tur sonunda değerler sabitlenir. 3. turda hiçbir kenar gevşemediğinden negatif döngü olmadığı doğrulanır.

### Örnek 3: Kruskal Algoritması (Union-Find İzlemesi)
Düğümler: $\{A, B, C, D, E\}$. Yönsüz kenarlar: $(C,D):1$, $(A,B):2$, $(B,C):3$, $(A,C):4$, $(B,D):5$, $(D,E):6$, $(C,E):7$.

| Sıra | Kenar (Ağırlık) | \`Find(u)\` vs \`Find(v)\` | Karar | Bileşenler |
| :---: | :---: | :--- | :--- | :--- |
| 1 | $(C, D)\; [1]$ | \`C\` $\ne$ \`D\` | **Ekle** | $\{A\},\{B\},\{C,D\},\{E\}$ |
| 2 | $(A, B)\; [2]$ | \`A\` $\ne$ \`B\` | **Ekle** | $\{A,B\},\{C,D\},\{E\}$ |
| 3 | $(B, C)\; [3]$ | \`A\` $\ne$ \`C\` | **Ekle** | $\{A,B,C,D\},\{E\}$ |
| 4 | $(A, C)\; [4]$ | \`A\` $=$ \`A\` | **Reddet (Döngü)** | $\{A,B,C,D\},\{E\}$ |
| 5 | $(B, D)\; [5]$ | \`A\` $=$ \`A\` | **Reddet (Döngü)** | $\{A,B,C,D\},\{E\}$ |
| 6 | $(D, E)\; [6]$ | \`A\` $\ne$ \`E\` | **Ekle** | $\{A,B,C,D,E\}$ — **Bitti ($\lvert V \rvert - 1 = 4$ kenar)** |

MST toplam ağırlığı: $1 + 2 + 3 + 6 = \mathbf{12}$.

## 4. Karşılaştırma Tablosu ve Uygulama

| Algoritma | Amaç | Negatif Kenar? | Negatif Döngü Tespiti | Zaman (Binary Heap) | Tercih Alanı |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **BFS** | Ağırlıksız en kısa yol | Hayır | Hayır | $O(V + E)$ | Eşit ağırlıklı çizgeler |
| **Dijkstra** | Tek kaynak en kısa yol | **Hayır** | Hayır | $O((V + E)\log V)$ | Pozitif ağırlıklı ağlar |
| **Bellman-Ford** | Tek kaynak en kısa yol | **Evet** | **Evet** | $O(V \cdot E)$ | Negatif kenarlı / dağıtık yönlendirme |
| **Floyd-Warshall** | Tüm çiftler en kısa yol | Evet *(döngüsüz)* | Evet *(köşegen $<0$)* | $O(V^3)$ | Yoğun çizgeler, küçük $V$ |
| **Kruskal** | MST | Evet | — | $O(E \log E)$ | Seyrek çizgeler ($E \approx V$) |
| **Prim** | MST | Evet | — | $O((V + E)\log V)$ | Yoğun çizgeler ($E \approx V^2$) |

\`\`\`python
def find(parent: list[int], x: int) -> int:
    if parent[x] != x:
        parent[x] = find(parent, parent[x])  # Path compression
    return parent[x]
\`\`\`

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavda Dikkat Edilecek Noktalar:**
> 1. **Negatif Kenar vs Negatif Döngü:** Dijkstra **negatif döngü olmasa bile** tek bir negatif kenar varsa yanlış sonuç verebilir; çünkü bir düğümü kapattıktan sonra daha uzun görünüp sonradan negatif kenarla kısalan yolları görmez.
> 2. **Erişilemeyen Negatif Döngü:** Bellman-Ford yalnızca başlangıç düğümü $s$'den **erişilebilen** negatif döngüleri tespit eder ($d[u] \ne \infty$ kontrolü yapılmalıdır).
> 3. **En Kısa Yol Ağacı $\ne$ MST:** Dijkstra'nın ürettiği en kısa yol ağacı (SPT) ile Kruskal/Prim'in ürettiği MST aynı olmak zorunda değildir; SPT kökten tek tek uzaklıkları, MST ise kenarların toplam ağırlığını minimize eder.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $|V| = 100, |E| = 9900$ olan yoğun bir çizgede MST bulmak için Kruskal mı yoksa Prim (veya Fibonacci/Binary Heap) mi daha avantajlıdır?
2. Bir çizgede tüm kenar ağırlıklarına $+100$ eklenirse: (a) En kısa yol değişir mi? (b) Minimum Kapsayan Ağaç (MST) değişir mi?
3. Huffman kodlamasında 5 harfin frekansları $\{5, 9, 12, 13, 16\}$ ise toplam kod ağacı maliyeti ($\sum f_i d_i$) nedir?

**Cevap Anahtarı:**
1. $E \approx V^2$ olduğundan sıralama maliyeti $O(V^2 \log V)$ yapan Kruskal yerine Prim (özellikle dizi tabanlı $O(V^2)$ veya Fibonacci Heap ile $O(E + V\log V)$) daha hızlıdır.
2. (a) **Evet**, çünkü 1 uzun kenar yerine 2 kısa kenar kullanan yola $+200$ eklenirken diğerine $+100$ eklenir. (b) **Hayır**, her kapsayan ağaçta tam $|V|-1$ kenar olduğundan tüm ağaçların toplamı aynı miktar $(|V|-1)\cdot 100$ kadar artar, sıralama korunur.
3. Birleştirmeler: $(5+9=14)$, $(12+13=25)$, $(14+16=30)$, $(25+30=55)$. Toplam iç düğüm maliyetleri toplamı: $14 + 25 + 30 + 55 = 124$.`,
  },
  {
    id: "bil204-t4",
    courseId: "bil204",
    order: 4,
    title: "P, NP, NP-Tamlık ve Polinom Zamanlı İndirgeme",
    summary:
      "Karar problemleri, NP doğrulayıcıları, Cook-Levin Teoremi, A ≤_P B indirgeme yönü, 3-SAT, Clique ve Vertex Cover örnekleri.",
    estimatedMinutes: 35,
    difficulty: "zor",
    tags: ["P", "NP", "NP-Complete", "Reduction", "SAT"],
    sources: [
      {
        id: "s-204-6",
        title: "CLRS Chapter 34: NP-Completeness",
        author: "Cormen et al.",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\text{P} \subseteq \text{NP}, \qquad (Y \in \text{NP-C} \;\land\; X \in \text{NP} \;\land\; Y \le_P X) \implies X \in \text{NP-C}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bilgisayar biliminde bazı problemler (en kısa yol, sıralama, MST) $n^{10}$ bile olsa polinom zamanda çözülebilirken; Gezgin Satıcı (TSP), Çizge Boyama, 3-SAT veya 0/1 Sırt Çantası gibi yüzlerce pratik problem için bugüne dek hiçbir polinom zamanlı algoritma bulunamamıştır. Bir mühendis yeni bir problemle karşılaştığında iki hayati soruyu yanıtlamak zorundadır: "Daha akıllı bir algoritma bulamadığım için mi yavaş kalıyorum, yoksa problem doğası gereği mi çözümsüz/zor?"

**NP-Tamlık (NP-Completeness)** kuramı, binlerce görünüşte farklı problemin aslında hesaplama karmaşıklığı açısından **birbirine eşdeğer zorlukta** olduğunu gösterir. Bir problemin NP-Tam olduğunu kanıtlamak, pratikte kesin $O(n^k)$ algoritma aramaktan vazgeçip **yaklaşım algoritmalarına (approximation)**, **sezgisel (heuristic)** yöntemlere veya özel durum kısıtlamalarına geçmek gerektiğinin matematiksel işaretidir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

Karmaşıklık sınıfları, cevabı yalnızca \`EVET\` veya \`HAYIR\` olan **karar problemleri (decision problems)** ve girdi uzunluğu $n = |x|$ (bit sayısı) üzerinden tanımlanır:

- **Sınıf P:** Deterministik bir Turing makinesinde en kötü durumda polinom zamanda ($O(n^k)$) **çözülebilen (decidable)** karar problemleri kümesidir.
- **Sınıf NP:** Verilen bir aday çözümün (**sertifika / tanık**, boyut $\le |x|^c$) doğruluğunun deterministik bir **doğrulayıcı (verifier)** tarafından polinom zamanda kontrol edilebildiği karar problemleri kümesidir. Açıkça $\text{P} \subseteq \text{NP}$'dir; ancak $\text{P} = \text{NP}$ olup olmadığı açık sorudur.
- **Polinom Zamanlı İndirgeme ($A \le_P B$):** Eğer her $x$ girdisini polinom zamanda $f(x)$ girdisine dönüştüren ve $x \in A \iff f(x) \in B$ şartını sağlayan bir $f$ fonksiyonu varsa $A$, $B$'ye polinom zamanda indirgenir. Bu durum, "$B$'yi polinom zamanda çözebilirsek $A$'yı da çözebiliriz; yani $A$, $B$'den daha zor değildir" anlamına gelir.
- **NP-Zor (NP-Hard):** NP içindeki her $L$ problemi için $L \le_P H$ sağlanıyorsa $H$ NP-Zordur ($H$'nin NP'de olması şart değildir).
- **NP-Tam (NP-Complete):** Hem $X \in \text{NP}$ hem de $X \in \text{NP-Hard}$ ise $X$ NP-Tamdır.

**Cook-Levin Teoremi:** İlk NP-Tam problem olarak Boole Sağlanabilirlik (**SAT**) problemini doğrudan Turing makinesi hesaplama tablolarını mantıksal ifadelere dönüştürerek kanıtlamıştır. Bu teorem sayesinde sonraki problemler için iki adımlı standart kanıt şeması uygulanır:
1. $X \in \text{NP}$ olduğunu göster (polinom zamanlı sertifika ve doğrulayıcı tanımla).
2. Bilinen bir NP-Tam $Y$ seçip $Y \le_P X$ polinom zamanlı indirgemesini kur ve her iki yönlü ($\iff$) doğruluğu kanıtla.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: $\text{3-SAT} \le_P \text{CLIQUE}$ İndirgemesi
Her tümcesinde (clause) 3 literal bulunan bir $\Phi = C_1 \land C_2 \land C_3$ ifadesini ele alalım:
$$\Phi = (x_1 \lor \neg x_2 \lor x_3) \land (\neg x_1 \lor x_2 \lor x_3) \land (\neg x_1 \lor \neg x_2 \lor \neg x_3)$$
Bu formülden polinom zamanda bir $G = (V, E)$ grafı ve $k = 3$ (tümce sayısı) hedefi kuralım:
1. **Düğümler:** Her tümcedeki her literal için bir düğüm oluştur ($3k = 9$ düğüm: $(C_r, \ell_{r,j})$).
2. **Kenarlar:** Farklı tümcelerdeki ($r \ne s$) iki düğüm arasında, birbirinin mantıksal tersi değillerse ($\ell_{r,j} \ne \neg \ell_{s,m}$) kenar ekle. Aynı tümce içine kenar koyma.
3. **Doğruluk ($\iff$):**
   - ($\Rightarrow$) $\Phi$ sağlanabiliyorsa ($x_1=1, x_2=1, x_3=0$), her tümceden değeri \`1\` olan birer literal seçilir (örn. $C_1$'den $x_1$, $C_2$'den $x_2$, $C_3$'ten $\neg x_3$). Çelişmedikleri için bu $k=3$ düğüm arasında tüm kenarlar vardır $\implies$ 3-Clique oluşur.
   - ($\Leftarrow$) $G$'de $k$-Clique varsa, aynı tümce içinde kenar olmadığından her tümceden tam 1 düğüm seçilmiş demektir ve aralarında $\ell$ ile $\neg \ell$ çelişkisi yoktur $\implies$ bu literalleri \`1\` yaparak $\Phi$ sağlanır.

### Örnek 2: $\text{CLIQUE} \le_P \text{VERTEX-COVER}$ İndirgemesi
Bir $G = (V, E)$ grafında $k$ boyutlu Clique olup olmadığını bulmak için tümleyen graf $\overline{G} = (V, \overline{E})$ oluşturulur ($\overline{E} = \{(u,v) : (u,v) \notin E\}$). Hedef örtü boyutu $k' = |V| - k$ seçilir.
- **Sayısal İzleme:** $|V| = 5$ düğümlü $G$'de $\{v_1, v_2, v_3\}$ bir $3$-Clique olsun ($k=3$). $\overline{G}$'de $\{v_1, v_2, v_3\}$ arasında hiç kenar yoktur! Dolayısıyla $\overline{G}$'deki her kenar mutlaka en az bir ucunu $V \setminus \{v_1, v_2, v_3\} = \{v_4, v_5\}$ kümesinden alır. Yani $|V| - k = 2$ boyutlu bir Vertex Cover elde edilir. Tam tersine $\overline{G}$'de 2 boyutlu Vertex Cover varsa, dışarıda kalan 3 düğümün arasında $\overline{G}$'de kenar olamaz, yani $G$'de 3-Clique oluştururlar. İndirgeme $O(|V|^2)$ zamanda gerçekleşir.

### Örnek 3: NP Doğrulayıcısı ve Optimizasyon–Karar Dönüşümü
**HAM-CYCLE** (Graf içinde tüm düğümleri tam bir kez gezen döngü var mı?) probleminin NP'de olduğunu gösterelim:
- **Sertifika:** Düğümlerin sırası $(v_1, v_2, \dots, v_n)$.
- **Doğrulayıcı:** (1) Listede her düğüm tam 1 kez geçiyor mu? (2) Her $i \in \{1..n-1\}$ için $(v_i, v_{i+1}) \in E$ ve $(v_n, v_1) \in E$ kenarları var mı? Bu kontrol komşuluk matrisiyle $O(n)$ zamanda yapılır $\implies \text{HAM-CYCLE} \in \text{NP}$.
- **Optimizasyon vs Karar:** "En kısa TSP turunun maliyeti nedir?" sorusu karar problemi değildir (NP-Zor'dur); karar sürümü "Maliyeti $\le B$ olan TSP turu var mı?" biçimindedir ve $\text{TSP-KARAR} \in \text{NP-C}$'dir.

## 4. Karşılaştırma Tablosu ve Uygulama

| Sınıf | Tanım | Klasik Örnekler | $\text{P} = \text{NP}$ Olursa | $\text{P} \ne \text{NP}$ Olursa |
| :--- | :--- | :--- | :--- | :--- |
| **P** | Polinom zamanda çözülebilir | En kısa yol, MST, 2-SAT, Eşleme | $\text{P} = \text{NP}$ | $\text{P} \subsetneq \text{NP}$ |
| **NP** | Polinom zamanda doğrulanabilir | Faktörleme, Graf İzomorfizmi, NP-Tamlar | Hepsi P'ye düşer | P dışında ara problemler (NP-Intermediate) olabilir |
| **NP-Complete** | NP içinde ve en zor | SAT, 3-SAT, Clique, Vertex Cover, TSP-Karar | Hepsi polinomda çözülür | Hiçbiri polinomda çözülemez |
| **NP-Hard** | En az NP kadar zor (NP şartı yok) | TSP-Optimizasyon, Durma Problemi (Halting) | Karar olanlar çözülür; Halting hâlâ çözülemez! | Hiçbiri polinomda çözülemez |

Standart indirgeme zinciri: $\text{SAT} \le_P \text{3-SAT} \le_P \text{CLIQUE} \le_P \text{VERTEX-COVER} \le_P \text{HAM-CYCLE} \le_P \text{TSP}$.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavda Dikkat Edilecek Noktalar:**
> 1. **İndirgeme Yönü Hatası:** $X$'in NP-Tam olduğunu kanıtlamak için **$Y \le_P X$** (Bilinen NP-Tam $\le_P$ Yeni Problem) kurulmalıdır. Ters yönde $X \le_P Y$ kurmak $X$'in kolay olabileceğini bile dışlamaz (ör. $O(1)$ sabit problem bile 3-SAT'a indirgenebilir!).
> 2. **NP'nin Anlamı:** "NP", *Non-Polynomial* (Polinom Olmayan) **değil**, *Nondeterministic Polynomial* (Belirlenimci Olmayan Polinom) demektir. Dolayısıyla her P problemi aynı zamanda NP'dedir.
> 3. **co-NP Ayrımı:** 3-SAT'ın \`EVET\` yanıtı atama ile hızlıca doğrulanır ($\in \text{NP}$); ancak bir formülün *hiçbir* atamayla sağlanamadığını (**UNSAT** / Tautology) doğrulamak için bilinen kısa bir sertifika yoktur ($\in \text{co-NP}$).

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $2\text{-SAT}$ problemi P sınıfında mıdır yoksa NP-Tam mıdır? Neden?
2. Bir araştırmacı $\text{3-SAT} \le_P \text{P1}$ yerine $\text{P1} \le_P \text{3-SAT}$ göstermiştir. P1 hakkında kesin olarak ne söylenebilir?
3. 0/1 Knapsack karar problemi için $O(nW)$ dinamik programlama çözümü varken bu problem nasıl hâlâ NP-Tam olabiliyor?

**Cevap Anahtarı:**
1. **P sınıfındadır.** Her $(a \lor b)$ tümcesi $(\neg a \to b) \land (\neg b \to a)$ yönlü kenarlarına çevrilip $O(V+E)$ zamanda Strongly Connected Components (Tarjan/Kosaraju) ile çözülebilir.
2. Yalnızca P1'in **NP içinde** (en fazla 3-SAT kadar zor) olduğu söylenebilir; P1'in NP-Tam olduğu kanıtlanmamıştır (hatta P1 $\in \text{P}$ bile olabilir).
3. $W$ değerini kodlamak için $\log_2 W$ bit gerekir; girdi boyutu $b = \log_2 W$ cinsinden $O(n \cdot 2^b)$ süre hâlâ **üssel**dir (sözde-polinom).`,
  },
];
