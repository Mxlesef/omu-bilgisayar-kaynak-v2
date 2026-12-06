import type { Question } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const OMU_QUESTIONS: Question[] = [
  // BİL101
  {
    id: "q-bil101-1",
    courseId: "bil101",
    topicId: "bil101-t1",
    type: "coktan-secmeli",
    difficulty: "kolay",
    examType: "vize",
    source: {
      id: "qs-101-1",
      title: "OMÜ BİL101 2024 Güz Vize Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2024,
    },
    promptMarkdown: md`8 bitlik **İkiye Tümleyen (Two's Complement)** gösteriminde \`-45\` tam sayısının ikili (binary) karşılığı aşağıdakilerden hangisidir?`,
    options: [
      { label: "A", text: "0010 1101" },
      { label: "B", text: "1101 0010" },
      { label: "C", text: "1101 0011" },
      { label: "D", text: "1010 1101" },
      { label: "E", text: "1110 0011" },
    ],
    correctOption: "C",
    points: 10,
    explanationMarkdown: md`1. $+45_{10} = 32 + 8 + 4 + 1 = 0010\,1101_2$
2. Bitleri tersle (1'e tümleyen): \`1101 0010\`
3. $1$ ekle: \`1101 0010 + 1 = 1101 0011\`. Doğru cevap **C** şıkkıdır.`,
  },
  {
    id: "q-bil101-2",
    courseId: "bil101",
    topicId: "bil101-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-101-2",
      title: "OMÜ BİL101 Çalışma Sorusu",
      author: "OMÜ Ders Notu",
      category: "omu-notu",
    },
    promptMarkdown: md`IEEE 754 tek duyarlıklı (32-bit) kayan nokta gösteriminde \`0xC1280000\` onaltılı sayısının ondalık değeri kaçtır?`,
    options: [
      { label: "A", text: "-10.5" },
      { label: "B", text: "+10.5" },
      { label: "C", text: "-5.25" },
      { label: "D", text: "-21.0" },
      { label: "E", text: "-12.25" },
    ],
    correctOption: "A",
    points: 15,
    explanationMarkdown: md`\`0xC1280000\` ikili açılımı: \`1 10000010 01010000000000000000000\`
- İşaret ($S$): \`1\` (negatif)
- Üs ($E$): $10000010_2 = 130 \implies 130 - 127 = 3$
- Mantis ($1 + M$): $1.0101_2 = 1 + 0.25 + 0.0625 = 1.3125$
- Değer: $-1.3125 \times 2^3 = -10.5$.`,
  },

  // BİL103 (Ruby) & BİL104 (C)
  {
    id: "q-bil103-1",
    courseId: "bil103",
    topicId: "bil103-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-103-1",
      title: "OMÜ BİL103 Ruby Vize Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2025,
    },
    promptMarkdown: md`Aşağıdaki Ruby kodunun ekrana yazacağı çıktı nedir?

\`\`\`ruby
def degerlendir(x)
  return "Gecersiz" if x.nil?
  x ? "Dogru" : "Yanlis"
end

puts "#{degerlendir(0)}-#{degerlendir(false)}"
\`\`\``,
    options: [
      { label: "A", text: "Yanlis-Yanlis" },
      { label: "B", text: "Dogru-Yanlis" },
      { label: "C", text: "Gecersiz-Yanlis" },
      { label: "D", text: "Dogru-Dogru" },
      { label: "E", text: "Sözdizimi hatası (SyntaxError)" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`Ruby'de **yalnızca \`false\` ve \`nil\`** mantıksal olarak yanlış (falsy) kabul edilir; \`0\` sayısal değeri ve \`""\` boş string **truthy**'dir. Ayrıca metot sonundaki \`x ? "Dogru" : "Yanlis"\` ifadesi örtük dönüş (implicit return) ile döndürülür:
- \`degerlendir(0)\` -> \`0\` ne \`nil\` ne de falsy olduğu için \`"Dogru"\`
- \`degerlendir(false)\` -> \`false\` falsy olduğu için \`"Yanlis"\`
Sonuç: \`Dogru-Yanlis\`.`,
  },
  {
    id: "q-bil103-2",
    courseId: "bil103",
    topicId: "bil103-t2",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "quiz",
    source: {
      id: "qs-103-2",
      title: "Pickaxe & OMÜ BİL103 Alıştırması",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "omu-notu",
      year: 2025,
    },
    promptMarkdown: md`Aşağıdaki Ruby kodunda \`a\` ve \`b\` dizilerinin değerleri sırasıyla ne olur?

\`\`\`ruby
sayilar = [1, 2, 3, 4]
a = sayilar.each { |x| x * 10 }
b = sayilar.select { |x| x.even? }.map { |x| x * 10 }
\`\`\``,
    options: [
      { label: "A", text: "a = [10, 20, 30, 40], b = [20, 40]" },
      { label: "B", text: "a = [1, 2, 3, 4], b = [20, 40]" },
      { label: "C", text: "a = nil, b = [20, 40]" },
      { label: "D", text: "a = [1, 2, 3, 4], b = [10, 20, 30, 40]" },
      { label: "E", text: "a = [4], b = [2, 4]" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`Ruby'de \`Enumerable#each\` bloğun ürettiği değerleri toplamaz; yan etki içindir ve **daima orijinal koleksiyonun kendisini** (\`[1, 2, 3, 4]\`) döndürür. \`select\` çift sayıları seçerek \`[2, 4]\` üretir; ardından \`map\` her elemanı \`10\` ile çarparak \`[20, 40]\` döndürür.`,
  },
  {
    id: "q-bil104-1",
    courseId: "bil104",
    topicId: "bil104-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-104-1",
      title: "OMÜ BİL104 Final Arşivi",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2024,
    },
    promptMarkdown: md`C dilinde \`malloc\` ile \`calloc\` arasındaki temel fark aşağıdakilerden hangisidir?`,
    options: [
      { label: "A", text: "malloc Stack'te, calloc Heap'te yer ayırır" },
      { label: "B", text: "calloc ayrılan belleği sıfırlar, malloc başlatmaz (çöp değer kalır)" },
      { label: "C", text: "calloc ile ayrılan bellek free() gerektirmez" },
      { label: "D", text: "malloc sadece char dizileri için kullanılır" },
      { label: "E", text: "calloc belleği yeniden boyutlandırmak için kullanılır" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`Her ikisi de **Heap** bölgesinden bellek ayırır ve \`free()\` ile serbest bırakılmalıdır; ancak \`calloc(n, size)\` tahsis ettiği tüm byte'ları \`0\` ile başlatır.`,
  },
  {
    id: "q-bil104-3",
    courseId: "bil104",
    topicId: "bil104-t3",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-104-3",
      title: "OMÜ BİL104 2024 Vize Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2024,
    },
    promptMarkdown: md`Aşağıdaki C kodunun çıktısı nedir?

\`\`\`c
int a[] = {10, 20, 30, 40, 50};
int *p = a + 1;
printf("%d %d", *(p + 2), p[-1]);
\`\`\``,
    options: [
      { label: "A", text: "30 10" },
      { label: "B", text: "40 10" },
      { label: "C", text: "40 20" },
      { label: "D", text: "30 20" },
      { label: "E", text: "Derleme hatası" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`\`p = a + 1\` olduğundan \`p\`, \`a[1]\` (20) adresini tutar.
- \`*(p + 2)\` = \`a[1 + 2]\` = \`a[3]\` = \`40\`.
- \`p[-1]\` = \`*(p - 1)\` = \`a[0]\` = \`10\`.`,
  },
  {
    id: "q-bil104-4",
    courseId: "bil104",
    topicId: "bil104-t3",
    type: "coktan-secmeli",
    difficulty: "kolay",
    examType: "quiz",
    source: {
      id: "qs-104-4",
      title: "MIT 6.S096 Problem Set",
      author: "MIT OCW",
      category: "mit-ocw",
    },
    promptMarkdown: md`Aşağıdaki C fonksiyonu \`f(4)\` ile çağrıldığında ekrana ne yazar?

\`\`\`c
void f(int n) {
    if (n <= 0) return;
    f(n - 1);
    printf("%d ", n);
}
\`\`\``,
    options: [
      { label: "A", text: "4 3 2 1" },
      { label: "B", text: "1 2 3 4" },
      { label: "C", text: "0 1 2 3 4" },
      { label: "D", text: "4 3 2 1 0" },
      { label: "E", text: "Sonsuz döngü" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`\`printf\` çağrısı özyinelemeli çağrıdan **sonra** (post-order) yapıldığı için taban durumdan geri dönerken sırasıyla \`1 2 3 4\` yazdırılır.`,
  },

  // BİL121 & BİL108
  {
    id: "q-bil121-1",
    courseId: "bil121",
    topicId: "bil121-t2",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-121-1",
      title: "Rosen Chapter 10 Alıştırması",
      author: "Kenneth H. Rosen",
      category: "ders-kitabi",
    },
    promptMarkdown: md`Her düğümünün derecesi $4$ olan ve $12$ adet kenara sahip basit yönsüz bir grafta kaç düğüm vardır?`,
    options: [
      { label: "A", text: "4" },
      { label: "B", text: "5" },
      { label: "C", text: "6" },
      { label: "D", text: "8" },
      { label: "E", text: "12" },
    ],
    correctOption: "C",
    points: 10,
    explanationMarkdown: md`El Sıkışma Teoremi'ne göre $\sum \deg(v) = 2|E|$. Tüm $n$ düğümün derecesi $4$ ise $4n = 2 \times 12 = 24 \implies n = 6$.`,
  },
  {
    id: "q-bil121-2",
    courseId: "bil121",
    topicId: "bil121-t1",
    type: "coktan-secmeli",
    difficulty: "kolay",
    examType: "vize",
    source: {
      id: "qs-121-2",
      title: "MIT 6.042J Quiz",
      author: "MIT OCW",
      category: "mit-ocw",
    },
    promptMarkdown: md`"$p \rightarrow q$" önermesinin **karşıt-tersi (contrapositive)** aşağıdakilerden hangisidir?`,
    options: [
      { label: "A", text: "q -> p" },
      { label: "B", text: "¬p -> ¬q" },
      { label: "C", text: "¬q -> ¬p" },
      { label: "D", text: "p ∧ ¬q" },
      { label: "E", text: "¬p ∧ q" },
    ],
    correctOption: "C",
    points: 10,
    explanationMarkdown: md`Koşullu önerme $p \rightarrow q$, karşıt-tersi olan $\neg q \rightarrow \neg p$ önermesine mantıksal olarak denktir.`,
  },
  {
    id: "q-bil108-1",
    courseId: "bil108",
    topicId: "bil108-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-108-1",
      title: "MIT 18.06 Sınav Sorusu",
      author: "Gilbert Strang",
      category: "mit-ocw",
    },
    promptMarkdown: md`$A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$ matrisinin özdeğerleri (eigenvalues) aşağıdakilerden hangisidir?`,
    options: [
      { label: "A", text: "λ₁ = 5, λ₂ = 2" },
      { label: "B", text: "λ₁ = 4, λ₂ = 3" },
      { label: "C", text: "λ₁ = 6, λ₂ = 1" },
      { label: "D", text: "λ₁ = 5, λ₂ = -2" },
      { label: "E", text: "λ₁ = 7, λ₂ = 0" },
    ],
    correctOption: "A",
    points: 15,
    explanationMarkdown: md`$\text{tr}(A) = 4 + 3 = 7$ ve $\det(A) = 12 - 2 = 10$. Özdeğerlerin toplamı $7$, çarpımı $10$ olmalıdır: $\lambda_1 = 5,\; \lambda_2 = 2$.`,
  },

  // BİL203 VERİ YAPILARI
  {
    id: "q-bil203-1",
    courseId: "bil203",
    topicId: "bil203-t2",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-203-1",
      title: "OMÜ BİL203 2024 Güz Vize Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2024,
    },
    promptMarkdown: md`\`A + B * C - (D / E + F) * G\` Infix ifadesinin **Postfix** karşılığı aşağıdakilerden hangisidir?`,
    options: [
      { label: "A", text: "A B C * + D E / F + G * -" },
      { label: "B", text: "A B + C * D E / F + G * -" },
      { label: "C", text: "A B C * D E / F + G * - +" },
      { label: "D", text: "A B C * + D E F + / G * -" },
      { label: "E", text: "A B C + * D E / F + G - *" },
    ],
    correctOption: "A",
    points: 15,
    explanationMarkdown: md`İşlem önceliği: \`(B * C)\` $\to$ \`B C *\`; parantez içi \`(D / E + F)\` $\to$ \`D E / F +\`; ardından \`* G\` $\to$ \`D E / F + G *\`; soldan sağa \`+\` ve \`-\` birleştirilince \`A B C * + D E / F + G * -\` elde edilir.`,
  },
  {
    id: "q-bil203-2",
    courseId: "bil203",
    topicId: "bil203-t3",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-203-2",
      title: "OMÜ BİL203 Çıkmış Vize Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2023,
    },
    promptMarkdown: md`Boş bir AVL ağacına sırasıyla \`10, 20, 30, 15, 25\` anahtarları eklendiğinde son durumda ağacın kökü ve sol çocuğu sırasıyla ne olur?`,
    options: [
      { label: "A", text: "Kök: 20, Sol çocuk: 10" },
      { label: "B", text: "Kök: 15, Sol çocuk: 10" },
      { label: "C", text: "Kök: 20, Sol çocuk: 15" },
      { label: "D", text: "Kök: 25, Sol çocuk: 20" },
      { label: "E", text: "Kök: 10, Sol çocuk: yok" },
    ],
    correctOption: "A",
    points: 15,
    explanationMarkdown: md`- \`10, 20, 30\` eklenince kökte RR dengesizliği olur, sola döndürme sonrası kök \`20\` (sol: \`10\`, sağ: \`30\`) olur.
- \`15\` eklendiğinde \`10\`'un sağına gider (dengeli).
- \`25\` eklendiğinde \`30\`'un soluna gider (dengeli).
Son durumda kök \`20\`, sol çocuk \`10\`'dur.`,
  },
  {
    id: "q-bil203-3",
    courseId: "bil203",
    topicId: "bil203-t3",
    type: "coktan-secmeli",
    difficulty: "kolay",
    examType: "final",
    source: {
      id: "qs-203-3",
      title: "MIT 6.006 Problem Set",
      author: "MIT OCW",
      category: "mit-ocw",
    },
    promptMarkdown: md`Bir diziden bottom-up yöntemle (Floyd algoritması) $n$ elemanlı **Binary Heap (Build-Heap)** oluşturmanın en kötü durum zaman karmaşıklığı nedir?`,
    options: [
      { label: "A", text: "O(log n)" },
      { label: "B", text: "O(n)" },
      { label: "C", text: "O(n log n)" },
      { label: "D", text: "O(n²)" },
      { label: "E", text: "O(1)" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`Düğümlerin çoğu yapraklara yakın olduğu ve aşağı süzülme (heapify-down) yüksekliği yapraklarda $0$, bir üstte $1$ şeklinde geometrik azaldığı için toplam iş $\sum_{h=0}^{\log n} \frac{n}{2^{h+1}} O(h) = O(n)$'dir.`,
  },
  {
    id: "q-bil203-4",
    courseId: "bil203",
    topicId: "bil203-t4",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-203-4",
      title: "Weiss Chapter 5 Alıştırması",
      author: "Mark Allen Weiss",
      category: "ders-kitabi",
    },
    promptMarkdown: md`Boyutu $m = 11$ olan bir Hash tablosunda $h(k) = k \bmod 11$ ve **Linear Probing** kullanılıyor. Sırasıyla \`12, 23, 34, 45\` anahtarları eklenirse \`45\` hangi indekse yerleşir?`,
    options: [
      { label: "A", text: "1" },
      { label: "B", text: "2" },
      { label: "C", text: "3" },
      { label: "D", text: "4" },
      { label: "E", text: "5" },
    ],
    correctOption: "D",
    points: 15,
    explanationMarkdown: md`Hepsi $\bmod 11 = 1$ verir:
- \`12\` $\to$ indeks \`1\`
- \`23\` $\to$ \`1\` dolu $\to$ indeks \`2\`
- \`34\` $\to$ \`1, 2\` dolu $\to$ indeks \`3\`
- \`45\` $\to$ \`1, 2, 3\` dolu $\to$ indeks \`4\`.`,
  },

  // BİL215 SAYISAL DEVRELER
  {
    id: "q-bil215-1",
    courseId: "bil215",
    topicId: "bil215-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-215-1",
      title: "OMÜ BİL215 Vize Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2024,
    },
    promptMarkdown: md`$F(A, B, C, D) = \sum m(0, 1, 2, 3, 8, 9, 10, 11)$ Boole fonksiyonunun en sade SOP (Çarpımların Toplamı) ifadesi nedir?`,
    options: [
      { label: "A", text: "B'" },
      { label: "B", text: "A'B'" },
      { label: "C", text: "B'C'" },
      { label: "D", text: "A + B'" },
      { label: "E", text: "C'D'" },
    ],
    correctOption: "A",
    points: 15,
    explanationMarkdown: md`Verilen 8 minterm'in tamamında $B = 0$ (yani $B'$) sabittir ($0\text{–}3$ arası $A=0, B=0$; $8\text{–}11$ arası $A=1, B=0$). $A, C, D$ tüm kombinasyonları taradığı için sadeleşir ve sonuç yalnızca $B'$ kalır.`,
  },
  {
    id: "q-bil215-2",
    courseId: "bil215",
    topicId: "bil215-t2",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-215-2",
      title: "Morris Mano Chapter 5",
      author: "M. Morris Mano",
      category: "ders-kitabi",
    },
    promptMarkdown: md`Bir **JK Flip-Flop**'ta $J = 1$ ve $K = 1$ iken saat kenarı (clock edge) geldiğinde çıkış $Q(t+1)$ ne olur?`,
    options: [
      { label: "A", text: "0'a sıfırlanır (Reset)" },
      { label: "B", text: "1'e kurulur (Set)" },
      { label: "C", text: "Önceki değerini korur" },
      { label: "D", text: "Önceki değerin tersini alır (Toggle: Q')" },
      { label: "E", text: "Yasaklı / belirsiz durum oluşur" },
    ],
    correctOption: "D",
    points: 10,
    explanationMarkdown: md`JK Flip-Flop karakteristik denklemi $Q(t+1) = J\overline{Q} + \overline{K}Q$ şeklindedir. $J=1, K=1$ konulduğunda $Q(t+1) = \overline{Q}$ (toggle) elde edilir.`,
  },

  // BİL225 OOP
  {
    id: "q-bil225-1",
    courseId: "bil225",
    topicId: "bil225-t1",
    type: "coktan-secmeli",
    difficulty: "kolay",
    examType: "vize",
    source: {
      id: "qs-225-1",
      title: "OMÜ BİL225 Ders Notu Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "omu-notu",
    },
    promptMarkdown: md`SOLID prensiplerinden **"Alt sınıflar, üst sınıfın kullanıldığı her yerde davranışı bozmadan yerine geçebilmelidir"** tanımı hangisine aittir?`,
    options: [
      { label: "A", text: "Single Responsibility Principle" },
      { label: "B", text: "Open/Closed Principle" },
      { label: "C", text: "Liskov Substitution Principle" },
      { label: "D", text: "Interface Segregation Principle" },
      { label: "E", text: "Dependency Inversion Principle" },
    ],
    correctOption: "C",
    points: 10,
    explanationMarkdown: md`Bu tanım Barbara Liskov tarafından ortaya konan **Liskov Substitution Principle (LSP)** ilkesidir.`,
  },

  // BİL204 ALGORİTMALAR
  {
    id: "q-bil204-1",
    courseId: "bil204",
    topicId: "bil204-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-204-1",
      title: "OMÜ BİL204 2025 Bahar Vize Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2025,
    },
    promptMarkdown: md`$T(n) = 4T(n/2) + n^2 \log n$ özyineleme bağıntısının asimptotik sınırı Master Teoremi ile nedir?`,
    options: [
      { label: "A", text: "Θ(n²)" },
      { label: "B", text: "Θ(n² log n)" },
      { label: "C", text: "Θ(n² log² n)" },
      { label: "D", text: "Θ(n³)" },
      { label: "E", text: "Master Teoremi uygulanamaz" },
    ],
    correctOption: "C",
    points: 15,
    explanationMarkdown: md`$a = 4, b = 2 \implies n^{\log_2 4} = n^2$. $f(n) = n^2 \log^1 n$ olduğundan genişletilmiş Master Teoremi Durum 2 ($k=1$) geçerlidir: $T(n) = \Theta(n^2 \log^2 n)$.`,
  },
  {
    id: "q-bil204-2",
    courseId: "bil204",
    topicId: "bil204-t3",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-204-2",
      title: "CLRS Bölüm 24 Sorusu",
      author: "Cormen et al.",
      category: "ders-kitabi",
    },
    promptMarkdown: md`Negatif ağırlıklı kenarlar içeren (ancak negatif ağırlıklı döngü içermeyen) yönlü bir grafta tek kaynaklı en kısa yol için **Dijkstra** yerine hangi algoritma kullanılmalıdır?`,
    options: [
      { label: "A", text: "Kruskal" },
      { label: "B", text: "Bellman-Ford" },
      { label: "C", text: "Prim" },
      { label: "D", text: "DFS" },
      { label: "E", text: "Counting Sort" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`Dijkstra açgözlü (greedy) mantıkla kesinleşen düğümü bir daha güncellemediği için negatif kenarlarda hatalı sonuç verebilir. **Bellman-Ford** $V-1$ iterasyonda tüm kenarları gevşeterek (relaxation) negatif kenarları doğru işler ve negatif döngüleri de tespit eder.`,
  },
  {
    id: "q-bil204-3",
    courseId: "bil204",
    topicId: "bil204-t2",
    type: "klasik",
    difficulty: "zor",
    examType: "final",
    source: {
      id: "qs-204-3",
      title: "OMÜ BİL204 Çıkmış Klasik Final Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2024,
    },
    promptMarkdown: md`Kapasitesi $W = 5$ olan bir çantaya ağırlıkları $w = [2, 3, 4]$ ve değerleri $v = [3, 4, 5]$ olan 3 eşyadan hangileri seçilirse **0/1 Knapsack** maksimum değeri elde edilir? DP tablosunu açıklayarak çözünüz.`,
    points: 20,
    explanationMarkdown: md`- 1. eşya ($w=2, v=3$): $dp[2..5] = 3$
- 2. eşya ($w=3, v=4$): $w=5$ için $dp[5] = \max(3, 4 + dp[2]) = 4 + 3 = 7$
- 3. eşya ($w=4, v=5$): $w=5$ için $\max(7, 5 + dp[1]) = 7$.
**Maksimum değer 7'dir** (1. ve 2. eşyalar seçilir, toplam ağırlık $2+3=5$).`,
  },

  // BİL212 & BİL214
  {
    id: "q-bil212-1",
    courseId: "bil212",
    topicId: "bil212-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-212-1",
      title: "Patterson & Hennessy Ch. 1",
      author: "Patterson & Hennessy",
      category: "ders-kitabi",
    },
    promptMarkdown: md`Bir programın toplam yürütme süresinin $\%75$'i vektörleştirilebilir (hızlandırılabilir) kısımdan oluşmaktadır. Bu kısım $5\times$ hızlandırılırsa Amdahl Yasası'na göre genel hızlanma kaç olur?`,
    options: [
      { label: "A", text: "1.67x" },
      { label: "B", text: "2.50x" },
      { label: "C", text: "3.75x" },
      { label: "D", text: "4.00x" },
      { label: "E", text: "2.00x" },
    ],
    correctOption: "B",
    points: 15,
    explanationMarkdown: md`$$S = \frac{1}{(1 - 0.75) + \frac{0.75}{5}} = \frac{1}{0.25 + 0.15} = \frac{1}{0.40} = 2.50\times$$`,
  },
  {
    id: "q-bil214-1",
    courseId: "bil214",
    topicId: "bil214-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-214-1",
      title: "MIT 6.041 Problem Set",
      author: "MIT OCW",
      category: "mit-ocw",
    },
    promptMarkdown: md`Bir sunucuya dakikada ortalama $\lambda = 2$ adet hata bildirimi gelmektedir (Poisson dağılımı). Bir dakikada **hiç hata gelmeme** olasılığı $P(X = 0)$ nedir?`,
    options: [
      { label: "A", text: "e⁻²" },
      { label: "B", text: "2e⁻²" },
      { label: "C", text: "1 - e⁻²" },
      { label: "D", text: "e⁻¹" },
      { label: "E", text: "0.5" },
    ],
    correctOption: "A",
    points: 10,
    explanationMarkdown: md`$$P(X = 0) = \frac{2^0 e^{-2}}{0!} = e^{-2} \approx 0.1353$$`,
  },

  // BİL305 MİMARİ
  {
    id: "q-bil305-1",
    courseId: "bil305",
    topicId: "bil305-t2",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-305-1",
      title: "OMÜ BİL305 Final Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2024,
    },
    promptMarkdown: md`32-bit adres kullanan bir işlemcide **64 KB** boyutunda, **4-yollu küme-ilişkili (4-way set associative)** ve **64 byte** blok boyutlu önbelleğin \`Index\` ve \`Tag\` bit sayıları sırasıyla kaçtır?`,
    options: [
      { label: "A", text: "Index: 8 bit, Tag: 18 bit" },
      { label: "B", text: "Index: 10 bit, Tag: 16 bit" },
      { label: "C", text: "Index: 8 bit, Tag: 20 bit" },
      { label: "D", text: "Index: 6 bit, Tag: 20 bit" },
      { label: "E", text: "Index: 12 bit, Tag: 14 bit" },
    ],
    correctOption: "A",
    points: 15,
    explanationMarkdown: md`- Blok boyutu $= 64 = 2^6 \implies \text{Offset} = 6$ bit.
- Küme sayısı $= \frac{64 \times 1024}{64 \times 4} = 256 = 2^8 \implies \text{Index} = 8$ bit.
- $\text{Tag} = 32 - 8 - 6 = 18$ bit.`,
  },
  {
    id: "q-bil305-2",
    courseId: "bil305",
    topicId: "bil305-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-305-2",
      title: "Hennessy & Patterson Alıştırma",
      author: "Hennessy & Patterson",
      category: "ders-kitabi",
    },
    promptMarkdown: md`5 aşamalı MIPS boru hattında **Forwarding (Bypassing)** donanımı mevcut olsa bile aşağıdaki durumların hangisinde en az **1 çevrim duraklama (stall)** zorunludur?`,
    options: [
      { label: "A", text: "add sonrası gelen sub komutu" },
      { label: "B", text: "lw komutunu hemen takip eden ve yüklenen yazmacı okuyan add komutu" },
      { label: "C", text: "sub komutunu hemen takip eden sw komutu" },
      { label: "D", text: "İki bağımsız or komutu" },
      { label: "E", text: "WB aşamasından ID aşamasına okuma" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`\`lw\` komutu bellekteki veriyi **MEM** aşamasının sonunda elde eder. Hemen ardından gelen \`add\` komutu ise o veriye **EX** aşamasının başında ihtiyaç duyduğu için 1 çevrimlik **Load-Use Stall** kaçınılmazdır.`,
  },

  // BİL309 VERİTABANI
  {
    id: "q-bil309-1",
    courseId: "bil309",
    topicId: "bil309-t1",
    type: "coktan-secmeli",
    difficulty: "zor",
    examType: "vize",
    source: {
      id: "qs-309-1",
      title: "OMÜ BİL309 2024 Güz Vize Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2024,
    },
    promptMarkdown: md`$R(A, B, C, D)$ ilişkisi için $AB \to C$, $C \to D$, $D \to A$ fonksiyonel bağımlılıkları verilmiştir. Bu ilişkinin **BCNF** ihlali yapmasına neden olan bağımlılık hangisidir?`,
    options: [
      { label: "A", text: "Yalnızca AB -> C" },
      { label: "B", text: "C -> D ve D -> A" },
      { label: "C", text: "Hiçbiri (tablo BCNF'dedir)" },
      { label: "D", text: "Yalnızca AB -> C ve C -> D" },
      { label: "E", text: "Yalnızca D -> A" },
    ],
    correctOption: "B",
    points: 15,
    explanationMarkdown: md`Aday anahtarlar: $(AB)^+ = ABCD$, $(BC)^+ = BCDA$, $(BD)^+ = BDAC$ yani $AB, BC, BD$ aday anahtardır. Ancak $C \to D$ ve $D \to A$ bağımlılıklarının sol tarafları ($C$ ve $D$) süper anahtar değildir! Dolayısıyla ikisi de BCNF'i ihlal eder (oysa $A$ ve $D$ asal öznitelik olduğundan tablo 3NF'dedir).`,
  },
  {
    id: "q-bil309-2",
    courseId: "bil309",
    topicId: "bil309-t2",
    type: "coktan-secmeli",
    difficulty: "kolay",
    examType: "quiz",
    source: {
      id: "qs-309-2",
      title: "OMÜ BİL309 SQL Quiz",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "omu-notu",
    },
    promptMarkdown: md`SQL'de \`GROUP BY\` ile oluşturulmuş grupları filtrelemek için kullanılan anahtar sözcük hangisidir?`,
    options: [
      { label: "A", text: "WHERE" },
      { label: "B", text: "HAVING" },
      { label: "C", text: "DISTINCT" },
      { label: "D", text: "ORDER BY" },
      { label: "E", text: "FILTER" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`\`WHERE\` gruplama öncesi satırları, \`HAVING\` ise \`GROUP BY\` sonrası grupları ve kümeleme (\`COUNT\`, \`AVG\`, \`SUM\`) koşullarını filtreler.`,
  },

  // BİL311 İŞLETİM SİSTEMLERİ
  {
    id: "q-bil311-1",
    courseId: "bil311",
    topicId: "bil311-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-311-1",
      title: "OMÜ BİL311 Çıkmış Vize Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2024,
    },
    promptMarkdown: md`Aynı anda ($t = 0$) gelen $P_1, P_2, P_3$ süreçlerinin CPU patlama (burst) süreleri sırasıyla \`24, 3, 3\` ms'dir. **Round Robin ($q = 4$ ms)** zamanlamasında $P_1$'in bekleme süresi (Waiting Time) kaç ms'dir?`,
    options: [
      { label: "A", text: "0 ms" },
      { label: "B", text: "6 ms" },
      { label: "C", text: "10 ms" },
      { label: "D", text: "24 ms" },
      { label: "E", text: "30 ms" },
    ],
    correctOption: "B",
    points: 15,
    explanationMarkdown: md`Gantt şeması:
- $0\text{–}4$: $P_1$ (kalan 20)
- $4\text{–}7$: $P_2$ (bitti)
- $7\text{–}10$: $P_3$ (bitti)
- $10\text{–}30$: $P_1$ kesintisiz tamamlanır.
$P_1$ toplam $30$ ms'de bitti, burst süresi $24$ ms $\implies \text{Waiting} = 30 - 24 = 6$ ms.`,
  },
  {
    id: "q-bil311-2",
    courseId: "bil311",
    topicId: "bil311-t2",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-311-2",
      title: "Silberschatz Chapter 10",
      author: "Silberschatz et al.",
      category: "ders-kitabi",
    },
    promptMarkdown: md`TLB isabet oranı $h = 0.90$, TLB erişim süresi $10\text{ ns}$ ve ana bellek erişim süresi $100\text{ ns}$ olan tek seviyeli sayfalama sisteminde Etkin Erişim Süresi (EAT) kaç ns'dir?`,
    options: [
      { label: "A", text: "110 ns" },
      { label: "B", text: "120 ns" },
      { label: "C", text: "130 ns" },
      { label: "D", text: "190 ns" },
      { label: "E", text: "210 ns" },
    ],
    correctOption: "B",
    points: 15,
    explanationMarkdown: md`$$\text{EAT} = 0.90 \times (10 + 100) + 0.10 \times (10 + 200) = 99 + 21 = 120\text{ ns}$$`,
  },

  // BİL313 AĞLAR
  {
    id: "q-bil313-1",
    courseId: "bil313",
    topicId: "bil313-t2",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-313-1",
      title: "OMÜ BİL313 Ağlar Sınav Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "cikmis-soru",
      year: 2024,
    },
    promptMarkdown: md`\`172.16.40.75/27\` IP adresinin bulunduğu alt ağın **Ağ Adresi (Network Address)** ve **Yayın Adresi (Broadcast)** hangisidir?`,
    options: [
      { label: "A", text: "Ağ: 172.16.40.64, Yayın: 172.16.40.95" },
      { label: "B", text: "Ağ: 172.16.40.0, Yayın: 172.16.40.127" },
      { label: "C", text: "Ağ: 172.16.40.64, Yayın: 172.16.40.127" },
      { label: "D", text: "Ağ: 172.16.40.32, Yayın: 172.16.40.63" },
      { label: "E", text: "Ağ: 172.16.40.72, Yayın: 172.16.40.79" },
    ],
    correctOption: "A",
    points: 15,
    explanationMarkdown: md`\`/27\` önekinde son oktette $32 - 27 = 5$ host biti kalır; blok boyutu $2^5 = 32$'dir. Alt ağlar: \`0–31\`, \`32–63\`, \`64–95\`, \`96–127\`. \`.75\` adresi \`64–95\` bloğundadır.`,
  },
  {
    id: "q-bil313-2",
    courseId: "bil313",
    topicId: "bil313-t1",
    type: "coktan-secmeli",
    difficulty: "kolay",
    examType: "vize",
    source: {
      id: "qs-313-2",
      title: "Kurose-Ross Chapter 3",
      author: "Kurose & Ross",
      category: "ders-kitabi",
    },
    promptMarkdown: md`TCP Reno tıkanıklık kontrolünde **3 Duplicate ACK** alındığında pencere boyutu \`cwnd\` nasıl güncellenir?`,
    options: [
      { label: "A", text: "cwnd = 1 MSS'e düşürülür" },
      { label: "B", text: "cwnd yarıya indirilir (Fast Recovery)" },
      { label: "C", text: "cwnd iki katına çıkarılır" },
      { label: "D", text: "Bağlantı sonlandırılır" },
      { label: "E", text: "Değişiklik yapılmaz" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`Timeout durumunda Slow Start (\`cwnd = 1 MSS\`) tetiklenirken, 3 Duplicate ACK durumunda ağda hâlâ paket akışı olduğu için Fast Retransmit / Fast Recovery ile \`cwnd\` yarıya indirilir.`,
  },

  // BİL304 OTOMATA
  {
    id: "q-bil304-1",
    courseId: "bil304",
    topicId: "bil304-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-304-1",
      title: "Sipser Chapter 1-2 Sorusu",
      author: "Michael Sipser",
      category: "ders-kitabi",
    },
    promptMarkdown: md`Aşağıdaki dillerden hangisi **düzenli (regular)** bir dil DEĞİLDİR?`,
    options: [
      { label: "A", text: "{ w ∈ {0,1}* | w çift sayıda 0 içerir }" },
      { label: "B", text: "{ aⁿbᵐ | n, m ≥ 0 }" },
      { label: "C", text: "{ aⁿbⁿ | n ≥ 0 }" },
      { label: "D", text: "01*0 düzenli ifadesinin ürettiği dil" },
      { label: "E", text: "Sonlu her dil" },
    ],
    correctOption: "C",
    points: 10,
    explanationMarkdown: md`$\{a^n b^n \mid n \ge 0\}$ dilinde $a$ ve $b$ sayılarının eşitliğini sınırsız hafıza olmadan saymak mümkün değildir; bu dil Bağlamdan Bağımsızdır (CFL), ancak Düzenli değildir.`,
  },

  // BİL306 & BİL308
  {
    id: "q-bil306-1",
    courseId: "bil306",
    topicId: "bil306-t1",
    type: "coktan-secmeli",
    difficulty: "kolay",
    examType: "vize",
    source: {
      id: "qs-306-1",
      title: "Sommerville Ch. 3 Quiz",
      author: "Ian Sommerville",
      category: "ders-kitabi",
    },
    promptMarkdown: md`Bir nesnenin durumu değiştiğinde ona bağlı tüm nesnelere otomatik bildirim gönderilmesini sağlayan davranışsal tasarım deseni hangisidir?`,
    options: [
      { label: "A", text: "Singleton" },
      { label: "B", text: "Factory Method" },
      { label: "C", text: "Observer" },
      { label: "D", text: "Adapter" },
      { label: "E", text: "Builder" },
    ],
    correctOption: "C",
    points: 10,
    explanationMarkdown: md`Bire-çok (one-to-many) abonelik ve olay bildirim mekanizması **Observer (Gözlemci)** tasarım desenidir.`,
  },
  {
    id: "q-bil308-1",
    courseId: "bil308",
    topicId: "bil308-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-308-1",
      title: "OMÜ BİL308 Gömülü Sistemler Sorusu",
      author: "OMÜ Bilgisayar Mühendisliği",
      category: "omu-notu",
    },
    promptMarkdown: md`C dilinde hem ana program hem de bir Kesme Servis Rutini (ISR) tarafından değiştirilen global bayrak değişkeni derleyici optimizasyon hatalarını önlemek için hangi niteleyiciyle tanımlanmalıdır?`,
    options: [
      { label: "A", text: "static" },
      { label: "B", text: "register" },
      { label: "C", text: "volatile" },
      { label: "D", text: "const" },
      { label: "E", text: "extern" },
    ],
    correctOption: "C",
    points: 10,
    explanationMarkdown: md`\`volatile\` anahtar sözcüğü, derleyiciye bu değişkenin değerinin kontrol akışı dışında (donanım veya ISR tarafından) değişebileceğini bildirir ve değişkeni yazmaçta önbelleklemesini engeller.`,
  },

  // BİLSEÇ-402 & BİLSEÇ-404
  {
    id: "q-bilsec402-1",
    courseId: "bilsec402",
    topicId: "bilsec402-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "vize",
    source: {
      id: "qs-402-1",
      title: "Russell & Norvig Ch. 3",
      author: "Russell & Norvig",
      category: "ders-kitabi",
    },
    promptMarkdown: md`A* arama algoritmasında sezgisel fonksiyon $h(n)$ **kabul edilebilir (admissible)** ise aşağıdakilerden hangisi doğrudur?`,
    options: [
      { label: "A", text: "h(n) her zaman hedefe olan gerçek maliyeti aşar" },
      { label: "B", text: "h(n) hedefe olan gerçek maliyeti asla aşmaz: h(n) ≤ h*(n)" },
      { label: "C", text: "h(n) = 0 olmak zorundadır" },
      { label: "D", text: "A* bellekte O(1) yer kaplar" },
      { label: "E", text: "Arama her zaman tek adımda biter" },
    ],
    correctOption: "B",
    points: 10,
    explanationMarkdown: md`Kabul edilebilir (iyimser) sezgisel fonksiyon $h(n) \le h^*(n)$ şartını sağlar; bu sayede A* ağaç aramasında en düşük maliyetli hedef yolu garanti eder.`,
  },
  {
    id: "q-bilsec404-1",
    courseId: "bilsec404",
    topicId: "bilsec404-t1",
    type: "coktan-secmeli",
    difficulty: "orta",
    examType: "final",
    source: {
      id: "qs-404-1",
      title: "Paar & Pelzl Chapter 7",
      author: "Christof Paar",
      category: "ders-kitabi",
    },
    promptMarkdown: md`RSA şifrelemesinde $p = 5$, $q = 11$ ve açık üs $e = 3$ seçildiğinde gizli üs $d$ kaçtır?`,
    options: [
      { label: "A", text: "7" },
      { label: "B", text: "17" },
      { label: "C", text: "27" },
      { label: "D", text: "37" },
      { label: "E", text: "13" },
    ],
    correctOption: "C",
    points: 15,
    explanationMarkdown: md`$\phi(n) = (5 - 1)(11 - 1) = 4 \times 10 = 40$. $3 \cdot d \equiv 1 \pmod{40}$ denklemini sağlayan değer $d = 27$'dir ($3 \times 27 = 81 \equiv 1 \pmod{40}$).`,
  },
];
