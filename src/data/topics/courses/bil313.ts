import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL313_TOPICS: Topic[] = [
  {
    id: "bil313-t1",
    courseId: "bil313",
    order: 1,
    title: "TCP Taşıma Katmanı, Güvenilir Veri İletimi ve Tıkanıklık Kontrolü",
    summary:
      "TCP 3-yollu el sıkışma ve bayt sıra izlemesi, Go-Back-N vs Selective Repeat, hat kullanımı ve TCP Tahoe/Reno Slow Start + AIMD RTT analizi.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["TCP", "Congestion Control", "AIMD", "Sliding Window", "Reno"],
    sources: [
      {
        id: "s-313-1",
        title: "Computer Networking: A Top-Down Approach (8th Ed., Ch. 3)",
        author: "James F. Kurose & Keith W. Ross",
        category: "ders-kitabi",
      },
      {
        id: "s-313-1b",
        title: "OMÜ BİL313 Bilgisayar Ağları Ders Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\text{Gönderici Penceresi} = \min(\text{cwnd}, \text{rwnd})`,
      String.raw`U_{\text{pipelined}} = \min\!\left(1,\; \frac{W \cdot (L / R)}{\text{RTT} + (L / R)}\right)`,
      String.raw`\text{EstimatedRTT} = (1 - \alpha)\,\text{EstimatedRTT} + \alpha\,\text{SampleRTT}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Ağ katmanı (IP), yalnızca uçtan uca **"en iyi çaba" (best-effort)** hizmeti verir: IP paketleri ağdaki yönlendirici kuyruklarında düşebilir, farklı rotalardan gidip sırası bozulabilir veya yavaş bir alıcının tamponunu taşırabilir. Buna karşın HTTP, SSH, e-posta ve veritabanı bağlantıları gibi uygulamalar eksiksiz, sıralı ve hatasız bir veri akışına ihtiyaç duyar.

Taşıma katmanındaki **TCP (Transmission Control Protocol)**, bu güvenilmez IP altyapısının üzerinde iki kritik mekanizmayı aynı anda çalıştırır:
1. **Akış Kontrolü (Flow Control — \`rwnd\`):** Göndericinin, alıcı uygulamanın okuma tamponunu taşırmasını önler.
2. **Tıkanıklık Kontrolü (Congestion Control — \`cwnd\`):** Göndericinin hızını ağdaki ara yönlendiricilerin kapasitesine göre dinamik ayarlayarak ağ çöküşünü (congestion collapse) engeller.

Ses/görüntü aktarımı veya DNS sorgusu gibi gecikmeye duyarlı uygulamalarda ise yeniden iletim beklememek adına bağlantısız **UDP** tercih edilir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Çoklama, Başlıklar ve TCP Bağlantı Yönetimi
Taşıma katmanı paketleri soketlere dağıtırken **UDP** 2-demet \`(Hedef IP, Hedef Port)\`, **TCP** ise 4-demet \`(Kaynak IP, Kaynak Port, Hedef IP, Hedef Port)\` kullanır. Standart UDP başlığı **8 byte**, TCP başlığı ise **20 byte** (opsiyonlar hariç) boyutundadır.

TCP bayt akışı tabanlıdır: \`Seq\` numarası gönderilen segmentteki **ilk baytın akış numarasını**, \`Ack\` numarası ise alıcının **bir sonraki beklediği bayt numarasını** (kümülatif onay) taşır. Bağlantı **3-Yollu El Sıkışma (3-Way Handshake)** ile kurulur (\`SYN -> SYN+ACK -> ACK\`); \`SYN\` ve \`FIN\` bayrakları veri taşımasa bile 1 sıra numarası tüketir.

### Güvenilir Veri İletimi: Go-Back-N (GBN) vs Selective Repeat (SR)
Tek paket gönderip onay beklemek (**Stop-and-Wait**) yüksek bant genişlikli hatları atıl bırakır; bu nedenle boru hattı (**Pipelining**) kullanılır:
- **Go-Back-N (GBN):** Alıcı yalnızca beklediği sıradaki paketi kabul eder (sırasız paketleri atar) ve kümülatif ACK gönderir. En eski onaylanmamış paket için zaman aşımı olursa penceredeki **tüm paketler** yeniden gönderilir. Sıra numarası uzayı $2^k$ ise $W \le 2^k - 1$ olmalıdır.
- **Selective Repeat (SR):** Alıcı sırasız gelen geçerli paketleri tamponlar ve her paket için bireysel ACK yollar; gönderici yalnızca kaybolan paketi tekrar iletir. Eski ve yeni pencerenin karışmaması için pencere boyutu en fazla sıra numarası uzayının yarısı olabilir: $W \le 2^{k-1}$.

### TCP Tıkanıklık Kontrolü (Tahoe ve Reno)
Gönderici, tıkanıklık penceresini (\`cwnd\`) ve yavaş başlangıç eşiğini (\`ssthresh\`) şu aşamalarla yönetir:
1. **Slow Start:** Bağlantı \`cwnd = 1 MSS\` ile başlar. Gelen her ACK için \`cwnd += 1 MSS\` olur; bu da her RTT sonunda \`cwnd\`'nin **iki katına çıkması (üssel büyüme)** demektir (\`cwnd < ssthresh\` iken).
2. **Congestion Avoidance (AIMD):** \`cwnd >= ssthresh\` olduğunda her RTT'de yalnızca **$+1\text{ MSS}$ (doğrusal artış)** yapılır.
3. **Kayıp Tepkisi:**
   - **Timeout (Ağır Tıkanıklık):** Hem Tahoe hem Reno'da \`ssthresh = cwnd / 2\`, \`cwnd = 1 MSS\` olur ve Slow Start başlar.
   - **3 Duplicate ACK (Hafif Tıkanıklık):** Paketler hâlâ alıcıya ulaşıyor demektir. **Tahoe** yine \`cwnd = 1 MSS\`'ye düşerken, **TCP Reno (Fast Retransmit & Fast Recovery)** \`ssthresh = cwnd / 2\` yapar ve \`cwnd\`'yi \`ssthresh\` seviyesine (Fast Recovery sırasında \`ssthresh + 3 MSS\`) çekerek doğrusal artışa devam eder.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: TCP Reno vs TCP Tahoe CWND RTT İzlemesi
Başlangıçta \`cwnd = 1 MSS\`, \`ssthresh = 8 MSS\` olan bir bağlantıda **6. RTT sonunda 3 Duplicate ACK**, **10. RTT sonunda Timeout** oluşsun. 1–12. RTT başlangıç \`cwnd\` değerlerini **TCP Reno** ve **TCP Tahoe** için izleyelim:

| RTT | TCP Reno (\`cwnd\`, \`ssthresh\`) | Aşama (Reno) | TCP Tahoe (\`cwnd\`, \`ssthresh\`) |
| :---: | :---: | :--- | :---: |
| 1 | \`1, 8\` | Slow Start | \`1, 8\` |
| 2 | \`2, 8\` | Slow Start ($\times 2$) | \`2, 8\` |
| 3 | \`4, 8\` | Slow Start ($\times 2$) | \`4, 8\` |
| 4 | \`8, 8\` | \`cwnd == ssthresh\` $\implies$ Cong. Avoidance | \`8, 8\` |
| 5 | \`9, 8\` | Cong. Avoidance ($+1$) | \`9, 8\` |
| 6 | \`10, 8\` | Cong. Avoidance ($+1$) $\to$ **3 Dup ACK!** | \`10, 8\` $\to$ **3 Dup ACK!** |
| 7 | **\`5, 5\`** | Reno Fast Recovery (\`10/2 = 5\`), CA başlar | **\`1, 5\`** (Tahoe Slow Start'a düşer!) |
| 8 | \`6, 5\` | Cong. Avoidance ($+1$) | \`2, 5\` (Slow Start) |
| 9 | \`7, 5\` | Cong. Avoidance ($+1$) | \`4, 5\` (Slow Start) |
| 10 | \`8, 5\` | Cong. Avoidance ($+1$) $\to$ **Timeout!** | \`5, 5\` $\to$ **Timeout!** |
| 11 | **\`1, 4\`** | Timeout (\`8/2 = 4\`), Slow Start | **\`1, 2\`** (tamsayı taban $\lfloor 5/2 \rfloor = 2$) |
| 12 | \`2, 4\` | Slow Start ($\times 2$) | \`2, 2\` (CA'ya geçer) |

Görüldüğü gibi Reno, 3 Duplicate ACK durumunda \`cwnd\`'yi sıfırlamayıp yarıya indirdiği için Tahoe'ya göre çok daha yüksek ortalama bant genişliği korur.

---

### Örnek 2: TCP 3-Yollu El Sıkışma ve Bayt Akışı (\`Seq / Ack\`) İzlemesi
İstemci başlangıç sıra numarası \`ISN_c = 1000\`, Sunucu \`ISN_s = 5000\` seçsin. Bağlantı kurulduktan sonra istemci sırayla $120\text{ B}$ ve $80\text{ B}$ veri göndersin; sunucu ikisini tek seferde onaylayıp $200\text{ B}$ yanıt dönsün:

1. **İstemci $\to$ Sunucu:** \`SYN=1, Seq=1000\` *(SYN 1 numara tüketir)*.
2. **Sunucu $\to$ İstemci:** \`SYN=1, ACK=1, Seq=5000, Ack=1001\` *(SYN 1 numara tüketir)*.
3. **İstemci $\to$ Sunucu:** \`ACK=1, Seq=1001, Ack=5001\` *(veri yoksa sıra numarası artmaz)*.
4. **İstemci $\to$ Sunucu (1. Veri — 120 B):** \`Seq=1001, Ack=5001, Len=120\` (1001–1120 baytları).
5. **İstemci $\to$ Sunucu (2. Veri — 80 B):** \`Seq=1121, Ack=5001, Len=80\` (1121–1200 baytları).
6. **Sunucu $\to$ İstemci (Birleşik Onay + 200 B Yanıt):** \`Seq=5001, Ack=1201, Len=200\` (kümülatif ACK 1201'i beklediğini bildirir!).
7. **İstemci $\to$ Sunucu (Yanıt Onayı):** \`Seq=1201, Ack=5201, Len=0\`.

---

### Örnek 3: Hat Kullanımı (Utilization) ve Minimum Pencere Boyutu Hesabı
$R = 1\text{ Gbps} = 10^9\text{ bps}$ hızında bir bağlantıda paket boyutu $L = 1500\text{ byte} = 12\,000\text{ bit}$ ve gidiş-dönüş süresi $\text{RTT} = 30\text{ ms} = 0.03\text{ s}$ olsun.

1. **İletim Süresi ($T_{\text{trans}}$):**
   $$T_{\text{trans}} = \frac{L}{R} = \frac{12\,000\text{ bit}}{10^9\text{ bit/s}} = 12\,\mu\text{s} = 0.012\text{ ms}$$
2. **Stop-and-Wait ($W = 1$) Hat Kullanımı:**
   $$U_{\text{SaW}} = \frac{0.012}{30 + 0.012} \approx \mathbf{0.0004\; (\%0.04)}$$
   $1\text{ Gbps}$ hattın %99.96'sı ACK beklerken boşa gider!
3. **%90 Hat Kullanımı İçin Gereken Pencere Boyutu ($W$):**
   $$U = \frac{W \cdot 0.012}{30.012} \ge 0.90 \implies W \ge \frac{0.90 \times 30.012}{0.012} \approx \mathbf{2251\text{ paket}}$$
   (Yani $2251 \times 1500\text{ B} \approx 3.38\text{ MB}$ pencere gerekir — bu nedenle modern TCP'de \`Window Scaling\` opsiyonu zorunludur!)
4. **Selective Repeat İçin Sıra Numarası Bit Sayısı ($k$):** $W \le 2^{k-1} \implies 2251 \le 2^{k-1} \implies k - 1 \ge 12 \implies k \ge \mathbf{13\text{ bit}}$ gerekir.

## 4. Karşılaştırma Tablosu ve Uygulama

| Özellik | UDP | TCP | QUIC (HTTP/3 Altyapısı) |
| :--- | :--- | :--- | :--- |
| **Bağlantı Kurulumu** | Yok (0-RTT) | 3-Yollu El Sıkışma (1-RTT + TLS) | 1-RTT / 0-RTT (UDP üstü yerleşik TLS 1.3) |
| **Başlık Boyutu** | 8 byte | 20 byte (+ opsiyonlar) | UDP 8 B + şifreli QUIC başlığı |
| **Güvenilirlik / Sıralama** | Yok | Tek akışlı sıkı sıralama (**HOL Blocking**) | Bağımsız çoklu akış (**HOL Blocking yok**) |
| **Tıkanıklık Kontrolü** | Uygulama sorumluluğu | Reno / **CUBIC** / **BBR** | İyileştirilmiş Reno / CUBIC / BBR |

Modern Linux sunucuları yüksek bant genişliği-gecikme çarpımlı (BDP) ağlarda doğrusal AIMD yerine kübik pencere büyümesi kullanan **TCP CUBIC** veya darboğaz bant genişliği/RTT tahmini yapan **Google BBR** algoritmalarını kullanmaktadır.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzağı 1 (Slow Start Adı Yanıltmasın):** "Slow Start" fazı yavaş değil **üssel** büyür ($\times 2$ her RTT); "Congestion Avoidance" fazı ise doğrusal ($+1\text{ MSS}$) büyür.
>
> **Sınav Tuzağı 2 (TCP \`Ack\` Numarası):** Alıcı \`Seq=100, Len=50\` segmentini aldığında ACK paketinde \`Ack=150\` (100+50) gönderir; yani son alınan baytı değil **beklenen bir sonraki baytı** onaylar.
>
> **Sınav Tuzağı 3 (Reno vs Tahoe 3 Dup ACK):** 3 Duplicate ACK'ta yalnızca **Tahoe** \`cwnd = 1\`'e düşer; **Reno** ise \`cwnd = ssthresh\` (veya Fast Recovery'de \`ssthresh + 3\`, çıkışta \`ssthresh\`) konumuna iner, \`1\`'e düşmez.
>
> **Sınav Tuzağı 4:** Selective Repeat sorularında gönderici + alıcı penceresi çakışmaması için $W \le 2^{k-1}$ şartını, Go-Back-N'de ise $W \le 2^k - 1$ şartını kontrol etmeyi unutmayın.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. TCP Reno bağlantısında \`cwnd = 16 MSS\` iken Timeout gerçekleşirse yeni \`ssthresh\` ve \`cwnd\` ne olur? Eğer Timeout yerine 3 Duplicate ACK gelseydi ne olurdu?
2. 4-bit sıra numarası ($0 \dots 15$) kullanan bir **Selective Repeat** protokolünde maksimum gönderici pencere boyutu $W$ kaç olabilir?
3. Sunucunun gönderdiği pakette \`Seq=2500, Len=400\` yazıyorsa ve bu paket sorunsuz ulaştıysa istemcinin döneceği ACK numarası kaçtır?

**Kısa Cevap Anahtarı:**
1. Timeout: \`ssthresh = 8 MSS\`, \`cwnd = 1 MSS\` (Slow Start). 3 Duplicate ACK (Reno): \`ssthresh = 8 MSS\`, \`cwnd = 8 MSS\` (Congestion Avoidance).
2. $W \le 2^{4-1} = 2^3 = \mathbf{8\text{ paket}}$.
3. $2500 + 400 = \mathbf{2900}$.`,
  },
  {
    id: "bil313-t2",
    courseId: "bil313",
    order: 2,
    title: "IPv4 CIDR, VLSM Alt Ağlara Bölme ve Yönlendirme (OSPF / RIP / BGP)",
    summary:
      "CIDR ağ/yayın adresi hesaplama, Değişken Uzunluklu Alt Ağ Maskesi (VLSM) tam tasarım örneği, Route Aggregation ve Dijkstra/Bellman-Ford.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["IPv4", "CIDR", "VLSM", "OSPF", "RIP", "BGP", "Dijkstra"],
    sources: [
      {
        id: "s-313-2",
        title: "Computer Networking: A Top-Down Approach (8th Ed., Ch. 4-5)",
        author: "James F. Kurose & Keith W. Ross",
        category: "ders-kitabi",
      },
      {
        id: "s-313-3",
        title: "OMÜ BİL313 Ağ Katmanı ve Yönlendirme Laboratuvarı",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\text{Kullanılabilir Host} = 2^{32 - p} - 2 \quad (/p \text{ öneki için})`,
      String.raw`D_x(y) = \min_{v \in N(x)}\big\{c(x, v) + D_v(y)\big\} \quad (\text{Bellman-Ford Denklemi})`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

İnternetin ilk yıllarındaki **Sınıflı (Classful: A, B, C)** IPv4 adresleme modelinde, 300 bilgisayara ihtiyaç duyan bir üniversite Class C (/24 — 254 host) alamadığı için mecburen Class B (/16 — 65.534 host) tahsis ediliyor ve 65 binden fazla IP adresi çöpe gidiyordu. Ayrıca yönlendiricilerin her Class C ağı için ayrı satır tutması omurga yönlendirme tablolarının belleğini taşırıyordu.

**CIDR (Classless Inter-Domain Routing)** ve **VLSM (Variable Length Subnet Mask)**, sabit sınıf sınırlarını kaldırarak ağ öneklerini ihtiyaca tam uyan $2^k$ boyutlu bloklara bölmeyi ve komşu blokları tek bir üst önekte birleştirmeyi (**Route Aggregation**) mümkün kılar. Yönlendirme (Control Plane) tarafında ise paketlerin kaynaktan hedefe döngüsüz ve en düşük maliyetle gitmesi için **RIP, OSPF ve BGP** protokolleri kullanılır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### CIDR, Alt Ağ Hesaplama ve Longest Prefix Matching
Bir IPv4 adresi \`a.b.c.d/p\` biçiminde gösterilir; ilk $p$ bit **Ağ Öneki (Network Prefix)**, kalan $h = 32 - p$ bit **Host Bölümü**dür:
- **Blok Boyutu (Toplam IP):** $2^{32 - p}$ (ilk adres **Ağ Adresi**, son adres **Broadcast Adresi**dir).
- **Kullanılabilir Host Sayısı:** $2^{32 - p} - 2$.
- **VLSM Altın Kuralı:** Bir ana bloğu farklı boyutlu alt ağlara bölerken her zaman **en büyük host gereksiniminden en küçüğe** doğru tahsis yapılır; böylece her alt ağ doğal $2^k$ sınırına hizalanır ve çakışma önlenir.
- **Longest Prefix Matching:** Bir yönlendirici tablosunda hedef IP birden fazla satırla eşleşirse, daima **en uzun (en spesifik) öneke** sahip satırın çıkış arayüzü seçilir.

### İç ve Dış Yönlendirme Algoritmaları
1. **Distance-Vector — Bellman-Ford (RIP):** Her düğüm yalnızca doğrudan komşularından aldığı uzaklık vektörleriyle kendi tablosunu $D_x(y) = \min_v \{ c(x,v) + D_v(y) \}$ formülüne göre günceller. Dağıtık ve basittir ancak bağlantı koptuğunda kötü haber ağda yavaş yayılır (**Count-to-Infinity** sorunu; Split Horizon ve Poison Reverse ile azaltılır). RIP metriği **hop sayısıdır (maksimum 15; 16 = ulaşılamaz)**.
2. **Link-State — Dijkstra (OSPF):** Her yönlendirici tüm ağa bağlantı durumunu (LSA) yayar (**flooding**). Tüm yönlendiriciler ağın tam graf haritasına sahip olur ve **Dijkstra** algoritmasıyla kendi en kısa yol ağacını hesaplar. Metriği genellikle bant genişliğine ters orantılı **bağlantı maliyetidir**.
3. **Path-Vector (BGP):** Otonom Sistemler (AS) arası yönlendirme protokolüdür. Kısa yol yerine ticari/politik kurallara (Local-Pref, AS-Path) bakar; yol vektöründe kendi AS numarasını görürse rotayı reddederek döngüleri önler.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: VLSM ile Sıfır Çakışmalı Tam Kurumsal Ağ Tasarımı
\`192.168.10.0/24\` adres bloğunu şu 4 ihtiyaç için VLSM kullanarak bölelim:
- **Bölüm A:** 100 host, **Bölüm B:** 50 host, **Bölüm C:** 25 host, **Yönlendirici P2P Link:** 2 host.

En büyükten en küçüğe sıralama zaten hazır ($100 > 50 > 25 > 2$):
1. **Bölüm A (100 host):** $2^h - 2 \ge 100 \implies h = 7$ ($2^7 - 2 = 126$). Önek: $32 - 7 = \mathbf{/25}$ (Maske: \`255.255.255.128\`, blok boyutu $128$).
   - Ağ: \`192.168.10.0/25\` | Kullanılabilir: \`.1 – .126\` | Broadcast: \`.127\`.
2. **Bölüm B (50 host):** $2^h - 2 \ge 50 \implies h = 6$ ($2^6 - 2 = 62$). Önek: $32 - 6 = \mathbf{/26}$ (Maske: \`255.255.255.192\`, blok boyutu $64$).
   - Ağ: \`192.168.10.128/26\` | Kullanılabilir: \`.129 – .190\` | Broadcast: \`.191\`.
3. **Bölüm C (25 host):** $2^h - 2 \ge 25 \implies h = 5$ ($2^5 - 2 = 30$). Önek: $32 - 5 = \mathbf{/27}$ (Maske: \`255.255.255.224\`, blok boyutu $32$).
   - Ağ: \`192.168.10.192/27\` | Kullanılabilir: \`.193 – .222\` | Broadcast: \`.223\`.
4. **P2P Bağlantı (2 host):** $2^h - 2 \ge 2 \implies h = 2$ ($2^2 - 2 = 2$). Önek: $32 - 2 = \mathbf{/30}$ (Maske: \`255.255.255.252\`, blok boyutu $4$).
   - Ağ: \`192.168.10.224/30\` | Kullanılabilir: \`.225 – .226\` | Broadcast: \`.227\`.
5. **Kalan Boş Adres Havuzu:** \`.228 – .255\` (28 IP — ör. bir \`/28\` + \`/29\` + \`/30\` daha çıkarılabilir!).

---

### Örnek 2: Route Aggregation (Supernetting) ve Longest Prefix Matching
**A) Route Aggregation:** Bir ISP müşterisine şu dört ardışık \`/24\` bloğunu tahsis etmiştir:
\`172.16.4.0/24\`, \`172.16.5.0/24\`, \`172.16.6.0/24\`, \`172.16.7.0/24\`.
3. oktetleri 8-bit ikili yazalım:
- \`4 = 00000100\`
- \`5 = 00000101\`
- \`6 = 00000110\`
- \`7 = 00000111\`
İlk iki oktet ($16$ bit) ile 3. oktetin ilk **$6$ biti** (\`000001\`) dört blokta da ortaktır ($16 + 6 = 22$ bit). Sonuç olarak bu dört ağ tek bir **\`172.16.4.0/22\`** kaydında özetlenir!

**B) Longest Prefix Matching:** Yönlendiricide şu 3 girdi olsun:
- \`172.16.0.0/16\` $\to$ Port 0
- \`172.16.4.0/22\` $\to$ Port 1
- \`172.16.6.0/24\` $\to$ Port 2
- \`0.0.0.0/0\` $\to$ Port 3 (Default)
Hedef IP \`172.16.6.45\` geldiğinde ilk 3 girdi ile de eşleşir (hatta default ile de); ancak en uzun önek \`/24\` olduğu için paket **Port 2**'ye yönlendirilir!

---

### Örnek 3: Dijkstra (OSPF) En Kısa Yol Algoritması İzlemesi
5 yönlendiricili ($u, v, w, x, y$) ağda kenar maliyetleri: $(u,v)=2$, $(u,w)=5$, $(u,x)=1$, $(v,w)=3$, $(v,x)=2$, $(w,x)=3$, $(w,y)=1$, $(x,y)=4$. Kaynak düğüm **$u$** için Dijkstra tablosu:

| Adım | Kesinleşen Küme ($N'$) | $D(v), p(v)$ | $D(w), p(w)$ | $D(x), p(x)$ | $D(y), p(y)$ |
| :---: | :--- | :---: | :---: | :---: | :---: |
| 0 | $\{u\}$ | $2, u$ | $5, u$ | **$1, u$** *(min)* | $\infty$ |
| 1 | $\{u, x\}$ | **$2, u$** *(min)* | $\min(5, 1+3)=4, x$ | — | $1+4=5, x$ |
| 2 | $\{u, x, v\}$ | — | **$4, x$** *(min; $2+3=5 > 4$)* | — | $5, x$ |
| 3 | $\{u, x, v, w\}$ | — | — | — | $\min(5, 4+1)=\mathbf{5, w/x}$ |
| 4 | $\{u, x, v, w, y\}$ | — | — | — | — |

$u$'nun yönlendirme tablosu: $x$'e gitmek için doğrudan $(u, x)$ (maliyet $1$), $v$'ye $(u, v)$ (maliyet $2$), $w$'ye ilk adım $x$ üzerinden $(u, x)$ (maliyet $4$), $y$'ye ilk adım $x$ üzerinden $(u, x)$ (maliyet $5$).

## 4. Karşılaştırma Tablosu ve Uygulama

| Özellik | RIP (v2) | OSPF | BGP (eBGP / iBGP) |
| :--- | :--- | :--- | :--- |
| **Algoritma Türü** | Distance-Vector (Bellman-Ford) | Link-State (Dijkstra) | Path-Vector |
| **Kapsam** | Intra-AS (küçük ağlar) | Intra-AS (kurumsal/kampüs ağları) | **Inter-AS** (İnternet omurgası) |
| **Metrik** | Hop sayısı (max 15) | Bağlantı maliyeti (Bant genişliği) | AS-Path uzunluğu & İş politikaları |
| **Yakınsama Hızı** | Yavaş (Count-to-Infinity riski) | **Çok hızlı** (LSA flooding) | Politika ve büyüklüğe bağlı |
| **Taşıma Protokolü** | UDP (Port 520) | Doğrudan IP (Protokol 89) | TCP (Port 179) |

Pratikte IPv4 adres tükenmesine karşı kurum içi özel bloklarda (\`10.0.0.0/8\`, \`172.16.0.0/12\`, \`192.168.0.0/16\`) **NAT / PAT** çalıştırılırken, uzun vadeli kalıcı çözüm olarak 128-bit adres uzayına sahip **IPv6** yaygınlaştırılmaktadır.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzağı 1 (VLSM'de Küçükten Büyüğe Başlamak):** Eğer önce \`/27\` (\`.0–.31\`) verip sonra \`/25\` verirseniz, \`/25\` bloğu 128'in katlarından (\`.0\` veya \`.128\`) başlamak zorunda olduğu için arada ölü boşluklar kalır veya alt ağlar çakışır! Daima **en büyük alt ağdan** başlayın.
>
> **Sınav Tuzağı 2 (Ağ ve Broadcast Adreslerini Atlamak):** Host sayısı hesabında $2^{32-p}$ toplam IP sayısını verir; kullanılabilir host için mutlaka **$-2$** çıkarın (yalnızca \`/31\` RFC 3021 P2P istisnasında 2 adres de kullanılabilir, standart sınavlarda P2P için \`/30\` kullanılır).
>
> **Sınav Tuzağı 3 (Ağ Adresi Hizalama Hatası):** Her \`/p\` bloğunun başlangıç adresi, blok boyutunun ($2^{32-p}$) **tam katı** olmak zorundadır; örneğin \`192.168.1.64/25\` geçerli bir ağ adresi **değildir**, çünkü 64 sayısı 128'e bölünmez!
>
> **Sınav Tuzağı 4:** Route Aggregation yaparken birleştirilecek blok sayısı mutlaka $2^k$ adet olmalı ve ilk blok $2^k$'nın katıyla başlamalıdır (\`172.16.2.0/24\` ile \`172.16.3.0/24\` birleşir; ama \`.3.0\` ile \`.4.0\` tek \`/23\`'te birleşmez!).

## 6. Kendini Dene (Mini Kontrol Soruları)

1. \`10.20.30.135/26\` IP adresinin ait olduğu **Ağ Adresi**, **Broadcast Adresi** ve **kullanılabilir ilk-son host** aralığı nedir?
2. 450 aktif cihazın bağlanacağı tek bir alt ağ için en uygun CIDR öneki nedir?
3. \`192.168.8.0/24\` ve \`192.168.9.0/24\` blokları tek bir CIDR satırında nasıl birleştirilir?

**Kısa Cevap Anahtarı:**
1. \`/26\` blok boyutu $= 2^{6} = 64$. $135$, $[128, 191]$ aralığındadır $\implies$ Ağ: \`10.20.30.128/26\`, Kullanılabilir: \`.129 – .190\`, Broadcast: \`10.20.30.191\`.
2. $2^9 - 2 = 510 \ge 450$ (9 host biti gerekir) $\implies$ Önek: $32 - 9 = \mathbf{/23}$.
3. \`8 = 00001000\`, \`9 = 00001001\` (ilk 7 bit ortak) $\implies$ **\`192.168.8.0/23\`**.`,
  },
];
