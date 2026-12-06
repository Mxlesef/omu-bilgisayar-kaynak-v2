import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BILSEC402_TOPICS: Topic[] = [
  {
    id: "bilsec402-t1",
    courseId: "bilsec402",
    order: 1,
    title: "Sezgisel Arama (A*), Minimax ve Regresyon / Gradyan İnişi",
    summary:
      "A* kabul edilebilirlik ve tutarlılık ispatı, adım adım öncelik kuyruğu izlemesi, Minimax Alpha-Beta budama, Lojistik Regresyon ve L2 düzenli Gradyan İnişi.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["A*", "Minimax", "Alpha-Beta", "Gradient Descent", "Lojistik Regresyon", "Regularization"],
    sources: [
      {
        id: "s-402-1",
        title: "Artificial Intelligence: A Modern Approach (4th Ed., Ch. 3 & 5)",
        author: "Stuart Russell & Peter Norvig",
        category: "ders-kitabi",
        year: 2021,
      },
      {
        id: "s-402-2",
        title: "Stanford CS229 Machine Learning Lecture Notes",
        author: "Andrew Ng",
        category: "akademik-makale",
      },
    ],
    keyFormulas: [
      String.raw`f(n) = g(n) + h(n), \qquad 0 \le h(n) \le h^*(n)`,
      String.raw`\sigma(z) = \frac{1}{1 + e^{-z}}, \qquad \mathbf{w} := \mathbf{w} - \alpha \nabla_{\mathbf{w}} J(\mathbf{w})`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Klasik arama algoritmaları (BFS, Dijkstra) hedefe ne yönde gidileceğini bilmedikleri için arama uzayını her yöne körlemesine genişletir; milyonlarca düğümlü bir yol haritasında veya satranç tahtasında bu yaklaşım hesaplama süresini patlatır. **Sezgisel Arama ($A^*$)** ve **Alpha-Beta Budama**, probleme özgü alan bilgisini ($h(n)$ kestirimi veya oyun sınırı) kullanarak gereksiz dalları ziyaret etmeden en iyi kararı bulmayı sağlar.

Öte yandan, kuralları elle kodlamanın imkansız olduğu örüntü tanıma problemlerinde (ör. e-posta spam tespiti, konut fiyat tahmini) parametreleri doğrudan veriden öğrenen **Denetimli Öğrenme** devreye girer. **Regresyon ve Gradyan İnişi**, bir kayıp (hata) fonksiyonunu türev yönünün tersine doğru adım adım küçülterek modelin genelleme yapmasını sağlayan matematiksel motordur.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### $A^*$ Arama: Kabul Edilebilirlik ve Tutarlılık
$A^*$ algoritması öncelik kuyruğunda her $n$ düğümünü $f(n) = g(n) + h(n)$ değerine göre sıralar; $g(n)$ başlangıçtan $n$'ye olan gerçek maliyet, $h(n)$ ise $n$'den hedefe kalan tahmini maliyettir.
- **Kabul Edilebilirlik (Admissible):** Her $n$ için $0 \le h(n) \le h^*(n)$ ($h^*(n)$ gerçek en kısa kalan maliyet). Asla fazla tahmin etmez; Ağaç Aramasında (Tree Search) **optimalliği garanti eder**.
- **Tutarlılık (Consistent / Monotone):** Her $(n, n')$ kenarı için $h(n) \le c(n, n') + h(n')$ üçgen eşitsizliği sağlanır ve $h(\text{hedef}) = 0$'dır. Tutarlılık, Graf Aramasında da bir düğüm kuyruktan çıkarıldığında ona giden en kısa yolun kesinleştiğini garanti eder (Dijkstra, $h(n) = 0$ özel durumudur).

### Minimax ve Alpha-Beta Budama
İki oyunculu sıfır-toplamlı oyunlarda **MAX** puanı maksimize, **MIN** ise minimize etmeye çalışır. Alpha-Beta budaması iki sınır tutar:
- $\alpha$: MAX'ın o ana kadar yol boyunca garantilediği en yüksek alt sınır.
- $\beta$: MIN'in o ana kadar yol boyunca garantilediği en düşük üst sınır.
Herhangi bir düğümde $\alpha \ge \beta$ koşulu oluştuğu anda kalan kardeş dallar incelenmeden kesilir (**pruning**). Optimal hamle sıralamasında arama derinliği etkin dallanma faktörünü $b$'den $\sqrt{b}$'ye düşürür.

### Lojistik Regresyon, Çapraz Entropi ve Regularization
İkili sınıflandırmada doğrusal çıktı $z = \mathbf{w}^T\mathbf{x} + b$, olasılığa Sigmoid fonksiyonuyla dönüştürülür: $\hat{y} = \sigma(z) = \frac{1}{1 + e^{-z}}$. Hata karesi (MSE) Sigmoid ile dışbükey olmayan (non-convex) yüzey oluşturduğu için **İkili Çapraz Entropi (Binary Cross-Entropy)** + $L_2$ (Ridge) düzenlileştirmesi kullanılır:
$$J(\mathbf{w}, b) = -\frac{1}{m}\sum_{i=1}^{m}\Big[y^{(i)}\log\hat{y}^{(i)} + (1-y^{(i)})\log(1-\hat{y}^{(i)})\Big] + \frac{\lambda}{2m}\|\mathbf{w}\|_2^2$$
Kayıp fonksiyonunun türevi şaşırtıcı derecede sadedir: $\frac{\partial J}{\partial w_j} = \frac{1}{m}\sum_{i=1}^{m}(\hat{y}^{(i)} - y^{(i)})x_j^{(i)} + \frac{\lambda}{m} w_j$.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: $A^*$ Algoritması ile Graf İzleme
Başlangıç $S$, hedef $G$. Kenarlar: $S \to A (2)$, $S \to B (5)$, $A \to B (1)$, $A \to G (8)$, $B \to G (3)$. Sezgiseller: $h(S)=6, h(A)=4, h(B)=2, h(G)=0$ (tümü $\le h^*$, tutarlı).
1. **Başlangıç:** Açık kuyruk: $[(S, f = 0+6 = 6)]$.
2. **$S$ çıkarılır:** Komşular $A$ ($g=2, f=2+4=6$) ve $B$ ($g=5, f=5+2=7$) eklenir. Kuyruk: $[A(6), B(7)]$.
3. **$A$ çıkarılır ($f=6$):**
   - $B$'ye yeni yol: $g = 2 + 1 = 3 < 5$! Güncellenir: $f(B) = 3 + 2 = 5$.
   - $G$'ye yol: $g = 2 + 8 = 10 \implies f(G) = 10 + 0 = 10$. Kuyruk: $[B(5), G(10)]$.
4. **$B$ çıkarılır ($f=5$):** $G$'ye yeni yol $g = 3 + 3 = 6 < 10 \implies f(G) = 6$. Kuyruk: $[G(6)]$.
5. **$G$ çıkarılır ($f=6$):** Hedef bulundu! En kısa yol **$S \to A \to B \to G$**, toplam maliyet **6**.

### Örnek 2: Minimax ve Alpha-Beta Budama İzlemesi
Kök **MAX**, 2. seviye **MIN** düğümleri $B$ ve $C$, yapraklar $B$: $(3, 12, 8)$, $C$: $(2, 4, 6)$. Soldan sağa arama:
1. Kök MAX ($\alpha = -\infty, \beta = +\infty$) sol çocuk $B$'ye iner.
2. MIN düğümü $B$, sırayla yaprakları okur: $\min(3, 12, 8) = 3$. $B$'nin değeri **$3$** olur ve kök MAX'a $\alpha = \max(-\infty, 3) = \mathbf{3}$ döner.
3. Kök MAX şimdi sağ çocuk $C$'ye ($\alpha = 3, \beta = +\infty$) iner.
4. MIN düğümü $C$ ilk yaprak **$2$**'yi okur: $\beta = \min(+\infty, 2) = \mathbf{2}$.
5. Dikkat! Artık $\alpha = 3 \ge \beta = 2$ sağlanmıştır! MAX zaten sol koldan $3$'ü garantilediği için $C$'nin kalan $(4, 6)$ yaprakları ne olursa olsun $C \le 2$ olacağından MAX $C$'yi seçmeyecektir. **$(4, 6)$ yaprakları budanır** ve kök MAX değeri **$3$** seçer.

### Örnek 3: Lojistik Regresyon Tek Adım Gradyan İnişi (Sayısal + Python)
Tek eğitim örneği $x = 2.0,\; y = 1$ için başlangıç ağırlıkları $w = 0.0,\; b = 0.0$, öğrenme oranı $\alpha = 0.1$ ve $L_2$ cezası $\lambda = 0.0$ olsun:
1. **İleri geçiş:** $z = 0.0(2.0) + 0.0 = 0.0 \implies \hat{y} = \sigma(0) = \frac{1}{1 + e^0} = \mathbf{0.5}$.
2. **Hata ve gradyanlar:** $\text{err} = \hat{y} - y = 0.5 - 1 = -0.5$.
   - $\frac{\partial J}{\partial w} = (-0.5) \cdot 2.0 = -1.0$, $\frac{\partial J}{\partial b} = -0.5$.
3. **Ağırlık güncellemesi:**
   - $w_{\text{yeni}} = 0.0 - 0.1(-1.0) = \mathbf{0.10}$, $b_{\text{yeni}} = 0.0 - 0.1(-0.5) = \mathbf{0.05}$.
   - Yeni tahmin $z = 0.10(2) + 0.05 = 0.25 \implies \sigma(0.25) \approx 0.562$ ($1$'e yaklaştı!).

\`\`\`python
import numpy as np

def sigmoid(z: np.ndarray) -> np.ndarray:
    return 1.0 / (1.0 + np.exp(-np.clip(z, -500, 500)))

def logistic_gd_step(X: np.ndarray, y: np.ndarray, w: np.ndarray, b: float, lr: float, lam: float):
    m = len(y)
    y_hat = sigmoid(X @ w + b)
    err = y_hat - y
    dw = (X.T @ err) / m + (lam / m) * w
    db = float(np.mean(err))
    return w - lr * dw, b - lr * db
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

| Yöntem / Düzenleyici | Temel Mekanizma | Avantaj | Risk / Kısıt |
| :--- | :--- | :--- | :--- |
| **Dijkstra ($h=0$)** | Yalnızca $g(n)$ kullanır | Sezgisel bilgi gerektirmez | Hedef dışı yönleri de tarar |
| **$A^*$ ($0 \le h \le h^*$)** | $g(n) + h(n)$ kullanır | Optimal ve çok daha az düğüm açar | Bellek maliyeti $O(b^d)$ |
| **$L_1$ (Lasso) Ceza** | $\lambda \sum \lvert w_j \rvert$ | Bazı ağırlıkları tam $0$ yapar (**özellik seçimi**) | $0$ noktasında türevsiz köşe |
| **$L_2$ (Ridge) Ceza** | $\frac{\lambda}{2} \sum w_j^2$ | Tüm ağırlıkları küçültür, pürüzsüz türev | Özellikleri tamamen sıfırlamaz |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavlarda Sık Karşılaşılan Hatalar:**
> 1. **Kabul Edilebilirlik İhlali:** Eğer $h(n) > h^*(n)$ olan tek bir düğüm bile varsa (ör. Öklid yerine Öklid'in $2$ katını almak), $A^*$ daha hızlı sonuca varsa bile **en kısa yolu bulma garantisini kaybeder**.
> 2. **$A^*$'da Erken Durdurma Tuzağı:** Hedef düğüm $G$ kuyruğa ilk kez **eklendiğinde** durmayın! Kuyruğun tepesinden ($f$ en küçük olarak) **çıkarıldığı** anda durmalısınız; Örnek 1'de $G$ ilk olarak $f=10$ ile eklendi ama gerçek optimal yol $f=6$ idi.
> 3. **Regularization'da Bias ($b$) Terimi:** $L_1$ ve $L_2$ ceza terimleri yalnızca ağırlık vektörü $\mathbf{w}$'ya uygulanır; kayma terimi $b$ cezalandırılmaz.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $2$ boyutlu bir ızgara haritada (yalnızca $4$ yöne — yukarı, aşağı, sol, sağ — birim maliyetle hareket serbestken) **Manhattan** ve **Öklid** mesafelerinden hangisi daha bilgilendirici (daha büyük ama hala kabul edilebilir) sezgisel fonksiyondur?
2. Lojistik regresyonda öğrenme oranı $\alpha$ aşırı büyük seçilirse kayıp fonksiyonu $J(\mathbf{w})$ üzerinde ne gözlemlenir?
3. Bir $A^*$ graf aramasında sezgisel fonksiyon $h(n)$ kabul edilebilir (admissible) ancak tutarlı (consistent) değilse, algoritma bir düğümü ikinci kez daha düşük $g(n)$ ile ziyaret etme ihtiyacı duyabilir mi?

**Kısa Cevap Anahtarı:**
1. **Manhattan mesafesi** ($|\Delta x| + |\Delta y|$); çapraz gidiş yasak olduğundan gerçek en kısa yolun tam alt sınırıdır ve Öklid'den ($\sqrt{\Delta x^2 + \Delta y^2}$) büyük eşit olduğu için daha az düğüm açtırır.
2. Minimum noktanın üzerinden atlayarak salınım (oscillation) yapar veya ıraksayarak (diverge) $J$ değeri büyür.
3. Evet; tutarsız sezgiselde düğüm kapalı listeye alınsa bile sonradan daha kısa bir yol bulunabilir, bu nedenle graf aramasında tutarlılık şartı aranır.`,
  },
  {
    id: "bilsec402-t2",
    courseId: "bilsec402",
    order: 2,
    title: "Karar Ağaçları, Yapay Sinir Ağları (Backprop) ve Model Metrikleri",
    summary:
      "Shannon Entropisi, Gini Safsızlığı ve Bilgi Kazancı sayısal kök seçimi, ReLU/Softmax, Backpropagation zincir kuralı ile sayısal ağırlık güncelleme ve Precision/Recall/F1.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Entropi", "Gini", "Decision Tree", "Backpropagation", "ReLU", "F1-Score"],
    sources: [
      {
        id: "s-402-3",
        title: "Stanford CS229 Decision Trees & Neural Networks",
        author: "Andrew Ng",
        category: "akademik-makale",
      },
      {
        id: "s-402-4",
        title: "Pattern Recognition and Machine Learning (Ch. 5)",
        author: "Christopher M. Bishop",
        category: "ders-kitabi",
        year: 2006,
      },
    ],
    keyFormulas: [
      String.raw`H(S) = -\sum_{i=1}^{c} p_i \log_2 p_i, \qquad \text{Gini}(S) = 1 - \sum_{i=1}^{c} p_i^2`,
      String.raw`F_1 = \frac{2 \cdot \text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Doğrusal modeller (Lojistik Regresyon gibi) özellikleri yalnızca düz bir hiperdüzlemle ayırabilir; oysa gerçek dünyadaki verilerin çoğu doğrusal olarak ayrılamaz (ör. XOR problemi veya görüntü pikselleri). **Karar Ağaçları** veriyi eksenlere dik kurallarla ardışık olarak bölerken insan tarafından yorumlanabilir kurallar üretir; **Yapay Sinir Ağları (YSA)** ise çok katmanlı doğrusal olmayan aktivasyon fonksiyonlarını birleştirerek karmaşık temsilleri (görüntü, metin, ses) doğrudan veriden öğrenir.

Ancak güçlü bir model eğitmek tek başına yeterli değildir. Kanser teşhisi veya kredi kartı dolandırıcılığı gibi **dengesiz sınıflı (imbalanced)** bir veri kümesinde modelin başarısını yalnızca **Accuracy (Doğruluk)** ile ölçmek tehlikeli bir yanılgıya yol açar. Bu nedenle karmaşıklık matrisi (Confusion Matrix) temelli **Precision, Recall ve $F_1$-Skoru** mühendislik kararlarının temel ölçütüdür.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Karar Ağaçları: Entropi, Gini ve Bilgi Kazancı (ID3/CART)
Bir $S$ düğümündeki sınıf dağılımının belirsizliği (safsızlığı) iki temel ölçütle hesaplanır:
- **Shannon Entropisi:** $H(S) = -\sum_{i=1}^{c} p_i \log_2 p_i$. Tüm örnekler tek sınıftansa $H = 0$ (tam saf); iki sınıfta $\%50$–$\%50$ dağılımda $H = 1$ (maksimum belirsizlik).
- **Bilgi Kazancı (Information Gain):** $A$ özniteliğiyle $S$ kümesi $\{S_v\}$ alt kümelerine bölündüğünde belirsizlikteki azalma:
  $$\text{IG}(S, A) = H(S) - \sum_{v \in \text{Değer}(A)} \frac{|S_v|}{|S|} H(S_v)$$
- **Gini Safsızlığı (CART):** $\text{Gini}(S) = 1 - \sum_{i=1}^{c} p_i^2$. Logaritma içermediği için pratikte daha hızlıdır.

### Yapay Sinir Ağları ve Geri Yayılım (Backpropagation)
Bir sinir ağında her nöron doğrusal dönüşüm ($z = \mathbf{w}^T\mathbf{x} + b$) ardından doğrusal olmayan bir aktivasyon uygular. Aktivasyon olmazsa $L$ katmanlı bir ağ tek bir doğrusal matris çarpımına indirgenir!
- **$\text{ReLU}(z) = \max(0, z)$:** $z > 0$ bölgesinde türevi sabit $1$ olduğu için derin ağlarda **gradyan kaybolması (vanishing gradient)** sorununu büyük ölçüde azaltır.
- **$\text{Softmax}(z_k) = \frac{e^{z_k}}{\sum_j e^{z_j}}$:** Çok sınıflı çıkış vektörünü toplamı $1$ olan olasılık dağılımına çevirir.
- **Backpropagation:** Çıktı kaybının ($L$) herhangi bir iç katman ağırlığına göre kısmi türevini, **türevin zincir kuralıyla** $\frac{\partial L}{\partial w_{ij}} = \frac{\partial L}{\partial z_j} \cdot \frac{\partial z_j}{\partial w_{ij}}$ biçiminde sondan başa tek bir geçişte hesaplar.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Bilgi Kazancı ile Karar Ağacı Kök Düğümü Seçimi
$10$ örnekli bir kredi onay veri kümesinde $6$ **Onay (+)** ve $4$ **Red (-)** vardır. İki öznitelikten hangisi kök düğüm olmalıdır?
1. **Kök Entropisi ($S = [6+, 4-]$):**
   $$H(S) = -0.6\log_2(0.6) - 0.4\log_2(0.4) \approx -0.6(-0.737) - 0.4(-1.322) = \mathbf{0.971}$$
2. **Öznitelik A (*Gelir Yüksek mi?*):** \`Evet\` $\to [5+, 1-]$ ($6$ örnek), \`Hayır\` $\to [1+, 3-]$ ($4$ örnek).
   - $H(\text{Evet}) = -\frac{5}{6}\log_2\frac{5}{6} - \frac{1}{6}\log_2\frac{1}{6} \approx \mathbf{0.650}$.
   - $H(\text{Hayır}) = -\frac{1}{4}\log_2\frac{1}{4} - \frac{3}{4}\log_2\frac{3}{4} \approx \mathbf{0.811}$.
   - $\text{IG}(S, A) = 0.971 - \big(0.6(0.650) + 0.4(0.811)\big) = 0.971 - 0.714 = \mathbf{0.257}$.
3. **Öznitelik B (*Kefil Var mı?*):** \`Evet\` $\to [3+, 2-]$, \`Hayır\` $\to [3+, 2-]$.
   - Her iki dal da aynı $[3+, 2-]$ oranına sahip olduğu için $H = 0.971 \implies \text{IG}(S, B) = \mathbf{0.000}$.
**Karar:** $\text{IG}(S, A) = 0.257 > 0$ olduğu için kök düğüm **Öznitelik A** seçilir.

### Örnek 2: Backpropagation Zincir Kuralı ile Sayısal Ağırlık Güncelleme
Tek gizli nöronlu (ReLU) ve doğrusal çıkışlı mini ağ verilsin:
- Girdi $x = 2.0$, hedef $y = 5.0$, öğrenme oranı $\eta = 0.05$.
- Başlangıç ağırlıkları (bias=$0$): $w_1 = 1.5$ (girdi$\to$gizli), $w_2 = 1.0$ (gizli$\to$çıkış). Kayıp: $L = \frac{1}{2}(\hat{y} - y)^2$.

1. **İleri Yayılım (Forward Pass):**
   - $z_1 = w_1 \cdot x = 1.5 \times 2.0 = 3.0$.
   - $a_1 = \text{ReLU}(3.0) = 3.0$ (pozitif bölgede olduğu için $\text{ReLU}'(3.0) = 1$).
   - $\hat{y} = w_2 \cdot a_1 = 1.0 \times 3.0 = \mathbf{3.0}$.
   - Kayıp: $L = \frac{1}{2}(3.0 - 5.0)^2 = \mathbf{2.0}$.
2. **Geri Yayılım (Backward Pass — Zincir Kuralı):**
   - Çıkış hatası: $\frac{\partial L}{\partial \hat{y}} = \hat{y} - y = 3.0 - 5.0 = -2.0$.
   - $w_2$ gradyanı: $\frac{\partial L}{\partial w_2} = \frac{\partial L}{\partial \hat{y}} \cdot a_1 = (-2.0)(3.0) = \mathbf{-6.0}$.
   - $w_1$ gradyanı: $\frac{\partial L}{\partial w_1} = \frac{\partial L}{\partial \hat{y}} \cdot w_2 \cdot \text{ReLU}'(z_1) \cdot x = (-2.0)(1.0)(1)(2.0) = \mathbf{-4.0}$.
3. **Güncelleme:**
   - $w_2^{\text{yeni}} = 1.0 - 0.05(-6.0) = \mathbf{1.30}$, $w_1^{\text{yeni}} = 1.5 - 0.05(-4.0) = \mathbf{1.70}$.
   - Kontrol: Yeni tahmin $1.70 \times 2.0 \times 1.30 = 4.42$ (hedef $5.0$'a belirgin biçimde yaklaştı!).

### Örnek 3: Dengesiz Veri Setinde Accuracy Tuzağı ve Precision/Recall/F1 Hesabı
$1000$ banka işleminden yalnızca $20$'si gerçek dolandırıcılıktır ($980$ normal). Modelimizin test sonuçları: $\text{TP} = 15$, $\text{FP} = 5$, $\text{FN} = 5$, $\text{TN} = 975$.
- **Accuracy:** $\frac{15 + 975}{1000} = \mathbf{\%99.0}$. *(Dikkat: Her işleme "Normal" diyen aptal bir model bile $\frac{980}{1000} = \%98.0$ Accuracy alır!)*
- **Precision (Kesinlik):** $\frac{15}{15 + 5} = \frac{15}{20} = \mathbf{0.75}$ (alarm verdiklerimizin %75'i gerçek dolandırıcılık).
- **Recall (Duyarlılık):** $\frac{15}{15 + 5} = \frac{15}{20} = \mathbf{0.75}$ (gerçek dolandırıcılıkların %75'ini yakaladık).
- **$F_1$-Skoru:** $F_1 = \frac{2 \times 0.75 \times 0.75}{0.75 + 0.75} = \mathbf{0.75}$.

## 4. Karşılaştırma Tablosu ve Uygulama

| Model / Metrik | Güçlü Yönü | Zayıf Yönü / Dikkat Noktası | Tipik Kullanım Alanı |
| :--- | :--- | :--- | :--- |
| **Karar Ağacı (CART)** | Yorumlanabilir, ölçekleme gerektirmez | Budama (pruning) yoksa Overfitting'e yatkın | Tablo verisi, Random Forest / XGBoost temeli |
| **Yapay Sinir Ağı (MLP/CNN)** | Ham veriden otomatik öznitelik çıkarır | Büyük veri/GPU ister, kara kutu yapısı | Görüntü, NLP, ses işleme |
| **Precision Odaklılık** | Yanlış alarmı (FP) minimize eder | Bazı gerçek pozitifleri (FN) kaçırabilir | Spam filtresi (önemli maili silmeme) |
| **Recall Odaklılık** | Kaçırılan vakayı (FN) minimize eder | Yanlış alarm (FP) artabilir | Kanser taraması, siber saldırı algılama |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav ve Uygulama Tuzakları:**
> 1. **Ağaçlarda Veri Ölçekleme:** Karar ağaçları ve Random Forest özelliklerin büyüklüğüne değil sıralamasına baktığı için **StandardScaler / MinMaxScaler gerektirmez**; ancak Gradyan İnişi kullanan Lojistik Regresyon ve Sinir Ağları için özellik ölçekleme yakınsama hızı açısından kritiktir.
> 2. **Ölü ReLU (Dying ReLU):** $z < 0$ bölgesinde ReLU gradyanı tam $0$'dır. Öğrenme oranı çok yüksek seçilirse bir nöronun tüm ağırlıkları negatife kayabilir ve nöron bir daha hiç güncellenmeyebilir (çözüm: Leaky ReLU veya He Initialization).
> 3. **Aritmetik vs Harmonik Ortalama:** Precision $= 1.0$, Recall $= 0.02$ iken aritmetik ortalama $0.51$ gibi yanıltıcı yüksek bir değer verir; **$F_1$ harmonik ortalama** kullandığı için $\frac{2(1)(0.02)}{1.02} \approx \mathbf{0.039}$ ile düşük performansı hemen cezalandırır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Bir yapay sinir ağının tüm gizli katmanlarından aktivasyon fonksiyonlarını kaldırıp yalnızca doğrusal ($a = z$) bağlantılar bırakırsak, $10$ katmanlı bir ağ tek katmanlı bir ağdan daha karmaşık karar sınırları öğrenebilir mi?
2. Bir düğümde $8$ örnek vardır ve bunların $4$'ü Pozitif, $4$'ü Negatiftir. Bu düğümün Shannon Entropisi $H(S)$ ve Gini Safsızlığı $\text{Gini}(S)$ değerleri kaçtır?
3. Yangın alarm sisteminde **False Negative (gerçek yangında çalmama)** maliyeti çok yüksekse, karar eşiğini (threshold) düşürerek hangi metriği artırmayı hedeflersiniz?

**Kısa Cevap Anahtarı:**
1. Hayır; doğrusal dönüşümlerin bileşkesi yine tek bir doğrusal dönüşümdür ($W_L \cdots W_1 x = W_{\text{tek}} x$).
2. $H(S) = -0.5\log_2(0.5) - 0.5\log_2(0.5) = \mathbf{1.0}$; $\text{Gini}(S) = 1 - (0.5^2 + 0.5^2) = \mathbf{0.5}$.
3. **Recall (Duyarlılık)** metriğini artırmayı hedefleriz.`,
  },
];
