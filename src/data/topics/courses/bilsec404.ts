import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BILSEC404_TOPICS: Topic[] = [
  {
    id: "bilsec404-t1",
    courseId: "bilsec404",
    order: 1,
    title: "Simetrik Şifreleme (AES), Çalışma Kipleri ve Özet Fonksiyonları",
    summary:
      "CIA üçlüsü, AES tur adımları, blok şifre çalışma kipleri (ECB, CBC, CTR, GCM-AEAD), Two-Time Pad analizi, Doğum Günü Paradoksu ve HMAC-SHA256.",
    estimatedMinutes: 45,
    difficulty: "orta",
    tags: ["AES", "CBC", "CTR", "GCM", "SHA-256", "HMAC", "AEAD"],
    sources: [
      {
        id: "s-404-1",
        title: "Understanding Cryptography (Ch. 4, 5, 11, 12)",
        author: "Christof Paar & Jan Pelzl",
        category: "ders-kitabi",
        year: 2010,
      },
      {
        id: "s-404-1b",
        title: "NIST SP 800-38D: Recommendation for Block Cipher Modes (GCM)",
        author: "NIST",
        category: "akademik-makale",
      },
    ],
    keyFormulas: [
      String.raw`\text{HMAC}_K(m) = H\Big((K' \oplus \text{opad}) \,\|\, H\big((K' \oplus \text{ipad}) \,\|\, m\big)\Big)`,
      String.raw`C_i = E_K(P_i \oplus C_{i-1}) \;\; (\text{CBC}), \qquad C_i = P_i \oplus E_K(\text{Nonce} \,\|\, i) \;\; (\text{CTR})`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

İnternet üzerinden gönderilen bir kredi kartı numarasının veya disk üzerinde tutulan bir veritabanı yedeğinin yalnızca yetkisiz kişiler tarafından okunamaması (**Gizlilik**) yetmez; aynı zamanda yolda saldırgan tarafından tek bir bitinin bile değiştirilmediğinin (**Bütünlük**) ve doğru kaynaktan geldiğinin (**Kimlik Doğrulama**) kanıtlanması gerekir.

Tek başına **AES** gibi bir blok şifreleme algoritması yalnızca sabit uzunluklu $128$-bitlik ($16\text{ byte}$) tek bir bloğu şifreleyebilir. Gerçek dünyadaki megabaytlarca veriyi güvenli şifrelemek için **Çalışma Kiplerine (Modes of Operation)**, bütünlük ve parola özetleme için ise tek yönlü **Kriptografik Özet Fonksiyonlarına (SHA-256)** ve anahtarlı **HMAC** yapılarına ihtiyaç vardır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### CIA Üçlüsü ve AES (Rijndael) İç Yapısı
Bilgi güvenliğinin üç temel direği **Confidentiality (Gizlilik)**, **Integrity (Bütünlük)** ve **Availability (Erişilebilirlik)** kavramlarıdır. Modern simetrik standart **AES**, $128$-bitlik veri bloğunu $4 \times 4$ baytlık bir durum matrisi olarak işler ve anahtar uzunluğuna göre ($128 / 192 / 256$ bit) sırasıyla **$10, 12$ veya $14$ tur** çalıştırır. Her tam turda dört dönüşüm uygulanır:
1. **SubBytes:** S-Box tablosuyla doğrusal olmayan bayt ikamesi (*Confusion*).
2. **ShiftRows:** Satırların farklı miktarlarda döngüsel sola kaydırılması (*Diffusion*).
3. **MixColumns:** Sütunların $\text{GF}(2^8)$ sonlu cisminde sabit bir matrisle çarpılması (*Diffusion* — son turda atlanır).
4. **AddRoundKey:** Tur anahtarıyla bit düzeyinde \`XOR\` işlemi.

### Blok Şifre Çalışma Kipleri (Modes of Operation)
- **ECB (Electronic Codebook):** Her $16$-byte blok bağımsız şifrelenir. Aynı düz metin bloğu her zaman aynı şifreli çıktıyı ürettiği için görsel/yapısal örüntüleri sızdırır (**kesinlikle kullanılmamalıdır**).
- **CBC (Cipher Block Chaining):** Her blok önceki şifreli blokla \`XOR\`'lanır ($C_0 = \text{IV}$). Şifreleme seri (paralel değil) çalışır; PKCS#7 dolgulama (padding) gerektirir ve tek başına bütünlük sağlamaz.
- **CTR (Counter):** \`Nonce || Sayaç\` bloğunu AES ile şifreleyip anahtar akışı (keystream) üretir ve düz metinle \`XOR\`'lar. Tamamen paraleldir ve padding gerektirmez.
- **GCM (Galois/Counter Mode — AEAD):** CTR kipli şifrelemeyi $\text{GF}(2^{128})$ üzerinde **GHASH** kimlik doğrulama etiketiyle (Authentication Tag) birleştirir. Tek işlemde hem **Gizlilik** hem **Bütünlük** sağlar (**TLS 1.3 standardı**).

### Kriptografik Özet (Hash) ve Doğum Günü Saldırısı
$n$-bitlik ideal bir özet fonksiyonu ($H$) üç dirence sahip olmalıdır: **Pre-image** ($2^n$ zorluk), **Second Pre-image** ($2^n$ zorluk) ve **Collision Resistance (Çarpışma Direnci)**. Doğum Günü Paradoksu gereği rastgele girdilerle $H(x_1) = H(x_2)$ çarpışması bulmanın maliyeti $2^{n/2}$ adımla sınırlıdır (ör. SHA-256 için $2^{128}$ adım güvenli; eski MD5 $128$-bit için $2^{64}$ güvensizdir).

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: CBC Bit-Flipping Saldırısı (Bütünlük Eksikliği İspatı)
Bir sistem yalnızca AES-CBC kullanıp HMAC/GCM doğrulaması yapmamaktadır. İlk düz metin bloğu $P_1 = \text{"role=user;id=104"}$ ($16$ byte) ve rastgele başlangıç vektörü $\text{IV}$ olsun. Şifreli blok $C_1 = E_K(P_1 \oplus \text{IV})$ olarak gönderilir. Saldırgan $\text{IV}$'nin değerini değiştirerek sunucunun çözdüğü $P'_1$ içinde \`user\` yerine \`root\` yazmak istiyor (\`role=\` sonrası ilk 4 bayt):
1. Çözme formülü: $P'_1 = D_K(C_1) \oplus \text{IV}' = (P_1 \oplus \text{IV}) \oplus \text{IV}'$.
2. Saldırgan yeni $\text{IV}'$ değerini şu şekilde ayarlar:
   $$\text{IV}' = \text{IV} \oplus P_{\text{eski}} \oplus P_{\text{hedef}}$$
   (Burada \`user\` $\oplus$ \`root\` fark maskesi yalnızca ilgili $4$ bayta uygulanır).
3. Sunucu şifreyi çözdüğünde $P'_1 = P_1 \oplus \text{IV} \oplus (\text{IV} \oplus P_1 \oplus P_{\text{hedef}}) = P_{\text{hedef}} = \text{"role=root;id=104"}$ elde eder!
**Ders:** Şifreleme gizlilik sağlar ama bütünlük sağlamaz; daima **AES-GCM** veya **Encrypt-then-MAC** kullanılmalıdır.

### Örnek 2: CTR Kipinde Nonce Tekrar Kullanımı (Two-Time Pad) Hesabı
Aynı $K$ anahtarı ve **aynı Nonce** ile iki farklı $4$-baytlık mesaj CTR kipinde şifrelenmiştir. Ortak anahtar akışı $S = E_K(\text{Nonce} \| 0)$ olsun:
- $P_1 = \text{0x41 42 43 44}$ (\`"ABCD"\`), $C_1 = P_1 \oplus S = \text{0xF1 12 33 8A}$.
- $C_2 = \text{0xF7 15 3E 8E}$ elde edilmiş ve $P_1$ biliniyor olsun; saldırgan $K$'yı bilmeden $P_2$'yi bulabilir mi?
1. İki şifreli metni \`XOR\`'layalım ($S \oplus S = 0$ olduğu için anahtar akışı yok olur!):
   $$C_1 \oplus C_2 = (P_1 \oplus S) \oplus (P_2 \oplus S) = P_1 \oplus P_2$$
2. Bayt bayt \`XOR\` hesabı:
   - \`0xF1 ^ 0xF7 = 0x06\`, \`0x12 ^ 0x15 = 0x07\`, \`0x33 ^ 0x3E = 0x0D\`, \`0x8A ^ 0x8E = 0x04\`.
3. Şimdi $P_2 = P_1 \oplus (C_1 \oplus C_2)$:
   - \`0x41 ^ 0x06 = 0x47\` (\`'G'\`), \`0x42 ^ 0x07 = 0x45\` (\`'E'\`), \`0x43 ^ 0x0D = 0x4E\` (\`'N'\`), \`0x44 ^ 0x04 = 0x40\` (\`'@'\`).
Sonuç: $P_2 = \text{"GEN@"}$ anahtar bilinmeden tamamen kırılmıştır! CTR ve GCM'de **Nonce asla tekrarlanmamalıdır**.

### Örnek 3: Length-Extension Saldırısı ve HMAC-SHA256 Kullanımı
Mesaj doğrulaması için safça $H(K \,\|\, m)$ kullanılırsa, Merkle-Damgard yapısındaki SHA-256'nın iç durumundan faydalanan saldırgan $K$'yı bilmeden $m \,\|\, \text{padding} \,\|\, m_{\text{ek}}$ için geçerli bir yeni özet üretebilir (**Length-Extension Attack**). **HMAC-SHA256**, iç içe iki kez özet alarak bu saldırıyı tamamen engeller:

\`\`\`python
import hmac, hashlib

key = b"gizli-oturum-anahtari"
msg = b"tutar=150&alici=ahmet"
tag = hmac.new(key, msg, hashlib.sha256).hexdigest()

# Dogrulama zamanlama saldirisina karsi sabit zamanda (constant-time) yapilir:
is_valid = hmac.compare_digest(tag, hmac.new(key, msg, hashlib.sha256).hexdigest())
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

| Kip / Yapı | Paralellik | Bütünlük (Auth) | IV / Nonce Kuralı | Güvenlik Durumu |
| :--- | :---: | :---: | :--- | :--- |
| **AES-ECB** | Evet | Yok | Gerekmez | **Güvensiz / Yasak** (örüntü sızıntısı) |
| **AES-CBC** | Yalnızca çözmede | Yok | Tahmin edilemez rastgele IV şart | Eski (mutlaka +HMAC gerekir) |
| **AES-CTR** | Evet | Yok | Tekrarsız (Unique) Nonce şart | Gizlilik için güçlü (+HMAC gerekir) |
| **AES-GCM** | Evet | **Var (AEAD)** | $96$-bit tekrarsız Nonce şart | **Modern Endüstri Standardı** |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Kriptografi Sınavı ve Mühendislik Tuzakları:**
> 1. **Şifre Saklamada SHA-256 Kullanılmaz:** Kullanıcı parolalarını veritabanında düz SHA-256 (hatta tuzlu SHA-256) ile saklamak GPU kırma hızları ($10^{10}$ hash/sn) nedeniyle güvensizdir. Parolalar için daima bellek-yoğun yavaş özetleyiciler (**Argon2id**, **scrypt** veya **bcrypt**) kullanılmalıdır.
> 2. **MAC-then-Encrypt vs Encrypt-then-MAC:** Doğru kompozisyon daima **Encrypt-then-MAC** (önce şifrele, sonra şifreli metnin HMAC'ini al) veya doğrudan **AES-GCM (AEAD)** kullanmaktır; böylece sunucu şifre çözmeden sahte paketleri reddedebilir ve Padding Oracle saldırıları önlenir.
> 3. **Zamanlama Saldırısı (Timing Attack):** HMAC etiketlerini \`==\` ile karşılaştırmak ilk farklı baytta erken dönüş yaptığı için sızıntı yaratır; daima \`hmac.compare_digest\` (sabit zamanlı) kullanın.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $128$-bitlik şifreleme anahtarına sahip bir AES-GCM sisteminde $96$-bitlik Nonce aynı anahtarla iki farklı mesajda yanlışlıkla tekrar kullanılırsa hem **Gizlilik** hem de **Bütünlük** açısından ne olur?
2. $160$-bit çıktı üreten SHA-1 özet fonksiyonuna karşı Doğum Günü Saldırısı ile bir çarpışma bulmak en fazla yaklaşık kaç işlem gerektirir?
3. $40\text{ byte}$ uzunluğunda bir düz metin **AES-CBC (PKCS#7 dolgulama)** ile şifrelendiğinde çıktı şifreli metni kaç byte olur? Peki **AES-CTR** ile şifrelenseydi kaç byte olurdu?

**Kısa Cevap Anahtarı:**
1. CTR kısmında Two-Time Pad oluşur ($C_1 \oplus C_2 = P_1 \oplus P_2$ ile gizlilik kırılır) ve GHASH polinom anahtarı $H$ sızdırılarak sahte kimlik etiketleri üretilebilir (bütünlük de çöker).
2. $2^{160/2} = \mathbf{2^{80}}$ işlem (günümüzde pratik saldırılarla $2^{63}$ seviyesine düşürüldüğü için SHA-1 kullanımdan kaldırılmıştır).
3. AES-CBC'de $16$-byte bloklar halinde $40 \to 48\text{ byte}$ olur ($8$ byte \`0x08\` dolgusu eklenir); AES-CTR akış şifresi gibi çalıştığından dolguya gerek duymaz ve tam **$40\text{ byte}$** kalır.`,
  },
  {
    id: "bilsec404-t2",
    courseId: "bilsec404",
    order: 2,
    title: "RSA, Diffie-Hellman, Dijital İmza ve Web Güvenliği (OWASP Top 10)",
    summary:
      "Genişletilmiş Öklid ve Kare-Çarp ile RSA hesabı, Diffie-Hellman ve MITM saldırısı, Dijital İmza mekanizması ve OWASP SQLi/XSS/CSRF savunma kodları.",
    estimatedMinutes: 50,
    difficulty: "zor",
    tags: ["RSA", "Diffie-Hellman", "Dijital İmza", "TLS", "OWASP", "SQLi", "XSS", "CSRF"],
    sources: [
      {
        id: "s-404-2",
        title: "MIT 6.858 Computer Systems Security",
        author: "Nickolai Zeldovich (MIT OCW)",
        category: "mit-ocw",
      },
      {
        id: "s-404-3",
        title: "Understanding Cryptography (Ch. 7, 8, 10)",
        author: "Christof Paar & Jan Pelzl",
        category: "ders-kitabi",
        year: 2010,
      },
    ],
    keyFormulas: [
      String.raw`n = p \cdot q, \qquad \phi(n) = (p-1)(q-1), \qquad e \cdot d \equiv 1 \pmod{\phi(n)}`,
      String.raw`c \equiv m^e \pmod n, \qquad m \equiv c^d \pmod n, \qquad s \equiv H(m)^d \pmod n`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Simetrik şifreleme (AES) çok hızlıdır ancak kritik bir **Anahtar Dağıtım Problemi** taşır: Daha önce hiç karşılaşmamış iki taraf (örneğin tarayıcınız ve bir banka sunucusu), dinlenen güvensiz bir internet hattı üzerinden ortak AES anahtarını nasıl paylaşacaktır? **Açık Anahtarlı (Asimetrik) Kriptografi**, şifreleme/doğrulama anahtarını herkese açık (**Public Key**), çözme/imzalama anahtarını ise yalnızca sahibine özel (**Private Key**) kılarak bu çıkmazı çözer.

Ancak kriptografik protokollerin (TLS 1.3) kusursuz olması tek başına bir web uygulamasını güvenli yapmaz. Trafik HTTPS ile şifrelenmiş olsa bile sunucu tarafındaki yazılım kullanıcı girdisini doğrudan SQL sorgusuna veya HTML çıktısına eklerse saldırgan tüm veritabanını ele geçirebilir. Bu nedenle modern güvenlik mühendisliği hem **RSA / Diffie-Hellman matematiğini** hem de **OWASP Top 10 uygulama katmanı savunmalarını** bütüncül olarak ele alır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### RSA Matematiği ve Doğruluk Temeli
1. İki büyük asal $p$ ve $q$ seçilir; modül $n = p \cdot q$ ve Euler Totient $\phi(n) = (p-1)(q-1)$ hesaplanır.
2. $1 < e < \phi(n)$ ve $\gcd(e, \phi(n)) = 1$ şartını sağlayan açık üs $e$ seçilir.
3. **Genişletilmiş Öklid Algoritması (EEA)** ile modüler ters $d \equiv e^{-1} \pmod{\phi(n)}$ bulunur ($e \cdot d = 1 + k \cdot \phi(n)$).
4. **Şifreleme / Çözme:** $c = m^e \bmod n$ ve $m = c^d \bmod n$. Euler Teoremi gereği $m^{ed} = m^{1 + k\phi(n)} \equiv m \pmod n$ özdeşliği sağlanır. Güvenlik, büyük $n$'i $p$ ve $q$'ya çarpanlarına ayırmanın (**Integer Factorization**) zorluğuna dayanır.

### Diffie-Hellman (DH) ve Dijital İmza
Ortak büyük asal $p$ ve ilkel kök (üreteç) $g$ üzerinde Alice gizli $a$, Bob gizli $b$ seçer. Alice $A = g^a \bmod p$, Bob $B = g^b \bmod p$ gönderir; ortak anahtar $K = B^a \equiv A^b \equiv g^{ab} \bmod p$ olur. Güvenlik **Ayrık Logaritma Problemine (DLP)** dayanır (modern TLS 1.3'te bunun eliptik eğri türevi **ECDHE** ile *Forward Secrecy* sağlanır).

DH kimlik doğrulama içermediği için **Dijital İmza** gereklidir: Gönderici mesajın özetini kendi gizli anahtarıyla imzalar ($s = H(m)^d \bmod n$), alıcı açık anahtarla $s^e \bmod n \stackrel{?}{=} H(m)$ kontrolü yapar (inkar edilemezlik + bütünlük).

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Genişletilmiş Öklid ve Kare-Çarp (Square-and-Multiply) ile Tam RSA
$p = 11,\; q = 13$ ve açık üs $e = 7$ seçilsin. Mesaj $m = 9$ şifrelenip geri çözülsün:
1. **Parametreler:** $n = 11 \times 13 = \mathbf{143}$, $\phi(n) = 10 \times 12 = \mathbf{120}$. $\gcd(7, 120) = 1$ geçerli.
2. **Genişletilmiş Öklid ile $d = 7^{-1} \bmod 120$ bulma:**
   - $120 = 17 \times 7 + 1 \implies 1 = 120 - 17 \times 7 \implies (-17) \times 7 \equiv 1 \pmod{120}$.
   - Negatif kalanı pozitife çevir: $d = 120 - 17 = \mathbf{103}$ (Kontrol: $7 \times 103 = 721 = 6 \times 120 + 1$).
3. **Şifreleme ($c = 9^7 \bmod 143$, Kare-Çarp ile $7 = 111_2$):**
   - $9^1 \equiv 9$, $9^2 = 81$, $9^4 = 81^2 = 6561 = 45 \times 143 + 126 \equiv -17 \pmod{143}$.
   - $9^7 = 9^4 \cdot 9^2 \cdot 9^1 \equiv (-17) \cdot 81 \cdot 9 \equiv (-1377) \cdot 9$.
   - $-1377 + 10 \times 143 = 53 \implies 53 \times 9 = 477 = 3 \times 143 + \mathbf{48} \implies c = \mathbf{48}$.
4. **Şifre Çözme ($m = 48^{103} \bmod 143$):** Kare-Çarp ($103 = 64 + 32 + 4 + 2 + 1$) ile $48^{103} \equiv \mathbf{9} \pmod{143}$ elde edilir.

### Örnek 2: Diffie-Hellman Anahtar Değişimi ve MITM Senaryosu
Ortak parametreler $p = 23,\; g = 5$. Alice $a = 6$, Bob $b = 15$ seçsin:
1. Alice $A = 5^6 \bmod 23$: $5^2 = 25 \equiv 2$, $5^4 \equiv 4$, $5^6 = 5^4 \cdot 5^2 \equiv 4 \cdot 2 = \mathbf{8}$. Alice $A = 8$ gönderir.
2. Bob $B = 5^{15} \bmod 23$: $5^8 \equiv 16$, $5^{15} = 5^8 \cdot 5^4 \cdot 5^2 \cdot 5^1 \equiv 16 \cdot 4 \cdot 2 \cdot 5 = 640 \equiv \mathbf{19}$ ($23 \times 27 = 621$). Bob $B = 19$ gönderir.
3. **Ortak Gizli Anahtar:**
   - Alice: $K = B^a = 19^6 \equiv (-4)^6 = 4096 \equiv \mathbf{2} \pmod{23}$.
   - Bob: $K = A^b = 8^{15} \bmod 23$: $8^2 = 64 \equiv 18 \equiv -5$, $8^4 \equiv 25 \equiv 2$, $8^8 \equiv 4$, $8^{15} = 8^8 \cdot 8^4 \cdot 8^2 \cdot 8^1 \equiv 4 \cdot 2 \cdot (-5) \cdot 8 = -320 \equiv \mathbf{2} \pmod{23}$.
4. **MITM Riski:** Saldırgan Mallory araya girip Alice'e kendi $M = g^m$ değerini, Bob'a da $M$'yi gönderirse iki ayrı anahtar kurar. Bunu önlemek için TLS sunucusu kendi DH genel anahtarını X.509 sertifikalı özel anahtarıyla **dijital olarak imzalar**.

### Örnek 3: OWASP Top 10 — SQLi ve XSS Zafiyetlerinin Kod Düzeyinde Düzeltilmesi
**A) SQL Injection (A03: Injection):**
\`\`\`typescript
// ZAYIF: Kullanici girdisi sorgu metnine dogrudan ekleniyor (' OR '1'='1 saldirisi!)
const badQuery = "SELECT id, role FROM users WHERE email = '" + userInput + "'";

// GUVENLI: Parametreli Sorgu (Prepared Statement) veri ile komutu ayirir
const safeQuery = "SELECT id, role FROM users WHERE email = $1";
await db.query(safeQuery, [userInput]);
\`\`\`

**B) XSS (Cross-Site Scripting) ve CSRF Savunması:**
- **XSS:** \`element.innerHTML = comment;\` yerine bağlama uygun **\`element.textContent = comment;\`** kullanılmalı ve HTTP yanıt başlığına \`Content-Security-Policy: default-src 'self'\` eklenmelidir.
- **CSRF:** Durum değiştiren (\`POST/PUT/DELETE\`) isteklerde oturum çerezine \`SameSite=Lax; HttpOnly; Secure\` bayrakları konulmalı ve ek olarak sunucu tarafından doğrulanan rastgele **CSRF Token** başlığı zorunlu tutulmalıdır.

## 4. Karşılaştırma Tablosu ve Uygulama

| Kriptografik Araç | Matematiksel Dayanak | Sağladığı Özellik | Gerçek Dünya Kullanımı |
| :--- | :--- | :--- | :--- |
| **AES-GCM** | İkame-Permütasyon Ağı (SPN) | Hızlı Gizlilik + Bütünlük (AEAD) | TLS 1.3 veri akışı, disk şifreleme |
| **RSA-OAEP / PSS** | Büyük Sayı Çarpanlara Ayırma | Asimetrik Şifreleme / Dijital İmza | X.509 sertifikaları, anahtar sarma |
| **ECDHE** | Eliptik Eğri Ayrık Logaritma | **Forward Secrecy** ile anahtar değişimi | TLS 1.3 el sıkışması |
| **SHA-256 / HMAC** | Tek Yönlü Sıkıştırma Fonksiyonu | Bütünlük ve mesaj doğrulama | Dosya doğrulama, API imza, JWT |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınavlarda ve Güvenlik Denetimlerinde Kritik Noktalar:**
> 1. **Ders Kitabı RSA (Textbook RSA) Güvensizdir:** Gerçek sistemlerde asla doğrudan $c = m^e \bmod n$ kullanılmaz (deterministiktir ve çarpımsal homomorfik saldırıya açıktır). Daima rastgelelik ekleyen **RSA-OAEP** (şifreleme) ve **RSA-PSS** (imzalama) dolgulama şemaları kullanılır.
> 2. **İmza vs Şifreleme Anahtar Yönü:** Başkasına gizli veri gönderirken **alıcının açık anahtarıyla ($e_{\text{alıcı}}$)** şifreleriz; kendi mesajımızı imzalarken ise **kendi gizli anahtarımızla ($d_{\text{gönderici}}$)** imzalarız.
> 3. **XSS vs CSRF Farkı:** XSS'te saldırgan kullanıcının tarayıcısında **kendi zararlı JavaScript kodunu** çalıştırır; CSRF'te ise kod çalıştırmaz, kullanıcının mevcut oturum çerezini kullanarak tarayıcıya **istemsiz bir HTTP isteği** yaptırır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. RSA'da $p = 5$, $q = 11$ ve $e = 3$ verildiğinde $\phi(n)$ ve gizli anahtar $d$ kaçtır? $m = 4$ mesajının şifreli metni ($c$) nedir?
2. TLS 1.3'te uzun vadeli sunucu RSA özel anahtarı yıllar sonra ele geçirilse bile, geçmişte kaydedilmiş şifreli trafiklerin çözülememesini sağlayan özellik nedir ve hangi mekanizmayla elde edilir?
3. Bir web uygulamasında \`HttpOnly\` çerez bayrağı hangi saldırıya karşı koruma sağlar, ancak hangi saldırıyı tek başına engelleyemez?

**Kısa Cevap Anahtarı:**
1. $n = 55$, $\phi(n) = 4 \times 10 = 40$. $3d \equiv 1 \pmod{40} \implies d = \mathbf{27}$ ($3 \times 27 = 81$). Şifreli metin $c = 4^3 \bmod 55 = 64 \bmod 55 = \mathbf{9}$.
2. **Perfect Forward Secrecy (İleriye Dönük Gizlilik)**; her oturumda geçici (ephemeral) anahtarlar üreten **ECDHE** anahtar değişimiyle elde edilir.
3. \`HttpOnly\` bayrağı \`document.cookie\` erişimini kapattığı için **XSS üzerinden oturum çerezi çalınmasını** engeller; ancak tarayıcı çerezi isteklere otomatik eklemeye devam ettiğinden **CSRF** saldırısını tek başına engellemez.`,
  },
];
