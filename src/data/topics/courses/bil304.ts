import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL304_TOPICS: Topic[] = [
  {
    id: "bil304-t1",
    courseId: "bil304",
    order: 1,
    title: "Sonlu Otomatlar (DFA/NFA), Altküme İnşası ve Pompalama Lemması",
    summary:
      "Resmi 5'li DFA/NFA tanımı, epsilon-kapanışı ile altküme inşası geçiş tablosu, Regex-otomat eşdeğerliği ve Pompalama Lemması ile tam düzensizlik ispatları.",
    estimatedMinutes: 50,
    difficulty: "zor",
    tags: ["DFA", "NFA", "Subset Construction", "Pumping Lemma", "Düzenli Diller"],
    sources: [
      {
        id: "s-304-1",
        title: "Introduction to the Theory of Computation (3rd Ed., Ch. 1)",
        author: "Michael Sipser",
        category: "ders-kitabi",
        year: 2013,
      },
      {
        id: "s-304-2",
        title: "OMÜ BİL304 Otomata Teorisi Ders Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
        year: 2024,
      },
    ],
    keyFormulas: [
      String.raw`M = (Q, \Sigma, \delta, q_0, F)`,
      String.raw`\delta_{\text{DFA}}(R, a) = \bigcup_{r \in R} E(\delta_{\text{NFA}}(r, a))`,
      String.raw`w = xyz,\quad |xy| \le p,\quad |y| > 0,\quad \forall i \ge 0,\; xy^iz \in L`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bir derleyicinin sözcük çözümleyicisi (lexer), bir ağ güvenlik duvarının paket filtresi veya bir metin editöründeki arama motoru, kendisine gelen karakter akışını **sabit ve sonlu miktarda bellek** kullanarak taramak zorundadır. Geçmişte okunan milyonlarca karakteri saklamak yerine, yalnızca "şu ana kadar gördüklerim açısından hangi anlamlı durumdayım?" bilgisini tutan soyut makinelere **Sonlu Otomatlar (Finite Automata)** denir.

İnsanlar kalıpları ifade ederken sezgisel olarak **Düzenli İfadeler (Regex)** veya belirsiz dallanmalara izin veren **Deterministik Olmayan Sonlu Otomatlar (NFA)** ile düşünürler. Ancak fiziksel işlemci her saat çevriminde tek bir deterministik geçiş yapmak ister. **Altküme İnşası (Subset Construction)**, insanın kolayca tasarladığı NFA'yı, donanım veya yazılımda $O(n)$ sürede deterministik çalışan **DFA**'ya çeviren köprüdür. Öte yandan, sonlu belleğin de bir sınırı vardır: örneğin sınırsız derinlikte iç içe parantezleri saymak sonlu bellekle imkansızdır. **Pompalama Lemması**, bir dilin sonlu otomatlarla (düzenli dillerle) tanınamayacağını matematiksel olarak kanıtlamanın temel aracıdır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Deterministik Sonlu Otomat (DFA)
Bir DFA, beş elemanlı bir demet ile tanımlanır: $M = (Q, \Sigma, \delta, q_0, F)$.
- $Q$: Sonlu durum kümesi.
- $\Sigma$: Sonlu girdi alfabesi ($\varepsilon \notin \Sigma$).
- $\delta: Q \times \Sigma \to Q$: Geçiş fonksiyonu. Her durumdan her alfabe sembolü için **tam olarak bir** geçiş tanımlıdır.
- $q_0 \in Q$: Başlangıç durumu.
- $F \subseteq Q$: Kabul (uç) durumları kümesi.

### Deterministik Olmayan Sonlu Otomat (NFA) ve Altküme İnşası
NFA beşlisinde yalnızca geçiş fonksiyonu değişir: $\delta: Q \times \Sigma_\varepsilon \to \mathcal{P}(Q)$, burada $\Sigma_\varepsilon = \Sigma \cup \{\varepsilon\}$ ve $\mathcal{P}(Q)$ güç kümesidir. Bir NFA, aynı sembolde birden fazla duruma dallanabilir, hiç geçiş tanımlamayıp o dalı öldürebilir veya girdi tüketmeden $\varepsilon$-geçişi yapabilir.

**Rabin-Scott Eşdeğerlik Teoremi:** Her NFA, aynı dili tanıyan bir DFA'ya dönüştürülebilir. Dönüşüm mekanizması iki temel adıma dayanır:
1. **$\varepsilon$-Kapanışı ($E(R)$):** $R \subseteq Q$ kümesindeki durumlardan yalnızca sıfır veya daha fazla $\varepsilon$-geçişi izlenerek ulaşılabilen tüm durumların kümesidir.
2. **Altküme Geçişi:** Yeni DFA'nın başlangıç durumu $q'_0 = E(\{q_0\})$ olur. Her aktif altküme $R \subseteq Q$ ve her $a \in \Sigma$ için yeni geçiş:
   $$\delta'(R, a) = \bigcup_{r \in R} E\big(\delta(r, a)\big)$$
   Yeni kabul kümesi ise $F' = \{R \in \mathcal{P}(Q) \mid R \cap F \neq \emptyset\}$ şeklinde tanımlanır.

### Düzenli Diller İçin Pompalama Lemması
Eğer $L$ düzenli bir dil ise, öyle bir $p \ge 1$ (pompalama uzunluğu) tam sayısı vardır ki, $|w| \ge p$ koşulunu sağlayan her $w \in L$ dizgisi üç parçaya $w = xyz$ şeklinde ayrılabilir:
1. $|y| > 0$ (ortadaki döngü parçası boş olamaz),
2. $|xy| \le p$ (döngü, ilk $p$ karakter içinde gerçekleşmek zorundadır — Güvercin Yuvası İlkesi),
3. Her $i \ge 0$ için $xy^i z \in L$ ($i=0$ ile silme ve $i \ge 2$ ile çoğaltma dili bozmamalıdır).

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: $\varepsilon$-NFA'dan DFA'ya Altküme İnşası (Geçiş Tablosu)
$\Sigma = \{0, 1\}$ üzerinde $(0 \mid 1)^* 01$ dilini tanıyan $\varepsilon$-NFA verilsin:
- Durumlar: $Q = \{q_0, q_1, q_2, q_3\}$, başlangıç $q_0$, kabul $F = \{q_3\}$.
- Geçişler: $\delta(q_0, 0) = \{q_0\}$, $\delta(q_0, 1) = \{q_0\}$, $\delta(q_0, \varepsilon) = \{q_1\}$, $\delta(q_1, 0) = \{q_2\}$, $\delta(q_2, 1) = \{q_3\}$.

**Çözüm:**
1. **$\varepsilon$-kapanışları:** $E(\{q_0\}) = \{q_0, q_1\}$, $E(\{q_1\}) = \{q_1\}$, $E(\{q_2\}) = \{q_2\}$, $E(\{q_3\}) = \{q_3\}$.
2. **Başlangıç DFA durumu:** $A = E(\{q_0\}) = \{q_0, q_1\}$.
3. **$A$ üzerinden geçişler:**
   - Girdi \`0\`: $\delta(q_0, 0) \cup \delta(q_1, 0) = \{q_0\} \cup \{q_2\}$. Kapanış: $E(\{q_0, q_2\}) = \{q_0, q_1, q_2\} = B$.
   - Girdi \`1\`: $\delta(q_0, 1) \cup \delta(q_1, 1) = \{q_0\} \cup \emptyset$. Kapanış: $E(\{q_0\}) = \{q_0, q_1\} = A$.
4. **$B = \{q_0, q_1, q_2\}$ üzerinden geçişler:**
   - Girdi \`0\`: $\delta(q_0, 0) \cup \delta(q_1, 0) \cup \delta(q_2, 0) = \{q_0, q_2\} \implies E = \{q_0, q_1, q_2\} = B$.
   - Girdi \`1\`: $\delta(q_0, 1) \cup \delta(q_1, 1) \cup \delta(q_2, 1) = \{q_0, q_3\} \implies E = \{q_0, q_1, q_3\} = C$.
5. **$C = \{q_0, q_1, q_3\}$ üzerinden geçişler:** ($q_3 \in C$ olduğu için $C \in F'$ kabul durumudur!)
   - Girdi \`0\`: $\{q_0, q_2\} \implies B$.
   - Girdi \`1\`: $\{q_0\} \implies A$.

| DFA Durumu | NFA Altkümesi | Girdi \`0\` | Girdi \`1\` | Kabul mü? |
| :--- | :--- | :---: | :---: | :---: |
| $\to A$ | $\{q_0, q_1\}$ | $B$ | $A$ | Hayır |
| $B$ | $\{q_0, q_1, q_2\}$ | $B$ | $C$ | Hayır |
| $*C$ | $\{q_0, q_1, q_3\}$ | $B$ | $A$ | **Evet** |

Doğrulama: \`1001\` dizgisi $A \xrightarrow{1} A \xrightarrow{0} B \xrightarrow{0} B \xrightarrow{1} C$ yoluyla kabul edilir.

### Örnek 2: Modüler Aritmetik İçin Doğrudan DFA Tasarımı
$\Sigma = \{0, 1\}$ alfabesiyle yazılan ikili (binary) sayıların $3$'e tam bölünenlerini tanıyan en küçük DFA'yı kuralım ($\varepsilon$ hariç veya değeri $0$ kabul ederek $q_0$ başlangıç ve kabul olsun).
- Durumların anlamı: $q_r$, o ana kadar okunan ikili sayının $\bmod 3$ kalanının $r \in \{0, 1, 2\}$ olmasıdır.
- Bir sayının sonuna $b \in \{0, 1\}$ eklendiğinde yeni değer $2 \cdot \text{eski} + b$ olur:
  - $q_0$ ($r=0$): \`0\` gelirse $2(0)+0 \equiv 0 \to q_0$; \`1\` gelirse $2(0)+1 \equiv 1 \to q_1$.
  - $q_1$ ($r=1$): \`0\` gelirse $2(1)+0 \equiv 2 \to q_2$; \`1\` gelirse $2(1)+1 \equiv 0 \to q_0$.
  - $q_2$ ($r=2$): \`0\` gelirse $2(2)+0 \equiv 1 \to q_1$; \`1\` gelirse $2(2)+1 \equiv 2 \to q_2$.
- Kontrol: \`110\` ($6_{10}$) $\implies q_0 \xrightarrow{1} q_1 \xrightarrow{1} q_0 \xrightarrow{0} q_0$ (Kabul). \`101\` ($5_{10}$) $\implies q_0 \xrightarrow{1} q_1 \xrightarrow{0} q_2 \xrightarrow{1} q_2$ (Red).

### Örnek 3: Pompalama Lemması İle İki Klasik Düzensizlik İspatı
**A) $L_1 = \{0^n 1^n \mid n \ge 0\}$ düzenli değildir:**
1. Karşıt savla $L_1$'in düzenli olduğunu ve pompalama uzunluğunun $p$ olduğunu varsayalım.
2. $|w| \ge p$ olacak biçimde $w = 0^p 1^p \in L_1$ seçelim.
3. $|xy| \le p$ şartı gereği $x$ ve $y$ yalnızca $0$'lardan oluşmak zorundadır. Yani $y = 0^k$ ($k \ge 1$).
4. $i = 2$ için pompalayalım: $xy^2 z = 0^{p+k} 1^p$. Ancak $k \ge 1$ olduğundan $0$ sayısı $1$ sayısından fazladır ($p+k \neq p$), dolayısıyla $xy^2 z \notin L_1$. Çelişki! $\blacksquare$

**B) $L_2 = \{a^m \mid m \text{ asal sayıdır}\}$ düzenli değildir:**
1. Düzenli olduğunu ve pompalama uzunluğunun $p$ olduğunu varsayalım.
2. $q > p + 1$ olacak bir asal $q$ seçip $w = a^q \in L_2$ alalım.
3. $w = xyz$ ayrımında $|y| = k \ge 1$ olsun. Lemma gereği her $i \ge 0$ için $|xy^i z| = q + (i-1)k$ asal kalmalıdır.
4. $i = q + 1$ seçtiğimizde uzunluk $q + qk = q(1 + k)$ olur. $q \ge 2$ ve $1 + k \ge 2$ olduğu için $q(1+k)$ bileşik sayıdır, asal değildir! Çelişki! $\blacksquare$

## 4. Karşılaştırma Tablosu ve Uygulama

| Özellik | DFA | NFA / $\varepsilon$-NFA | Düzenli İfade (Regex) |
| :--- | :--- | :--- | :--- |
| **Geçiş Yapısı** | Her $(q, a)$ için tekil hedef | Altküme hedefi ve $\varepsilon$-atlaması | Cebirsel kalıp ($\cup, \cdot, *$) |
| **İfade Gücü** | Tüm düzenli diller | DFA ile birebir eşdeğer | DFA/NFA ile eşdeğer |
| **Durum Sayısı (En Kötü)** | $O(2^{\lvert Q \rvert})$ durum patlaması olabilir | $\lvert Q \rvert$ durum (kompakt) | Thompson inşasıyla $O(\lvert R \rvert)$ durum |
| **Çalışma Zamanı ($\lvert w \rvert = n$)** | $O(n)$ (geri izleme yok) | $O(n \cdot \lvert Q \rvert^2)$ simülasyon | Backtracking varsa $O(2^n)$ ReDoS riski |
| **Pratik Kullanım** | Lexer üreticileri (Flex), donanım | Kalıp tasarımı, ara gösterim | Metin doğrulama, grep, arama |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Kritik Sınav Tuzakları:**
> 1. **Altküme inşasında $\emptyset$ (Ölü Durum / Trap State):** NFA'da bir durumdan $a$ harfiyle hiçbir yere gidilemiyorsa, DFA tablosunda bu satır boş bırakılamaz; $\emptyset$ durumuna yönlendirilmeli ve $\emptyset$'dan tüm harflerle kendisine dönülmelidir.
> 2. **Pompalama Lemmasında $w$ Seçimi ve Ayrım İnisiyatifi:** $w$'yi siz seçersiniz (genellikle $p$ cinsinden), ancak $w = xyz$ ayrımını **rakip** yapar! $|xy| \le p$ şartını garantilemek için $w$'nin ilk $p$ karakterini tekdüze tutmak (örneğin $0^p 1^p$) ayrım durum sayısını bire indirir.
> 3. **Yön Hatası:** Pompalama Lemması yalnızca **düzenli olmama** ispatında (çelişkiyle) kullanılır; bir dilin lemmanın şartlarını sağlaması onun düzenli olduğunu **ispatlamaz**.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $Q = \{q_0, q_1, q_2\}$ durumlu bir NFA, Altküme İnşası ile DFA'ya dönüştürüldüğünde yeni DFA'nın ulaşılabilir durumu en fazla kaç olabilir? Bu durumların kaç tanesi $\emptyset$ durumunu içerir?
2. $L = \{w \in \{a, b\}^* \mid n_a(w) = n_b(w)\}$ (eşit sayıda $a$ ve $b$ içeren tüm dizgiler) dilinin düzenli olmadığını Pompalama Lemması ile nasıl kanıtlarsınız?
3. Tüm ikili dizgiler içinde sonundan üçüncü karakteri \`1\` olanları tanıyan bir NFA kaç durumla kurulabilir; eşdeğer en küçük DFA kaç durum gerektirir?

**Kısa Cevap Anahtarı:**
1. En fazla $2^3 = 8$ altküme durumu oluşabilir; bunlardan yalnızca $1$ tanesi boş küme $\emptyset$'dir.
2. $w = a^p b^p \in L$ seçilir; $|xy| \le p$ nedeniyle $y = a^k$ ($k \ge 1$) olur ve $i = 0$ (veya $i = 2$) için $a$ ile $b$ sayıları bozulur.
3. NFA $4$ durumla kolayca kurulur ($q_0$ üzerinde $0,1$ döngüsü, sonra \`1\` ile $q_1$, sonra \`0,1\` ile $q_2$, sonra \`0,1\` ile kabul $q_3$); DFA ise son $3$ karakterin tüm $2^3 = 8$ kombinasyonunu hatırlamak zorunda olduğu için en az $8$ durum gerektirir.`,
  },
  {
    id: "bil304-t2",
    courseId: "bil304",
    order: 2,
    title: "CFG, Yığıtlı Otomatlar (PDA), Turing Makineleri ve Karar Verilemezlik",
    summary:
      "Bağlamdan bağımsız gramerler, belirsizlik, Chomsky Normal Formu (CNF) dönüşümü, PDA yığın mekanizması, Turing makineleri ve Halting Problem köşegenleştirme ispatı.",
    estimatedMinutes: 55,
    difficulty: "zor",
    tags: ["CFG", "CNF", "PDA", "Turing Makinesi", "Halting Problem", "Karar Verilemezlik"],
    sources: [
      {
        id: "s-304-3",
        title: "Introduction to the Theory of Computation (3rd Ed., Ch. 2-5)",
        author: "Michael Sipser",
        category: "ders-kitabi",
        year: 2013,
      },
      {
        id: "s-304-4",
        title: "OMÜ BİL304 Otomata Teorisi Ders Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
        year: 2024,
      },
    ],
    keyFormulas: [
      String.raw`G = (V, \Sigma, R, S), \qquad A \to BC \mid a`,
      String.raw`P = (Q, \Sigma, \Gamma, \delta, q_0, F)`,
      String.raw`M = (Q, \Sigma, \Gamma, \delta, q_0, q_{\text{accept}}, q_{\text{reject}})`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Programlama dillerinin sözdizimi (if-else blokları, iç içe parantezler, aritmetik ifadeler) sonlu otomatlarla tanımlanamaz; çünkü açık parantezleri sayıp kapananlarla eşleştirmek için **sınırsız bellek** gerekir. **Bağlamdan Bağımsız Gramerler (CFG)** ve onlara karşılık gelen **Yığıtlı Otomatlar (PDA)**, sonlu belleğe tek bir **yığın (stack)** ekleyerek derleyici ayrıştırıcılarının (parser) temelini oluşturur.

Ancak bir yığın bile $\{a^n b^n c^n \mid n \ge 0\}$ dilini tanıyamaz; çünkü $a$'ları yığına atıp $b$'lerle eşleştirdikten sonra $c$'leri kontrol edecek ikinci bir karşılaştırma belleği kalmaz. İki yöne hareket edebilen, hem okuyup hem yazabilen sonsuz bir şeride sahip **Turing Makinesi (TM)** ise modern bilgisayarların hesaplama gücüyle eşdeğer en genel modeldir (Church-Turing Tezi). Bu modelin sınırlarını incelediğimizde, bazı problemlerin hiçbir algoritma tarafından çözülemeyeceğini (**Karar Verilemezlik**) keşfederiz; bu sınır, statik kod analiz araçlarının ve derleyicilerin neleri garanti edip edemeyeceğini belirler.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Bağlamdan Bağımsız Gramer (CFG) ve Chomsky Normal Formu (CNF)
Bir CFG $G = (V, \Sigma, R, S)$ dörtlüsüdür: $V$ değişkenler (non-terminals), $\Sigma$ uç simgeler (terminals), $R \subseteq V \times (V \cup \Sigma)^*$ türetim kuralları ve $S \in V$ başlangıç değişkenidir. Eğer bir $w \in L(G)$ dizgisinin **iki farklı en sol türetimi** (veya iki farklı ayrıştırma ağacı) varsa gramer **belirsizdir (ambiguous)**.

Herhangi bir CFG'yi $O(n^3)$ zamanlı CYK üyelik algoritmasına uygun **Chomsky Normal Formu (CNF)**'ye çevirmek için tüm kurallar $A \to BC$ ($B, C \in V \setminus \{S_0\}$) veya $A \to a$ ($a \in \Sigma$) biçiminde olmalıdır (yalnızca $\varepsilon \in L$ ise $S_0 \to \varepsilon$ serbesttir). Dönüşüm dört sabit sırada yapılır:
1. **Başlangıç:** Yeni $S_0 \to S$ kuralını ekle.
2. **$\varepsilon$-Kurallarını Kaldırma:** $A \to \varepsilon$ silinir; $A$ içeren her kuralda $A$'nın yok sayıldığı yeni kombinasyonlar eklenir (kendi kendine $S_0 \to \varepsilon$ hariç).
3. **Birim Kuralları ($A \to B$) Kaldırma:** $A \to B$ silinip $B \to u$ kuralları $A \to u$ olarak kopyalanır.
4. **Kural Uzunluğu ve Terminal Ayrıştırma:** Sağ taraf uzunluğu $\ge 3$ ise ara değişkenlerle ikili parçalara bölünür; uzunluğu $\ge 2$ olan kurallardaki terminaller yeni $U_a \to a$ kurallarıyla değiştirilir.

### Yığıtlı Otomat (PDA) ve Turing Makinesi (TM)
- **PDA ($P = (Q, \Sigma, \Gamma, \delta, q_0, F)$):** $\Gamma$ yığın alfabesidir. Geçiş $\delta(q, a, X) \ni (p, \gamma)$ şunu ifade eder: $q$ durumundayken girdiden $a \in \Sigma_\varepsilon$ oku, yığının tepesinden $X \in \Gamma_\varepsilon$ çek (pop), $p$ durumuna geç ve yığının tepesine $\gamma$ dizgisini it (push). Dikkat: **Belirlenimci PDA (DPDA)** ile **NPDA** eşdeğer değildir; NPDA daha güçlüdür.
- **Turing Makinesi ($M = (Q, \Sigma, \Gamma, \delta, q_0, q_{\text{acc}}, q_{\text{rej}})$):** Şerit alfabesi $\Gamma \supset \Sigma$ boşluk sembolünü ($\sqcup$) içerir. Geçiş $\delta: Q \times \Gamma \to Q \times \Gamma \times \{L, R\}$ okuma/yazma kafasını sola veya sağa kaydırır.
  - **Turing-Tanınabilir (RE):** $w \in L$ ise $M$ $q_{\text{acc}}$'de durur; $w \notin L$ ise $q_{\text{rej}}$'de durabilir **veya sonsuz döngüye girebilir**.
  - **Turing-Karar Verilebilir (Decidable / Recursive):** Her girdi üzerinde **mutlaka duran** (halting) bir TM tarafından tanınan dillerdir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: CFG'den Chomsky Normal Formuna (CNF) Dönüşüm
Verilen gramer: $S \to aSb \mid \varepsilon$.
1. **Başlangıç:** $S_0 \to S$, $S \to aSb \mid \varepsilon$.
2. **$\varepsilon$-eliminasyonu:** $S \to \varepsilon$ kaldırılır. $S_0 \to S$ için $S_0 \to \varepsilon$ eklenir; $S \to aSb$ için $S$'nin yok sayıldığı $S \to ab$ eklenir.
   - Güncel kurallar: $S_0 \to S \mid \varepsilon$, $S \to aSb \mid ab$.
3. **Birim kural eliminasyonu:** $S_0 \to S$ kaldırılır; $S$'nin tüm sağ tarafları $S_0$'a kopyalanır.
   - Güncel kurallar: $S_0 \to aSb \mid ab \mid \varepsilon$, $S \to aSb \mid ab$.
4. **Terminalleri ve uzun kuralları bölme:** $U_a \to a$ ve $U_b \to b$ tanımlanır.
   - $ab \implies U_a U_b$.
   - $aSb \implies U_a S U_b \implies U_a X$, burada $X \to S U_b$.
   - **Sonuç CNF Grameri:**
     - $S_0 \to U_a X \mid U_a U_b \mid \varepsilon$
     - $S \to U_a X \mid U_a U_b$
     - $X \to S U_b$, $U_a \to a$, $U_b \to b$.

### Örnek 2: $L = \{a^n b^n \mid n \ge 1\}$ İçin PDA Geçişleri ve Yığın İzlemesi
Yığın alfabesi $\Gamma = \{A, Z_0\}$ olsun ($Z_0$ yığın dibi işaretçisi).
- $q_0 \xrightarrow{\varepsilon, \varepsilon \to Z_0} q_1$ (yığın dibini işaretle)
- $q_1 \xrightarrow{a, \varepsilon \to A} q_1$ (her $a$ için yığına $A$ it)
- $q_1 \xrightarrow{b, A \to \varepsilon} q_2$ (ilk $b$'de bir $A$ çekip $q_2$'ye geç)
- $q_2 \xrightarrow{b, A \to \varepsilon} q_2$ (kalan her $b$ için $A$ çek)
- $q_2 \xrightarrow{\varepsilon, Z_0 \to \varepsilon} q_3$ (yığın boşalınca kabul durumu $q_3$'e geç)

**\`aabb\` Dizgisi İzlemesi:** $(q_0, \text{aabb}, \varepsilon) \vdash (q_1, \text{aabb}, Z_0) \vdash (q_1, \text{abb}, A Z_0) \vdash (q_1, \text{bb}, AA Z_0) \vdash (q_2, \text{b}, A Z_0) \vdash (q_2, \varepsilon, Z_0) \vdash (q_3, \varepsilon, \varepsilon)$ $\implies$ **Kabul**.

### Örnek 3: Durma Problemi ($H_{\text{TM}}$) Köşegenleştirme İspatı
$H_{\text{TM}} = \{\langle M, w \rangle \mid M \text{ Turing makinesi } w \text{ girdisi üzerinde durur}\}$ dilinin **karar verilemez** olduğunu gösterelim:
1. Varsayalım ki $H_{\text{TM}}$'ye karar veren bir $H$ Turing makinesi var: $H(\langle M, w \rangle)$ her zaman durur; $M$ $w$'de duruyorsa \`ACCEPT\`, sonsuz döngüye giriyorsa \`REJECT\` döndürür.
2. $H$'yi alt program olarak kullanan yeni bir $D$ makinesi kuralım. $D$, girdi olarak bir makine kodu $\langle M \rangle$ alır:
   - İçeride $H(\langle M, \langle M \rangle \rangle)$ çalıştırır.
   - Eğer $H$ \`ACCEPT\` döndürürse ($M$ kendi kodu üzerinde duruyorsa), $D$ **kasten sonsuz döngüye girer**.
   - Eğer $H$ \`REJECT\` döndürürse ($M$ kendi kodu üzerinde durmuyorsa), $D$ **durur ve \`ACCEPT\` verir**.
3. Şimdi $D$'ye kendi kodunu girdi verelim: $D(\langle D \rangle)$ ne yapar?
   - $D(\langle D \rangle)$ durursa, tanımı gereği $H(\langle D, \langle D \rangle \rangle) = \text{REJECT}$ olmalıdır, yani $D(\langle D \rangle)$ durmamalıdır.
   - $D(\langle D \rangle)$ sonsuz döngüye girerse, $H(\langle D, \langle D \rangle \rangle) = \text{ACCEPT}$ olmalıdır, yani $D(\langle D \rangle)$ durmalıdır.
4. Her iki durum da mantıksal çelişki ürettiğinden böyle bir $H$ karar vericisi var olamaz; $H_{\text{TM}}$ **karar verilemezdir**. $\blacksquare$

## 4. Karşılaştırma Tablosu ve Uygulama

| Tip | Dil Sınıfı | Gramer Kısıtı | Tanıyan Otomat | Kapalılık Farkı (Kesim/Tümleyen) |
| :---: | :--- | :--- | :--- | :--- |
| **Tip 3** | Düzenli Diller | $A \to aB \mid a$ | DFA / NFA | $\cup, \cap, \overline{L}$ altında kapalı |
| **Tip 2** | Bağlamdan Bağımsız (CFL) | $A \to \gamma$ | NPDA | $\cup$ kapalı; **$\cap$ ve $\overline{L}$ kapalı değil** |
| **Tip 1** | Bağlama Duyarlı (CSL) | $\lvert \alpha \rvert \le \lvert \beta \rvert$ | Doğrusal Sınırlı (LBA) | $\cup, \cap, \overline{L}$ kapalı |
| **Tip 0** | Turing-Tanınabilir (RE) | Kısıtsız $\alpha \to \beta$ | Turing Makinesi | $\cup, \cap$ kapalı; **$\overline{L}$ kapalı değil** |

**Temel İlişki:** Bir dil $L$ hem kendisi Turing-tanınabilir (RE) hem de tümleyeni $\overline{L}$ Turing-tanınabilir (co-RE) ise $L$ **karar verilebilirdir (Decidable)**.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavlarda En Çok Puan Kaybettiren Noktalar:**
> 1. **CNF Dönüşüm Sırası:** Birim kuralları ($A \to B$), $\varepsilon$-kurallarını silmeden **önce** temizlemeyin; çünkü $\varepsilon$-silme işlemi yeni birim kurallar doğurabilir. Sıra daima: Start $\to$ $\varepsilon$-sil $\to$ Birim-sil $\to$ Uzun/Terminal böl.
> 2. **RE vs Decidable Karışıklığı:** $H_{\text{TM}}$ ve $A_{\text{TM}}$ **karar verilemezdir**, ancak Evrensel Turing Makinesi (UTM) girdiyi simüle edip durduğunda kabul edebildiği için **Turing-tanınabilirdir (RE)**. Buna karşın tümleyeni $\overline{H_{\text{TM}}}$ RE bile değildir!
> 3. **CFL Kesişimi:** İki CFL'nin kesişimi CFL olmak zorunda değildir; klasik örnek $\{a^n b^n c^m\} \cap \{a^m b^n c^n\} = \{a^n b^n c^n\}$ düzenli değildir ve CFL de değildir. Ancak bir CFL ile bir **düzenli dilin** kesişimi daima CFL'dir.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $S \to S + S \mid S * S \mid a$ grameri neden belirsizdir (ambiguous)? \`a + a * a\` dizgisi için kaç farklı ayrıştırma ağacı vardır?
2. $L = \{a^n b^n c^n \mid n \ge 0\}$ dilinin bir PDA tarafından neden tanınamadığını, ancak tek şeritli bir Turing Makinesi tarafından nasıl karar verilebildiğini kısaca açıklayın.
3. Bir $L$ dili hem RE hem de $\overline{L}$ RE ise neden $L$ karar verilebilir olur?

**Kısa Cevap Anahtarı:**
1. İşlem önceliği ve birleşme yönü tanımlanmadığı için \`a + a * a\` hem $(a + a) * a$ hem de $a + (a * a)$ şeklinde iki farklı ayrıştırma ağacı üretir.
2. PDA tek yığınla yalnızca iki sayımı ($a$ ve $b$) eşleştirebilir, üçüncüye geçerken önceki sayıyı unutur. TM ise şeritteki $a, b, c$'leri sırayla $X, Y, Z$ ile işaretleyip gidip gelerek üçünü de eşitler.
3. $L$'yi tanıyan $M_1$ ve $\overline{L}$'yi tanıyan $M_2$ makineleri paralel (adım adım sırayla) çalıştırılır; her girdi ya $L$'de ya $\overline{L}$'de olduğundan biri mutlaka kabul eder ve durur.`,
  },
];
