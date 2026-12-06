import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL215_TOPICS: Topic[] = [
  {
    id: "bil215-t1",
    courseId: "bil215",
    order: 1,
    title: "Boole Cebiri, Kanonik Formlar ve Karnaugh Haritaları (K-Map)",
    summary:
      "De Morgan ve Uzlaşma teoremleri, SOP/POS formları, 4 değişkenli K-Map adım adım çözümü, Don't Care koşulları ve NAND-only dönüşümü.",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["Karnaugh", "Boole Cebiri", "SOP", "POS", "NAND"],
    sources: [
      {
        id: "s-215-1",
        title: "Digital Design (6th Ed., Ch. 2-3)",
        author: "M. Morris Mano & Michael D. Ciletti",
        category: "ders-kitabi",
      },
      {
        id: "s-215-2",
        title: "OMÜ BİL215 Ders Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\overline{A + B} = \overline{A}\,\overline{B}, \qquad \overline{A \cdot B} = \overline{A} + \overline{B}`,
      String.raw`A B + \overline{A} C + B C = A B + \overline{A} C`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Sayısal bir devreyi doğruluk tablosundan doğrudan uygulamak mümkündür; ancak sadeleştirilmemiş bir ifade gereksiz yere onlarca mantık kapısı ve çok sayıda giriş bacağı gerektirir. Donanımda her fazla kapı daha geniş **silikon alanı**, daha yüksek **dinamik güç tüketimi** ve daha uzun **yayılım gecikmesi (propagation delay)** demektir; bu da işlemcinin ulaşabileceği maksimum saat frekansını doğrudan düşürür.

**Boole Cebiri** ve **Karnaugh Haritası (K-Map)** yöntemleri, doğruluk tablosunu değiştirmeden bir mantık fonksiyonunu fiziksel olarak en az kapı ve en az kapı girişiyle gerçekleştirebileceğimiz **minimal iki seviyeli forma** indirgemek için kullanılır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Temel Boole Özdeşlikleri ve Uzlaşma Teoremi
İkili küme $\{0, 1\}$ üzerinde tanımlı $+ $ (OR), $\cdot$ (AND) ve $\overline{\;\;}$ (NOT) operatörleri şu temel yasaları sağlar:
- **De Morgan Teoremleri:** $\overline{A + B} = \overline{A}\,\overline{B}$ ve $\overline{A \cdot B} = \overline{A} + \overline{B}$.
- **Dağılma (OR'un AND Üzerine):** $A + BC = (A + B)(A + C)$ *(klasik cebirden en büyük fark budur)*.
- **Soğurma (Absorption):** $A + AB = A$ ve $A(A + B) = A$.
- **Uzlaşma (Consensus) Teoremi:** $AB + \overline{A}C + BC = AB + \overline{A}C$. Burada $BC$ terimi gereksizdir; çünkü $B=1, C=1$ iken $A=1$ olursa $AB$, $A=0$ olursa $\overline{A}C$ zaten $1$ üretir.

### Kanonik Formlar: Minterm (SOP) ve Maxterm (POS)
- **Minterm ($m_i$):** Tüm değişkenlerin tam olarak bir kez düz veya tümleyenli halde çarpıldığı (AND) terimdir ve yalnızca $i$. satırda $1$ üretir. Fonksiyonun $1$ olduğu satırların toplamı **Kanonik Çarpımların Toplamı (SOP)** formunu verir: $F = \sum m(\dots)$.
- **Maxterm ($M_i$):** Tüm değişkenlerin toplandığı (OR) terimdir ve yalnızca $i$. satırda $0$ üretir ($M_i = \overline{m_i}$). Fonksiyonun $0$ olduğu satırların çarpımı **Kanonik Toplamların Çarpımı (POS)** formunu verir: $F = \prod M(\dots)$.

### Karnaugh Haritası (K-Map) Mekanizması
K-Map eksenleri ikili sayma yerine **Gray Kodu (\`00, 01, 11, 10\`)** ile sıralanır. Böylece fiziksel olarak yatay, dikey veya kenarlardan karşıya (toroidal komşuluk) bitişik iki hücre yalnızca **1 bitte** farklılık gösterir. $2^k$ boyutlu ($1, 2, 4, 8, 16$) dikdörtgen bloklar $k$ adet değişkeni eler ($X + \overline{X} = 1$).
- **Asal İmlikant (Prime Implicant — PI):** Daha büyük bir $2^k$ grubunun içine tamamen sığmayan en geniş geçerli gruptur.
- **Zorunlu Asal İmlikant (Essential PI — EPI):** Başka hiçbir asal implikant tarafından kapsanmayan en az bir \`1\` hücresi (Don't Care hariç!) içeren gruptur; minimal çözümde bulunması mecburidir.
- **Don't Care ($d$):** Sistemde asla oluşmayacak giriş kombinasyonlarıdır (ör. BCD kodunda \`1010–1111\`). Çıkış $0$ da $1$ de olabileceğinden grupları büyütmek için $1$ gibi kullanılabilirler ancak tek başlarına kapsanmak zorunda değildirler.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Cebirsel Boole Sadeleştirme
**Soru:** $F(A, B, C) = \overline{A}B + A\overline{C} + B\overline{C} + ABC$ ifadesini en az terime indirgeyiniz.
**Çözüm:**
1. İlk üç terimde Uzlaşma Teoremi uygulanır: $\overline{A}B + A\overline{C} + B\overline{C} = \overline{A}B + A\overline{C}$ (çünkü $B\overline{C}$, $\overline{A}B$ ile $A\overline{C}$'nin uzlaşma terimidir).
2. Kalan ifade: $F = \overline{A}B + A\overline{C} + ABC$.
3. $ABC$ ile $A\overline{C}$ terimleri $A$ parantezine alınır: $A(\overline{C} + BC)$.
4. Dağılma kuralı ($X + \overline{X}Y = X + Y$) ile $\overline{C} + BC = \overline{C} + B$.
5. Sonuç: $F = \overline{A}B + A(\overline{C} + B) = \overline{A}B + A\overline{C} + AB = B(\overline{A} + A) + A\overline{C} = \mathbf{B + A\overline{C}}$.

### Örnek 2: Don't Care İçeren 4 Değişkenli K-Map (Minimal SOP ve POS)
**Soru:** $F(A, B, C, D) = \sum m(0, 1, 2, 5, 8, 9, 10) + d(3, 7, 14)$ fonksiyonu için minimal SOP ve minimal POS ifadelerini bulunuz.

| $AB \backslash CD$ | \`00\` | \`01\` | \`11\` | \`10\` |
| :---: | :---: | :---: | :---: | :---: |
| **\`00\`** | **1** ($m_0$) | **1** ($m_1$) | **X** ($d_3$) | **1** ($m_2$) |
| **\`01\`** | 0 ($m_4$) | **1** ($m_5$) | **X** ($d_7$) | 0 ($m_6$) |
| **\`11\`** | 0 ($m_{12}$) | 0 ($m_{13}$) | 0 ($m_{15}$) | **X** ($d_{14}$) |
| **\`10\`** | **1** ($m_8$) | **1** ($m_9$) | 0 ($m_{11}$) | **1** ($m_{10}$) |

**Minimal SOP İçin (\`1\`'leri gruplama):**
1. **Dört Köşe + Sol Sütun/Sağ Sütun Bitişikliği ($m_0, m_2, m_8, m_{10}$):** $B=0, D=0 \implies \overline{B}\,\overline{D}$ (yalnızca $m_{10}$'u $d_{14}$'süz bile alsa $m_2$ ile birlikte tek başına $B=0, D=0$ bloğu **EPI**'dir).
2. **Üst-Alt Sarmalanan 4'lü Blok ($m_0, m_1, m_8, m_9$):** $B=0, C=0 \implies \overline{B}\,\overline{C}$ ($m_9$'u kapsayan tek en büyük blok olduğu için **EPI**).
3. **Kalan Tek \`1\` ($m_5$):** $d_7$, $m_1$ ve $d_3$ ile birleştirilerek ($m_1, d_3, m_5, d_7$) 4'lü bloğu kurulabilir! Burada $A=0, D=1$ sabittir $\implies \overline{A}D$ (**EPI**).
4. **Minimal SOP:** $F = \overline{B}\,\overline{D} + \overline{B}\,\overline{C} + \overline{A}D$. *(Alternatif olarak $m_0,m_1,d_3,m_2$ yani $\overline{A}\,\overline{B}$ grubu yerine $m_2$'yi $\overline{B}\,\overline{D}$ zaten örttüğü için $\overline{A}\,\overline{B}$ gereksizdir!)*

**Minimal POS İçin (\`0\`'ları gruplama — $\overline{F}$ bulunur):**
\`0\` hücreleri: $m_4, m_6, m_{11}, m_{12}, m_{13}, m_{15}$.
1. \`11\` satırı + $m_4$: $(m_4, m_{12})$ 2'li grup? Hayır, $d_{14}$ kullanılarak \`11\` satırında $(m_{12}, m_{13}, m_{15}, d_{14})$ 4'lü bloğu ($AB$) kurulur! Ancak $m_4$ ve $m_6$ için $d_{14}$ ile $(m_4, m_6, m_{12}, d_{14})$ grubu ($B\overline{D}$) ve $(m_{13}, m_{15})$ ile $m_{11}$'in kapanması gerekir:
   - $(m_{12}, m_{13}, m_{15}, d_{14}) \implies AB$
   - $(m_4, m_6, m_{12}, d_{14}) \implies B\overline{D}$
   - $m_{11}$ için $(m_{11}, m_{15})$ 2'li grup $\implies ACD$.
   - $\overline{F} = AB + B\overline{D} + ACD \implies$ De Morgan ile **Minimal POS:**
     $$F = (\overline{A} + \overline{B})(\overline{B} + D)(\overline{A} + \overline{C} + \overline{D})$$

### Örnek 3: Evrensel Kapı (NAND-Only) Dönüşümü
Minimal SOP ifademiz $F = \overline{B}\,\overline{D} + \overline{B}\,\overline{C} + \overline{A}D$ iki seviyeli **AND–OR** devresidir. İki kez tümleyen alarak De Morgan uygulayalım:
$$F = \overline{\overline{\overline{B}\,\overline{D} + \overline{B}\,\overline{C} + \overline{A}D}} = \overline{\overline{(\overline{B}\,\overline{D})} \cdot \overline{(\overline{B}\,\overline{C})} \cdot \overline{(\overline{A}D)}}$$
Bu ifade, birinci katmanda 3 adet 2-girişli NAND kapısı (her bir çarpım terimi için) ve ikinci katmanda bunların çıkışlarını birleştiren 1 adet 3-girişli NAND kapısı ile sıfır AND/OR kapısı kullanmadan üretilir! *(Girişlerin tümleyenleri için de tek girişli $\overline{X} = \text{NAND}(X, X)$ kullanılabilir.)*

## 4. Karşılaştırma Tablosu ve Uygulama

| Yöntem / Form | Değişken Sınırı | Çıkış Yapısı | Güçlü Yönü | Zayıf Yönü |
| :--- | :--- | :--- | :--- | :--- |
| **Boole Cebiri** | Sınırsız | Genel (çok seviyeli) | Çok seviyeli çarpanlara ayırma | Sistematik değil, hata riski |
| **Karnaugh Haritası (K-Map)** | 2–5 değişken (pratik $\le 4$) | İki seviyeli SOP/POS | Görsel, hızlı, kesin minimal | $6+$ değişkende okunaksız |
| **Quine–McCluskey** | $5+$ değişken (yazılımsal) | İki seviyeli SOP/POS | Bilgisayarla otomatikleştirilebilir | NP-Zor alt problem (Petrick) |
| **NAND-NAND / NOR-NOR** | Tümü | İki seviyeli evrensel | CMOS teknolojisinde en ucuz ve hızlı kapılar | Üçüncü seviye gerekirse ekstra evirici |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzakları:**
> 1. **Gray Kodu Hatası:** K-Map satır/sütun başlıklarını \`00, 01, 10, 11\` yazmak en yaygın ve tüm çözümü sıfırlayan hatadır; her zaman **\`00, 01, 11, 10\`** kullanın.
> 2. **Geçersiz Grup Boyutu:** Yalnızca $2^k$ ($1, 2, 4, 8, 16$) hücrelik dikdörtgenler gruplanabilir; 3'lü veya 6'lı L-şekilli bloklar geçersizdir.
> 3. **Don't Care Tuzağı:** \`X\` (Don't Care) hücrelerini kapsamak için fazladan terim eklemeyin; \`X\` sadece zorunlu \`1\`'lerin grubunu büyütmek için vardır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. 4 değişkenli bir K-Map üzerinde 8 komşu \`1\` hücresini kapsayan bir oktet (8'li grup) kaç adet değişkeni ortadan kaldırır ve çıkan terim kaç harften oluşur?
2. $F(A, B, C) = \sum m(1, 2, 4, 7)$ fonksiyonu K-Map üzerinde dama tahtası deseni oluşturur. Bu fonksiyon hangi temel mantık kapısına eşittir?
3. POS (Çarpımların Toplamı) elde etmek için K-Map üzerinde neden \`0\`'ları gruplarız?

**Kısa Cevap Anahtarı:**
1. $8 = 2^3$ olduğu için $3$ değişkeni ortadan kaldırır; çıkan terim $4 - 3 = \mathbf{1}$ harften (tek literal) oluşur.
2. Tek sayıda $1$ içeren satırlar aktif olduğu için 3-girişli **XOR** kapısıdır: $F = A \oplus B \oplus C$.
3. \`0\`'ları gruplamak $\overline{F}$'in minimal SOP'unu verir; her iki tarafa De Morgan uygulandığında AND–OR yapısı doğrudan OR–AND (minimal POS) yapısına dönüşür.`,
  },
  {
    id: "bil215-t2",
    courseId: "bil215",
    order: 2,
    title: "Flip-Flop'lar, Uyarı Tabloları ve Senkron Ardışıl Devre Tasarımı",
    summary:
      "D, JK ve T Flip-Flop karakteristik & uyarı tabloları, Mealy vs Moore makineleri ve JK Flip-Flop ile senkron sayıcı/FSM tasarımı.",
    estimatedMinutes: 60,
    difficulty: "zor",
    tags: ["Flip-Flop", "Uyarı Tablosu", "FSM", "Mealy", "Moore", "Sayıcı"],
    sources: [
      {
        id: "s-215-3",
        title: "Digital Design Chapter 5: Synchronous Sequential Logic",
        author: "M. Morris Mano",
        category: "ders-kitabi",
      },
      {
        id: "s-215-2b",
        title: "OMÜ BİL215 Ardışıl Devreler Ders Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`Q^+_D = D, \qquad Q^+_{JK} = J\overline{Q} + \overline{K}Q, \qquad Q^+_T = T \oplus Q`,
      String.raw`T_{\text{clk}} \ge t_{\text{clk-to-Q}} + t_{\text{comb,max}} + t_{\text{setup}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Kombinasyonel devrelerin (toplayıcılar, çoklayıcılar) belleği yoktur; çıkışları yalnızca o anki girişlerin bir fonksiyonudur. Oysa bir işlemci komut sayacını (PC) artırmak, bir trafik ışığını belirli sırada yakmak veya seri hattan gelen bit dizisini hatırlamak için devrenin **geçmiş bilgisini (durum — state)** saklaması gerekir.

Aynı zamanda donanımdaki kapı gecikmeleri yüzünden sinyallerin yarışıp devreyi kararsızlığa sokmasını (race condition) önlemek için tüm durum güncellemeleri ortak bir **saat darbesinin (clock edge)** yükselen veya düşen kenarına kilitlenir. Bu senkron bellek birimlerine **Flip-Flop**, bunlarla kurulan sistemlere ise **Senkron Ardışıl Devreler (FSM)** denir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Latch vs Flip-Flop ve Zamanlama Kısıtları
- **Latch (Mandallama Devresi):** Seviye tetiklemelidir (\`Enable = 1\` olduğu sürece giriş değişimleri çıkışa geçer). Senkron tasarımda şeffaflık tehlikesi yaratır.
- **Flip-Flop:** Kenar tetiklemelidir (yalnızca saatin yükselen $\uparrow$ veya düşen $\downarrow$ kenarında girişi örnekler). Verinin saat kenarından önce sabit kalması gereken süreye **Setup Time ($t_{su}$)**, kenardan sonra sabit kalması gereken süreye **Hold Time ($t_h$)** denir. Bu kuralların ihlali **metastabilite** (belirsiz ara voltaj) doğurur.

### Karakteristik Denklemler ve Uyarı (Excitation) Tablosu
Analizde mevcut girişten sonraki durumu bulmak için **Karakteristik Denklem** ($Q^+$); tasarımda ise istenen $Q(t) \to Q(t+1)$ geçişini sağlayacak girişi belirlemek için **Uyarı Tablosu** kullanılır:

| Geçiş $Q(t) \to Q(t+1)$ | $D$ ($Q^+=D$) | $J\;\; K$ ($Q^+=J\overline{Q}+\overline{K}Q$) | $T$ ($Q^+=T\oplus Q$) |
| :---: | :---: | :---: | :---: |
| \`0 -> 0\` | \`0\` | \`0  X\` | \`0\` |
| \`0 -> 1\` | \`1\` | \`1  X\` | \`1\` |
| \`1 -> 0\` | \`0\` | \`X  1\` | \`1\` |
| \`1 -> 1\` | \`1\` | \`X  0\` | \`0\` |

### Senkron Ardışıl Devre Tasarım Prosedürü (5 Adım)
1. Problemden durum diyagramını çıkar (Moore veya Mealy seç).
2. Eşdeğer durumları indirge ve durumlara ikili kod ata ($n$ durum için $\lceil \log_2 n \rceil$ Flip-Flop).
3. Durum Geçiş Tablosunu oluştur ve kullanılacak Flip-Flop'un uyarı tablosuyla giriş sütunlarını doldur.
4. Her Flip-Flop girişi ve devre çıkışı için K-Map ile minimal ifadeyi bul.
5. Kullanılmayan (Don't Care) durumların sisteme zarar verip vermediğini (self-correcting) kontrol et.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: JK Flip-Flop ile Özel Sıralı 3-Bit Sayıcı Tasarımı
**Soru:** \`000 -> 010 -> 101 -> 111 -> 000\` sırasıyla sayan senkron sayıcıyı JK Flip-Flop'larla tasarlayınız (kullanılmayan durumlar \`001, 011, 100, 110\` Don't Care olsun).

Durum geçiş ve uyarı tablosu ($Q_2 Q_1 Q_0 \to Q_2^+ Q_1^+ Q_0^+$):

| Mevcut $Q_2 Q_1 Q_0$ | Sonraki $Q_2^+ Q_1^+ Q_0^+$ | $J_2\; K_2$ | $J_1\; K_1$ | $J_0\; K_0$ |
| :---: | :---: | :---: | :---: | :---: |
| \`0 0 0\` | \`0 1 0\` | \`0 X\` | \`1 X\` | \`0 X\` |
| \`0 1 0\` | \`1 0 1\` | \`1 X\` | \`X 1\` | \`1 X\` |
| \`1 0 1\` | \`1 1 1\` | \`X 0\` | \`1 X\` | \`X 0\` |
| \`1 1 1\` | \`0 0 0\` | \`X 1\` | \`X 1\` | \`X 1\` |

*(Diğer 4 satır olan \`001, 011, 100, 110\` için tüm $J, K$ girişleri \`X\` olur.)*
3 değişkenli K-Map sadeleştirmeleri ($m_1, m_3, m_4, m_6$ Don't Care):
- **$J_2$:** \`1\` yalnızca $m_2$ (\`010\`), \`0\` yalnızca $m_0$ (\`000\`). $(m_2, m_3, m_6, m_7)$ grubunda $m_7$ \`X\` olduğu için $J_2 = \mathbf{Q_1}$ seçilebilir ($m_0=0, m_2=1$ sağlanır!).
- **$K_2$:** \`1\` yalnızca $m_7$ (\`111\`), \`0\` yalnızca $m_5$ (\`101\`). $(m_2, m_3, m_6, m_7) \implies K_2 = \mathbf{Q_1}$.
- **$J_1$:** \`1\` olanlar $m_0, m_5$, hiç \`0\` yok! Tüm Don't Care'lerle birleşince $J_1 = \mathbf{1}$.
- **$K_1$:** \`1\` olanlar $m_2, m_7$, hiç \`0\` yok! $K_1 = \mathbf{1}$.
- **$J_0$:** \`1\` yalnızca $m_2$ (\`010\`), \`0\` yalnızca $m_0$ (\`000\`) $\implies J_0 = \mathbf{Q_1}$.
- **$K_0$:** \`1\` yalnızca $m_7$ (\`111\`), \`0\` yalnızca $m_5$ (\`101\`) $\implies K_0 = \mathbf{Q_1}$.
*(Sonuç son derece kompakttır: $J_1 = K_1 = 1$ ve $J_2 = K_2 = J_0 = K_0 = Q_1$, yani $Q_1$ her çevrimde terslenirken $Q_2$ ve $Q_0$ yalnızca $Q_1=1$ iken terslenir!)*

### Örnek 2: \`101\` Örtüşen Dizi Algılayıcı — Mealy vs Moore Karşılaştırması
Giriş $X$ üzerinden ardışık bitler gelirken \`101\` dizisi tamamlandığında çıkış $Z = 1$ olsun (örtüşmeye izin var: \`10101\` iki kez \`1\` üretir).
- **Mealy Makinesi (3 Durum: $S_0$ Başlangıç, $S_1$ son bit \`1\`, $S_2$ son iki bit \`10\`):**
  - $S_0$: $X=0 \to S_0/0$, $X=1 \to S_1/0$
  - $S_1$: $X=0 \to S_2/0$, $X=1 \to S_1/0$
  - $S_2$: $X=0 \to S_0/0$, $X=1 \to S_1/1$ *(örtüşme nedeniyle son \`1\` yeni bir \`101\`'in başlangıcıdır, bu yüzden $S_1$'e döner ve aynı anda $Z=1$ verir!)*.
- **Moore Makinesi (4 Durum: $S_0(0), S_1(0), S_2(0), S_3(1)$ — \`101\` algılandı):**
  - Çıkış duruma bağlı olduğu için $S_2$'de $X=1$ gelince $S_3$'e geçilir ($Z=1$); $S_3$'te $X=0 \to S_2$ (\`10\`), $X=1 \to S_1$ (\`1\`). Mealy 3 durumla (2 FF), Moore 4 durumla (2 FF ama +1 durum geçişi) çözer.

### Örnek 3: Verilen Ardışıl Devrenin Analizi
İki adet Flip-Flop'tan oluşan bir devrede giriş denklemleri $D_A = A \oplus X$, $T_B = A + B$ ve çıkış $Y = A \cdot B$ verilmiş olsun. Mevcut durum $AB = 01$ ve giriş $X = 1$ iken sonraki durum ve çıkış:
1. $D_A = 0 \oplus 1 = 1 \implies A^+ = D_A = 1$.
2. $T_B = 0 + 1 = 1 \implies B^+ = T_B \oplus B = 1 \oplus 1 = 0$.
3. Saat kenarından önce mevcut çıkış $Y = 0 \cdot 1 = 0$; saat kenarından hemen sonra yeni durum $A^+B^+ = \mathbf{10}$ ve yeni çıkış $Y^+ = 1 \cdot 0 = 0$ olur.

## 4. Karşılaştırma Tablosu ve Uygulama

| Özellik | Moore Makinesi | Mealy Makinesi |
| :--- | :--- | :--- |
| Çıkışın Bağlılığı | Yalnızca mevcut durum ($Q$) | Mevcut durum ve anlık giriş ($Q, X$) |
| Durum Sayısı | Genellikle daha fazla ($\ge$ Mealy) | Daha az durum |
| Tepki Hızı | Çıkış saat kenarından 1 çevrim sonra değişir | Giriş değiştiği anda (asenkron) tepki verebilir |
| Gürültü / Glitch Riski | Düşük (tamamen senkron çıkış) | Yüksek (giriş gürültüsü çıkışa yansır) |
| Tipik Kullanım | Trafik ışığı, CPU kontrol ünitesi, asansör | Hızlı protokol el sıkışması, veri yolu hakemleri |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzakları:**
> 1. **JK Uyarı Tablosu Yönü:** $0 \to 1$ geçişi için \`1 X\` (Set veya Toggle), $1 \to 0$ için \`X 1\` (Reset veya Toggle) yazılır; bunu $1 \to 1$ (\`X 0\`) ile karıştırmak tüm K-Map'i bozar.
> 2. **Kendi Kendini Düzeltme (Self-Correction):** Sayıcı tasarımında kullanılmayan durumları Don't Care yaptığınızda, devrenin gerçek kapı denklemleriyle o kullanılmayan durumların bir sonraki durumlarını mutlaka kontrol edin! Örneğin Örnek 1'de \`100\` ($Q_1=0$) durumunda $J=K=1$ olduğu için \`100 -> 110 -> 001 -> 011 -> 101\` üzerinden ana döngüye girer (kilitlenme yok).
> 3. **Dizi Algılayıcıda Örtüşme:** Soruda "overlapping" (örtüşen) kelimesi geçiyorsa başarı durumundan sonra başlangıç durumuna ($S_0$) değil, en uzun geçerli öneki temsil eden ara duruma ($S_1$ veya $S_2$) dönün.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Bir JK Flip-Flop'un $J$ ve $K$ girişlerini birbirine bağlayıp tek bir giriş $X$ verirseniz elde edilen eleman hangi Flip-Flop'a dönüşür?
2. 6 farklı duruma sahip bir Moore makinesini Binary kodlama yerine **One-Hot** kodlama ile tasarlasaydınız kaç adet Flip-Flop kullanmanız gerekirdi?
3. Kurduğunuz sistemde $t_{\text{clk-to-Q}} = 2\text{ ns}$, kombinasyonel mantık gecikmesi $t_{\text{comb}} = 7\text{ ns}$ ve $t_{\text{setup}} = 1\text{ ns}$ ise devrenin çalışabileceği maksimum saat frekansı ($f_{\max}$) kaç MHz'dir?

**Kısa Cevap Anahtarı:**
1. $Q^+ = X\overline{Q} + \overline{X}Q = X \oplus Q$ olduğundan **T Flip-Flop**'a dönüşür.
2. Binary kodlamada $\lceil \log_2 6 \rceil = 3$ Flip-Flop; One-Hot kodlamada ise her durum için 1 adet olmak üzere **6** Flip-Flop gerekir.
3. $T_{\min} = 2 + 7 + 1 = 10\text{ ns} \implies f_{\max} = \frac{1}{10 \times 10^{-9}\text{ s}} = \mathbf{100\text{ MHz}}$.`,
  },
];
