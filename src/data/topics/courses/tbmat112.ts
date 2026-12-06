import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const TBMAT112_TOPICS: Topic[] = [
  {
    id: "tbmat112-t1",
    courseId: "tbmat112",
    order: 1,
    title: "Sonsuz Seriler, Yakınsaklık Testleri ve Taylor/Maclaurin Açılımları",
    summary:
      "Kısmi toplamlar, geometrik ve p-serileri, Oran/Kök/Leibniz yakınsaklık testleri, kuvvet serisi yakınsaklık aralığı, Taylor açılımı ve Lagrange kalan hatası.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Seriler", "Taylor", "Maclaurin", "Yakınsaklık"],
    sources: [
      {
        id: "s-mat112-1",
        title: "MIT 18.01/18.02 Infinite Series & Taylor",
        author: "MIT OpenCourseWare",
        category: "mit-ocw",
      },
      {
        id: "s-mat112-2",
        title: "Thomas' Calculus (Ch. 10: Infinite Sequences and Series)",
        author: "Hass, Heil & Weir",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x - a)^n`,
      String.raw`\lvert R_n(x) \rvert \le \frac{M}{(n+1)!}\lvert x - a \rvert^{n+1}`,
      String.raw`\sum_{n=0}^{\infty} a r^n = \frac{a}{1-r} \quad (\lvert r \rvert < 1)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bilgisayar işlemcilerinin içindeki aritmetik mantık birimleri (ALU) donanımsal olarak yalnızca toplama, çıkarma, çarpma ve bölme yapabilir; $\sin x$, $e^x$ veya $\ln(1+x)$ gibi aşkın fonksiyonları tek vuruşta hesaplayan fiziksel bir "sinüs devresi" yoktur. C dilindeki \`<math.h>\` kütüphanesi veya bir GPU shader'ı bu fonksiyonları hesaplamak istediğinde, onları yalnızca toplama ve çarpmadan oluşan bir polinoma dönüştürmek zorundadır. **Taylor ve Maclaurin serileri**, düzgün bir fonksiyonu seçilen bir nokta çevresinde sonsuz dereceli bir polinom gibi temsil etmemizi sağlar.

Sonsuz sayıda terimi topladığımızda elde edilen toplamın sonlu bir sayıya yaklaşıp yaklaşmadığını bilmeden polinomu nerede kesebileceğimizi söyleyemeyiz. Örneğin bilgisayarın $10^{-15}$ duyarlılıkla $e^{0.1}$ hesaplaması için kaç terim toplaması gerektiğini belirleyen mekanizma **yakınsaklık testleri** ve **Lagrange kalan hatası** analizidir. Ayrıca algoritma analizindeki beklenen çalışma süreleri ($\sum n \cdot 2^{-n}$) ve sinyal işlemedeki Fourier serileri de doğrudan sonsuz seri yakınsaklığına dayanır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

Bir $\sum_{n=1}^{\infty} a_n$ sonsuz serisinin yakınsaklığı, ilk $N$ terimin toplamından oluşan **kısmi toplamlar dizisi** $S_N = \sum_{n=1}^N a_n$ üzerinden tanımlanır: eğer $\lim_{N \to \infty} S_N = S$ sonlu bir reel sayıysa seri $S$ değerine **yakınsar**; aksi halde **ıraksaktır**.

### Yakınsaklık Mekanizmaları ve Temel Teoremler
1. **$n$. Terim Iraksaklık Testi:** Eğer $\sum a_n$ yakınsaksa $\lim_{n\to\infty} a_n = 0$ olmak zorundadır. Karşıt-tersi: $\lim_{n\to\infty} a_n \neq 0$ ise seri kesinlikle **ıraksaktır**. Ancak tersi doğru değildir ($\lim 1/n = 0$ olmasına rağmen harmonik seri $\sum 1/n$ ıraksaktır).
2. **Oran Testi (D'Alembert) ve Kök Testi (Cauchy):**
   $$L = \lim_{n \to \infty} \left|\frac{a_{n+1}}{a_n}\right| \quad \text{veya} \quad L = \lim_{n \to \infty} \sqrt[n]{|a_n|}$$
   - $L < 1$ ise seri **mutlak yakınsaktır** (dolayısıyla yakınsaktır).
   - $L > 1$ (veya $L = \infty$) ise seri **ıraksaktır**.
   - $L = 1$ ise test **sonuçsuzdur** (başka test gerekir).
3. **Mutlak vs Koşullu Yakınsaklık:** $\sum |a_n|$ yakınsaksa $\sum a_n$ **mutlak yakınsaktır**. $\sum a_n$ yakınsak ama $\sum |a_n|$ ıraksaksa **koşullu yakınsaktır** (örneğin $\sum \frac{(-1)^{n+1}}{n} = \ln 2$).
4. **Taylor Serisi ve Lagrange Kalan Terimi:** $f$, $a$ noktası içeren bir aralıkta $(n+1)$ kez türevlenebilir ise:
   $$f(x) = P_n(x) + R_n(x), \quad P_n(x) = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x - a)^k, \quad R_n(x) = \frac{f^{(n+1)}(c)}{(n+1)!}(x - a)^{n+1}$$
   Burada $c$, $a$ ile $x$ arasında bir noktadır. Bu aralıktaki tüm $t$'ler için $|f^{(n+1)}(t)| \le M$ ise hata üst sınırı $|R_n(x)| \le \frac{M}{(n+1)!}|x - a|^{n+1}$ olur.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): Kuvvet Serisinin Yakınsaklık Yarıçapı ve Aralığı
$\sum_{n=1}^{\infty} \frac{(x - 2)^n}{n \cdot 3^n}$ kuvvet serisinin tam yakınsaklık aralığını bulalım:
1. **Oran Testi:**
   $$L = \lim_{n\to\infty} \left|\frac{(x-2)^{n+1}}{(n+1)3^{n+1}} \cdot \frac{n \cdot 3^n}{(x-2)^n}\right| = \frac{|x - 2|}{3} \lim_{n\to\infty} \frac{n}{n+1} = \frac{|x - 2|}{3}$$
2. **İç Aralık ($L < 1$):** $\frac{|x - 2|}{3} < 1 \implies |x - 2| < 3 \implies -1 < x < 5$. Yakınsaklık yarıçapı $R = 3$'tür.
3. **Uç Noktaların Kontrolü ($x = -1$ ve $x = 5$):**
   - $x = 5$ için seri: $\sum_{n=1}^{\infty} \frac{3^n}{n \cdot 3^n} = \sum_{n=1}^{\infty} \frac{1}{n}$ (harmonik seri $\implies$ **ıraksak**).
   - $x = -1$ için seri: $\sum_{n=1}^{\infty} \frac{(-3)^n}{n \cdot 3^n} = \sum_{n=1}^{\infty} \frac{(-1)^n}{n}$ ($b_n = 1/n$ azalan ve $\lim b_n = 0 \implies$ Leibniz testiyle **yakınsak**).
4. **Sonuç:** Tam yakınsaklık aralığı **$[-1, 5)$**'tir.

### Örnek 2 (Tablo/İzleme): Seri Yakınsaklık Karar Tablosu
Dört farklı serinin hangi testle nasıl sınıflandırıldığını adım adım izleyelim:

| Seri | Kullanılan Test | Kritik Hesap / Limit | Sonuç |
| :--- | :--- | :--- | :--- |
| $\sum_{n=1}^{\infty} \frac{n}{2n + 5}$ | Iraksaklık Testi | $\lim_{n\to\infty} \frac{n}{2n+5} = \frac{1}{2} \neq 0$ | **Iraksak** |
| $\sum_{n=1}^{\infty} \frac{n^2}{2^n}$ | Oran Testi | $L = \lim_{n\to\infty} \frac{(n+1)^2}{2n^2} = \frac{1}{2} < 1$ | **Mutlak Yakınsak** |
| $\sum_{n=1}^{\infty} \frac{(-1)^n}{\sqrt{n}}$ | Leibniz + $p$-Serisi | $1/\sqrt{n} \downarrow 0$ (yakınsak), $\sum n^{-1/2}$ ($p=1/2 \le 1$, ıraksak) | **Koşullu Yakınsak** |
| $\sum_{n=2}^{\infty} \frac{1}{n (\ln n)^2}$ | İntegral Testi | $\int_2^\infty \frac{dx}{x(\ln x)^2} = \left[-\frac{1}{\ln x}\right]_2^\infty = \frac{1}{\ln 2} < \infty$ | **Mutlak Yakınsak** |

### Örnek 3 (İleri/Sınav Tipi): Maclaurin Serisiyle İntegral ve Hata Sınırı
Olasılık kuramında kapalı ilkeli bulunmayan $I = \int_0^{0.5} e^{-x^2}\,dx$ integralini Maclaurin serisiyle $10^{-3}$'ten küçük hata ile hesaplayalım:
1. $e^u = \sum_{n=0}^{\infty} \frac{u^n}{n!}$ açılımında $u = -x^2$ yazalım:
   $$e^{-x^2} = 1 - x^2 + \frac{x^4}{2!} - \frac{x^6}{3!} + \dots$$
2. Terim terim $[0, 0.5]$ aralığında integral alalım:
   $$I = \left[ x - \frac{x^3}{3} + \frac{x^5}{10} - \frac{x^7}{42} + \dots \right]_0^{0.5} = 0.5 - \frac{0.125}{3} + \frac{0.03125}{10} - \frac{0.0078125}{42} + \dots$$
3. Elde edilen seri bir **almaşık seri** olduğundan, ilk $k$ terim alındığında kesme hatası daima atılan ilk terimin mutlak değerinden küçüktür:
   $$|R| \le \frac{(0.5)^7}{42} = \frac{1}{128 \times 42} = \frac{1}{5376} \approx 1.86 \times 10^{-4} < 10^{-3}$$
4. Dolayısıyla ilk 3 terim yeterlidir:
   $$I \approx 0.5 - 0.04167 + 0.00313 = \mathbf{0.46146}$$

## 4. Karşılaştırma Tablosu ve Uygulama

### Bilinen Temel Maclaurin Açılımları ($a = 0$)

| Fonksiyon | Maclaurin Serisi | Yakınsaklık Aralığı |
| :--- | :--- | :--- |
| $\frac{1}{1-x}$ | $\sum_{n=0}^{\infty} x^n = 1 + x + x^2 + x^3 + \dots$ | $(-1, 1)$ |
| $e^x$ | $\sum_{n=0}^{\infty} \frac{x^n}{n!} = 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \dots$ | $(-\infty, \infty)$ |
| $\sin x$ | $\sum_{n=0}^{\infty} \frac{(-1)^n x^{2n+1}}{(2n+1)!} = x - \frac{x^3}{3!} + \frac{x^5}{5!} - \dots$ | $(-\infty, \infty)$ |
| $\cos x$ | $\sum_{n=0}^{\infty} \frac{(-1)^n x^{2n}}{(2n)!} = 1 - \frac{x^2}{2!} + \frac{x^4}{4!} - \dots$ | $(-\infty, \infty)$ |
| $\ln(1+x)$ | $\sum_{n=1}^{\infty} \frac{(-1)^{n-1} x^n}{n} = x - \frac{x^2}{2} + \frac{x^3}{3} - \dots$ | $(-1, 1]$ |

### Sayısal Hesaplama Uygulaması: Felaketli İptalden Kaçınma
Kayan noktalı aritmetikte $x = 10^{-8}$ için $f(x) = \frac{1 - \cos x}{x^2}$ ifadesini doğrudan hesaplarsanız $\cos(10^{-8})$ değeri IEEE 754'te $1.0$'a yuvarlanır ve pay $0$ çıkar (**Catastrophic Cancellation**). Oysa $\cos x$'in Maclaurin açılımını ($1 - \frac{x^2}{2} + \frac{x^4}{24} - \dots$) yerleştirirsek:
$$\frac{1 - \left(1 - \frac{x^2}{2} + \frac{x^4}{24} - \dots\right)}{x^2} = \frac{1}{2} - \frac{x^2}{24} + O(x^4)$$
Bu sayede C/Python kodunda $x \to 0$ iken hiçbir anlamlı basamak kaybı olmadan doğru değer olan \`0.5\` elde edilir.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **1. $\lim_{n\to\infty} a_n = 0$ Görünce Yakınsak Demek:** En büyük kavram yanılgısıdır! Genel terimin sıfıra gitmesi yakınsaklık için **gerek şarttır ama yeter şart değildir**. Örneğin $\sum \frac{1}{n}$ ve $\sum \frac{1}{\sqrt{n}}$ serilerinde genel terim $0$'a gider ama her iki seri de ıraksaktır.

> **2. Kuvvet Serisinde Uç Noktaları Unutmak:** Oran veya Kök Testi yalnızca $|x - a| < R$ açık aralığını verir; $x = a - R$ ve $x = a + R$ uç noktalarında $L = 1$ çıktığından bu iki noktayı mutlaka seride yerine yazıp ayrı ayrı test etmelisiniz.

> **3. Taylor Hata Sınırında $M$ Değerini Yanlış Seçmek:** $|R_n(x)| \le \frac{M}{(n+1)!}|x - a|^{n+1}$ formülündeki $M$, $(n+1)$. türevin yalnızca $x$ veya $a$ noktasındaki değeri değil, **$a$ ile $x$ arasındaki tüm kapalı aralıktaki maksimum mutlak değeridir**: $M = \max_{t \in [a,x]} |f^{(n+1)}(t)|$.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $\sum_{n=1}^{\infty} \frac{(-1)^n n^2}{3n^2 + 1}$ serisi yakınsak mıdır, ıraksak mıdır? Neden?
2. $\sum_{n=1}^{\infty} \frac{(2x)^n}{n^2}$ kuvvet serisinin yakınsaklık yarıçapını ($R$) ve uç noktalar dahil tam yakınsaklık aralığını bulunuz.
3. $\cos x$ fonksiyonu için $a = 0$ civarında $P_2(x) = 1 - \frac{x^2}{2}$ yaklaşımı kullanıldığında $|x| \le 0.2$ için $|R_2(x)|$ Lagrange hata üst sınırı kaçtır? (İpucu: $\cos$'un 3. türevi $\sin x$ olduğundan $4$. terim çiftlikten ötürü aslında sıfırdır; doğrudan $n=2$ ve isterseniz $n=3$ üzerinden kontrol ediniz.)

**Kısa Cevap Anahtarı:**
1. **Iraksaktır.** Çünkü $|a_n| \to 1/3 \neq 0$ olduğundan $\lim_{n\to\infty} a_n$ mevcut değildir (sıfıra gitmez); Iraksaklık Testi gereği ıraksaktır.
2. Oran/Kök testiyle $|2x| < 1 \implies |x| < 1/2$, yani $R = 1/2$. Uç noktalar $x = \pm 1/2$ için $\sum \frac{(\pm 1)^n}{n^2}$ serileri $p = 2 > 1$ olduğu için mutlak yakınsaktır. Tam aralık **$[-1/2, 1/2]$**.
3. $n=2$ Lagrange sınırı: $|f^{(3)}(c)| = |\sin c| \le \sin(0.2) < 0.2$ (veya genel üst sınır $M = 1$) ile $|R_2(0.2)| \le \frac{1}{3!}(0.2)^3 = \frac{0.008}{6} \approx \mathbf{1.33 \times 10^{-3}}$ (daha sıkı sınır $P_2 \equiv P_3$ olduğundan $\frac{1}{4!}(0.2)^4 = \mathbf{6.67 \times 10^{-5}}$).`,
  },
  {
    id: "tbmat112-t2",
    courseId: "tbmat112",
    order: 2,
    title: "Çok Değişkenli Türev, Gradyan Vektörü ve İki Katlı İntegraller",
    summary:
      "Kısmi türevler, gradyan ve yönlü türev geometrisi, Hessian matrisi ile çok değişkenli ekstremum testi, Fubini Teoremi, integral sırası değiştirme ve kutupsal Jacobian.",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["Gradyan", "Hessian", "Çift Katlı İntegral", "Fubini"],
    sources: [
      {
        id: "s-mat112-3",
        title: "MIT 18.02 Multivariable Calculus",
        author: "Denis Auroux (MIT OCW)",
        category: "mit-ocw",
      },
      {
        id: "s-mat112-4",
        title: "Thomas' Calculus (Ch. 14 & 15)",
        author: "Hass, Heil & Weir",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\nabla f(x, y) = \left(\frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}\right), \quad D_{\mathbf{u}} f = \nabla f \cdot \mathbf{u}`,
      String.raw`D = f_{xx} f_{yy} - (f_{xy})^2 \quad (\text{Hessian Diskriminantı})`,
      String.raw`\iint_R f(x,y)\,dA = \int_{\alpha}^{\beta} \int_{r_1(\theta)}^{r_2(\theta)} f(r\cos\theta, r\sin\theta)\, r\, dr\, d\theta`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Gerçek dünyadaki hiçbir mühendislik sistemi tek bir girdi değişkenine bağlı değildir. Bir derin öğrenme modelinin hata (loss) fonksiyonu milyonlarca ağırlık parametresinin fonksiyonudur; bir veri merkezi işlemcisinin sıcaklığı $(x, y, z)$ konumuna bağlıdır. Kendinizi yoğun sis altında engebeli bir dağın yamacında düşünün: önünüzü göremiyorsunuz ama ayaklarınızın altındaki eğimi ölçebiliyorsunuz. Zirveye en hızlı ulaşmak için hangi yöne adım atmalısınız? İşte herhangi bir noktada fonksiyonun **en hızlı arttığı yönü** gösteren vektöre **gradyan ($\nabla f$)**, vadiye (minimum hataya) en hızlı inen yöne ise **negatif gradyan ($-\nabla f$)** denir. Makine öğrenmesindeki **Gradient Descent (Gradyan İnişi)** algoritması tamamen bu fikrin üzerine kuruludur.

**İki katlı integraller** ise tek değişkenli eğri altı alan fikrini 2 boyutlu bir bölge $R$ üzerindeki hacme, kütleye veya toplam olasılığa taşır. Bilgisayar grafiklerinde piksel ışık entegrasyonundan olasılık kuramındaki bileşik yoğunluk fonksiyonlarına kadar sürekli iki boyutlu birikimler iki katlı integraller ve kutupsal koordinat dönüşümleriyle çözülür.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Gradyan Vektörü ve Yönlü Türev
Türevlenebilir bir $f(x, y)$ skaler alanının gradyanı $\nabla f = \left(\frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}\right)$ biçiminde tanımlanır. Birim uzunluklu ($\|\mathbf{u}\| = 1$) bir $\mathbf{u}$ vektörü yönündeki anlık değişim hızı (**yönlü türev**), çok değişkenli zincir kuralıyla nokta çarpım olarak elde edilir:

$$D_{\mathbf{u}} f(x, y) = \nabla f(x, y) \cdot \mathbf{u} = \|\nabla f\| \underbrace{\|\mathbf{u}\|}_{=1} \cos\theta = \|\nabla f\| \cos\theta$$

Burada $\theta$, $\nabla f$ ile $\mathbf{u}$ arasındaki açıdır. $\cos\theta \in [-1, 1]$ olduğundan üç kritik geometrik sonuç çıkar:
1. **Maksimum Artış ($\theta = 0$):** $\mathbf{u}$ ile $\nabla f$ aynı yönlüyken $D_{\mathbf{u}} f$ maksimumdur ve değeri $\|\nabla f\|$'tir.
2. **Maksimum Azalış ($\theta = \pi$):** En dik iniş yönü $-\nabla f$ yönüdür (değeri $-\|\nabla f\|$).
3. **Seviye Eğrisine Diklik ($\theta = \pi/2$):** $f(x,y) = c$ sabit eğrisi boyunca değişim $0$ olduğundan $\nabla f$ her zaman seviye eğrisine (3 boyutta seviye yüzeyine) **diktir**.

### Hessian Matrisi ve İkinci Türev Testi
$\nabla f(a, b) = (0, 0)$ sağlayan kritik noktalarda yerel davranışı belirlemek için ikinci mertebeden kısmi türevlerden oluşan simetrik **Hessian matrisi** $H = \begin{pmatrix} f_{xx} & f_{xy} \\ f_{yx} & f_{yy} \end{pmatrix}$ ve determinantı $D = \det(H) = f_{xx}f_{yy} - (f_{xy})^2$ hesaplanır:
- $D > 0$ ve $f_{xx} > 0 \implies$ **Yerel Minimum** ($H$ pozitif tanımlı, her yönde yukarı çukur).
- $D > 0$ ve $f_{xx} < 0 \implies$ **Yerel Maksimum** ($H$ negatif tanımlı, her yönde aşağı kubbe).
- $D < 0 \implies$ **Eyer Noktası (Saddle Point)** (bir doğrultuda minimum, diğerinde maksimum).
- $D = 0 \implies$ Test sonuçsuzdur (yüksek mertebeden inceleme gerekir).

### Fubini Teoremi ve Kutupsal Koordinat Jacobian'ı
Sürekli bir $f$ fonksiyonunun $R$ bölgesi üzerindeki integrali **Fubini Teoremi** gereği uygun sınırlarla iki ardışık tek katlı integral olarak ($dy\,dx$ veya $dx\,dy$) hesaplanabilir. Dairesel simetrili bölgelerde $x = r\cos\theta$, $y = r\sin\theta$ dönüşümünün alan ölçekleme çarpanı **Jacobian determinantıdır**:

$$J(r, \theta) = \det \begin{pmatrix} \frac{\partial x}{\partial r} & \frac{\partial x}{\partial \theta} \\ \frac{\partial y}{\partial r} & \frac{\partial y}{\partial \theta} \end{pmatrix} = \det \begin{pmatrix} \cos\theta & -r\sin\theta \\ \sin\theta & r\cos\theta \end{pmatrix} = r(\cos^2\theta + \sin^2\theta) = r \implies dA = r\,dr\,d\theta$$

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): Gradyan, Yönlü Türev ve Teğet Düzlem
$f(x, y) = x^2 e^{y-1} + 3xy$ fonksiyonu için $(2, 1)$ noktasındaki gradyanı ve $\mathbf{v} = (3, 4)$ vektörü yönündeki türevi bulalım:
1. **Kısmi türevler:**
   $$f_x = 2x e^{y-1} + 3y, \qquad f_y = x^2 e^{y-1} + 3x$$
2. **$(2, 1)$ noktasında gradyan:** $f_x(2,1) = 4e^0 + 3 = 7$, $f_y(2,1) = 4e^0 + 6 = 10 \implies \nabla f(2, 1) = (7, 10)$.
3. **Birim yön vektörü:** $\|\mathbf{v}\| = \sqrt{3^2 + 4^2} = 5 \implies \mathbf{u} = \left(\frac{3}{5}, \frac{4}{5}\right)$.
4. **Yönlü türev:**
   $$D_{\mathbf{u}} f(2, 1) = (7, 10) \cdot \left(\frac{3}{5}, \frac{4}{5}\right) = \frac{21 + 40}{5} = \mathbf{\frac{61}{5} = 12.2}$$
   *(Maksimum artış hızı ise $\|\nabla f(2,1)\| = \sqrt{7^2 + 10^2} = \sqrt{149} \approx 12.21$'dir).*

### Örnek 2 (Tablo/İzleme): Kritik Noktalar ve Hessian Sınıflandırması
$f(x, y) = x^3 + y^3 - 3xy$ fonksiyonunun tüm kritik noktalarını sınıflandıralım:
1. $f_x = 3x^2 - 3y = 0 \implies y = x^2$ ve $f_y = 3y^2 - 3x = 0 \implies x = y^2$.
2. Birleştirirsek $x = (x^2)^2 = x^4 \implies x(x^3 - 1) = 0 \implies x = 0$ veya $x = 1$. Kritik noktalar: $(0, 0)$ ve $(1, 1)$.
3. İkinci türevler: $f_{xx} = 6x$, $f_{yy} = 6y$, $f_{xy} = -3$.

| Kritik Nokta | $f_{xx}$ | $f_{yy}$ | $f_{xy}$ | $D = f_{xx}f_{yy} - f_{xy}^2$ | Sınıflandırma |
| :--- | :--- | :--- | :--- | :--- | :--- |
| $(0, 0)$ | $0$ | $0$ | $-3$ | $0 - 9 = \mathbf{-9 < 0}$ | **Eyer Noktası** |
| $(1, 1)$ | $6 > 0$ | $6$ | $-3$ | $36 - 9 = \mathbf{27 > 0}$ | **Yerel Minimum** ($f(1,1) = -1$) |

### Örnek 3 (İleri/Sınav Tipi): İntegrasyon Sırası Değiştirme
$I = \int_0^1 \int_y^1 e^{x^2}\,dx\,dy$ integralini hesaplayalım ($e^{x^2}$'nin $x$'e göre temel ilkeli yoktur!).
1. **Bölge analizi:** Dış sınır $0 \le y \le 1$, iç sınır $y \le x \le 1$. Bu bölge, $(0,0)$, $(1,0)$ ve $(1,1)$ köşeli üçgendir.
2. **Sıra değiştirme ($dy\,dx$):** $x$ için $0 \le x \le 1$ iken $y$ alttan $0$'dan üstten $x$'e gider ($0 \le y \le x$):
   $$I = \int_0^1 \left( \int_0^x e^{x^2}\,dy \right) dx = \int_0^1 x e^{x^2}\,dx$$
3. **Değişken değiştirme ($u = x^2$, $du = 2x\,dx$):**
   $$I = \frac{1}{2}\left[e^{x^2}\right]_0^1 = \mathbf{\frac{e - 1}{2}}$$

### Örnek 4 (Kutupsal İntegral ve Gauss Sabiti): $\int_{-\infty}^{\infty} e^{-x^2}\,dx$
$I = \int_{-\infty}^{\infty} e^{-x^2}\,dx$ için $I^2 = \int_{-\infty}^{\infty}\int_{-\infty}^{\infty} e^{-(x^2+y^2)}\,dx\,dy$ yazılır. Tüm $\mathbb{R}^2$ düzlemi kutupsalda $0 \le r < \infty$, $0 \le \theta \le 2\pi$ olduğundan ve $dA = r\,dr\,d\theta$ eklendiğinden:
$$I^2 = \int_0^{2\pi} \int_0^{\infty} e^{-r^2} r\,dr\,d\theta = 2\pi \left[-\frac{1}{2}e^{-r^2}\right]_0^{\infty} = 2\pi \cdot \frac{1}{2} = \pi \implies I = \mathbf{\sqrt{\pi}}$$

## 4. Karşılaştırma Tablosu ve Uygulama

### Hessian Diskriminant ($D$) ve Makine Öğrenmesi Bağlamı

| Hessian Koşulu | Özdeğer İşaretleri ($\lambda_1, \lambda_2$) | Geometrik Yüzey | Optimizasyon Yorumu |
| :--- | :--- | :--- | :--- |
| $D > 0, \; f_{xx} > 0$ | $\lambda_1 > 0, \; \lambda_2 > 0$ | Yukarı bakan kase | Kararlı yerel minimum (Gradient Descent yakınsar) |
| $D > 0, \; f_{xx} < 0$ | $\lambda_1 < 0, \; \lambda_2 < 0$ | Aşağı bakan kubbe | Yerel maksimum |
| $D < 0$ | $\lambda_1 \cdot \lambda_2 < 0$ (zıt işaretli) | At eyeri (Saddle) | Derin ağlarda takılmaya yol açan kritik nokta |

### Uygulama: 2 Adımlı Gradient Descent İzlemesi
Bir regresyon modelinin kayıp fonksiyonu $L(w_1, w_2) = (w_1 - 3)^2 + 2(w_2 + 1)^2$ olsun. Gradyan $\nabla L = \big(2(w_1 - 3),\; 4(w_2 + 1)\big)$'dir. Başlangıç $\mathbf{w}^{(0)} = (1, 1)$ ve öğrenme oranı $\eta = 0.25$ ile güncelleme kuralı $\mathbf{w}^{(t+1)} = \mathbf{w}^{(t)} - \eta \nabla L(\mathbf{w}^{(t)})$ uygulanırsa:
- **Adım 1:** $\nabla L(1, 1) = (-4, 8) \implies \mathbf{w}^{(1)} = (1, 1) - 0.25(-4, 8) = \mathbf{(2, -1)}$. Kayıp $12$'den $1$'e düşer.
- **Adım 2:** $\nabla L(2, -1) = (-2, 0) \implies \mathbf{w}^{(2)} = (2, -1) - 0.25(-2, 0) = \mathbf{(2.5, -1)}$. Kayıp $0.25$'e iner ve global minimum $(3, -1)$'e hızla yaklaşılır.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **1. Yönlü Türevde Vektörü Birimleştirmeyi Unutmak:** $D_{\mathbf{u}} f = \nabla f \cdot \mathbf{u}$ formülü **yalnızca $\|\mathbf{u}\| = 1$ birim vektörleri için** geçerlidir! Soruda "$\mathbf{v} = (3, -4)$ vektörü yönünde" denirse önce $\mathbf{u} = \mathbf{v} / \|\mathbf{v}\|$ yapmadan doğrudan $\nabla f \cdot \mathbf{v}$ alırsanız sonucu $\|\mathbf{v}\|$ katı kadar yanlış bulursunuz.

> **2. Kutupsal Dönüşümde $r$ Çarpanını (Jacobian) Unutmak:** $dx\,dy$ yerine doğrudan $dr\,d\theta$ yazmak en sık yapılan integral hatasıdır; Jacobian çarpanı nedeniyle daima $dx\,dy = \mathbf{r}\,dr\,d\theta$ yazılmalıdır.

> **3. İntegral Sırası Değiştirirken Sınırları Yeniden Çizmemek:** $\int_a^b \int_{g_1(x)}^{g_2(x)} f\,dy\,dx$ integralinde dış sınırlar her zaman **sabit**, iç sınırlar dış değişkene bağlı olmalıdır; $dx\,dy$ sırasına geçerken bölgeyi koordinat düzleminde çizip $x$'i $y$ cinsinden yeniden sınırlandırmak şarttır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $f(x, y) = \ln(x^2 + y^2)$ fonksiyonunun $(3, 4)$ noktasındaki en hızlı artış yönünü (birim vektör) ve maksimum artış hızını bulunuz.
2. $z = f(x, y)$ için $(a, b)$ noktasında $f_{xx} = -4$, $f_{yy} = 2$ ve $f_{xy} = 1$ ise bu nokta yerel maksimum mu, yerel minimum mu yoksa eyer noktası mıdır?
3. $\iint_D \sqrt{x^2 + y^2}\,dx\,dy$ integralini $D = \{(x, y) \mid 1 \le x^2 + y^2 \le 4,\; y \ge 0\}$ üst yarı halka bölgesi üzerinde hesaplayınız.

**Kısa Cevap Anahtarı:**
1. $\nabla f = \left(\frac{2x}{x^2+y^2}, \frac{2y}{x^2+y^2}\right) \implies \nabla f(3, 4) = \left(\frac{6}{25}, \frac{8}{25}\right)$. Birim yön: **$\left(\frac{3}{5}, \frac{4}{5}\right)$**, maksimum hız: $\|\nabla f\| = \mathbf{\frac{2}{5} = 0.4}$.
2. $D = (-4)(2) - 1^2 = -9 < 0$ olduğundan **Eyer Noktası**dır ($f_{xx}$ işaretine bakmaya gerek kalmaz).
3. Kutupsalda $1 \le r \le 2$, $0 \le \theta \le \pi$: $\int_0^\pi \int_1^2 r \cdot r\,dr\,d\theta = \pi \left[\frac{r^3}{3}\right]_1^2 = \mathbf{\frac{7\pi}{3}}$.`,
  },
];
