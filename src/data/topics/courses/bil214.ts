import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL214_TOPICS: Topic[] = [
  {
    id: "bil214-t1",
    courseId: "bil214",
    order: 1,
    title: "Koşullu Olasılık, Toplam Olasılık ve Bayes Teoremi",
    summary:
      "Olasılık aksiyomları, bağımsızlık vs ayrıklık, Toplam Olasılık Teoremi ve Bayes çıkarımının adım adım sayısal örnekleri.",
    estimatedMinutes: 35,
    difficulty: "orta",
    tags: ["Bayes", "Koşullu Olasılık", "Bağımsızlık"],
    sources: [
      {
        id: "s-214-1",
        title: "MIT 6.041 Probabilistic Systems Analysis",
        author: "John Tsitsiklis (MIT OCW)",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}`,
      String.raw`P(B) = \sum_{i} P(B \mid A_i)\,P(A_i)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Gerçek dünyadaki belirsizlik statik değildir; sisteme yeni bir kanıt, sensör ölçümü veya gözlem ulaştığında olayların olasılıkları güncellenir. Örneğin bir ağ güvenlik duvarı şüpheli bir paket yakaladığında veya bir spam filtresi e-postada "İndirim" kelimesini gördüğünde, eldeki bu yeni bilgi ($B$) ışığında paketin saldırı ya da iletinin spam olma ($A$) olasılığını yeniden hesaplamak zorundayız.

İnsan sezgisi genellikle **Baz Oran Yanılgısına (Base Rate Fallacy)** düşerek yalnızca testin doğruluğuna ($P(B \mid A)$) odaklanır ve olayın genel görülme sıklığını ($P(A)$) ihmal eder. **Koşullu Olasılık**, **Toplam Olasılık Teoremi** ve **Bayes Teoremi**, yeni kanıtlar geldikçe önsel inançları matematiksel olarak tutarlı biçimde güncellemenin temel mekanizmasını sağlar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

**Kolmogorov Aksiyomları:** Örnek uzay $\Omega$ üzerindeki her $A$ olayı için (1) $P(A) \ge 0$, (2) $P(\Omega) = 1$, (3) ikişer ikişer ayrık ($A_i \cap A_j = \emptyset$) olaylar için $P(\bigcup_i A_i) = \sum_i P(A_i)$.

**Koşullu Olasılık ve Çarpım Kuralı:** $P(B) > 0$ olmak üzere $B$ olayının gerçekleştiği bilindiğinde örnek uzay $B$'ye daralır:
$$P(A \mid B) = \frac{P(A \cap B)}{P(B)} \implies P(A \cap B) = P(A \mid B)\,P(B) = P(B \mid A)\,P(A)$$

**Bağımsızlık vs Ayrıklık:**
- **Bağımsız Olaylar:** $P(A \cap B) = P(A)\,P(B)$ eşitliği sağlanır; yani $B$'nin gerçekleşmesi $A$'nın olasılığını değiştirmez ($P(A \mid B) = P(A)$).
- **Ayrık (Mutually Exclusive) Olaylar:** $A \cap B = \emptyset \implies P(A \cap B) = 0$. Eğer $P(A) > 0$ ve $P(B) > 0$ ise $P(A)\,P(B) > 0 \ne 0 = P(A \cap B)$ olduğundan ayrık olaylar **bağımsız olamaz**; aksine en yüksek düzeyde bağımlıdırlar!

**Toplam Olasılık Teoremi:** $\{A_1, A_2, \dots, A_k\}$ olayları $\Omega$'nın bir bölüntüsü ($A_i \cap A_j = \emptyset$ ve $\bigcup_i A_i = \Omega$) ise herhangi bir $B$ olayının toplam olasılığı:
$$P(B) = \sum_{i=1}^{k} P(B \mid A_i)\,P(A_i)$$

**Bayes Teoremi:** Ters yöndeki koşullu olasılığı (\`sebep -> gözlem\` bilgisinden \`gözlem -> sebep\` çıkarımına geçişi) verir:
$$P(A_i \mid B) = \frac{P(B \mid A_i)\,P(A_i)}{\sum_{j=1}^{k} P(B \mid A_j)\,P(A_j)}$$
Burada $P(A_i)$ **önsel (prior)** olasılık, $P(B \mid A_i)$ **olabilirlik (likelihood)**, $P(B)$ **kanıt (evidence)** ve $P(A_i \mid B)$ **sonsal (posterior)** olasılıktır.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Spam Filtresi ve Ardışık Bayes Güncellemesi
Bir e-posta sunucusuna gelen iletilerin $\%20$'si Spam ($S$), $\%80$'i Normal ($N$)'dir. "İndirim" kelimesi ($K$) Spam iletilerin $\%75$'inde, Normal iletilerin ise $\%10$'unda geçmektedir. İçinde "İndirim" geçen bir iletinin gerçekten Spam olma olasılığı nedir?
1. **Önsel ve Olabilirlikler:** $P(S)=0.20$, $P(N)=0.80$; $P(K \mid S)=0.75$, $P(K \mid N)=0.10$.
2. **Toplam Olasılık (Payda):**
   $$P(K) = P(K \mid S)P(S) + P(K \mid N)P(N) = (0.75)(0.20) + (0.10)(0.80) = 0.15 + 0.08 = 0.23$$
3. **Bayes Çıkarımı:**
   $$P(S \mid K) = \frac{P(K \mid S)P(S)}{P(K)} = \frac{0.15}{0.23} \approx \mathbf{0.6522\ (\%65.22)}$$
Eğer $S$ ve $N$ koşullu bağımsızlığı altında ikinci bir kelime ("Acil", $A$: $P(A\mid S)=0.50, P(A\mid N)=0.05$) da görülürse, önceki sonsal ($0.6522$) yeni önsel olarak kullanılıp tekrar güncellenebilir!

### Örnek 2: Siber Saldırı / Nadir Hastalık Testinde Baz Oran Yanılgısı
Bir ağ trafiğindeki paketlerin yalnızca $\%0.5$'i ($P(D) = 0.005$) gerçek siber saldırı (DDoS) paketidir. Yeni bir Saldırı Tespit Sistemi (IDS), gerçek saldırıları $\%98$ oranında doğru yakalarken ($P(+ \mid D) = 0.98$), normal paketlerin $\%4$'üne yanlış alarm vermektedir ($P(+ \mid D^c) = 0.04$). IDS alarm ürettiğinde ($+$) bunun gerçek bir saldırı olma olasılığı nedir?
1. $P(D^c) = 1 - 0.005 = 0.995$.
2. Toplam alarm olasılığı:
   $$P(+) = (0.98)(0.005) + (0.04)(0.995) = 0.0049 + 0.0398 = 0.0447$$
3. Gerçek saldırı olasılığı:
   $$P(D \mid +) = \frac{0.0049}{0.0447} \approx \mathbf{0.1096\ (\%10.96)}$$
Test $\%98$ duyarlı görünse bile saldırı çok nadir olduğu için alarmların yaklaşık $\%89$'u yanlış pozitif (false positive) çıkmaktadır.

### Örnek 3: Üç Sunuculu Üretim Hattında Çoklu Bölüntü
Bir mikroservis kümesinde isteklerin $\%50$'sini $M_1$, $\%30$'unu $M_2$, $\%20$'sini $M_3$ sunucusu işlemektedir. Hata ($H$) oranları sırasıyla $\%2$, $\%3$ ve $\%5$'tir. Rastgele seçilen bir isteğin hatalı olduğu biliniyorsa $M_2$ sunucusundan gelmiş olma olasılığı nedir?
1. $P(H) = (0.50)(0.02) + (0.30)(0.03) + (0.20)(0.05) = 0.010 + 0.009 + 0.010 = 0.029$.
2. $P(M_2 \mid H) = \frac{0.009}{0.029} = \frac{9}{29} \approx \mathbf{0.3103\ (\%31.03)}$.

## 4. Karşılaştırma Tablosu ve Uygulama

| Kavram | Matematiksel Koşul | Anlamı | Birlikte Olabilir mi? |
| :--- | :--- | :--- | :--- |
| **Ayrık Olaylar** | $P(A \cap B) = 0$ | Aynı anda gerçekleşemezler | Pozitif olasılıkta bağımsız **olamazlar** |
| **Bağımsız Olaylar** | $P(A \cap B) = P(A)P(B)$ | Biri diğerinin olasılığını etkilemez | Ayrık olamazlar ($P>0$ iken) |
| **Koşullu Bağımsızlık** | $P(A \cap B \mid C) = P(A \mid C)P(B \mid C)$ | $C$ bilindiğinde $A$ ve $B$ bağımsızdır | Naive Bayes sınıflandırıcıların temelidir |

\`\`\`python
# Örnek 2 için Bayes doğrulaması
p_d, p_pos_d, p_pos_dc = 0.005, 0.98, 0.04
p_pos = p_pos_d * p_d + p_pos_dc * (1 - p_d)
posterior = (p_pos_d * p_d) / p_pos  # ~0.1096
\`\`\`

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavda Dikkat Edilecek Noktalar:**
> 1. **Savcı Yanılgısı ($P(A \mid B) \ne P(B \mid A)$):** Soruda verilen yüzdelerin hangisinin koşul olduğunu mutlaka sembolik yazın. "Spam iletilerin $\%75$'inde indirim geçer" ifadesi $P(S \mid K)$ değil, **$P(K \mid S) = 0.75$** demektir.
> 2. **Ayrık $\ne$ Bağımsız:** En sık yapılan kavramsal hatadır. İki olayın kesişimi boşsa biri olduğunda diğeri $0$ olur; dolayısıyla bağımsızlık bozulur.
> 3. **Paydayı Unutmayın:** $P(A \mid B)$ hesaplanırken yalnızca $P(B \mid A)P(A)$ payını bulup $P(B)$'ye bölmeyi unutmak olasılığı hatalı bırakır; tüm bölüntülerin toplamı mutlaka $1$'e normalize edilmelidir.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $P(A) = 0.4$ ve $P(B) = 0.5$ olan iki olay hakkında: (a) Bağımsız iseler $P(A \cup B)$ kaçtır? (b) Ayrık iseler $P(A \cup B)$ kaçtır?
2. İki hileli zar kutusundan birincisinde ($K_1$) $P(\text{6}) = 1/2$, ikincisinde ($K_2$) $P(\text{6}) = 1/6$ olsun. Rastgele seçilen bir kutudan atılan zar \`6\` geldiğine göre seçilen kutunun $K_1$ olma olasılığı nedir?
3. $A$ ve $B$ bağımsız olaylar ise $A$ ve $B^c$ olayları da bağımsız mıdır?

**Cevap Anahtarı:**
1. (a) $0.4 + 0.5 - (0.4)(0.5) = \mathbf{0.70}$. (b) $0.4 + 0.5 - 0 = \mathbf{0.90}$.
2. $P(K_1 \mid 6) = \frac{(1/2)(1/2)}{(1/2)(1/2) + (1/6)(1/2)} = \frac{1/4}{1/3} = \mathbf{0.75}$.
3. **Evet.** $P(A \cap B^c) = P(A) - P(A \cap B) = P(A)(1 - P(B)) = P(A)P(B^c)$.`,
  },
  {
    id: "bil214-t2",
    courseId: "bil214",
    order: 2,
    title: "Olasılık Dağılımları, Beklenen Değer ve Merkezi Limit Teoremi",
    summary:
      "Binom, Poisson, Üstel (belleksizlik) ve Normal dağılım formülleri, varyans özellikleri, Chebyshev eşitsizliği ve Merkezi Limit Teoremi örneği.",
    estimatedMinutes: 40,
    difficulty: "orta",
    tags: ["Poisson", "Normal Dağılım", "Üstel", "Merkezi Limit Teoremi"],
    sources: [
      {
        id: "s-214-2",
        title: "Probability & Statistics for Engineers & Scientists",
        author: "Ronald E. Walpole et al.",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`P(X = k) = \frac{\lambda^k e^{-\lambda}}{k!}, \qquad \text{Var}(X) = E[X^2] - (E[X])^2`,
      String.raw`Z = \frac{\bar{X} - \mu}{\sigma / \sqrt{n}} \xrightarrow{d} \mathcal{N}(0, 1)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bilgisayar sistemlerinde karşılaştığımız rastgele olaylar (bir sunucuya saniyede gelen istek sayısı, bir diskin bozulmadan çalışacağı süre, bir iletişim kanalındaki hatalı bit adedi veya ölçüm gürültüsü) rastgele görünse de belirli matematiksel kalıplara uyar. Her yeni problem için sıfırdan olasılık uzayı kurmak yerine, bu standart olguları temsil eden **kanonik olasılık dağılımlarını** kullanırız.

Ancak gerçek veri analizinde ana kütlenin tam dağılımını çoğu zaman bilmeyiz. **Merkezi Limit Teoremi (CLT)** tam bu noktada istatistiğin en güçlü aracını sunar: alttaki dağılım ne kadar çarpık olursa olsun, yeterince büyük örneklemlerin ($n \ge 30$) ortalaması her zaman **Normal (Gauss)** dağılıma yakınsar. Böylece güven aralıkları ve hipotez testleri evrensel olarak kurulabilir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

**Rastgele Değişkenler ve Momentler:**
- **Kesikli (PMF):** $p_X(x) = P(X=x)$, $\sum_x p_X(x) = 1$ ve $E[X] = \sum_x x p_X(x)$.
- **Sürekli (PDF):** $P(a \le X \le b) = \int_a^b f_X(x)\,dx$ ve tek nokta olasılığı $P(X=c) = 0$'dır.
- **Doğrusallık ve Varyans Kuralları:**
  - $E[aX + bY + c] = aE[X] + bE[Y] + c$ (**bağımsızlık şartı olmadan her zaman geçerlidir**).
  - $\text{Var}(X) = E[(X - \mu)^2] = E[X^2] - (E[X])^2$.
  - $\text{Var}(aX + b) = a^2\,\text{Var}(X)$ (sabit eklemek varyansı değiştirmez; ölçeklemek karesiyle çarpar).
  - $X, Y$ **bağımsız ise** $\text{Var}(X + Y) = \text{Var}(X) + \text{Var}(Y)$ ve $\text{Var}(X - Y) = \text{Var}(X) + \text{Var}(Y)$.

**Üstel Dağılımın Belleksizlik (Memoryless) Özelliği:** $X \sim \text{Exp}(\lambda)$ için $P(X > t) = e^{-\lambda t}$ olduğundan:
$$P(X > s + t \mid X > s) = \frac{P(X > s + t)}{P(X > s)} = \frac{e^{-\lambda(s+t)}}{e^{-\lambda s}} = e^{-\lambda t} = P(X > t)$$
Yani bir bileşenin $s$ saat arızasız çalışmış olması, kalan ömrünün dağılımını değiştirmez.

**Chebyshev Eşitsizliği:** Dağılımı bilinmeyen, sonlu ortalama $\mu$ ve standart sapma $\sigma$ değerine sahip her rastgele değişken için ($k > 1$):
$$P(|X - \mu| \ge k\sigma) \le \frac{1}{k^2}$$

**Merkezi Limit Teoremi (CLT):** Ortalaması $\mu$, varyansı $\sigma^2 < \infty$ olan bağımsız özdeş dağılımlı (i.i.d.) $X_1, \dots, X_n$ değişkenleri için ($n \ge 30$):
$$\bar{X} = \frac{1}{n}\sum_{i=1}^n X_i \;\approx\; \mathcal{N}\!\left(\mu,\; \frac{\sigma^2}{n}\right) \implies Z = \frac{\bar{X} - \mu}{\sigma / \sqrt{n}} \xrightarrow{d} \mathcal{N}(0, 1)$$

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Poisson İstek Modeli ve Üstel Bekleme Süresi
Bir API sunucusuna dakikada ortalama $\lambda = 4$ istek gelmektedir (Poisson süreci).
1. **30 saniyede en fazla 1 istek gelme olasılığı:**
   Zaman aralığı $0.5$ dakika olduğu için parametre ölçeklenir: $\lambda' = 4 \times 0.5 = 2$.
   $$P(X \le 1) = P(X=0) + P(X=1) = \frac{2^0 e^{-2}}{0!} + \frac{2^1 e^{-2}}{1!} = e^{-2}(1 + 2) = 3e^{-2} \approx \mathbf{0.4060}$$
2. **Belleksizlik:** Son istekten bu yana $15$ saniye ($0.25$ dk) geçtiği ve yeni istek gelmediği biliniyorsa, toplam bekleme süresinin $45$ saniyeyi ($0.75$ dk) aşma olasılığı:
   $$P(T > 0.75 \mid T > 0.25) = P(T > 0.50) = e^{-4 \times 0.50} = e^{-2} \approx \mathbf{0.1353}$$

### Örnek 2: Beklenen Değer, Varyans ve Chebyshev Eşitsizliği
Bir ağ düğümünün gönderdiği paket hatası sayısı $X \in \{0, 1, 2\}$ için $P(X=0)=0.5$, $P(X=1)=0.3$, $P(X=2)=0.2$ verilsin. $Y = 3X - 2$ için $E[Y]$, $\text{Var}(Y)$ ve Chebyshev sınırını hesaplayalım:
1. $E[X] = 0(0.5) + 1(0.3) + 2(0.2) = 0.7$.
2. $E[X^2] = 0^2(0.5) + 1^2(0.3) + 2^2(0.2) = 0.3 + 0.8 = 1.1$.
3. $\text{Var}(X) = E[X^2] - (E[X])^2 = 1.1 - (0.7)^2 = 1.1 - 0.49 = \mathbf{0.61}$.
4. Doğrusal dönüşüm: $E[Y] = 3(0.7) - 2 = \mathbf{0.1}$, $\text{Var}(Y) = 3^2 \cdot \text{Var}(X) = 9 \times 0.61 = \mathbf{5.49}$.
5. Herhangi bir dağılımda ortalamadan en az $k = 2.5$ standart sapma uzakta olma olasılığı Chebyshev'e göre en fazla $1 / 2.5^2 = \mathbf{0.16}$ olabilir.

### Örnek 3: Merkezi Limit Teoremi (CLT) ile Örneklem Ortalaması
Bir veri paketinin ortalama işlenme süresi $\mu = 12\text{ ms}$, standart sapması $\sigma = 4\text{ ms}$'dir (dağılım türü bilinmiyor). Rastgele seçilen $n = 64$ paketin ortalama işlenme süresinin:
1. **$13\text{ ms}$'den büyük olma olasılığı:**
   - Standart hata: $\sigma_{\bar{X}} = \frac{\sigma}{\sqrt{n}} = \frac{4}{\sqrt{64}} = 0.5\text{ ms}$.
   - $Z = \frac{13 - 12}{0.5} = +2.0$.
   - Standart normal tablodan $\Phi(2.0) = 0.9772 \implies P(\bar{X} > 13) = 1 - 0.9772 = \mathbf{0.0228\ (\%2.28)}$.
2. **$11.5\text{ ms}$ ile $12.5\text{ ms}$ arasında olma olasılığı:**
   - Alt sınır $Z_1 = \frac{11.5 - 12}{0.5} = -1.0$, üst sınır $Z_2 = \frac{12.5 - 12}{0.5} = +1.0$.
   - $\Phi(1.0) = 0.8413 \implies P(-1 \le Z \le 1) = 2\Phi(1.0) - 1 = 2(0.8413) - 1 = \mathbf{0.6826\ (\%68.26)}$.

## 4. Karşılaştırma Tablosu ve Uygulama

| Dağılım | Tip | PMF / PDF | $E[X]$ | $\text{Var}(X)$ | Mühendislik Kullanımı |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Binom($n, p$)** | Kesikli | $\binom{n}{k}p^k(1-p)^{n-k}$ | $np$ | $np(1-p)$ | $n$ paketten $k$ tanesinin bozuk çıkması |
| **Poisson($\lambda$)** | Kesikli | $\frac{\lambda^k e^{-\lambda}}{k!}$ | $\lambda$ | $\lambda$ | Birim sürede gelen sunucu isteği ($n$ büyük, $p$ küçük Binom limiti) |
| **Geometrik($p$)** | Kesikli | $(1-p)^{k-1}p$ | $1/p$ | $(1-p)/p^2$ | İlk başarılı iletime kadar deneme sayısı |
| **Üstel($\lambda$)** | Sürekli | $\lambda e^{-\lambda x}\;(x \ge 0)$ | $1/\lambda$ | $1/\lambda^2$ | Poisson varışları arası bekleme süresi, donanım ömrü |
| **Normal($\mu, \sigma^2$)** | Sürekli | $\frac{1}{\sigma\sqrt{2\pi}}e^{-\frac{(x-\mu)^2}{2\sigma^2}}$ | $\mu$ | $\sigma^2$ | Ölçüm hatası, gürültü, CLT ile örneklem ortalaması |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavda Dikkat Edilecek Noktalar:**
> 1. **CLT'de Standart Hata ($\sigma / \sqrt{n}$):** $Z$ skorunu hesaplarken paydaya yalnızca $\sigma$ yazmak en yaygın sınav hatasıdır! Örneklem ortalaması $\bar{X}$ soruluyorsa payda **$\sigma / \sqrt{n}$**, toplam $S_n = \sum X_i$ soruluyorsa ortalama $n\mu$ ve standart sapma **$\sigma\sqrt{n}$** alınır.
> 2. **$\text{Var}(X - Y)$ Toplamadır:** İki bağımsız değişkenin **farkının** varyansı $\text{Var}(X) - \text{Var}(Y)$ değil, **$\text{Var}(X) + \text{Var}(Y)$**'dir; çünkü $\text{Var}(-Y) = (-1)^2\text{Var}(Y) = +\text{Var}(Y)$.
> 3. **Poisson Zaman Ölçekleme:** $\lambda$ birim zamandaki hızdır. Soru yarım saat veya 2 dakika için sorulmuşsa formülden önce mutlaka $\lambda_{\text{yeni}} = \lambda \cdot t$ hesaplayın.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Bağımsız $X \sim \text{Exp}(2)$ ve $Y \sim \text{Poisson}(3)$ rastgele değişkenleri için $E[2X - Y]$ ve $\text{Var}(2X - Y)$ değerlerini bulunuz.
2. Her bir paketin hatalı iletilme olasılığı $p = 0.002$ olan bir bağlantıda $n = 1500$ paket gönderiliyor. Poisson yaklaşımıyla en az 1 hatalı paket görülme olasılığı yaklaşık nedir?
3. Standart sapması $\sigma = 10$ olan bir kitleden seçilen örneklemin standart hatasını yarıya indirmek için örneklem büyüklüğü $n$ kaç katına çıkarılmalıdır?

**Cevap Anahtarı:**
1. $E[X]=1/2, \text{Var}(X)=1/4$; $E[Y]=3, \text{Var}(Y)=3$. $E[2X-Y] = 2(0.5)-3 = \mathbf{-2}$; $\text{Var}(2X-Y) = 4(0.25) + 3 = \mathbf{4}$.
2. $\lambda = np = 1500 \times 0.002 = 3$. $P(X \ge 1) = 1 - P(X=0) = 1 - e^{-3} \approx \mathbf{0.9502}$.
3. Standart hata $\sigma/\sqrt{n}$ ile ters orantılıdır; yarıya indirmek için $\sqrt{n}$ iki katına çıkmalı, yani $n$ **$4$ katına** çıkarılmalıdır.`,
  },
];
