import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const TBFIZ111_TOPICS: Topic[] = [
  {
    id: "tbfiz111-t1",
    courseId: "tbfiz111",
    order: 1,
    title: "Vektör Cebiri, Kinematik ve Newton'ın Hareket Yasaları",
    summary:
      "Birim vektörler, sabit ivmeli hareket, eğik atış yörüngesi, serbest cisim diyagramları ve statik/kinetik sürtünme.",
    estimatedMinutes: 45,
    difficulty: "kolay",
    tags: ["Kinematik", "Vektörler", "Newton Yasaları", "Fizik I"],
    sources: [
      {
        id: "s-fiz111-1",
        title: "Physics for Scientists and Engineers (Ch. 2–5)",
        author: "Raymond A. Serway & John W. Jewett",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\vec{F}_{\text{net}} = m\vec{a} = \frac{d\vec{p}}{dt}`,
      String.raw`x(t) = x_0 + v_{0x}t + \frac{1}{2}a_x t^2`,
      String.raw`f_s \le \mu_s N, \qquad f_k = \mu_k N`,
    ],
    contentMarkdown: md`## 1. Vektörler ve İki Boyutta Hareket

Fiziksel büyüklükler skaler ve vektörel olarak ikiye ayrılır. Konum vektörü $\vec{r}(t) = x(t)\hat{i} + y(t)\hat{j}$ üzerinden anlık hız ve ivme türevle tanımlanır:

$$\vec{v}(t) = \frac{d\vec{r}}{dt}, \qquad \vec{a}(t) = \frac{d\vec{v}}{dt}$$

Eğik atış hareketinde yatay ($a_x = 0$) ve düşey ($a_y = -g$) eksenler birbirinden bağımsızdır. Menzil ve maksimum yükseklik başlangıç hız bileşenleri $v_{0x} = v_0\cos\theta$, $v_{0y} = v_0\sin\theta$ ile hesaplanır.

## 2. Newton Yasaları ve Serbest Cisim Diyagramı

1. **Eylemsizlik:** $\sum \vec{F} = 0$ ise cisim durumunu korur.
2. **Dinamik Temel Yasası:** $\sum \vec{F} = m\vec{a}$.
3. **Etki-Tepki:** $\vec{F}_{AB} = -\vec{F}_{BA}$.

Eğik düzlem ve makaralı sistemlerde tüm kuvvetleri eksenlere ayırarak sürtünme sınırını ($f_s \le \mu_s N$) kontrol etmek kritik adımdır.`,
  },
  {
    id: "tbfiz111-t2",
    courseId: "tbfiz111",
    order: 2,
    title: "İş, Kinetik/Potansiyel Enerji ve Çizgisel Momentum",
    summary:
      "Değişken kuvvetin yaptığı iş, mekanik enerjinin korunumu, itme (impulse) ve esnek/esnek olmayan çarpışmalar.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["İş-Enerji", "Momentum", "Çarpışmalar", "Fizik I"],
    sources: [
      {
        id: "s-fiz111-2",
        title: "MIT 8.01SC Classical Mechanics — Energy & Momentum",
        author: "MIT OpenCourseWare",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`W = \int_{\vec{r}_1}^{\vec{r}_2} \vec{F} \cdot d\vec{r} = \Delta K`,
      String.raw`E_i + W_{\text{dış/sürt}} = E_f`,
      String.raw`\vec{J} = \int_{t_1}^{t_2} \vec{F}\,dt = \Delta \vec{p}`,
    ],
    contentMarkdown: md`## 1. İş-Enerji Teoremi ve Korunum

Bir kuvvetin yaptığı iş kinetik enerjideki değişime eşittir ($W_{\text{net}} = \frac{1}{2}mv_f^2 - \frac{1}{2}mv_i^2$). Yalnızca korunumlu kuvvetlerin (yerçekimi, yay kuvveti $F_s = -kx$) iş yaptığı sistemlerde toplam mekanik enerji korunur:

$$K_i + U_i = K_f + U_f, \qquad U_g = mgh, \quad U_s = \frac{1}{2}kx^2$$

## 2. Çarpışmalar ve Momentum Korunumu

Dış net kuvvet sıfır olduğunda toplam çizgisel momentum $\vec{P} = \sum m_i \vec{v}_i$ korunur. Tam esnek çarpışmada hem momentum hem de kinetik enerji korunurken, tam esnek olmayan çarpışmada cisimler kenetlenir ve yalnızca momentum korunur.`,
  },
  {
    id: "tbfiz111-t3",
    courseId: "tbfiz111",
    order: 3,
    title: "Katı Cisimlerin Dönme Dinamiği ve Açısal Momentum",
    summary:
      "Eylemsizlik momenti, paralel eksen teoremi, tork, yuvarlanma hareketi ve açısal momentumun korunumu.",
    estimatedMinutes: 50,
    difficulty: "zor",
    tags: ["Dönme Dinamiği", "Tork", "Açısal Momentum", "Fizik I"],
    sources: [
      {
        id: "s-fiz111-3",
        title: "Physics for Scientists and Engineers (Ch. 10–11)",
        author: "Raymond A. Serway & John W. Jewett",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\vec{\tau} = \vec{r} \times \vec{F} = I\vec{\alpha}`,
      String.raw`I = I_{\text{KM}} + Md^2`,
      String.raw`\vec{L} = \vec{r} \times \vec{p} = I\vec{\omega}`,
    ],
    contentMarkdown: md`## 1. Eylemsizlik Momenti ve Tork

Öteleme hareketindeki kütlenin yerini dönme hareketinde eksene bağlı **eylemsizlik momenti** $I = \int r^2\,dm$ alır. Kütle merkezinden $d$ uzaklıktaki paralel bir eksene göre eylemsizlik momenti **Steiner (Paralel Eksen) Teoremi** ile bulunur: $I = I_{\text{KM}} + Md^2$.

## 2. Kaymadan Yuvarlanma ve Korunum

Kaymadan yuvarlanan bir silindir veya kürenin toplam kinetik enerjisi öteleme ve dönme enerjilerinin toplamıdır:

$$K = \frac{1}{2}Mv_{\text{KM}}^2 + \frac{1}{2}I_{\text{KM}}\omega^2 \quad (v_{\text{KM}} = \omega R)$$

Net dış tork sıfırsa ($\sum \vec{\tau}_{\text{dış}} = 0$) sistemin toplam açısal momentumu $\vec{L} = I\vec{\omega}$ sabit kalır.`,
  },
];
