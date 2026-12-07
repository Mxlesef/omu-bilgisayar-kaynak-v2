import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const TBFIZ112_TOPICS: Topic[] = [
  {
    id: "tbfiz112-t1",
    courseId: "tbfiz112",
    order: 1,
    title: "Coulomb Yasası, Elektrik Alan ve Gauss Yasası",
    summary:
      "Nokta yükler ve sürekli yük dağılımları, elektrik akısı ve küresel/silindirik/düzlemsel simetrilerde Gauss yüzeyi seçimi.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Elektrostatik", "Gauss Yasası", "Elektrik Alan", "Fizik II"],
    sources: [
      {
        id: "s-fiz112-1",
        title: "Physics for Scientists and Engineers (Ch. 23–24)",
        author: "Raymond A. Serway & John W. Jewett",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\vec{E} = \frac{1}{4\pi\varepsilon_0}\int \frac{dq}{r^2}\hat{r}`,
      String.raw`\Phi_E = \oint \vec{E} \cdot d\vec{A} = \frac{q_{\text{iç}}}{\varepsilon_0}`,
    ],
    contentMarkdown: md`## 1. Elektrik Alan ve Süperpozisyon

Nokta yükün oluşturduğu elektrik alan $\vec{E} = k_e \frac{q}{r^2}\hat{r}$ olup birden fazla yükün toplam alanı vektörel süperpozisyonla bulunur.

## 2. Gauss Yasası ile Simetrik Alan Hesabı

Kapalı bir yüzeyden geçen toplam elektrik akısı, yüzeyin içinde kalan net yük ile orantılıdır:

$$\oint \vec{E} \cdot d\vec{A} = \frac{q_{\text{iç}}}{\varepsilon_0}$$

Yük dağılımı küresel, sonsuz silindirik veya sonsuz düzlemsel simetriye sahipse $\vec{E}$ büyüklüğü integral dışına çıkarılarak doğrudan çözülür.`,
  },
  {
    id: "tbfiz112-t2",
    courseId: "tbfiz112",
    order: 2,
    title: "Elektriksel Potansiyel, Sığa ve DC Devreler",
    summary:
      "Potansiyel farkı ve elektrik alan ilişkisi, kondansatörlerde enerji depolama, Ohm yasası, Kirchhoff kuralları ve RC devreleri.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Potansiyel", "Kondansatör", "Kirchhoff", "RC Devresi", "Fizik II"],
    sources: [
      {
        id: "s-fiz112-2",
        title: "MIT 8.02 Electricity and Magnetism — Capacitance & Circuits",
        author: "MIT OpenCourseWare",
        category: "mit-ocw",
      },
    ],
    keyFormulas: [
      String.raw`\Delta V = -\int_A^B \vec{E} \cdot d\vec{s}, \qquad C = \frac{Q}{\Delta V}`,
      String.raw`U_C = \frac{1}{2}C(\Delta V)^2, \qquad \tau = RC`,
    ],
    contentMarkdown: md`## 1. Potansiyel ve Kondansatörler

Elektriksel potansiyel skaler bir büyüklüktür ve elektrik alan potansiyelin negatif gradyanına eşittir ($\vec{E} = -\nabla V$). Paralel plakalı kondansatörün sığası $C = \kappa \varepsilon_0 \frac{A}{d}$ bağıntısıyla belirlenir.

## 2. Kirchhoff Kuralları ve RC Zaman Sabiti

- **Düğüm Kuralı:** Bir düğüme giren akımların toplamı çıkanlara eşittir ($\sum I = 0$).
- **Çevre Kuralı:** Kapalı bir ilmek boyunca potansiyel değişimlerinin toplamı sıfırdır ($\sum \Delta V = 0$).

RC devresinde şarj akımı ve yük zaman sabiti $\tau = RC$ ile üstel olarak yaklaşır: $q(t) = Q_{\max}(1 - e^{-t/RC})$.`,
  },
  {
    id: "tbfiz112-t3",
    courseId: "tbfiz112",
    order: 3,
    title: "Manyetik Alan, Ampere Yasası ve Faraday İndüksiyonu",
    summary:
      "Lorentz kuvveti, Biot-Savart ve Ampere yasaları, manyetik akı değişimi, Lenz yasası ve öz-indüksiyon.",
    estimatedMinutes: 55,
    difficulty: "zor",
    tags: ["Manyetizma", "Ampere Yasası", "Faraday İndüksiyonu", "Fizik II"],
    sources: [
      {
        id: "s-fiz112-3",
        title: "Physics for Scientists and Engineers (Ch. 29–31)",
        author: "Raymond A. Serway & John W. Jewett",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\vec{F} = q(\vec{E} + \vec{v} \times \vec{B})`,
      String.raw`\oint \vec{B} \cdot d\vec{s} = \mu_0 I_{\text{iç}}`,
      String.raw`\mathcal{E} = -N\frac{d\Phi_B}{dt}`,
    ],
    contentMarkdown: md`## 1. Manyetik Kuvvet ve Ampere Yasası

Manyetik alan içinde $v$ hızıyla hareket eden $q$ yüküne hız ve alana dik $\vec{F}_B = q(\vec{v} \times \vec{B})$ kuvveti etki eder; $I$ akımı taşıyan telde ise $\vec{F}_B = I(\vec{L} \times \vec{B})$ oluşur. Uzun düz tel ve selenoid gibi yüksek simetrili yapılarda manyetik alan $\oint \vec{B}\cdot d\vec{s} = \mu_0 I_{\text{iç}}$ ile hesaplanır.

## 2. Faraday ve Lenz Yasaları

Bir ilmekten geçen manyetik akının ($\Phi_B = \int \vec{B}\cdot d\vec{A}$) zamana göre değişimi indüksiyon EMK'sı doğurur. Lenz yasasındaki eksi işareti, oluşan akımın kendisini oluşturan akı değişimine karşı koyacak yönde manyetik alan ürettiğini gösterir.`,
  },
];
