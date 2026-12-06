import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL309_TOPICS: Topic[] = [
  {
    id: "bil309-t1",
    courseId: "bil309",
    order: 1,
    title: "Normalizasyon (1NF–BCNF), Fonksiyonel Bağımlılıklar ve Ayrıştırma",
    summary:
      "Armstrong aksiyomları, kapanış (X+) ile aday anahtar bulma, 1NF/2NF/3NF/BCNF kuralları ve kayıpsız/bağımlılık koruyan ayrıştırma örnekleri.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Normalizasyon", "BCNF", "3NF", "Aday Anahtar", "Armstrong"],
    sources: [
      {
        id: "s-309-1",
        title: "Fundamentals of Database Systems (Ch. 14-15)",
        author: "Ramez Elmasri & Shamkant B. Navathe",
        category: "ders-kitabi",
      },
      {
        id: "s-309-2",
        title: "OMÜ BİL309 Normalizasyon Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`X \to Y \text{ BCNF'dedir } \iff Y \subseteq X \text{ veya } X \text{ süper anahtardır}`,
      String.raw`(R_1 \cap R_2) \to R_1 \;\lor\; (R_1 \cap R_2) \to R_2 \implies \text{Kayıpsız Birleştirme (Lossless Join)}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

İlişkisel veritabanı tasarımında tüm verileri tek bir dev tabloya ("Universal Relation") yığmak, başlangıçta birleştirme (\`JOIN\`) maliyetini ortadan kaldırıyor gibi görünse de ciddi veri bütünlüğü sorunlarına yol açar. Aynı bölüm adının veya öğretim üyesi ofis numarasının binlerce öğrenci satırında tekrar etmesi (**veri tekrarı — redundancy**), üç temel anomaliyi doğurur:
- **Ekleme Anomalisi (Insertion Anomaly):** Henüz öğrencisi olmayan yeni bir bölüm sisteme eklenemez; çünkü öğrenci numarası birincil anahtarın parçasıdır ve \`NULL\` bırakılamaz.
- **Güncelleme Anomalisi (Update Anomaly):** Bir bölüm başkanının değişmesi, o bölümdeki tüm öğrenci satırlarının tek tek güncellenmesini gerektirir; bir satır unutulursa veritabanı tutarsızlaşır.
- **Silme Anomalisi (Deletion Anomaly):** Bir bölümdeki son öğrenci mezun olup kaydı silindiğinde, bölüme ait tüm meta veriler de yanlışlıkla yok olur.

Normalizasyon, ilişkileri matematiksel fonksiyonel bağımlılık kurallarına göre kontrollü biçimde alt tablolara bölerek bu anomalileri ortadan kaldıran sistematik bir şema mühendisliği sürecidir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

Bir $R$ şeması üzerinde $X, Y \subseteq R$ öznitelik kümeleri için **Fonksiyonel Bağımlılık ($X \to Y$)**, aynı $X$ değerine sahip her iki satırın zorunlu olarak aynı $Y$ değerine sahip olması anlamına gelir ($t_1[X] = t_2[X] \implies t_1[Y] = t_2[Y]$).

Verilen bir $F$ bağımlılık kümesinden mantıksal olarak türetilebilen tüm bağımlılıkların kümesi $F^+$ ile gösterilir ve **Armstrong Aksiyomları** ile (hem sağlam hem tam — *sound and complete*) hesaplanır:
1. **Yansıma (Reflexivity):** $Y \subseteq X \implies X \to Y$ (aşikar/trivial bağımlılık).
2. **Genişletme (Augmentation):** $X \to Y \implies XZ \to YZ$.
3. **Geçişlilik (Transitivity):** $X \to Y \land Y \to Z \implies X \to Z$.
*(Türetilen pratik kurallar: Birleştirme $X \to Y, X \to Z \implies X \to YZ$ ve Ayrıştırma $X \to YZ \implies X \to Y, X \to Z$.)*

Bir $X$ kümesinin $F$ altındaki **Öznitelik Kapanışı ($X^+$)**, $X$'ten $F$ kurallarıyla belirlenebilen tüm özniteliklerin kümesidir. $X^+ = R$ ise $X$ bir **Süper Anahtar**, hiçbir öz altkümesi süper anahtar değilse **Aday Anahtar (Candidate Key)** olur. Herhangi bir aday anahtarın parçası olan özniteliklere **Asal Öznitelik (Prime Attribute)** denir.

### Normal Formların Hiyerarşisi
- **1NF:** Tüm alanlar atomiktir; hücre içinde liste, dizi veya tekrarlayan grup bulunmaz.
- **2NF:** 1NF sağlanır ve hiçbir asal olmayan öznitelik, herhangi bir aday anahtarın **öz altkümesine** (kısmi) bağımlı değildir.
- **3NF:** 2NF sağlanır ve her aşikar olmayan $X \to A$ ($A \notin X$) bağımlılığı için ya **$X$ süper anahtardır** ya da **$A$ asal özniteliktir**.
- **BCNF (Boyce-Codd Normal Formu):** Her aşikar olmayan $X \to A$ ($A \notin X$) bağımlılığı için **$X$ mutlaka süper anahtardır**.

Bir ayrıştırmanın ($R \to \{R_1, R_2\}$) geçerli olabilmesi için **Kayıpsız Birleştirme (Lossless Join)** şartı sağlanmalıdır: $(R_1 \cap R_2)^+$ kümesi ya $R_1$'i ya da $R_2$'yi kapsamalıdır ($R_1 \cap R_2 \to R_1$ veya $R_1 \cap R_2 \to R_2$). Ayrıca her $f \in F$'nin tek bir $R_i$ içinde doğrulanabilmesi **Bağımlılık Korunumu (Dependency Preservation)** olarak adlandırılır.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Öznitelik Kapanışı ile Tüm Aday Anahtarları Bulma
$R(A, B, C, D, E)$ şeması üzerinde $F = \{AB \to C,\; C \to D,\; D \to E,\; E \to A\}$ verilmiş olsun. Tüm aday anahtarları ve asal öznitelikleri bulalım:

1. **Sağ Tarafta Görünmeyen Öznitelikleri Belirleme (Çekirdek Kuralı):**
   - Sağ taraflarda yer alanlar: $\{C, D, E, A\}$.
   - Sağ tarafta **hiç görünmeyen** öznitelik yalnızca **$B$**'dir. Bu nedenle $B$ her aday anahtarın içinde mutlaka yer almak zorundadır.
2. **Kapanış ($X^+$) Testleri:**
   - $(B)^+ = \{B\} \neq R$ (tek başına yetersiz).
   - İkili kombinasyonları deneyelim:
     - $(AB)^+$: $AB \to C$ ile $ABC$, $C \to D$ ile $ABCD$, $D \to E$ ile $ABCDE = R$. Dolayısıyla **\`AB\` aday anahtardır**.
     - $(BC)^+$: $C \to D$ ile $BCD$, $D \to E$ ile $BCDE$, $E \to A$ ile $ABCDE = R$. Dolayısıyla **\`BC\` aday anahtardır**.
     - $(BD)^+$: $D \to E$ ile $BDE$, $E \to A$ ile $ABDE$, $AB \to C$ ile $ABCDE = R$. Dolayısıyla **\`BD\` aday anahtardır**.
     - $(BE)^+$: $E \to A$ ile $ABE$, $AB \to C$ ile $ABCE$, $C \to D$ ile $ABCDE = R$. Dolayısıyla **\`BE\` aday anahtardır**.
3. **Sonuç:** Aday anahtarlar: $\{AB, BC, BD, BE\}$. Tüm öznitelikler ($A, B, C, D, E$) en az bir aday anahtarda geçtiği için hepsi **asal özniteliktir**. Tablo zaten 3NF'dedir; ancak $C, D, E$ süper anahtar olmadığı için BCNF'de değildir.

---

### Örnek 2: Gerçekçi Şemada 1NF -> 2NF -> 3NF -> BCNF Dönüşümü
\`DersKayit(OgrNo, DersKod, OgrAd, BolumKod, BolumAd, HocaOfis, Not)\` tablosunda bağımlılıklar:
- $F = \{\text{OgrNo, DersKod} \to \text{Not},\; \text{OgrNo} \to \text{OgrAd, BolumKod},\; \text{BolumKod} \to \text{BolumAd},\; \text{DersKod} \to \text{HocaOfis}\}$

**Adım 1 (Aday Anahtar):** Sağda hiç olmayanlar \`OgrNo\` ve \`DersKod\` olduğundan tek aday anahtar $(\text{OgrNo, DersKod})$'dur.
**Adım 2 (2NF İhlalleri — Kısmi Bağımlılıklar):**
- $\text{OgrNo} \to \text{OgrAd, BolumKod}$ ve $\text{DersKod} \to \text{HocaOfis}$ bağımlılıkları bileşik anahtarın yalnızca bir parçasına bağlı olduğu için 2NF ihlal edilir. Bölelim:
  - \`Kayit(OgrNo, DersKod, Not)\` (2NF, 3NF, BCNF)
  - \`Ders(DersKod, HocaOfis)\` (2NF, 3NF, BCNF)
  - \`Ogrenci(OgrNo, OgrAd, BolumKod, BolumAd)\` (2NF sağlandı; ancak geçişli bağımlılık var!)
**Adım 3 (3NF İhlali — Geçişli Bağımlılık):**
- \`Ogrenci\` içinde $\text{OgrNo} \to \text{BolumKod} \to \text{BolumAd}$ geçişliliği vardır; \`BolumKod\` süper anahtar ve \`BolumAd\` asal olmadığı için 3NF bozulur. Bölelim:
  - \`Ogrenci(OgrNo, OgrAd, BolumKod)\` (BCNF)
  - \`Bolum(BolumKod, BolumAd)\` (BCNF)
Sonuçta elde edilen 4 tablo da hem **BCNF**'dedir hem de tüm bağımlılıkları korur ve kayıpsız birleşir.

---

### Örnek 3: BCNF Ayrıştırması ve Bağımlılık Korunumu Ödünleşmesi
$R(A, B, C, D)$ üzerinde $F = \{AB \to C,\; C \to D,\; D \to A\}$ verilmiş olsun (aday anahtarlar: $AB, BC, BD$).
1. **BCNF İhlal Kontrolü:** $C \to D$ ve $D \to A$ bağımlılıklarının sol tarafları süper anahtar değildir.
2. **$C \to D$ İle Ayrıştırma:**
   - $R_1(C, D)$: İzdüşen FD yalnızca $C \to D$. Aday anahtar $C$, dolayısıyla $R_1$ **BCNF'dedir**.
   - $R_2(A, B, C)$: Kalan öznitelikler $\{A, B, C\}$. Burada geçerli olan türetilmiş bağımlılıklar $AB \to C$ ve $C \to A$ ($C \to D$ ve $D \to A$'dan geçişlilikle!).
   - $R_2$'de aday anahtarlar $AB$ ve $BC$'dir; ancak $C \to A$ bağımlılığında $C$ süper anahtar olmadığı için $R_2$ hâlâ **BCNF'de değildir**!
3. **$R_2$'yi $C \to A$ İle Tekrar Ayrıştırma:**
   - $R_{21}(C, A)$ ($C \to A$, BCNF) ve $R_{22}(B, C)$ (aşikar olmayan FD yok, aday anahtar $BC$, BCNF).
4. **Kayıpsız Birleştirme ve Bağımlılık Korunumu Denetimi:**
   - İlk bölmede $R_1 \cap R_2 = \{C\}$ ve $C \to D$ ile $R_1$ belirlenir (Lossless).
   - İkinci bölmede $R_{21} \cap R_{22} = \{C\}$ ve $C \to A$ ile $R_{21}$ belirlenir (Lossless).
   - Ancak $AB \to C$ bağımlılığı tek başına ne $R_1$, ne $R_{21}$, ne de $R_{22}$ içinde yer alır; yani BCNF sağlanırken **$AB \to C$ bağımlılık korunumu kaybedilmiştir**. (3NF sentez algoritması seçilseydi bağımlılık korunurdu.)

## 4. Karşılaştırma Tablosu ve Uygulama

| Normal Form | Biçimsel Kısıt (Her aşikar olmayan $X \to A$ için) | Giderilen Anomali Türü | Kayıpsız Birleştirme | Bağımlılık Korunumu |
| :--- | :--- | :--- | :--- | :--- |
| **1NF** | Öznitelik değerleri atomiktir | Tekrarlayan gruplar / çoklu hücre | Başlangıç şeması | Başlangıç şeması |
| **2NF** | Kısmi bağımlılık yok ($X \not\subset \text{Aday Anahtar}$) | Bileşik anahtar parçasına bağlı tekrarlar | Her zaman mümkün | Her zaman mümkün |
| **3NF** | $X$ süper anahtar **veya** $A$ asal öznitelik | Geçişli (transitive) bağımlılıklar | **Her zaman garanti** | **Her zaman garanti** |
| **BCNF** | **$X$ mutlaka süper anahtar** | Örtüşen aday anahtarlar arası bağımlılık | **Her zaman garanti** | Bazen kaybedilebilir |

Endüstriyel OLTP sistemlerinde (bankacılık, e-ticaret sipariş yönetimi) varsayılan hedef **3NF / BCNF** iken; veri ambarlarında (OLAP / Data Warehouse) analitik okuma hızını artırmak için kontrollü **denormalizasyon** (Star Schema) uygulanır.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzağı 1 (Aday Anahtar Ararken Tek Kapanışla Yetinme):** $X^+ = R$ bulduğunuzda $X$ yalnızca bir **süper anahtardır**; aday anahtar olduğunu söylemek için $X$'in hiçbir öz altkümesinin $R$'yi vermediğini mutlaka kontrol edin.
>
> **Sınav Tuzağı 2 (3NF vs BCNF Farkı):** Bir tabloda tüm öznitelikler aday anahtarların parçasıysa (hepsi asalsa), tablo otomatik olarak **3NF'dedir**; ancak bu tablo BCNF olmak zorunda değildir (Örnek 3'teki $R(A,B,C,D)$).
>
> **Sınav Tuzağı 3 (BCNF Ayrıştırmada Türetilmiş Bağımlılıkları Unutmak):** $R$'den bir özniteliği attığınızda (örneğin $D$'yi $R_1$'e ayırdığınızda), $R_2$'de $C \to D$ ve $D \to A$ üzerinden gelen gizli $C \to A$ bağımlılığını kontrol etmezseniz BCNF'yi tamamlayamazsınız; daima $F^+$ izdüşümünü kontrol edin.
>
> **Sınav Tuzağı 4:** Kayıpsız birleştirme testi için $R_1 \cap R_2 = \emptyset$ ise birleştirme **kayıplıdır** (Kartezyen çarpım üretir!). Ortak öznitelik kümesi en az bir parçanın süper anahtarı olmalıdır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $R(A, B, C, D)$ üzerinde $F = \{A \to B,\; B \to C,\; C \to D\}$ verilmişse aday anahtar nedir ve tablo en yüksek hangi normal formdadır?
2. $R(A, B, C)$ üzerinde $F = \{A \to B,\; B \to C\}$ şeması $R_1(A, B)$ ve $R_2(B, C)$ olarak bölünürse bu ayrıştırma kayıpsız mıdır? Neden?
3. Her zaman hem **kayıpsız** hem de **bağımlılık koruyan** ayrıştırma garantisi veren en yüksek normal form hangisidir?

**Kısa Cevap Anahtarı:**
1. Sağda hiç olmayan tek öznitelik $A$ olduğundan tek aday anahtar **$A$**'dır ($A^+ = ABCD$). $B \to C$ ve $C \to D$ geçişli bağımlılıkları nedeniyle tablo **2NF'dedir** (3NF değildir).
2. Evet, kayıpsızdır; çünkü $R_1 \cap R_2 = \{B\}$ ve $B^+ = \{B, C\} \supseteq R_2$'dir (ortak öznitelik $R_2$'nin süper anahtarıdır).
3. **3NF** (Bernstein'ın 3NF sentez algoritması ile her zaman hem lossless join hem dependency preservation garanti edilir).`,
  },
  {
    id: "bil309-t2",
    courseId: "bil309",
    order: 2,
    title: "İlişkisel Cebir, İleri SQL (JOIN, Window Functions) ve ACID",
    summary:
      "Seçim/Projeksiyon/Doğal Birleştirme/Bölümleme operatörleri, SQL CTE & pencere fonksiyonları, ACID özellikleri ve Strict 2PL serileştirilebilirlik.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["SQL", "İlişkisel Cebir", "ACID", "Strict 2PL", "Window Functions"],
    sources: [
      {
        id: "s-309-3",
        title: "Fundamentals of Database Systems (Ch. 8, 20-21)",
        author: "Ramez Elmasri & Shamkant B. Navathe",
        category: "ders-kitabi",
      },
      {
        id: "s-309-4",
        title: "OMÜ BİL309 SQL ve İşlem Yönetimi Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`R(A,B) \div S(B) = \pi_A(R) - \pi_A\big((\pi_A(R) \times S) - R\big)`,
      String.raw`\pi_{\text{ad, soyad}}\big(\sigma_{\text{gano} > 3.0}(\text{Ogrenci}) \bowtie \text{Bolum}\big)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

SQL deklaratif bir dildir: veritabanına veriyi *nasıl* arayacağını değil, *ne* istediğinizi söylersiniz. Veritabanı motorunun sorgu iyileştiricisi (**Query Optimizer**), yazdığınız SQL metnini matematiksel bir **İlişkisel Cebir** ifadesi ağacına dönüştürerek en ucuz yürütme planını seçer (örneğin filtrelemeyi birleştirmeden önce yaparak ara tablo boyutunu küçültür). Bu nedenle İlişkisel Cebir bilmek yalnızca sınav sorusu çözmek değil, yavaş SQL sorgularını hızlandırmanın da temelidir.

Öte yandan çok kullanıcılı bir veritabanında yüzlerce oturum aynı anda okuma ve yazma yapar. Eşzamanlılık kontrolü ve kurtarma mekanizması olmazsa **Lost Update** (bir işlemin diğerinin yazmasını ezmesi), **Dirty Read** (henüz iptal edilecek kirli veriyi okuma) ve **Sistem Çökmesi Veri Kaybı** oluşur. **ACID** ilkeleri ve kilitleme protokolleri bu kaosu matematiksel serileştirilebilirliğe dönüştürür.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### İlişkisel Cebir Temel ve Türetilmiş Operatörler
- **Seçim ($\sigma_p(R)$):** $p$ koşulunu sağlayan satırları süzer (yatay dilimleme — SQL \`WHERE\`).
- **Projeksiyon ($\pi_{A_1, \dots, A_k}(R)$):** Yalnızca belirtilen sütunları alır ve küme mantığı gereği tekrarları eler (SQL \`SELECT DISTINCT\`).
- **Küme Farkı ($R - S$) ve Kartezyen Çarpım ($R \times S$):** İki ilişkinin uyumlu sütunlarda farkı veya tüm satır ikilileri.
- **Doğal Birleştirme ($R \bowtie S$) ve $\theta$-Birleştirme ($R \bowtie_\theta S$):** Ortak özniteliklerin eşitliğine veya genel $\theta$ koşuluna göre eşleştirme.
- **Bölümleme ($R(A, B) \div S(B)$):** $S$'deki **tüm** değerlerle eşleşen $A$ değerlerini döndürür (evrensel niceleyici $\forall$).

### İleri SQL Yürütme Sırası ve Pencere Fonksiyonları
Mantıksal SQL yürütme sırası yazım sırasından farklıdır:
\`FROM / JOIN\` $\to$ \`WHERE\` $\to$ \`GROUP BY\` $\to$ \`HAVING\` $\to$ **Pencere Fonksiyonları (\`OVER\`)** $\to$ \`SELECT\` $\to$ \`DISTINCT\` $\to$ \`ORDER BY\` $\to$ \`LIMIT\`.
Pencere fonksiyonları (\`ROW_NUMBER\`, \`RANK\`, \`DENSE_RANK\`, \`SUM() OVER\`), \`GROUP BY\` gibi satırları tek satıra sıkıştırmadan her satırın yanında kendi bölmesi (\`PARTITION BY\`) üzerinden hesaplama yapar.

### ACID ve Çakışma Serileştirilebilirliği (Conflict Serializability)
- **Atomicity:** İşlem ya tamamen \`COMMIT\` olur ya tamamen \`ROLLBACK\` edilir (**Undo Log**).
- **Consistency:** İşlem öncesi ve sonrası tüm şema kısıtları (\`PK, FK, CHECK\`) korunur.
- **Isolation:** Eşzamanlı yürütülen $S$ çizelgesi, aynı işlemlerin bir seri sırayla yürütülmesine eşdeğer sonuç üretmelidir. İki işlem farklı işlemlere aitse, aynı veri öğesine ($Q$) erişiyorsa ve en az biri \`WRITE\` ise (**RW, WR, WW**) aralarında **çakışma (conflict)** vardır. Her işlem bir düğüm, her çakışma $T_i \to T_j$ yönlü kenar olarak çizildiğinde oluşan **Öncelik Çizgesi (Precedence Graph)** döngü içermiyorsa çizelge **Conflict Serializable**'dır (topolojik sıralama eşdeğer seri sırayı verir).
- **Strict 2PL (Strict Two-Phase Locking):** İşlemler kilitleri büyütme fazında alır ve **tüm özel (\`X\`) kilitleri** yalnızca \`COMMIT\` veya \`ABORT\` anında bırakır; böylece hem Conflict Serializability garanti edilir hem de **Cascading Rollback** önlenir.
- **Durability:** **WAL (Write-Ahead Logging)** ile veri sayfaları diske yazılmadan önce günlük kayıtları kalıcı diske yazılır (**Redo Log**).

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: İlişkisel Cebir Bölümleme ($\div$) ve SQL Eşdeğeri
Şema: \`Ogrenci(oid, ad)\`, \`ZorunluDers(did)\`, \`Kayit(oid, did)\`.
**Soru:** *Tüm zorunlu dersleri alan öğrencilerin \`oid\` ve \`ad\` bilgilerini bulunuz.*

1. **Bölümleme Operatörü ile Kısa İfade:**
   $$\pi_{\text{oid, ad}}\Big(\big(\pi_{\text{oid, did}}(\text{Kayit}) \div \pi_{\text{did}}(\text{ZorunluDers})\big) \bowtie \text{Ogrenci}\Big)$$
2. **Temel 5 Operatörle Açık İfade (Sınavda sık istenir!):**
   - Önce hiçbir dersi eksik olmayan öğrencileri bulmak için "eksik dersi olan öğrencileri" tüm öğrencilerden çıkarırız:
   $$\text{TumAdaylar} = \pi_{\text{oid}}(\text{Kayit}) \times \pi_{\text{did}}(\text{ZorunluDers})$$
   $$\text{EksikDersiOlanlar} = \pi_{\text{oid}}\big(\text{TumAdaylar} - \pi_{\text{oid, did}}(\text{Kayit})\big)$$
   $$\text{Sonuc} = \pi_{\text{oid, ad}}\Big(\big(\pi_{\text{oid}}(\text{Kayit}) - \text{EksikDersiOlanlar}\big) \bowtie \text{Ogrenci}\Big)$$
3. **Çift Olumsuzlamalı SQL Karşılığı (\`NOT EXISTS\`):**
   \`\`\`sql
   SELECT o.oid, o.ad
   FROM Ogrenci o
   WHERE NOT EXISTS (
       SELECT z.did FROM ZorunluDers z
       WHERE NOT EXISTS (
           SELECT 1 FROM Kayit k
           WHERE k.oid = o.oid AND k.did = z.did
       )
   );
   \`\`\`

---

### Örnek 2: CTE, JOIN ve Pencere Fonksiyonları ile Analitik Sorgu
\`Ogrenciler(oid, ad_soyad, bolum_id, gano)\` ve \`Bolumler(bolum_id, bolum_adi)\` tabloları üzerinde her bölümdeki GANO'su en yüksek ilk 2 sırayı (\`DENSE_RANK\` ile eşit puanlılar aynı sırada kalacak şekilde) ve bölüm içi GANO ortalamasıyla farkını döndüren sorguyu yazalım:

\`\`\`sql
WITH BolumAnaliz AS (
    SELECT
        b.bolum_adi,
        o.ad_soyad,
        o.gano,
        AVG(o.gano) OVER (PARTITION BY b.bolum_id) AS bolum_ort,
        DENSE_RANK() OVER (
            PARTITION BY b.bolum_id
            ORDER BY o.gano DESC
        ) AS basari_sirasi
    FROM Ogrenciler o
    INNER JOIN Bolumler b ON o.bolum_id = b.bolum_id
)
SELECT
    bolum_adi,
    ad_soyad,
    gano,
    ROUND(gano - bolum_ort, 2) AS ort_farki,
    basari_sirasi
FROM BolumAnaliz
WHERE basari_sirasi <= 2
ORDER BY bolum_adi ASC, basari_sirasi ASC;
\`\`\`
**Dikkat:** \`WHERE basari_sirasi <= 2\` filtresi doğrudan iç sorguda yazılamaz; çünkü pencere fonksiyonları SQL'de \`WHERE\` aşamasından **sonra** hesaplanır. Bu yüzden CTE (\`WITH\`) içinde sarılması zorunludur.

---

### Örnek 3: Çakışma Serileştirilebilirliği (Precedence Graph) Testi
Üç işlemden oluşan şu eşzamanlı çizelgeyi inceleyelim:
$$S: \; R_1(X),\; R_2(Y),\; W_1(X),\; R_2(X),\; W_2(Y),\; R_3(Y),\; W_3(X)$$

1. **Çakışan İşlem Çiftlerini (RW, WR, WW) Bulma:**
   - **$X$ veri öğesi üzerinde:**
     - $R_1(X) \to W_3(X)$ (RW) $\implies T_1 \to T_3$
     - $W_1(X) \to R_2(X)$ (WR) $\implies T_1 \to T_2$
     - $W_1(X) \to W_3(X)$ (WW) $\implies T_1 \to T_3$
     - $R_2(X) \to W_3(X)$ (RW) $\implies T_2 \to T_3$
   - **$Y$ veri öğesi üzerinde:**
     - $R_2(Y)$ ve $W_2(Y)$'den sonra $R_3(Y)$ gelir (WR) $\implies T_2 \to T_3$.
2. **Öncelik Çizgesi Kenarları:** $T_1 \to T_2$, $T_1 \to T_3$, $T_2 \to T_3$.
3. **Döngü Kontrolü ve Sonuç:** Çizgede hiç yönlü döngü yoktur! O halde $S$ çizelgesi **Conflict Serializable**'dır ve topolojik sıraya göre tek geçerli eşdeğer seri sıra **$T_1 \to T_2 \to T_3$** olur. Eğer çizelgenin başına $R_3(X)$ eklenmiş olsaydı $R_3(X) \to W_1(X)$ nedeniyle $T_3 \to T_1$ kenarı oluşur, $T_1 \to T_3 \to T_1$ döngüsü çıkar ve çizelge serileştirilemez hale gelirdi.

## 4. Karşılaştırma Tablosu ve Uygulama

| SQL İzolasyon Seviyesi | Dirty Read | Non-Repeatable Read | Phantom Read | Tipik Kilit / MVCC Davranışı |
| :--- | :---: | :---: | :---: | :--- |
| **READ UNCOMMITTED** | Oluşabilir | Oluşabilir | Oluşabilir | Okuma kilidi yok |
| **READ COMMITTED** | **Önlenir** | Oluşabilir | Oluşabilir | Kısa süreli okuma kilidi veya satır anlık görüntüsü (PostgreSQL varsayılanı) |
| **REPEATABLE READ** | **Önlenir** | **Önlenir** | Oluşabilir* | İşlem sonuna dek okuma/yazma kilitleri (MySQL InnoDB varsayılanı) |
| **SERIALIZABLE** | **Önlenir** | **Önlenir** | **Önlenir** | Aralık kilitleri (Gap/Next-Key Lock) veya SSI (Serializable Snapshot Isolation) |

*(Not: PostgreSQL ve MySQL InnoDB'nin MVCC implementasyonları Repeatable Read seviyesinde de çoğu phantom durumunu önler; ancak ANSI SQL standardı tabloda gösterildiği gibidir.)*

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzağı 1 (Pencere Fonksiyonunu \`WHERE\` İçinde Kullanmak):** \`SELECT ... WHERE ROW_NUMBER() OVER (...) = 1\` SQL sözdizimi hatası verir; pencere fonksiyonu sonucuna göre filtreleme yapmak için mutlaka Alt Sorgu veya CTE (\`WITH\`) kullanın.
>
> **Sınav Tuzağı 2 (Precedence Graph'ta RR Çiftleri):** İki farklı işlemin aynı veriyi ardışık okuması ($R_1(X), R_2(X)$) çakışma **değildir**; çakışma kenarı çizmek için ikiliden en az biri mutlaka \`WRITE\` olmalıdır.
>
> **Sınav Tuzağı 3 (Strict 2PL vs Deadlock):** Strict 2PL serileştirilebilirliği garanti eder ama **kilitlenmeyi (deadlock) önlemez!** İki işlem karşılıklı \`S\` kilidini \`X\` kilidine yükseltmek isterse deadlock oluşur; DBMS bunu Wait-For Graph veya timeout ile tespit edip kurban işlemi rollback eder.
>
> **Sınav Tuzağı 4:** İlişkisel cebirde projeksiyon ($\pi$) matematiksel olarak **tekrar eden satırları atar**; SQL'deki \`SELECT\` ise \`DISTINCT\` yazmadıkça tekrarları korur (multiset/bag semantiği).

## 6. Kendini Dene (Mini Kontrol Soruları)

1. \`RANK()\` ile \`DENSE_RANK()\` arasındaki fark \`[95, 95, 90]\` puanları için nasıl çıktı üretir?
2. $S: R_1(A), W_2(A), R_2(B), W_1(B)$ çizelgesi Conflict Serializable mıdır? Öncelik çizgesini çıkarınız.
3. Strict 2PL protokolünde bir işlem \`COMMIT\` olmadan önce paylaştığı (\`S\`) veya özel (\`X\`) kilitlerini bırakırsa hangi iki sorun ortaya çıkabilir?

**Kısa Cevap Anahtarı:**
1. \`RANK()\`: \`1, 1, 3\` (boşluk bırakır); \`DENSE_RANK()\`: \`1, 1, 2\` (ardışık devam eder).
2. $A$ üzerinde $R_1(A) \to W_2(A) \implies T_1 \to T_2$; $B$ üzerinde $R_2(B) \to W_1(B) \implies T_2 \to T_1$. Döngü olduğu için **Conflict Serializable değildir**.
3. Özel (\`X\`) kilit erken bırakılırsa başka işlem yazılan veriyi okuyabilir (**Dirty Read** ve olası iptalde **Cascading Rollback**); kilit alınıp bırakıldıktan sonra tekrar kilit alınırsa serileştirilebilirlik bozulur.`,
  },
  {
    id: "bil309-t3",
    courseId: "bil309",
    order: 3,
    title: "B+ Ağacı İndeksleme ve Disk I/O Maliyet Analizi",
    summary:
      "B+ Ağacının B-Ağacından farkı, düğüm sırası (order p) hesabı, ekleme/bölünme mekanizması ve Kümelenmiş vs İkincil İndeks disk I/O analizi.",
    estimatedMinutes: 45,
    difficulty: "orta",
    tags: ["B+ Tree", "İndeksleme", "Clustered Index", "Fan-out", "Disk I/O"],
    sources: [
      {
        id: "s-309-5",
        title: "Fundamentals of Database Systems (Ch. 17: Indexing Structures)",
        author: "Ramez Elmasri & Shamkant B. Navathe",
        category: "ders-kitabi",
      },
      {
        id: "s-309-6",
        title: "Database Management Systems (Ch. 10: Tree-Structured Indexing)",
        author: "Raghu Ramakrishnan & Johannes Gehrke",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`p \cdot P + (p - 1) \cdot K \le B \quad (\text{İç Düğüm Sırası } p)`,
      String.raw`p_{\text{leaf}} \cdot (K + P_r) + P \le B \quad (\text{Yaprak Kapasitesi } p_{\text{leaf}})`,
      String.raw`h \le \lceil \log_{\lceil p/2 \rceil}(N_{\text{yaprak}}) \rceil + 1`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Milyonlarca satırlık bir tablo disk üzerinde binlerce veri bloğuna (sayfaya) yayılmıştır. İndeks yoksa \`WHERE ogrenci_no = 21060142\` gibi tek satırlık bir sorgu bile tüm blokları sırayla okuyarak (**Full Table Scan** — $O(N_{\text{blok}})$ disk I/O) saniyelerce sürebilir. RAM'de çalışan klasik ikili arama ağaçları (AVL, Red-Black Tree) her düğümde yalnızca 1 anahtar tutar ve dallanma faktörü 2'dir; diskte her düğüm geçişi milisaniyeler süren bir blok okuma maliyeti doğurduğu için 20–30 seviyeli bir ikili ağaç disk tabanlı veritabanlarında kullanılamaz.

**B+ Ağacı**, disk bloklarının boyutuna ($4\text{ KB}$–$16\text{ KB}$) tam uyum sağlayacak biçimde tasarlanmış dengeli çok yollu bir arama ağacıdır. Tek bir düğüme yüzlerce yönlendirici anahtar sığdırarak (**yüksek fan-out**) ağacın yüksekliğini 3–4 seviyede sabitler; böylece 100 milyon satırlık bir tabloda dahi herhangi bir kayda yalnızca 3–4 disk okumasında erişilir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

Elmasri-Navathe notasyonuna göre $p$ iç düğüm sırası (maksimum çocuk/blok işaretçisi sayısı) ve $p_{\text{leaf}}$ yaprak düğüm maksimum kayıt işaretçisi sayısı olmak üzere bir B+ Ağacının temel kuralları şunlardır:

1. **İç Düğümler (Internal Nodes):** Yalnızca yönlendirici arama anahtarları ($K$) ve çocuk blok işaretçileri ($P$) içerir; **hiçbir veri/kayıt işaretçisi ($P_r$) tutmaz**. Her iç düğüm $\langle P_1, K_1, P_2, K_2, \dots, P_{q-1}, K_{q-1}, P_q \rangle$ yapısındadır ve kök hariç en az $\lceil p/2 \rceil$, en fazla $p$ çocuk işaretçisi barındırır ($K_{i-1} < \text{Subtree}(P_i) \le K_i$ veya seçilen kurala göre $\le / <$). Maksimum $p$ değeri disk blok boyutu $B$ üzerinden çözülür:
   $$p \cdot P + (p - 1) \cdot K \le B$$
2. **Yaprak Düğümler (Leaf Nodes):** Tablodaki tüm arama anahtarı değerlerini ve karşılık gelen veri kaydı/sayfa işaretçilerini ($P_r$) tutar. En sonda bir sonraki yaprak bloğuna bağlanan $P_{\text{next}}$ işaretçisi vardır (çift yönlü bağlı liste):
   $$p_{\text{leaf}} \cdot (K + P_r) + P \le B$$
   Kök hariç her yaprak en az $\lfloor p_{\text{leaf}} / 2 \rfloor$ anahtar tutar.
3. **Bölünme (Split) Farkı — Kritik Mekanizma:**
   - **Yaprak dolduğunda ($p_{\text{leaf}} + 1$ anahtar):** İkiye bölünür; orta anahtarın kendisi sağ (veya sol) yaprakta **kalmaya devam eder** ve bir **kopyası** üst iç düğüme gönderilir (çünkü tüm veriler yaprakta bulunmak zorundadır).
   - **İç düğüm dolduğunda ($p + 1$ işaretçi, $p$ anahtar):** İkiye bölünür; orta anahtar yapraktan farklı olarak **yukarı taşınır (itilir)**, bölünen iki iç düğümde tekrar kopyalanmaz.
4. **Clustered (Kümelenmiş) vs Non-Clustered (İkincil) İndeks:**
   - **Clustered İndeks:** Veri dosyasındaki fiziksel satırlar indeks anahtarına göre sıralı tutulur (MySQL InnoDB'de yaprakların doğrudan satır verisini tutması). Bir tabloda fiziksel sıralama tek olabileceğinden **en fazla 1 Clustered İndeks** bulunabilir.
   - **Non-Clustered İndeks:** Veri satırları fiziksel olarak indeks sırasına göre dizilmez; yaprak düğümler satır adresini (RID) veya Clustered PK değerini tutar. Bir tabloda istenildiği kadar tanımlanabilir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Düğüm Sırası ($p$, $p_{\text{leaf}}$) ve Ağaç Yüksekliği Hesabı
Bir DBMS'de disk blok boyutu $B = 4096\text{ byte}$, arama anahtarı $K = 16\text{ byte}$, blok işaretçisi $P = 8\text{ byte}$ ve kayıt işaretçisi $P_r = 8\text{ byte}$'tır. Tabloda $N = 10\,000\,000$ ($10^7$) farklı arama anahtarlı kayıt bulunmaktadır.

1. **İç Düğüm Sırası ($p$):**
   $$8p + 16(p - 1) \le 4096 \implies 24p - 16 \le 4096 \implies 24p \le 4112 \implies p = \lfloor 171.33 \rfloor = \mathbf{171}$$
   Her iç düğüm en az $\lceil 171 / 2 \rceil = 86$, en fazla $171$ çocuk işaretçisi alabilir.
2. **Yaprak Düğüm Kapasitesi ($p_{\text{leaf}}$):**
   $$p_{\text{leaf}} \cdot (16 + 8) + 8 \le 4096 \implies 24\,p_{\text{leaf}} \le 4088 \implies p_{\text{leaf}} = \lfloor 170.33 \rfloor = \mathbf{170}$$
   En kötü durumda (minimum doluluk, pratik %50 kuralı): her yaprak en az $\lfloor 170 / 2 \rfloor = 85$ kayıt işaretçisi tutar.
3. **Gerekli Yaprak Blok Sayısı (En Kötü ve En İyi Durum):**
   - En iyi (tam dolu): $\lceil 10^7 / 170 \rceil = 58\,824$ yaprak blok.
   - En kötü (%50 dolu): $\lceil 10^7 / 85 \rceil = 117\,648$ yaprak blok.
4. **Ağaç Seviyesi (Kök + İç + Yaprak):**
   - Minimum dolulukta iç düğüm fan-out'u $86$:
     - 1. seviye (Kök): en az $2$ çocuk
     - 2. seviye: $2 \times 86 = 172$ düğüm
     - 3. seviye: $172 \times 86 = 14\,792$ düğüm
     - 4. seviye: $14\,792 \times 86 = 1\,272\,112$ yaprak ($> 117\,648$!).
   - Sonuç: 10 milyon kayıtlı tabloda arama yapmak için **en fazla 4 seviye** (4 blok okuması + 1 veri bloğu = 5 I/O; kök RAM'de önbelleklenirse 3–4 disk I/O) yeterlidir!

---

### Örnek 2: Adım Adım B+ Ağacı Ekleme ve Bölünme İzlemesi
Her düğümün en fazla **3 anahtar** (4 işaretçi; yaprak kapasitesi 3 anahtar) alabildiği bir B+ Ağacına sırayla şu anahtarları ekleyelim: \`10, 20, 5, 15, 25, 30, 12\`. (Kural: Yaprak bölündüğünde sağ yaprak $\lceil (3+1)/2 \rceil = 2$ anahtar alır ve sağ yaprağın en küçük anahtarı yukarı kopyalanır.)

1. **\`10, 20, 5\` ekleme:** Tek yaprak düğüm dolar: \`[5, 10, 20]\`.
2. **\`15\` ekleme (Taşma!):** Sıralı hâl \`[5, 10, 15, 20]\` (4 anahtar). Bölünür:
   - Sol yaprak: \`[5, 10]\`, Sağ yaprak: \`[15, 20]\`.
   - Sağ yaprağın ilk anahtarı olan \`15\` yukarı kopyalanarak yeni kök olur:
   - Kök: \`[15]\` -> Çocuklar: \`[5, 10]\` ve \`[15, 20]\`.
3. **\`25\` ekleme:** \`25 >= 15\` olduğu için sağ yaprağa gider: \`[15, 20, 25]\`.
4. **\`30\` ekleme (Taşma!):** Sağ yaprak \`[15, 20, 25, 30]\` olur ve bölünür:
   - Sol parça: \`[15, 20]\`, Sağ parça: \`[25, 30]\`.
   - \`25\` köke kopyalanır! Kök: \`[15, 25]\` -> Yapraklar: \`[5, 10]\`, \`[15, 20]\`, \`[25, 30]\`.
5. **\`12\` ekleme:** \`12 < 15\` olduğundan en sol yaprağa yerleşir: \`[5, 10, 12]\` (kapasite 3, taşma yok).
   - **Son Ağaç Durumu:** Kök \`[15 | 25]\`; Yaprak bağlı listesi: \`[5, 10, 12] <-> [15, 20] <-> [25, 30]\`.

---

### Örnek 3: Clustered vs Non-Clustered İndeks Aralık Sorgusu Maliyeti
$100\,000$ satırlık \`Siparis\` tablosunda her disk bloğu $20$ satır sığdırmaktadır (toplam $5000$ veri bloğu). B+ Ağacı yüksekliği $3$'tür (kök + iç + yaprak = 3 seviye). \`WHERE siparis_tarihi BETWEEN '2025-01-01' AND '2025-01-10'\` sorgusu tam **$1000$ satır** döndürmektedir.
- **Durum A — İndeks Yok (Full Table Scan):** Tüm $5000$ blok ardışık okunur = **$5000$ I/O**.
- **Durum B — Clustered B+ Ağacı (\`siparis_tarihi\` üzerinde):**
  - İlk eşleşen kaydı bulmak için ağaçtan inme: $3$ I/O.
  - Satırlar fiziksel olarak aynı sırayla bloklara dizili olduğundan $1000$ satır $1000 / 20 = 50$ ardışık veri bloğunda yer alır!
  - Toplam maliyet: $3 + 50 = \mathbf{53\text{ I/O}}$ (maliyet neredeyse 100 kat düştü!).
- **Durum C — Non-Clustered B+ Ağacı (\`siparis_tarihi\` üzerinde):**
  - İlk eşleşen yaprak kaydına inme: $3$ I/O.
  - Yapraklar sıralı bağlı liste olduğundan $1000$ RID'i okumak için (ör. 100 anahtar/yaprak blok) $\approx 10$ yaprak I/O.
  - Ancak satırlar disk bloklarına rastgele dağıldığı için her satır farklı bir blokta olabilir (en kötü durumda $1000$ rastgele veri bloğu okuması!).
  - Toplam maliyet: $3 + 10 + 1000 = \mathbf{1013\text{ I/O}}$. (Eğer döndürülecek satır oranı tablonun %20–30'unu aşsaydı, Query Optimizer Non-Clustered indeksi tamamen yok sayıp Full Table Scan seçerdi!)

## 4. Karşılaştırma Tablosu ve Uygulama

| Yapı | Nokta Sorgu (\`=\`) | Aralık Sorgu (\`BETWEEN, >\`) | Bellek/Disk Uyumu | Güncelleme Maliyeti |
| :--- | :--- | :--- | :--- | :--- |
| **Sırasız Heap Dosya** | $O(N_{\text{blok}})$ | $O(N_{\text{blok}})$ | Ardışık tarama | En düşük ($O(1)$ sona ekleme) |
| **Statik/Dinamik Hash** | **$O(1)$** (en hızlı) | Desteklemez ($O(N)$) | Kova zincirlemesi riski | Orta |
| **B-Ağacı** | $O(\log_p N)$ (bazen erken durur) | İç düğümlerde geri dönme gerektirir | Düşük fan-out (veri işaretçisi içte) | Karmaşık silme/bölünme |
| **B+ Ağacı** | $O(\log_p N)$ (daima yaprağa iner) | **En iyi** (yaprak bağlı listesi) | **Maksimum fan-out** | Dengeli, öngörülebilir |

PostgreSQL (\`CREATE INDEX ... USING btree\`), MySQL InnoDB (PK üzerinde Clustered B+ Tree) ve SQLite B+ Ağacı kullanır; çok boyutlu veya tam metin aramalar için ise GIN/GiST gibi özelleşmiş indeksler devreye girer.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzağı 1 (B+ Ağacında Yaprak vs İç Düğüm Bölünmesi):** Yaprak bölünürken ortadaki anahtar yaprakta **kalır ve kopyası** üste gönderilir; iç düğüm bölünürken ise ortadaki anahtar yukarı **taşınır** ve eski iç düğümde kalmaz. Bu iki kuralı karıştırmak ağaç çizim sorularında sık hata yaptırır.
>
> **Sınav Tuzağı 2 ($p$ vs $p_{\text{leaf}}$ Denklemleri):** İç düğümde $p$ adet blok işaretçisi ve $p - 1$ adet anahtar vardır ($p P + (p-1)K \le B$); yaprak düğümde ise her anahtarın yanında bir kayıt işaretçisi ($P_r$) ve en sonda yalnızca 1 adet kardeş yaprak işaretçisi ($P$) bulunur.
>
> **Sınav Tuzağı 3 (İndeks Her Zaman Hızlandırmaz):** Seçiciliği (selectivity) çok düşük bir sütunda (ör. \`cinsiyet = 'K'\`, tablonun %50'si) Non-Clustered indeks kullanmak, rastgele blok I/O sayısı toplam blok sayısını aşacağı için Full Table Scan'den **çok daha yavaştır**.
>
> **Sınav Tuzağı 4:** Bileşik indekslerde (\`INDEX(a, b)\`) B+ Ağacı önce \`a\`'ya, eşitlikte \`b\`'ye göre sıralar; dolayısıyla \`WHERE b = 5\` sorgusu tek başına bu indeksi etkili kullanamaz (**Leftmost Prefix Rule**).

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $B = 2048\text{ B}$, $K = 10\text{ B}$, $P = 6\text{ B}$ ise bir B+ Ağacının iç düğüm sırası $p$ kaçtır?
2. B+ Ağacında tüm veri işaretçilerinin yalnızca yapraklarda toplanmasının aralık sorgularına (\`WHERE x BETWEEN 100 AND 500\`) sağladığı iki temel avantaj nedir?
3. Bir tabloda neden en fazla 1 adet Clustered İndeks olabilirken, birden fazla Non-Clustered İndeks tanımlanabilir?

**Kısa Cevap Anahtarı:**
1. $6p + 10(p - 1) \le 2048 \implies 16p \le 2058 \implies p = \mathbf{128}$.
2. (1) İç düğümlerde daha fazla anahtar sığdığı için ağaç daha sığdır (ilk elemanı bulma maliyeti düşer); (2) Tüm yapraklar birbirine sıralı bağlı liste ile bağlı olduğundan kök/iç düğümlere geri dönmeden yapraklar boyunca ardışık tarama yapılır.
3. Clustered İndeks satırların disk üzerindeki **fiziksel depolama sırasını** belirler ve bir dosya fiziksel olarak aynı anda yalnızca tek bir düzene göre sıralanabilir.`,
  },
];
