import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const TBMAT111_TOPICS: Topic[] = [
  {
    id: "tbmat111-t4",
    courseId: "tbmat111",
    order: 1,
    title: "Ters Trigonometrik (Arc) Fonksiyonlar, Çözüm Kümeleri ve Trigonometrik Denklemler",
    summary:
      "Trigonometrik fonksiyonların bire bir olduğu esas değer aralıkları, arc fonksiyonlarının özellikleri, yalancı kök eleme, genel çözüm kümeleri ve a·sin(x) + b·cos(x) = c denklemleri.",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["Arc Fonksiyonları", "Trigonometrik Denklemler", "Çözüm Kümesi", "Matematik I"],
    sources: [
      {
        id: "s-mat111-6",
        title: "Thomas' Calculus (14th Ed., Ch. 1.6 & 7.6)",
        author: "Joel Hass, Christopher Heil & Maurice Weir",
        category: "ders-kitabi",
      },
      {
        id: "s-mat111-7",
        title: "Calculus: Early Transcendentals (Ch. 1 & Appendix D)",
        author: "James Stewart",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\arcsin x + \arccos x = \frac{\pi}{2} \quad (-1 \le x \le 1)`,
      String.raw`\sin f(x) = \sin \alpha \iff f(x) = \alpha + 2k\pi \;\lor\; f(x) = \pi - \alpha + 2k\pi`,
      String.raw`a\sin x + b\cos x = c \;\text{çözülebilir} \iff c^2 \le a^2 + b^2`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Trigonometrik fonksiyonlar ($\sin x, \cos x, \tan x, \cot x$) periyodik oldukları için $\mathbb{R}$ üzerinde **bire bir** değildir; örneğin $\sin(0) = \sin(\pi) = 0$ olduğundan yatay doğru testi sonsuz noktada keser ve doğrudan ters tanımlanamaz. Ters fonksiyon oluşturabilmek için tanım kümesini hem tüm görüntü kümesini örten hem de kesin monoton kalacak şekilde standart bir **esas değer aralığına** kısıtlarız.

Mühendislikte orandan açıya dönmek en az açıdan orana geçmek kadar kritiktir:
- **Robotik Ters Kinematik:** Robot kolunun eklem açıları hedeflenen $(x, y)$ konumundan ters trigonometrik fonksiyonlarla çözülür; yazılımda \`atan2(y, x)\` fonksiyonu $(-\pi, \pi]$ aralığında işaret uyumlu tam açı döndürür.
- **Sinyal İşleme ve Dalga Analizi:** Fourier bileşeninden faz açısını $\varphi = \arctan(b/a)$ ile geri kazanmak ve periyodik dalga çakışma anlarını bulmak trigonometrik denklemlere dayanır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Arc Fonksiyonlarının Tanım ve Esas Değer Kümeleri
1. **$\arcsin x$:** $\sin : \left[-\frac{\pi}{2}, \frac{\pi}{2}\right] \to [-1, 1]$ bire bir/örten $\implies \arcsin : [-1, 1] \to \left[-\frac{\pi}{2}, \frac{\pi}{2}\right]$.
2. **$\arccos x$:** $\cos : [0, \pi] \to [-1, 1]$ bire bir/örten $\implies \arccos : [-1, 1] \to [0, \pi]$.
3. **$\arctan x$:** $\tan : \left(-\frac{\pi}{2}, \frac{\pi}{2}\right) \to \mathbb{R}$ bire bir/örten $\implies \arctan : \mathbb{R} \to \left(-\frac{\pi}{2}, \frac{\pi}{2}\right)$.
4. **$\operatorname{arccot} x$:** $\cot : (0, \pi) \to \mathbb{R}$ bire bir/örten $\implies \operatorname{arccot} : \mathbb{R} \to (0, \pi)$.

### Bileşke Kuralları ve Temel Özdeşlikler
- **Dışarıda düz, içeride ters:** Tanım kümesinde daima geçerlidir: $\sin(\arcsin x) = x$ ($x \in [-1, 1]$), $\cos(\arccos x) = x$ ($x \in [-1, 1]$), $\tan(\arctan x) = x$ ($x \in \mathbb{R}$).
- **Dışarıda ters, içeride düz:** **Genel olarak $\arcsin(\sin x) \ne x$** ve $\arccos(\cos x) \ne x$! Sadeleşme yalnızca $x$ ilgili esas değer aralığındaysa doğrudur:
  $$\arcsin(\sin x) = x \iff x \in \left[-\frac{\pi}{2}, \frac{\pi}{2}\right], \qquad \arccos(\cos x) = x \iff x \in [0, \pi]$$
  Aralık dışındaki açılar için birim çember simetrisiyle esas aralıktaki denk açı bulunur.
- **Tümler Açılar ve Negatif Argüman:**
  $$\arcsin x + \arccos x = \frac{\pi}{2} \;\; (x \in [-1, 1]), \qquad \arctan x + \operatorname{arccot} x = \frac{\pi}{2} \;\; (x \in \mathbb{R})$$
  Ayrıca $\arcsin(-x) = -\arcsin x$ ve $\arctan(-x) = -\arctan x$, fakat $\arccos(-x) = \pi - \arccos x$ ve $\operatorname{arccot}(-x) = \pi - \operatorname{arccot} x$'dir.

### Trigonometrik Denklemlerin Genel Çözüm Formülleri ($k \in \mathbb{Z}$)
- $\sin f(x) = \sin \alpha \iff f(x) = \alpha + 2k\pi \;\text{veya}\; f(x) = (\pi - \alpha) + 2k\pi$
- $\cos f(x) = \cos \alpha \iff f(x) = \pm \alpha + 2k\pi$
- $\tan f(x) = \tan \alpha \iff f(x) = \alpha + k\pi$ $\quad \left(f(x) \ne \frac{\pi}{2} + m\pi\right)$
- $\cot f(x) = \cot \alpha \iff f(x) = \alpha + k\pi$ $\quad \left(f(x) \ne m\pi\right)$

### Lineer Denklem: $a\sin x + b\cos x = c$
Reel çözüm varlık koşulu: **$c^2 \le a^2 + b^2$**. Her terim $\sqrt{a^2 + b^2}$ değerine bölünür; $\cos\varphi = \frac{a}{\sqrt{a^2+b^2}}$ ve $\sin\varphi = \frac{b}{\sqrt{a^2+b^2}}$ yardımcı açısıyla:
$$\sin(x + \varphi) = \frac{c}{\sqrt{a^2 + b^2}}$$
biçimine indirilerek çözülür.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel — Arc Denklemi ve Dik Üçgen Yöntemi)
**A)** $\arcsin(2x - 1) = \frac{\pi}{6}$: Sağ taraf $\frac{\pi}{6} \in \left[-\frac{\pi}{2}, \frac{\pi}{2}\right]$ olduğundan sinüs alırsak:
$$2x - 1 = \sin\left(\frac{\pi}{6}\right) = \frac{1}{2} \implies 2x = \frac{3}{2} \implies x = \mathbf{\frac{3}{4}}$$
Kontrol: $2(\frac{3}{4}) - 1 = \frac{1}{2} \in [-1, 1]$, geçerlidir.

**B) Dik Üçgen Yöntemi:** $\cos\left(\arctan\frac{3}{4}\right)$ ve $\tan\left(\arccos\left(-\frac{5}{13}\right)\right)$:
- $\theta = \arctan\frac{3}{4} \in \left(0, \frac{\pi}{2}\right)$ (1. bölge): Karşı $3$, komşu $4$, hipotenüs $5 \implies \cos\theta = \mathbf{\frac{4}{5}}$.
- $\phi = \arccos\left(-\frac{5}{13}\right) \in \left(\frac{\pi}{2}, \pi\right)$ (2. bölge): Referans üçgende komşu $5$, hipotenüs $13$, karşı $12$; 2. bölgede tanjant negatif olduğundan $\tan\phi = \mathbf{-\frac{12}{5}}$.

### Örnek 2 (Yalancı Kök Eleme): $\arctan x + \arctan(2x) = \frac{\pi}{4}$
1. İki tarafın tanjantını alalım:
   $$\frac{x + 2x}{1 - 2x^2} = \tan\left(\frac{\pi}{4}\right) = 1 \implies 2x^2 + 3x - 1 = 0 \implies x_{1,2} = \frac{-3 \pm \sqrt{17}}{4}$$
2. **Tanım/Değer Kümesi Kontrolü (Yalancı Kök Eleme):**
   - $x_2 = \frac{-3 - \sqrt{17}}{4} < 0$ iken hem $\arctan(x_2) < 0$ hem $\arctan(2x_2) < 0$'dır. İki negatif açının toplamı $\frac{\pi}{4} > 0$ olamaz (toplam $-\frac{3\pi}{4}$ çıkar, $\tan$ alındığı için cebirsel olarak sızmış **yalancı köktür**).
   - $x_1 = \frac{\sqrt{17} - 3}{4} \approx 0.281$ için $0 < x_1 < 1$ ve $0 < 2x_1 < 1$ olduğundan toplam $(0, \frac{\pi}{2})$ içindedir ve eşitliği sağlar.
   - Tek geçerli çözüm: $x = \mathbf{\frac{\sqrt{17} - 3}{4}}$.

### Örnek 3 (Genel ve $[0, \pi]$ Çözüm Kümesi): $\sin\left(2x - \frac{\pi}{6}\right) = \frac{\sqrt{3}}{2}$
$\frac{\sqrt{3}}{2} = \sin\left(\frac{\pi}{3}\right)$ olduğundan iki kol yazılır ($k \in \mathbb{Z}$):
- **1. Kol:** $2x - \frac{\pi}{6} = \frac{\pi}{3} + 2k\pi \implies 2x = \frac{\pi}{2} + 2k\pi \implies x = \frac{\pi}{4} + k\pi$
- **2. Kol:** $2x - \frac{\pi}{6} = \frac{2\pi}{3} + 2k\pi \implies 2x = \frac{5\pi}{6} + 2k\pi \implies x = \frac{5\pi}{12} + k\pi$

**Genel Çözüm:** $Ç = \left\{\frac{\pi}{4} + k\pi,\; \frac{5\pi}{12} + k\pi \;\middle|\; k \in \mathbb{Z}\right\}$. **$[0, \pi]$ Aralığında:** $k = 0$ için $Ç_{[0,\pi]} = \mathbf{\left\{\frac{\pi}{4},\; \frac{5\pi}{12}\right\}}$.

### Örnek 4 (Kuadratik Dönüşüm ve Lineer Denklem)
**A)** $2\cos^2 x - 3\sin x = 0$:
$$2(1 - \sin^2 x) - 3\sin x = 0 \implies 2\sin^2 x + 3\sin x - 2 = 0 \implies (2\sin x - 1)(\sin x + 2) = 0$$
$\sin x = -2$ çözümsüzdür. $\sin x = \frac{1}{2}$ için $x = \mathbf{\frac{\pi}{6} + 2k\pi}$ veya $x = \mathbf{\frac{5\pi}{6} + 2k\pi}$ ($k \in \mathbb{Z}$).

**B)** $\sqrt{3}\sin x + \cos x = 1$:
Varlık koşulu $a^2 + b^2 = 3 + 1 = 4 \ge 1^2$ sağlanır. İki tarafı $2$'ye bölelim:
$$\frac{\sqrt{3}}{2}\sin x + \frac{1}{2}\cos x = \frac{1}{2} \implies \sin\left(x + \frac{\pi}{6}\right) = \sin\left(\frac{\pi}{6}\right)$$
İki koldan ($k \in \mathbb{Z}$): $x + \frac{\pi}{6} = \frac{\pi}{6} + 2k\pi \implies x = \mathbf{2k\pi}$ ve $x + \frac{\pi}{6} = \frac{5\pi}{6} + 2k\pi \implies x = \mathbf{\frac{2\pi}{3} + 2k\pi}$.

## 4. Karşılaştırma Tablosu ve Uygulama

### Ters Trigonometrik Fonksiyonların Esas Aralıkları

| Fonksiyon | Tanım Kümesi ($x$) | Esas Değer Kümesi ($y$) | Negatif Argüman Özelliği |
| :--- | :--- | :--- | :--- |
| $\arcsin x$ | $[-1, 1]$ | $\left[-\frac{\pi}{2}, \frac{\pi}{2}\right]$ | $\arcsin(-x) = -\arcsin x$ |
| $\arccos x$ | $[-1, 1]$ | $[0, \pi]$ | $\arccos(-x) = \pi - \arccos x$ |
| $\arctan x$ | $\mathbb{R}$ | $\left(-\frac{\pi}{2}, \frac{\pi}{2}\right)$ | $\arctan(-x) = -\arctan x$ |
| $\operatorname{arccot} x$ | $\mathbb{R}$ | $(0, \pi)$ | $\operatorname{arccot}(-x) = \pi - \operatorname{arccot} x$ |

### Trigonometrik Denklemlerin Genel Çözüm Özeti ($k \in \mathbb{Z}$)

| Denklem Tipi | Genel Çözüm Formülü | Kritik Şart / Not |
| :--- | :--- | :--- |
| $\sin f(x) = \sin\alpha$ | $f(x) = \alpha + 2k\pi$ veya $f(x) = \pi - \alpha + 2k\pi$ | Sağ taraf $[-1, 1]$ içinde olmalı |
| $\cos f(x) = \cos\alpha$ | $f(x) = \pm \alpha + 2k\pi$ | Sağ taraf $[-1, 1]$ içinde olmalı |
| $\tan f(x) = \tan\alpha$ | $f(x) = \alpha + k\pi$ | $f(x) \ne \frac{\pi}{2} + m\pi$ ($m \in \mathbb{Z}$) |
| $\cot f(x) = \cot\alpha$ | $f(x) = \alpha + k\pi$ | $f(x) \ne m\pi$ ($m \in \mathbb{Z}$) |
| $a\sin x + b\cos x = c$ | $\sqrt{a^2+b^2}$ ile böl, $\sin(x+\varphi)$'ye indirge | Çözüm için $c^2 \le a^2 + b^2$ şarttır |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: $\arcsin\left(\sin\frac{5\pi}{6}\right) = \frac{5\pi}{6}$ Yazmak.** $\frac{5\pi}{6} \notin \left[-\frac{\pi}{2}, \frac{\pi}{2}\right]$ olduğundan bu yanlıştır! $\sin\frac{5\pi}{6} = \sin\frac{\pi}{6}$ olduğu için sonuç $\mathbf{\frac{\pi}{6}}$ olmalıdır.

> **Hata 2: $\arctan$ Denklemlerinde Yalancı Kökü Unutmak.** İki tarafın $\tan$'ını almak $\pi$ periyodu yüzünden işaret bilgisini siler; bulunan köklerin toplamını esas değer aralıklarıyla mutlaka doğrulayın.

> **Sınav İpucu:** $\sin(2x - \frac{\pi}{6}) = \dots$ gibi katlı açılarda $+ 2k\pi$ periyodunu **en başta** yazın; $2$'ye böldüğünüzde periyot $+ k\pi$'ye iner ve $[0, 2\pi)$ içindeki kökleri eksiksiz yakalarsınız.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $\arccos\left(\cos \frac{7\pi}{6}\right) + \arcsin\left(-\frac{1}{2}\right)$ değerini hesaplayınız.
2. $\sin x - \cos x = 1$ denkleminin $[0, 2\pi)$ aralığındaki çözüm kümesini bulunuz.
3. $\arctan(x - 1) + \arctan(x + 1) = \arctan(2)$ denklemini yalancı kök kontrolüyle çözünüz.

**Kısa Cevap Anahtarı:**
1. $\cos\frac{7\pi}{6} = \cos\frac{5\pi}{6}$ ($\frac{5\pi}{6} \in [0, \pi]$) olduğundan $\frac{5\pi}{6} - \frac{\pi}{6} = \mathbf{\frac{2\pi}{3}}$.
2. $\sin\left(x - \frac{\pi}{4}\right) = \frac{1}{\sqrt{2}} \implies Ç_{[0,2\pi)} = \mathbf{\left\{\frac{\pi}{2},\; \pi\right\}}$.
3. $\frac{2x}{2 - x^2} = 2 \implies x^2 + x - 2 = 0 \implies x \in \{1, -2\}$. $x = -2$ için sol taraf negatif, sağ taraf pozitif olduğundan elenir; tek çözüm $\mathbf{x = 1}$'dir.`,
  },
  {
    id: "tbmat111-t1",
    courseId: "tbmat111",
    order: 2,
    title: "Limit, Süreklilik, Belirsizlik Formları ve L'Hôpital Kuralı",
    summary:
      "Limitin ε-δ tanımı, Sıkıştırma Teoremi, süreklilik türleri, 7 belirsizlik formunun (0/0, ∞/∞, 0·∞, ∞-∞, 1^∞, 0^0, ∞^0) L'Hôpital ile tam çözümü.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Limit", "Süreklilik", "L'Hôpital", "Belirsizlikler"],
    sources: [
      {
        id: "s-mat111-1",
        title: "Thomas' Calculus (14th Ed., Ch. 2 & 4.5)",
        author: "Joel Hass, Christopher Heil & Maurice Weir",
        category: "ders-kitabi",
      },
      {
        id: "s-mat111-2",
        title: "MIT 18.01 Single Variable Calculus",
        author: "David Jerison (MIT OCW)",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`\lim_{x \to 0} \frac{\sin x}{x} = 1, \quad \lim_{x \to \infty} \left(1 + \frac{1}{x}\right)^x = e`,
      String.raw`\lim_{x \to c} \frac{f(x)}{g(x)} = \lim_{x \to c} \frac{f'(x)}{g'(x)}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Matematikte $x = c$ noktasını doğrudan fonksiyona yazmak çoğu zaman yeterlidir; ancak $\frac{0}{0}$ gibi ifadelerle karşılaşıldığında cebir tek başına durur. Oysa bir fiziksel veya algoritmik sistemde bizi asıl ilgilendiren şey tam $c$ noktasındaki yasaklı değer değil, **$x$ değeri $c$'ye sonsuz yaklaştığında sistemin hangi değere yöneldiğidir**. Bilgisayar mühendisliğinde iki algoritmanın çalışma sürelerini $n \to \infty$ iken kıyaslamak ($\lim_{n \to \infty} f(n)/g(n)$), sayısal türev/integral hata sınırlarını ölçmek ve makine öğrenmesinde yakınsamayı garantilemek tamamen limit teorisine dayanır.

$\varepsilon\text{–}\delta$ limit tanımını bir **garanti sözleşmesi** gibi düşünebilirsiniz: Karşınızdaki kişi çıktıda ne kadar küçük bir hata payı ($\varepsilon$) isterse istesin, siz girdiyi $c$'nin etrafında yeterince dar bir pencereye ($\delta$) sıkıştırarak çıktının o hata payının içinde kalmasını garanti edebiliyorsanız limit $L$'dir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Limitin Resmi ($\varepsilon\text{–}\delta$) Tanımı ve Süreklilik
$c$ noktasını içeren açık bir aralıkta ($c$ hariç olabilir) tanımlı $f$ fonksiyonu için: Her $\varepsilon > 0$ sayısına karşılık öyle bir $\delta > 0$ sayısı bulunabiliyorsa ki $0 < |x - c| < \delta$ koşulunu sağlayan her $x$ için $|f(x) - L| < \varepsilon$ oluyorsa:

$$\lim_{x \to c} f(x) = L$$

Bir $f$ fonksiyonunun $x = c$ noktasında **sürekli** olması için üç şartın tamamı sağlanmalıdır:
1. $f(c)$ tanımlı olmalıdır,
2. $\lim_{x \to c} f(x)$ mevcut olmalıdır (sağ ve sol limitler sonlu ve eşit: $\lim_{x \to c^-} f(x) = \lim_{x \to c^+} f(x)$),
3. $\lim_{x \to c} f(x) = f(c)$ olmalıdır.

Bu şartlardan biri bozulursa üç tip süreksizlik ortaya çıkar: **Kaldırılabilir (Removable)** (limit var ama $f(c)$ farklı veya tanımsız), **Sıçrama (Jump)** (sağ ve sol limit sonlu ama farklı) ve **Sonsuz (Infinite)** süreksizlik.

### Sıkıştırma (Sandviç) Teoremi
$c$ civarında ($c$ hariç) $g(x) \le f(x) \le h(x)$ eşitsizliği sağlanıyor ve $\lim_{x \to c} g(x) = \lim_{x \to c} h(x) = L$ ise $\lim_{x \to c} f(x) = L$ olmak zorundadır. Özellikle $\sin(1/x)$ gibi sonsuz hızla salınan fonksiyonların limitini bulmada vazgeçilmezdir.

### Yedi Belirsizlik Formu ve L'Hôpital Kuralı
$f$ ve $g$ fonksiyonları $c$ civarında türevlenebilir ($c$ hariç) ve $g'(x) \ne 0$ olsun. Eğer $\lim_{x \to c} \frac{f(x)}{g(x)}$ oranı **$\frac{0}{0}$** veya **$\frac{\infty}{\infty}$** belirsizliklerinden birini veriyorsa ve sağdaki limit mevcut (veya $\pm \infty$) ise:

$$\lim_{x \to c} \frac{f(x)}{g(x)} = \lim_{x \to c} \frac{f'(x)}{g'(x)}$$

Diğer beş belirsizlik formu ($0 \cdot \infty$, $\infty - \infty$, $1^\infty$, $0^0$, $\infty^0$) doğrudan L'Hôpital'e sokulamaz; önce cebirsel düzenleme veya $\ln$ dönüşümüyle $\frac{0}{0}$ ya da $\frac{\infty}{\infty}$ biçimine indirilmelidir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel — Sandviç Teoremi ve Kaldırılabilir Süreklilik)
**A) Sandviç Teoremi:** $\lim_{x \to 0} x^2 \sin\left(\frac{1}{x}\right)$ limitini hesaplayalım:
1. $x \to 0$ iken $\sin(1/x)$ salınır ve limiti yoktur; doğrudan çarpım kuralı uygulanamaz.
2. Ancak her $x \ne 0$ için $-1 \le \sin\left(\frac{1}{x}\right) \le 1$ olduğundan, $x^2 > 0$ ile çarparsak:
   $$-x^2 \le x^2 \sin\left(\frac{1}{x}\right) \le x^2$$
3. $\lim_{x \to 0} (-x^2) = 0$ ve $\lim_{x \to 0} x^2 = 0$ olduğu için Sıkıştırma Teoremi gereği limit **$0$**'dır.

**B) Süreklilik parametresi:** $f(x) = \begin{cases} \frac{\sin(3x)}{x}, & x \ne 0 \\ k, & x = 0 \end{cases}$ fonksiyonunun $x=0$'da sürekli olması için $k$ kaç olmalıdır?
- $\lim_{x \to 0} \frac{\sin(3x)}{x} = \lim_{x \to 0} 3 \cdot \frac{\sin(3x)}{3x} = 3 \cdot 1 = 3$. Süreklilik için $f(0) = k = \mathbf{3}$ olmalıdır.

### Örnek 2 ($0 \cdot \infty$ ve $0^0$ Belirsizliği): $\lim_{x \to 0^+} x^x$
1. $x \to 0^+$ için ifade $0^0$ belirsizliği üretir. $y = x^x$ diyelim ve iki tarafın doğal logaritmasını alalım:
   $$\ln y = x \ln x \quad (0 \cdot (-\infty) \text{ formu})$$
2. Çarpımı kesre dönüştürelim: $\lim_{x \to 0^+} \frac{\ln x}{1/x}$ (şimdi $\frac{-\infty}{+\infty}$ formu; L'Hôpital uygundur).
3. Pay ve paydanın ayrı türevini alalım:
   $$\lim_{x \to 0^+} \frac{1/x}{-1/x^2} = \lim_{x \to 0^+} (-x) = 0$$
4. $\lim_{x \to 0^+} \ln y = 0$ olduğundan $L = e^0 = \mathbf{1}$ bulunur.

### Örnek 3 ($1^\infty$ ve $\infty - \infty$ Formları)
**A) Üstel Form ($1^\infty$):** $L = \lim_{x \to \infty} \left(1 + \frac{a}{x}\right)^{bx}$:
- $\ln y = bx \ln\left(1 + \frac{a}{x}\right) = \frac{b \ln(1 + a/x)}{1/x}$ ($\frac{0}{0}$ formu).
- L'Hôpital: $\lim_{x \to \infty} \frac{b \cdot \frac{-a/x^2}{1 + a/x}}{-1/x^2} = \lim_{x \to \infty} \frac{ab}{1 + a/x} = ab \implies L = \mathbf{e^{ab}}$.

**B) Fark Formu ($\infty - \infty$):** $\lim_{x \to 0^+} \left(\frac{1}{\sin x} - \frac{1}{x}\right)$:
1. Payda eşitleyelim: $\lim_{x \to 0^+} \frac{x - \sin x}{x \sin x}$ ($\frac{0}{0}$ formu).
2. 1. L'Hôpital: $\lim_{x \to 0^+} \frac{1 - \cos x}{\sin x + x \cos x}$ (hala $\frac{0}{0}$).
3. 2. L'Hôpital: $\lim_{x \to 0^+} \frac{\sin x}{2\cos x - x \sin x} = \frac{0}{2 - 0} = \mathbf{0}$.

### Örnek 4 (İleri / Sınav Tipi): Asimptotik Karşılaştırma ve L'Hôpital Karşı-Örneği
**A) Polilog vs Polinom:** $n \to \infty$ iken $(\ln n)^{10}$ mu yoksa $n^{0.01}$ mi hızlı büyür?
$\lim_{x \to \infty} \frac{(\ln x)^k}{x^\alpha}$ ifadesinde ($\alpha > 0$) $k$ kez L'Hôpital uygulanırsa paydaki $\ln x$ derecesi sıfırlanırken paydadaki $x^\alpha$ kalır ve limit daima **$0$** çıkar. Yani her polilog, her pozitif kuvvetten asimptotik olarak küçüktür: $(\ln n)^{10} = o(n^{0.01})$.

**B) L'Hôpital'in Çalışmadığı Karşı-Örnek:** $\lim_{x \to \infty} \frac{x + \sin x}{x}$ ($\frac{\infty}{\infty}$ formu).
- Türev oranı: $\frac{1 + \cos x}{1}$, $x \to \infty$ iken $0$ ile $2$ arasında salındığından **türev oranı limiti yoktur**.
- Ancak L'Hôpital kuralı "sağdaki limit yoksa soldaki de yoktur" **demez**! İfadeyi doğrudan bölersek: $\lim_{x \to \infty} \left(1 + \frac{\sin x}{x}\right) = 1 + 0 = \mathbf{1}$.

## 4. Karşılaştırma Tablosu ve Uygulama

### 7 Belirsizlik Formu ve Dönüşüm Stratejileri

| Form | Belirsiz mi? | Dönüşüm / Çözüm Stratejisi |
| :--- | :--- | :--- |
| $\frac{0}{0},\; \frac{\infty}{\infty}$ | Evet | Doğrudan L'Hôpital: $\frac{f'(x)}{g'(x)}$ (koşulları her adımda kontrol et) |
| $0 \cdot \infty$ | Evet | Bölme yap: $\frac{f(x)}{1/g(x)}$ veya $\frac{g(x)}{1/f(x)}$ (türevi kolay olanı paydaya at) |
| $\infty - \infty$ | Evet | Payda eşitle, ortak çarpan al veya köklü ifadede eşlenikle çarp |
| $1^\infty,\; 0^0,\; \infty^0$ | Evet | $y = f^g \implies \ln y = g \ln f$ al, limiti bulup $e^{\lim \ln y}$ yaz |
| $0^\infty,\; 1/\infty,\; \infty + \infty$ | **Hayır!** | Belirsiz değildir: Sırasıyla $0$, $0$ ve $\infty$'dur (L'Hôpital uygulanmaz!) |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: Bölüm Türevi ile L'Hôpital'i Karıştırmak.** L'Hôpital uygularken kesrin tamamının bölüm türevini $\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^2}$ **ALMAYIN**! Payın türevi ayrı ($f'$), paydanın türevi ayrı ($g'$) alınır.

> **Hata 2: Belirsizlik Bittiği Halde L'Hôpital'e Devam Etmek.** Örneğin $\lim_{x \to 0} \frac{x^2 + 3x}{x^2 + x}$ ifadesinde 1. L'Hôpital $\frac{2x + 3}{2x + 1} \to \frac{3}{1} = 3$ verir. Burada belirsizlik bitmiştir; bir kez daha türev alıp $\frac{2}{2} = 1$ yazmak tamamen yanlıştır!

> **Sınav İpucu:** $0 \cdot \infty$ dönüşümünde $\ln x$ veya $\arctan x$ gibi türevi sadeleşen ifadeleri paya bırakıp $x^n$ gibi polinomları $x^{-n}$ olarak paydaya atmak işlemi yarı yarıya kısaltır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $\lim_{x \to 0} \frac{e^{2x} - 1 - 2x}{x^2}$ limitini L'Hôpital kuralıyla hesaplayınız.
2. $\lim_{x \to \infty} \left(\frac{x + 3}{x - 1}\right)^x$ değeri nedir?
3. $\lim_{x \to 0^+} x^2 \ln x$ limitini hesaplayınız.

**Kısa Cevap Anahtarı:**
1. $\frac{0}{0}$ $\xrightarrow{\text{L'H}}$ $\lim_{x\to 0}\frac{2e^{2x}-2}{2x}$ $\xrightarrow{\text{L'H}}$ $\lim_{x\to 0}\frac{4e^{2x}}{2} = \mathbf{2}$.
2. $1^\infty$ formu: $\left(1 + \frac{4}{x-1}\right)^x \implies \lim_{x\to\infty} \frac{4x}{x-1} = 4 \implies \mathbf{e^4}$.
3. $\lim_{x\to 0^+} \frac{\ln x}{x^{-2}} = \lim_{x\to 0^+} \frac{1/x}{-2x^{-3}} = \lim_{x\to 0^+} \left(-\frac{x^2}{2}\right) = \mathbf{0}$.`,
  },
  {
    id: "tbmat111-t5",
    courseId: "tbmat111",
    order: 3,
    title: "Trigonometrik, Ters Trigonometrik, Üstel, Logaritmik ve Hiperbolik Fonksiyonlarda Türev",
    summary:
      "6 trigonometrik ve 4 ters trigonometrik türev çıkarımı, üstel/logaritmik türevler, f(x)^g(x) için logaritmik türev yöntemi, hiperbolik (sinh, cosh, tanh) ve ters hiperbolik türevler.",
    estimatedMinutes: 60,
    difficulty: "orta",
    tags: ["Trigonometrik Türev", "Logaritmik Türev", "Üstel Türev", "Hiperbolik Fonksiyonlar"],
    sources: [
      {
        id: "s-mat111-8",
        title: "Thomas' Calculus (14th Ed., Ch. 3.5, 3.8 & 7.1–7.7)",
        author: "Joel Hass, Christopher Heil & Maurice Weir",
        category: "ders-kitabi",
      },
      {
        id: "s-mat111-9",
        title: "MIT 18.01 Transcendental Derivatives & Hyperbolic Functions",
        author: "David Jerison (MIT OCW)",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`\frac{d}{dx}[\arctan u] = \frac{u'}{1+u^2}, \qquad \frac{d}{dx}[a^u] = u' a^u \ln a`,
      String.raw`\frac{d}{dx}[\ln \lvert u \rvert] = \frac{u'}{u}, \qquad \frac{d}{dx}[\cosh u] = u' \sinh u`,
      String.raw`\cosh^2 x - \sinh^2 x = 1, \qquad \frac{d}{dx}[\operatorname{arsinh} u] = \frac{u'}{\sqrt{u^2+1}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Polinom türevleri yalnızca derece düşürür; oysa fiziksel ve bilişsel sistemler **aşkın (transcendental)** fonksiyonlarla modellenir. Doğal üstel fonksiyon $e^x$, kendi türevine eşit olan tek temel fonksiyondur ve büyüme/bozunma süreçlerini yönetir; $\ln x$ ise $e^x$'in tersi olarak bilgi kuramında entropiyi ve derin öğrenmede \`cross-entropy\` kaybını tanımlar.

Hiperbolik fonksiyonlar ($\sinh x, \cosh x, \tanh x$) $e^x$ ile $e^{-x}$'in kombinasyonlarıdır: Asma köprü halatlarının serbest sarkma şekli parabol değil **zincir eğrisi (catenary)** $y = a\cosh(x/a)$'dır; yapay sinir ağlarında ise \`tanh\` aktivasyon fonksiyonunun türevinin $1 - \tanh^2 x$ olarak hızla hesaplanması geri yayılımın temelidir. Ters trigonometrik türevler ise cebirsel kesir ve köklere ($\frac{1}{1+x^2}$, $\frac{1}{\sqrt{1-x^2}}$) dönüşerek integral kurallarının altyapısını oluşturur.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

Tüm kurallarda $u = u(x)$ türevlenebilir iç fonksiyon, $u' = \frac{du}{dx}$ Zincir Kuralı çarpanıdır.

### Trigonometrik Türevler
- $(\sin u)' = u'\cos u$, $\qquad (\cos u)' = -u'\sin u$
- $(\tan u)' = u'\sec^2 u$, $\qquad (\cot u)' = -u'\csc^2 u$
- $(\sec u)' = u'\sec u\tan u$, $\qquad (\csc u)' = -u'\csc u\cot u$

### Ters Trigonometrik Türevlerin Kapalı Türevle Çıkarımı
Ters fonksiyonların türevlerini ezberlemek yerine **kapalı (implicit) türevle** saniyeler içinde üretebilirsiniz:
- **$y = \arcsin x \iff \sin y = x$** ($y \in [-\frac{\pi}{2}, \frac{\pi}{2}]$): $(\cos y)y' = 1 \implies y' = \frac{1}{\cos y} = \frac{1}{\sqrt{1 - x^2}}$ (esas aralıkta $\cos y \ge 0$ olduğundan $+$ seçilir).
- **$y = \arccos x \iff \cos y = x$** ($y \in [0, \pi]$): $(-\sin y)y' = 1 \implies y' = -\frac{1}{\sin y} = -\frac{1}{\sqrt{1 - x^2}}$ (esas aralıkta $\sin y \ge 0$ olduğundan işaret eksi kalır).
- **$y = \arctan x \iff \tan y = x$**: $(\sec^2 y)y' = 1 \implies y' = \frac{1}{1 + \tan^2 y} = \frac{1}{1 + x^2}$ ($\operatorname{arccot} x$'te benzer şekilde $-\frac{1}{1+x^2}$ elde edilir).

Zincir kuralıyla 4 ters trigonometrik türev:
- $(\arcsin u)' = \frac{u'}{\sqrt{1 - u^2}}$ $\;(\lvert u \rvert < 1)$, $\qquad (\arccos u)' = -\frac{u'}{\sqrt{1 - u^2}}$ $\;(\lvert u \rvert < 1)$
- $(\arctan u)' = \frac{u'}{1 + u^2}$, $\qquad (\operatorname{arccot} u)' = -\frac{u'}{1 + u^2}$

### Üstel, Logaritmik ve Logaritmik Türev Yöntemi
- $(e^u)' = u'e^u$, $\qquad (a^u)' = u'a^u\ln a$ $\quad (a > 0,\; a \ne 1)$
- $(\ln \lvert u \rvert)' = \frac{u'}{u}$, $\qquad (\log_a \lvert u \rvert)' = \frac{u'}{u\ln a}$ $\quad (u \ne 0)$

**Logaritmik Türev Yöntemi:** Hem tabanı hem üssü $x$'e bağlı $y = f(x)^{g(x)}$ ($f(x) > 0$) ifadelerinde kuvvet kuralı da üstel kuralı da uygulanamaz. Aynı şekilde çok sayıda çarpım, bölüm ve kök içeren ifadelerde doğrudan bölüm türevi yerine 3 adımlı logaritmik türev kullanılır:
1. İki tarafın doğal logaritmasını alın ($\ln \lvert y \rvert = \dots$) ve logaritma kurallarıyla çarpımları toplama, bölümleri farka, üsleri katsayıya indirin.
2. $x$'e göre kapalı türev alın; sol taraf her zaman $\frac{y'}{y}$ üretir.
3. İki tarafı $y$ ile çarpıp $y$ yerine başlangıçtaki $x$'li ifadeyi yazın.

### Hiperbolik ve Ters Hiperbolik Fonksiyonlar
$$\sinh x = \frac{e^x - e^{-x}}{2}, \qquad \cosh x = \frac{e^x + e^{-x}}{2}, \qquad \tanh x = \frac{\sinh x}{\cosh x} = \frac{e^x - e^{-x}}{e^x + e^{-x}}$$
Temel özdeşlikler: **$\cosh^2 x - \sinh^2 x = 1$**, $\;1 - \tanh^2 x = \operatorname{sech}^2 x$, $\;\coth^2 x - 1 = \operatorname{csch}^2 x$.

6 hiperbolik türev (dikkat: **$(\cosh u)' = +u'\sinh u$** ve $(\tanh x)' = \frac{\cosh^2 x - \sinh^2 x}{\cosh^2 x} = \operatorname{sech}^2 x$):
- $(\sinh u)' = u'\cosh u$, $\qquad (\cosh u)' = u'\sinh u$
- $(\tanh u)' = u'\operatorname{sech}^2 u$, $\qquad (\coth u)' = -u'\operatorname{csch}^2 u$
- $(\operatorname{sech} u)' = -u'\operatorname{sech} u\tanh u$, $\qquad (\operatorname{csch} u)' = -u'\operatorname{csch} u\coth u$

Ters hiperbolik türevler ($y = \operatorname{arsinh} x \iff \sinh y = x \implies (\cosh y)y' = 1 \implies y' = \frac{1}{\sqrt{1+\sinh^2 y}} = \frac{1}{\sqrt{x^2+1}}$):
$$(\operatorname{arsinh} u)' = \frac{u'}{\sqrt{u^2 + 1}}, \qquad (\operatorname{arcosh} u)' = \frac{u'}{\sqrt{u^2 - 1}} \;\;(u > 1), \qquad (\operatorname{artanh} u)' = \frac{u'}{1 - u^2} \;\;(\lvert u \rvert < 1)$$

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Trigonometrik ve Ters Trigonometrik Zincir Kuralı)
**A)** $f(x) = \arctan(e^{2x})$: $u = e^{2x} \implies u' = 2e^{2x}$ olduğundan:
$$f'(x) = \frac{2e^{2x}}{1 + (e^{2x})^2} = \mathbf{\frac{2e^{2x}}{1 + e^{4x}}}$$

**B)** $g(x) = \arcsin(\sqrt{x})$ ($0 < x < 1$): $u = \sqrt{x} \implies u' = \frac{1}{2\sqrt{x}}$ olduğundan:
$$g'(x) = \frac{\frac{1}{2\sqrt{x}}}{\sqrt{1 - (\sqrt{x})^2}} = \frac{1}{2\sqrt{x}\sqrt{1 - x}} = \mathbf{\frac{1}{2\sqrt{x - x^2}}}$$

### Örnek 2 (Üstel ve Logaritmik Türevler)
**A)** $h(x) = \ln\left(\frac{\sin x}{e^{3x}}\right)$ ($\sin x > 0$): Türevden önce logaritmayla parçalayalım:
$$h(x) = \ln(\sin x) - \ln(e^{3x}) = \ln(\sin x) - 3x \implies h'(x) = \frac{\cos x}{\sin x} - 3 = \mathbf{\cot x - 3}$$

**B)** $k(x) = 5^{x^2}$: $u = x^2 \implies u' = 2x$ olduğundan $k'(x) = \mathbf{2x \cdot 5^{x^2} \ln 5}$.

### Örnek 3 (Logaritmik Türev Yöntemi — Karmaşık Kesir ve $f(x)^{g(x)}$)
**A)** $y = \frac{(x+1)^4 \sqrt{2x-3}}{(x^2+5)^3}$ ($x > \frac{3}{2}$):
1. $\ln y = 4\ln(x + 1) + \frac{1}{2}\ln(2x - 3) - 3\ln(x^2 + 5)$.
2. Türev alalım: $\frac{y'}{y} = \frac{4}{x+1} + \frac{1}{2}\cdot\frac{2}{2x-3} - 3\cdot\frac{2x}{x^2+5} = \frac{4}{x+1} + \frac{1}{2x-3} - \frac{6x}{x^2+5}$.
3. Sonuç: $y' = \mathbf{\frac{(x+1)^4 \sqrt{2x-3}}{(x^2+5)^3} \left(\frac{4}{x+1} + \frac{1}{2x-3} - \frac{6x}{x^2+5}\right)}$.

**B)** $y = (\sin x)^x$ ($\sin x > 0$):
1. $\ln y = x\ln(\sin x) \implies \frac{y'}{y} = 1\cdot\ln(\sin x) + x\cdot\frac{\cos x}{\sin x} = \ln(\sin x) + x\cot x$.
2. Sonuç: $y' = \mathbf{(\sin x)^x \big(\ln(\sin x) + x\cot x\big)}$.

### Örnek 4 (Hiperbolik Türevler ve Özdeşlik İspatı)
**A)** $\frac{d}{dx}\big[\cosh(3x^2)\big] = 6x\sinh(3x^2)$.

**B)** $\frac{d}{dx}\big[\ln(\cosh x)\big] = \frac{(\cosh x)'}{\cosh x} = \frac{\sinh x}{\cosh x} = \mathbf{\tanh x}$. Ayrıca $\cosh^2 x - \sinh^2 x = \frac{(e^x+e^{-x})^2 - (e^x-e^{-x})^2}{4} = \frac{4}{4} = \mathbf{1}$.

**C)** $\frac{d}{dx}\big[\operatorname{arsinh}(2x)\big] = \mathbf{\frac{2}{\sqrt{4x^2 + 1}}}$.

## 4. Karşılaştırma Tablosu ve Uygulama

### Aşkın Fonksiyonların Ana Türev Referans Tablosu ($u = u(x)$)

| Aile | Fonksiyon $f(u)$ | Türev $f'(u) \cdot u'$ | Dikkat Edilecek Şart |
| :--- | :--- | :--- | :--- |
| **Trigonometrik** | $\sin u$, $\cos u$ | $u'\cos u$, $\;-u'\sin u$ | "c" ile başlayanlar eksidir |
| **Trigonometrik** | $\tan u$, $\cot u$ | $u'\sec^2 u$, $\;-u'\csc^2 u$ | $\cos u \ne 0$, $\;\sin u \ne 0$ |
| **Trigonometrik** | $\sec u$, $\csc u$ | $u'\sec u\tan u$, $\;-u'\csc u\cot u$ | İkiz terim yapısı |
| **Ters Trig.** | $\arcsin u$, $\arccos u$ | $\frac{u'}{\sqrt{1-u^2}}$, $\;-\frac{u'}{\sqrt{1-u^2}}$ | $\lvert u \rvert < 1$ |
| **Ters Trig.** | $\arctan u$, $\operatorname{arccot} u$ | $\frac{u'}{1+u^2}$, $\;-\frac{u'}{1+u^2}$ | Tüm $u \in \mathbb{R}$ için tanımlı |
| **Üstel** | $e^u$, $a^u$ | $u'e^u$, $\;u'a^u \ln a$ | $a > 0,\; a \ne 1$; $a^u$'da $\ln a$ var |
| **Logaritmik** | $\ln \lvert u \rvert$, $\log_a \lvert u \rvert$ | $\frac{u'}{u}$, $\;\frac{u'}{u\ln a}$ | $u \ne 0$; paydada $\ln a$ |
| **Hiperbolik** | $\sinh u$, $\cosh u$ | $u'\cosh u$, $\;+u'\sinh u$ | $\cosh$ türevinde **eksi yoktur** |
| **Hiperbolik** | $\tanh u$, $\coth u$ | $u'\operatorname{sech}^2 u$, $\;-u'\operatorname{csch}^2 u$ | $\operatorname{sech}, \operatorname{csch}, \coth$ eksidir |
| **Hiperbolik** | $\operatorname{sech} u$, $\operatorname{csch} u$ | $-u'\operatorname{sech} u\tanh u$, $\;-u'\operatorname{csch} u\coth u$ | Her ikisi de eksidir |
| **Ters Hiperbolik** | $\operatorname{arsinh} u$, $\operatorname{arcosh} u$, $\operatorname{artanh} u$ | $\frac{u'}{\sqrt{u^2+1}}$, $\;\frac{u'}{\sqrt{u^2-1}}$, $\;\frac{u'}{1-u^2}$ | Sırasıyla $u \in \mathbb{R}$, $u > 1$, $\lvert u \rvert < 1$ |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: $(\cosh x)' = -\sinh x$ Yazmak.** $(\cos x)' = -\sin x$ refleksiyle $\cosh$ türevine eksi koymak yanlıştır; doğrusu $(\cosh x)' = \mathbf{+\sinh x}$'tir.

> **Hata 2: $(a^x)'$ ve $(\log_a x)'$ İçin $\ln a$'yı Unutmak.** $(2^x)' = 2^x\ln 2$ ve $(\log_{10} x)' = \frac{1}{x\ln 10}$ kurallarındaki $\ln a$ çarpanı yalnızca $a = e$ iken $1$ olur.

> **Sınav İpucu:** Bileşkelerde iç türev çarpanı $u'$ asla unutulmamalıdır; örneğin $(e^{x^2})' = 2xe^{x^2}$ ve $(\arctan(3x))' = \frac{3}{1 + 9x^2}$ işlemlerinde $u'$ çarpanını her adımda kontrol edin.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $f(x) = \arccos(e^{-x})$ ($x > 0$) fonksiyonunun türevini bulunuz.
2. $y = x^{\arctan x}$ ($x > 0$) fonksiyonunun türevini logaritmik türev yöntemiyle hesaplayınız.
3. $g(x) = \sinh(\ln x) + \log_2(3x + 1)$ ($x > 0$) fonksiyonunun türevini bulunuz.

**Kısa Cevap Anahtarı:**
1. $u = e^{-x},\; u' = -e^{-x} \implies f'(x) = \mathbf{\frac{e^{-x}}{\sqrt{1 - e^{-2x}}}}$.
2. $\ln y = \arctan x \cdot \ln x \implies y' = \mathbf{x^{\arctan x}\left(\frac{\ln x}{1+x^2} + \frac{\arctan x}{x}\right)}$.
3. $g'(x) = \mathbf{\frac{\cosh(\ln x)}{x} + \frac{3}{(3x + 1)\ln 2}}$.`,
  },
  {
    id: "tbmat111-t2",
    courseId: "tbmat111",
    order: 4,
    title: "Türev Kuralları, Ortalama Değer Teoremi ve Optimizasyon",
    summary:
      "Zincir kuralı, kapalı ve logaritmik türev, Rolle ve Lagrange Ortalama Değer Teoremleri, kritik noktalar, konkavlık ve mühendislik optimizasyonu.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Türev", "Ortalama Değer Teoremi", "Ekstremum", "Optimizasyon"],
    sources: [
      {
        id: "s-mat111-3",
        title: "Thomas' Calculus (Ch. 3 & 4)",
        author: "Hass, Heil & Weir",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\frac{d}{dx}[f(g(x))] = f'(g(x)) \cdot g'(x)`,
      String.raw`f'(c) = \frac{f(b) - f(a)}{b - a} \quad (\text{Ortalama Değer Teoremi})`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Limit statik bir yaklaşımı ölçerken, **türev** değişimin anlık hızını ve bir eğrinin belirli bir noktadaki en iyi doğrusal yakınsamasını (teğet doğrusunu) verir. Bilgisayar mühendisliğinde yapay zeka modellerini eğiten **Gradyan İnişi (Gradient Descent)** algoritması, hata fonksiyonunun türevini alarak minimum hataya doğru adım atar; sayısal yöntemlerdeki **Newton-Raphson** kök bulma algoritması teğet doğrularını kullanarak kuadratik hızla çözüme yaklaşır; sistem mühendisliğinde ise sınırlı bütçe veya bellek altında verimi maksimize eden tüm problemler birer **optimizasyon** problemidir.

**Ortalama Değer Teoremi (ODT)** ise günlük hayattaki otoyol hız radarı mantığının matematiksel ispatıdır: İki gişe arasındaki 120 km'lik yolu 1 saatte geçtiyseniz ortalama hızınız 120 km/sa'tir ve yolculuğun en az bir anında aracınızın hız göstergesi tam olarak 120 km/sa'i göstermek zorundadır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Türev Tanımı, Zincir, Kapalı ve Logaritmik Türev
$f$ fonksiyonunun $x$ noktasındaki türevi:

$$f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}$$

$f$ bir noktada türevlenebilir ise o noktada **kesinlikle süreklidir**; ancak tersi doğru değildir (örneğin $f(x) = |x|$ fonksiyonu $x=0$'da süreklidir ama keskin köşe nedeniyle türevsizdir).

- **Zincir Kuralı:** İç içe fonksiyonlarda dıştan içe türev çarpımı: $\frac{d}{dx}[f(g(x))] = f'(g(x)) \cdot g'(x)$.
- **Kapalı (Implicit) Türev:** $y$'yi yalnız bırakmanın zor veya imkansız olduğu $F(x, y) = 0$ eğrilerinde $y = y(x)$ kabul edilerek tüm denklemin $x$'e göre türevi alınır; $y$ içeren her terimde Zincir Kuralı gereği $\frac{dy}{dx}$ çarpanı gelir.
- **Logaritmik Türev:** Hem tabanı hem üssü $x$'e bağlı olan $y = f(x)^{g(x)}$ ($f(x) > 0$) ifadelerinde önce $\ln y = g(x)\ln f(x)$ yazılıp kapalı türev alınır:
  $$\frac{y'}{y} = g'(x)\ln f(x) + g(x)\frac{f'(x)}{f(x)} \implies y' = f(x)^{g(x)}\left[g'(x)\ln f(x) + g(x)\frac{f'(x)}{f(x)}\right]$$

### Rolle ve Lagrange Ortalama Değer Teoremi (ODT)
- **Rolle Teoremi:** $f$, $[a, b]$'de sürekli, $(a, b)$'de türevlenebilir ve $f(a) = f(b)$ ise, en az bir $c \in (a, b)$ için $f'(c) = 0$'dır. (İki kök arasında mutlaka bir yatay teğet bulunur.)
- **Lagrange ODT:** $f$, $[a, b]$'de sürekli ve $(a, b)$'de türevlenebilir ise, en az bir $c \in (a, b)$ için anlık eğim kirişin ortalama eğimine eşittir:
  $$f'(c) = \frac{f(b) - f(a)}{b - a}$$

### Ekstremum, Konkavlık ve İkinci Türev Testi
- **Kritik Nokta:** Tanım kümesinde $f'(c) = 0$ veya $f'(c)$ tanımsız olan $c$ noktasıdır (Fermat Teoremi gereği iç yerel ekstremumlar yalnızca kritik noktalarda oluşabilir).
- **Birinci Türev Testi:** $c$'nin solundan sağına geçerken $f'$ işareti $+$'dan $-$'ye dönüyorsa **yerel maksimum**, $-$'den $+$'ya dönüyorsa **yerel minimum** vardır.
- **Konkavlık ve İkinci Türev Testi:** $f''(x) > 0$ olan aralıkta grafik **yukarı konkav (konveks)**, $f''(x) < 0$ iken **aşağı konkavdır**. $f'(c) = 0$ iken $f''(c) > 0 \implies$ yerel minimum; $f''(c) < 0 \implies$ yerel maksimumdur ($f''(c) = 0$ ise test sonuçsuzdur). Sürekli eğride $f''$ işaret değiştiriyorsa o noktaya **büküm (inflection) noktası** denir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel — Kapalı Türev): Descartes Yaprağı Teğeti
$x^3 + y^3 = 6xy$ eğrisinin $(3, 3)$ noktasındaki teğet doğrusunun denklemini bulalım:
1. Nokta eğri üzerinde mi kontrol edelim: $3^3 + 3^3 = 54 = 6(3)(3)$, evet.
2. Tüm denklemin $x$'e göre türevini alalım ($6xy$ için çarpım kuralına dikkat):
   $$3x^2 + 3y^2 \frac{dy}{dx} = 6y + 6x \frac{dy}{dx}$$
3. $\frac{dy}{dx}$ terimlerini sol tarafta toplayalım:
   $$(3y^2 - 6x)\frac{dy}{dx} = 6y - 3x^2 \implies \frac{dy}{dx} = \frac{2y - x^2}{y^2 - 2x}$$
4. $(3, 3)$ noktasındaki eğim: $m = \frac{2(3) - 3^2}{3^2 - 2(3)} = \frac{-3}{3} = -1$.
5. Teğet doğrusu: $y - 3 = -1(x - 3) \implies \mathbf{y = 6 - x}$.

### Örnek 2 (Logaritmik Türev): $y = x^{\sin x}$ ($x > 0$)
1. İki tarafın doğal logaritmasını alalım: $\ln y = \sin x \cdot \ln x$.
2. $x$'e göre türev (sol tarafta $\frac{1}{y} y'$, sağda çarpım kuralı):
   $$\frac{y'}{y} = \cos x \cdot \ln x + \sin x \cdot \frac{1}{x}$$
3. İki tarafı $y = x^{\sin x}$ ile çarpalım:
   $$y' = x^{\sin x}\left(\cos x \ln x + \frac{\sin x}{x}\right)$$

### Örnek 3 (Rolle & Ara Değer Teoremi): Kök Tekliği İspatı
*"$f(x) = x^5 + 3x + 1 = 0$ denkleminin tam olarak 1 reel kökü olduğunu kanıtlayınız."*
1. **Varlık (Ara Değer Teoremi):** $f$ polinom olduğundan her yerde süreklidir. $f(-1) = -1 - 3 + 1 = -3 < 0$ ve $f(0) = 1 > 0$. İşaret değiştiği için $(-1, 0)$ aralığında en az 1 reel kök vardır.
2. **Teklik (Rolle Teoremi ile Çelişki):** Varsayalım ki $a < b$ olmak üzere iki farklı reel kök olsun: $f(a) = f(b) = 0$. Rolle Teoremi gereği $(a, b)$ içinde en az bir $c$ için $f'(c) = 0$ olmalıdır.
3. Oysa türev alırsak $f'(x) = 5x^4 + 3 \ge 3 > 0$ olup hiçbir reel $c$ için sıfır olamaz! Bu çelişki ikinci bir kökün var olamayacağını kanıtlar. Dolayısıyla **tam 1 reel kök** vardır. $\blacksquare$

### Örnek 4 (İleri / Sınav Tipi — Mühendislik Optimizasyonu)
$3200\text{ m}^2$ alana sahip dikdörtgen bir veri merkezi soğutma kanalı mevcut bir duvara yaslı inşa edilecektir; diğer 3 kenarı yalıtım paneliyle çevrilecektir. Toplam panel uzunluğunu en aza indiren kenar boyutlarını bulalım:
1. **Modelleme ve Kısıt:** Duvara dik kenar $x$, paralel kenar $y$ olsun ($x, y > 0$). Alan kısıtı:
   $$x \cdot y = 3200 \implies y = \frac{3200}{x}$$
2. **Amaç Fonksiyonu:** Toplam panel uzunluğu $L(x) = 2x + y$ (iki yan duvar + bir ön duvar):
   $$L(x) = 2x + \frac{3200}{x}, \qquad x \in (0, \infty)$$
3. **Kritik Nokta:**
   $$L'(x) = 2 - \frac{3200}{x^2} = 0 \implies x^2 = 1600 \implies x = 40\text{ m} \quad (x > 0)$$
4. **Global Minimum Doğrulaması:** $L''(x) = \frac{6400}{x^3} > 0$ tüm $(0, \infty)$ tanım aralığında pozitif (daima yukarı konkav) olduğu için $x = 40\text{ m}$ tek global minimumdur. Buna karşılık $y = \frac{3200}{40} = 80\text{ m}$ ve minimum toplam panel uzunluğu $L_{\min} = 2(40) + 80 = \mathbf{160\text{ m}}$ bulunur.

## 4. Karşılaştırma Tablosu ve Uygulama

### Türev İşaret Tablosu Yorumlama Rehberi

| $f'(x)$ İşareti | $f''(x)$ İşareti | Eğri Davranışı | Örnek Nokta / Anlam |
| :--- | :--- | :--- | :--- |
| $f'(x) > 0$ | $f''(x) > 0$ | Artan ve yukarı konkav | Hızlanarak artan maliyet (ör. $x^2$, $x>0$) |
| $f'(x) > 0$ | $f''(x) < 0$ | Artan ve aşağı konkav | Azalan verim yasası (ör. $\ln x$) |
| $f'(c) = 0$ | $f''(c) > 0$ | Yatay teğet, yukarı konkav | **Yerel Minimum** |
| $f'(c) = 0$ | $f''(c) < 0$ | Yatay teğet, aşağı konkav | **Yerel Maksimum** |
| Herhangi | $f''$ işaret değiştirir | Konkavlık yön değiştirir | **Büküm (Inflection) Noktası** |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: $x^x$ İfadesine Kuvvet Kuralı Uygulamak.** $(x^x)' = x \cdot x^{x-1} = x^x$ yazmak büyük bir hatadır; kuvvet kuralı yalnızca üs sabitken ($x^n$) geçerlidir, üstel kuralı ise taban sabitken ($a^x$). İkisi de değişkense mutlaka logaritmik türev veya $e^{x\ln x}$ dönüşümü kullanın: $(x^x)' = x^x(\ln x + 1)$.

> **Hata 2: $f''(c) = 0$ Gördüğünüz Her Noktayı Büküm Noktası İlan Etmek.** $f(x) = x^4$ için $f''(0) = 12(0)^2 = 0$'dır; ancak $f''(x)$ sıfırın solunda da sağında da pozitif olduğu için $x = 0$ bir büküm noktası değil, **global minimumdur**. Büküm noktası için $f''$ **işaret değiştirmelidir**.

> **Sınav İpucu:** Kapalı aralıkta $[a, b]$ mutlak maksimum/minimum sorulduğunda yalnızca $f'(c) = 0$ noktalarına bakıp bırakmayın; türevsiz kritik noktaları ve **uç noktaları ($f(a)$ ve $f(b)$)** mutlaka kıyaslayın!

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $y = (x^2 + 1)^{\cos x}$ fonksiyonunun türevini logaritmik türevle bulunuz.
2. $f(x) = x^3 - 3x$ fonksiyonunun $[0, 2]$ aralığında Lagrange Ortalama Değer Teoremi'ni sağlayan $c$ değerini hesaplayınız.
3. Çevresi sabit $40\text{ cm}$ olan bir dikdörtgenin alanını maksimize eden kenar uzunlukları nedir?

**Kısa Cevap Anahtarı:**
1. $y' = (x^2+1)^{\cos x}\left(-\sin x \ln(x^2+1) + \frac{2x\cos x}{x^2+1}\right)$.
2. $\frac{f(2)-f(0)}{2-0} = \frac{2 - 0}{2} = 1$. $f'(c) = 3c^2 - 3 = 1 \implies c^2 = \frac{4}{3} \implies c = \mathbf{\frac{2}{\sqrt{3}}} \in (0, 2)$.
3. $2(x+y)=40 \implies y=20-x$, $A(x)=x(20-x) \implies A'(x)=20-2x=0 \implies \mathbf{x=10,\; y=10}$ (kare).`,
  },
  {
    id: "tbmat111-t3",
    courseId: "tbmat111",
    order: 5,
    title: "İntegral Teknikleri: Değişken Değiştirme, Kısmi İntegrasyon ve Basit Kesirler",
    summary:
      "Çarpım türevinden kısmi integrasyon çıkarımı, L-İ-P-Ü-T kuralı, Tablo (DI) yöntemi, döngüsel kısmi integrasyon, belirli integralde sınır dönüşümü ve basit kesirlere ayırma.",
    estimatedMinutes: 60,
    difficulty: "orta",
    tags: ["Kısmi İntegrasyon", "İntegral", "LİPÜT", "Basit Kesirler", "DI Tablosu"],
    sources: [
      {
        id: "s-mat111-4",
        title: "Thomas' Calculus (Ch. 5 & 8: Techniques of Integration)",
        author: "Joel Hass, Christopher Heil & Maurice Weir",
        category: "ders-kitabi",
      },
      {
        id: "s-mat111-5",
        title: "MIT 18.01 Integration by Parts & Partial Fractions",
        author: "MIT OpenCourseWare",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`\int u\,dv = u v - \int v\,du`,
      String.raw`\int_a^b u\,dv = \Big[uv\Big]_a^b - \int_a^b v\,du`,
      String.raw`\int f(g(x))\,g'(x)\,dx = \int f(u)\,du`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Türev almak mekanik bir süreçtir: Çarpım, bölüm ve zincir kurallarını uygulayarak her temel fonksiyonun türevini doğrudan yazabilirsiniz. İntegral almak ise bunun tersine mühendisliği gibidir ve evrensel bir "çarpım/bölüm integrali formülü" yoktur. Bir ağ arayüzünden saniyede geçen veri hızı $R(t)$ biliniyorken $[a, b]$ aralığında aktarılan toplam veriyi bulmak ($\int_a^b R(t)\,dt$), bir olasılık yoğunluk fonksiyonunun beklenen değerini hesaplamak ($\int x f(x)\,dx$) veya sinyal işlemede Fourier/Laplace katsayılarını çıkarmak ($\int f(t)e^{-st}\,dt$) hep karmaşık çarpım integralleri üretir.

Bu nedenle bilgisayar mühendisliğinde karşımıza çıkan üç ana integral tekniği, türev kurallarını sistematik olarak geri sarar:
- **Değişken Değiştirme ($u$-Substitution):** Zincir kuralını geri sarar.
- **Kısmi İntegrasyon (Integration by Parts):** Çarpım türevi kuralını geri sarar.
- **Basit Kesirlere Ayırma (Partial Fractions):** Karmaşık rasyonel ifadeleri doğrudan $\ln$ ve $\arctan$ veren atomik kesirlere parçalar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Değişken Değiştirme ($u$-Substitution)
İntegralin içinde bir $u = g(x)$ bileşeninin ve yanında tam türevi olan $du = g'(x)\,dx$ çarpanının yakalanması esasına dayanır:

$$\int f(g(x))\,g'(x)\,dx = \int f(u)\,du, \qquad \int_a^b f(g(x))\,g'(x)\,dx = \int_{g(a)}^{g(b)} f(u)\,du$$

Belirli integrallerde sınırları da $u$ cinsinden dönüştürmek, işlem sonunda $x$'e geri dönme zahmetini ve hata riskini ortadan kaldırır.

### Kısmi İntegrasyon Formülünün Çıkarımı
Türevin çarpım kuralından başlayalım:

$$\frac{d}{dx}[u(x)v(x)] = u'(x)v(x) + u(x)v'(x)$$

Her iki tarafın $x$'e göre integrali alınıp $u(x)v'(x)\,dx = u\,dv$ ve $u'(x)v(x)\,dx = v\,du$ yazıldığında **Kısmi İntegrasyon Formülü** elde edilir:

$$\int u\,dv = u\,v - \int v\,du, \qquad \int_a^b u\,dv = \Big[u(x)v(x)\Big]_a^b - \int_a^b v\,du$$

Buradaki temel strateji, $\int v\,du$ integralinin başlangıçtaki $\int u\,dv$ integralinden **daha basit** olmasını sağlamaktır. Bunun için **L – İ – P – Ü – T** kuralı kullanılır: Soldan sağa ilk gelen ifade türevi alınacak **$u$**, diğeri integrali alınacak **$dv$** seçilir:
1. **L**ogaritmik ($\ln x, \log_2 x$) $\to$ türevi $1/x$ rasyoneldir, logaritmadan kurtuluruz.
2. **İ**nverse (Ters) Trigonometrik ($\arctan x, \arcsin x$) $\to$ türevi $\frac{1}{1+x^2}$ cebirseldir.
3. **P**olinom ($x, x^2, 3x^3-1$) $\to$ ardışık türevlerle derecesi sıfıra iner.
4. **Ü**stel ($e^x, e^{-2x}, 2^x$) $\to$ integrali kolaydır.
5. **T**rigonometrik ($\sin x, \cos 3x$) $\to$ integrali döngüsel ve kolaydır.

### Basit Kesirlere Ayırma (Partial Fractions)
$\frac{P(x)}{Q(x)}$ rasyonel kesrinde eğer $\deg(P) \ge \deg(Q)$ ise **önce mutlaka polinom bölmesi** yapılarak kesir $B(x) + \frac{R(x)}{Q(x)}$ ($\deg(R) < \deg(Q)$) biçimine getirilir. Ardından $Q(x)$ çarpanlarına ayrılır:
- Her $(x - r)^k$ tekrarlı doğrusal çarpanı için $k$ adet terim: $\frac{A_1}{x-r} + \frac{A_2}{(x-r)^2} + \dots + \frac{A_k}{(x-r)^k}$.
- Her indirgenemez ($\Delta < 0$) kuadratik $(ax^2 + bx + c)$ çarpanı için payı birinci dereceden terim: $\frac{Bx + C}{ax^2 + bx + c}$.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel — Sınır Dönüşümlü Değişken Değiştirme)
$\int_0^1 x \sqrt{1 + 3x^2}\,dx$ belirli integralini çözelim:
1. İç fonksiyonu seçelim: $u = 1 + 3x^2 \implies du = 6x\,dx \implies x\,dx = \frac{du}{6}$.
2. Sınırları $u$'ya çevirelim: $x = 0 \implies u = 1 + 0 = 1$; $x = 1 \implies u = 1 + 3 = 4$.
3. İntegrali $u$ ile yazıp çözelim:
   $$\int_1^4 u^{1/2}\,\frac{du}{6} = \frac{1}{6}\left[\frac{2}{3}u^{3/2}\right]_1^4 = \frac{1}{9}\left(4^{3/2} - 1^{3/2}\right) = \frac{1}{9}(8 - 1) = \mathbf{\frac{7}{9}}$$

### Örnek 2 (Klasik Kısmi İntegrasyon ve Gizli $dv = 1\,dx$ Tekniği)
**A) Polinom $\times$ Üstel:** $\int x e^{3x}\,dx$
- L-İ-P-Ü-T sırasına göre **P**olinom ($x$) $\to u$, **Ü**stel ($e^{3x}\,dx$) $\to dv$:
  - $u = x \implies du = dx$
  - $dv = e^{3x}\,dx \implies v = \frac{1}{3}e^{3x}$
- Formülde yerine koyalım:
  $$\int x e^{3x}\,dx = \frac{1}{3}x e^{3x} - \int \frac{1}{3}e^{3x}\,dx = \mathbf{\frac{1}{3}x e^{3x} - \frac{1}{9}e^{3x} + C}$$

**B) Gizli $dv = 1\,dx$ Tekniği ($\int \ln x\,dx$ ve $\int \arctan x\,dx$):**
Tek çarpan var gibi görünse de **L** ve **İ** fonksiyonları $u$ seçilir, $dv = 1\,dx$ alınır:
- $\int \ln x\,dx$: $u = \ln x \implies du = \frac{1}{x}\,dx$ ve $dv = dx \implies v = x$:
  $$\int \ln x\,dx = x\ln x - \int x \cdot \frac{1}{x}\,dx = \mathbf{x\ln x - x + C}$$
- $\int \arctan x\,dx$: $u = \arctan x \implies du = \frac{dx}{1+x^2}$ ve $dv = dx \implies v = x$:
  $$\int \arctan x\,dx = x\arctan x - \int \frac{x}{1+x^2}\,dx = \mathbf{x\arctan x - \frac{1}{2}\ln(1+x^2) + C}$$

### Örnek 3 (Tablo / DI Yöntemi — Yüksek Dereceli Polinomlar)
$\int x^3 e^{2x}\,dx$ integralini formülü 3 kez tekrarlamak yerine **İşaretli Türev–İntegral (DI) Tablosu** ile çözelim ($u=x^3$ sıfıra inene kadar türev, $dv=e^{2x}$ sürekli integral):

| İşaret | $u$ (Türev Al) | $dv$ (İntegral Al) | Çapraz Çarpım Terimi |
| :---: | :---: | :---: | :--- |
| $+$ | $x^3$ | $e^{2x}$ | — |
| $-$ | $3x^2$ | $\frac{1}{2}e^{2x}$ | $+ x^3 \cdot \frac{1}{2}e^{2x}$ |
| $+$ | $6x$ | $\frac{1}{4}e^{2x}$ | $- 3x^2 \cdot \frac{1}{4}e^{2x}$ |
| $-$ | $6$ | $\frac{1}{8}e^{2x}$ | $+ 6x \cdot \frac{1}{8}e^{2x}$ |
| $+$ | $0$ | $\frac{1}{16}e^{2x}$ | $- 6 \cdot \frac{1}{16}e^{2x}$ |

Çapraz terimleri toplayıp sadeleştirirsek:
$$\int x^3 e^{2x}\,dx = e^{2x}\left(\frac{1}{2}x^3 - \frac{3}{4}x^2 + \frac{3}{4}x - \frac{3}{8}\right) + C$$

### Örnek 4 (İleri / Sınav Tipi — Döngüsel Kısmi İntegrasyon): $I = \int e^x \cos x\,dx$
Ne $e^x$ ne $\cos x$ türevle sıfırlanır. İki kez kısmi integrasyon yapıp sağdaki $I$ integralini denklemin soluna taşıyacağız:
1. **İlk adım:** $u = e^x \implies du = e^x\,dx$; $dv = \cos x\,dx \implies v = \sin x$:
   $$I = e^x \sin x - \int e^x \sin x\,dx$$
2. **İkinci adım** (aynı tutarlı sırayla $u = e^x$, $dv = \sin x\,dx \implies v = -\cos x$):
   $$\int e^x \sin x\,dx = -e^x \cos x - \int (-e^x \cos x)\,dx = -e^x \cos x + I$$
3. **Yerine koyup $I$'yı çözelim:**
   $$I = e^x \sin x - \big(-e^x \cos x + I\big) = e^x(\sin x + \cos x) - I \implies 2I = e^x(\sin x + \cos x)$$
   $$I = \mathbf{\frac{e^x(\sin x + \cos x)}{2} + C}$$

### Örnek 5 (Basit Kesirlere Ayırma — Farklı ve Tekrarlı Kökler)
**A) Farklı Doğrusal Kökler:** $\int \frac{5x - 1}{x^2 - x - 2}\,dx = \int \frac{5x - 1}{(x - 2)(x + 1)}\,dx$
1. $\frac{5x - 1}{(x-2)(x+1)} = \frac{A}{x-2} + \frac{B}{x+1} \implies 5x - 1 = A(x+1) + B(x-2)$.
2. Kökleri yerine koyalım (Heaviside örtme yöntemi):
   - $x = 2 \implies 9 = 3A \implies A = 3$.
   - $x = -1 \implies -6 = -3B \implies B = 2$.
3. İntegral: $\int \left(\frac{3}{x-2} + \frac{2}{x+1}\right)dx = \mathbf{3\ln|x-2| + 2\ln|x+1| + C}$.

**B) Tekrarlı Doğrusal Kök:** $\int \frac{x^2 + 1}{x(x - 1)^2}\,dx$:
- Ayrıştırma: $\frac{x^2+1}{x(x-1)^2} = \frac{A}{x} + \frac{B}{x-1} + \frac{C}{(x-1)^2} \implies x^2+1 = A(x-1)^2 + Bx(x-1) + Cx$.
- $x=0 \implies 1 = A$; $x=1 \implies 2 = C$; $x^2$ katsayıları: $1 = A + B \implies B = 0$.
- Sonuç: $\int \left(\frac{1}{x} + \frac{2}{(x-1)^2}\right)dx = \mathbf{\ln|x| - \frac{2}{x-1} + C}$.

## 4. Karşılaştırma Tablosu ve Uygulama

### İntegral Tekniği Seçim Matrisi

| İntegrand Yapısı | Tercih Edilecek Teknik | Kritik İlk Adım |
| :--- | :--- | :--- |
| İç fonksiyon + türevi yan yana ($f(g(x))g'(x)$) | Değişken Değiştirme ($u$-sub) | $u = g(x)$ seç ve belirli integralde sınırları güncelle |
| $\ln x$, $\arctan x$, $P(x)e^{ax}$, $P(x)\sin(bx)$ | Kısmi İntegrasyon (L-İ-P-Ü-T) | Derece $\ge 2$ ise DI Tablosu kur |
| $e^{ax}\cos(bx)$, $\sec^3 x$ | Döngüsel Kısmi İntegrasyon | İki adımda da $u$ ve $dv$ tipini sabit tut, $I$'yı sola al |
| Rasyonel kesir $\frac{P(x)}{Q(x)}$ | Basit Kesirlere Ayırma | $\deg(P) \ge \deg(Q)$ ise **önce polinom bölmesi** yap |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: Döngüsel Kısmi İntegrasyonda Sıra Değiştirmek.** $\int e^x \cos x\,dx$ çözerken ilk adımda $u = e^x$, ikinci adımda $u = \sin x$ seçerseniz bir önceki adımı geri almış olursunuz ve $I = I$ özdeşliğine düşersiniz! İkinci adımda da $u$ olarak mutlaka aynı aileden (üstel) ifadeyi seçin.

> **Hata 2: Tekrarlı Köklerde Ara Kuvveti Atlamak.** Paydada $(x-1)^3$ varken yalnızca $\frac{A}{(x-1)^3}$ yazmak yanlıştır; $\frac{A}{x-1} + \frac{B}{(x-1)^2} + \frac{C}{(x-1)^3}$ biçiminde $1$'den $k$'ye kadar tüm kuvvetler yer almalıdır.

> **Sınav İpucu:** L-İ-P-Ü-T her zaman katı bir dogmaya dönüşmemelidir; örneğin $\int x^3 e^{x^2}\,dx$ integralinde $e^{x^2}$'nin integrali temel fonksiyonla alınamadığından $u = x^2,\; dv = x e^{x^2}\,dx$ seçilir (veya $t = x^2$ değişken değiştirmesiyle $\frac{1}{2}\int t e^t\,dt$'ye indirgenir!).

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $\int x^2 \cos x\,dx$ integralini DI Tablosu (veya kısmi integrasyon) ile çözünüz.
2. $\int_0^{\pi/4} \tan x \sec^2 x\,dx$ belirli integralini sınır dönüşümüyle hesaplayınız.
3. $\int \frac{x^2 + 2}{x - 1}\,dx$ rasyonel integralini çözmeden önce hangi ilk adım atılmalıdır? Sonucu bulunuz.

**Kısa Cevap Anahtarı:**
1. DI tablosuyla: $x^2 \sin x + 2x \cos x - 2\sin x + C$.
2. $u = \tan x \implies du = \sec^2 x\,dx$, sınırlar $0 \to 1$: $\int_0^1 u\,du = \mathbf{\frac{1}{2}}$.
3. Payın derecesi ($2$) paydadan ($1$) büyük olduğu için önce polinom bölmesi: $\frac{x^2+2}{x-1} = x + 1 + \frac{3}{x-1} \implies \mathbf{\frac{x^2}{2} + x + 3\ln|x-1| + C}$.`,
  },
];
