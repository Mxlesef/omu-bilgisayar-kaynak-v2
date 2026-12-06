import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL311_TOPICS: Topic[] = [
  {
    id: "bil311-t1",
    courseId: "bil311",
    order: 1,
    title: "Süreç (Process), Thread ve CPU Zamanlama Algoritmaları",
    summary:
      "5-durumlu süreç diyagramı, PCB, fork()/exec(), kullanıcı/çekirdek thread'leri ve FCFS, SJF, SRTF, Round Robin Gantt şemalı tam karşılaştırması.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Process", "Thread", "Scheduling", "Round Robin", "SRTF", "Gantt"],
    sources: [
      {
        id: "s-311-1",
        title: "Operating System Concepts (10th Ed., Ch. 3-5)",
        author: "Silberschatz, Galvin & Gagne",
        category: "ders-kitabi",
      },
      {
        id: "s-311-2",
        title: "Operating Systems: Three Easy Pieces (OSTEP)",
        author: "Remzi & Andrea Arpaci-Dusseau",
        category: "akademik-makale",
      },
    ],
    keyFormulas: [
      String.raw`\text{Turnaround} = T_{\text{bitiş}} - T_{\text{varış}}, \qquad \text{Waiting} = \text{Turnaround} - T_{\text{burst}}`,
      String.raw`\tau_{n+1} = \alpha \, t_n + (1 - \alpha) \tau_n \quad (\text{Üssel Ortalama CPU Burst Tahmini})`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Tek programlı (batch) bir bilgisayarda bir program diskten veri okurken CPU tamamen boş bekler. **Çoklu programlama (multiprogramming)**, bellekte aynı anda birden fazla süreci hazır tutarak biri G/Ç beklerken diğerini CPU'ya verir ve işlemci kullanımını %100'e yaklaştırır. Etkileşimli modern sistemlerde (**time-sharing**) ise yalnızca CPU'yu dolu tutmak yetmez; kullanıcı klavyeye bastığında veya pencereyi sürüklediğinde milisaniyeler içinde yanıt almalıdır.

Diğer yandan, her yeni iş için ayrı bir süreç (process) oluşturmak ağır bellek kopyalama ve bağlam değişimi (context switch) maliyeti doğurur. Aynı uygulama içinde birbirine sıkı bağlı görevlerin (ör. web sunucusunda eşzamanlı istemci istekleri) bellek alanını paylaşarak çok daha ucuz çalışabilmesi için **İş Parçacığı (Thread)** kavramı ve bu iş parçacıklarını adil/verimli dağıtan **CPU Zamanlayıcı (Scheduler)** mekanizması geliştirilmiştir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Süreç Yaşam Döngüsü, PCB ve Thread Mimarisi
Bir süreç çalışırken şu 5 temel durumdan birinde bulunur: **New** (oluşturuluyor) $\to$ **Ready** (CPU bekliyor) $\leftrightarrow$ **Running** (yürütülüyor) $\to$ **Waiting/Blocked** (G/Ç veya olay bekliyor) $\to$ **Terminated** (sonlandı). İşletim sistemi her süreci **PCB (Process Control Block)** yapısıyla temsil eder; PCB içinde PID, süreç durumu, Program Sayacı (\`PC\`), CPU yazmaçları, bellek haritası (sayfa tablosu tabanı) ve açık dosya tanımlayıcıları yer alır.

UNIX/Linux sistemlerinde \`fork()\` çağrısı çağıran sürecin neredeyse birebir kopyası olan bir çocuk süreç üretir (ebeveyne çocuk PID'si, çocuğa \`0\` döner; modern çekirdeklerde **Copy-on-Write** ile optimize edilir). Ardından çocuk süreç genellikle \`exec()\` çağırarak adres alanını yeni bir ikili programla değiştirir.

Aynı sürece ait **Thread**'ler **Code, Data, Heap ve Açık Dosyaları** paylaşır; her thread yalnızca kendi **Stack, Program Sayacı (PC) ve Yazmaç Setine** (TCB) sahiptir. Çekirdek destekli (1:1 — Linux \`pthread\`) modelde her kullanıcı thread'i bir çekirdek thread'ine eşlenir; bir thread G/Ç'de bloklanırsa aynı sürecin diğer thread'leri başka çekirdeklerde çalışmaya devam edebilir.

### CPU Zamanlama Ölçütleri ve Algoritmalar
- **Dönüş Süresi (Turnaround Time):** $T_{\text{turn}} = T_{\text{bitiş}} - T_{\text{varış}}$.
- **Bekleme Süresi (Waiting Time):** $T_{\text{wait}} = T_{\text{turn}} - T_{\text{burst}}$ (Ready kuyruğunda geçirilen toplam süre).
- **Yanıt Süresi (Response Time):** $T_{\text{resp}} = T_{\text{ilk çalış}} - T_{\text{varış}}$ (etkileşimli sistemlerin birincil ölçütü).

Başlıca algoritmalar: **FCFS** (ilk gelen ilk çıkar; *Convoy Effect* sorunu vardır), **SJF** (en kısa CPU burst'ü önce — ortalama bekleme süresini kesintisizler arasında minimize eder), **SRTF** (kesintili SJF — genel teorik minimum ortalama bekleme süresi sağlar), **Priority Scheduling** (düşük önceliklilerde **Starvation** riski vardır; **Aging** ile çözülür) ve **Round Robin (RR)** (sabit zaman dilimi $q$ ile adil döngüsel dağıtım).

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: FCFS, SJF ve SRTF Gantt Şeması ve Performans Analizi
Dört sürecin varış ($T_a$) ve CPU burst ($T_b$) süreleri ms cinsinden şöyledir:

| Süreç | Varış ($T_a$) | CPU Burst ($T_b$) |
| :---: | :---: | :---: |
| $P_1$ | 0 | 8 |
| $P_2$ | 1 | 4 |
| $P_3$ | 2 | 9 |
| $P_4$ | 3 | 5 |

**A) FCFS (Kesintisiz):**
\`[0..8: P1] [8..12: P2] [12..21: P3] [21..26: P4]\`
- Turnaround: $P_1=8-0=8$, $P_2=12-1=11$, $P_3=21-2=19$, $P_4=26-3=23 \implies \text{Ort. Turnaround} = 61/4 = \mathbf{15.25\text{ ms}}$.
- Waiting: $P_1=0$, $P_2=7$, $P_3=10$, $P_4=18 \implies \text{Ort. Waiting} = 35/4 = \mathbf{8.75\text{ ms}}$.

**B) SJF (Kesintisiz):**
- $t=0$'da yalnızca $P_1$ vardır, çalışır ve bitene kadar ($t=8$) kesilmez!
- $t=8$'de bekleyenler: $P_2(4), P_3(9), P_4(5)$. En kısa $P_2$ ($8..12$), sonra $P_4$ ($12..17$), sonra $P_3$ ($17..26$).
- Gantt: \`[0..8: P1] [8..12: P2] [12..17: P4] [17..26: P3]\`
- Waiting: $P_1=0$, $P_2=8-1=7$, $P_4=12-3=9$, $P_3=17-2=15 \implies \text{Ort. Waiting} = 31/4 = \mathbf{7.75\text{ ms}}$.

**C) SRTF (Kesintili SJF):**
- \`0..1\`: $P_1$ çalışır (kalan $7$). $t=1$'de $P_2(4)$ gelir; $4 < 7$ olduğu için $P_1$ kesilir!
- \`1..5\`: $P_2$ çalışır ve $t=5$'te biter ($t=2$'de $P_3(9)$, $t=3$'te $P_4(5)$ gelmiştir ama $P_2$'nin kalanı daha küçüktür).
- $t=5$'te bekleyenler: $P_1(7), P_3(9), P_4(5)$. En küçük $P_4$ seçilir: \`5..10: P4\` ($t=10$'da biter).
- Sonra \`10..17: P1\`, ardından \`17..26: P3\`.
- Waiting ($T_{\text{bitiş}} - T_a - T_b$): $P_1 = 17 - 0 - 8 = 9$, $P_2 = 5 - 1 - 4 = 0$, $P_3 = 26 - 2 - 9 = 15$, $P_4 = 10 - 3 - 5 = 2$.
- $\text{Ort. Waiting} = (9 + 0 + 15 + 2) / 4 = 26 / 4 = \mathbf{6.50\text{ ms}}$ *(teorik minimum)*!

---

### Örnek 2: Round Robin ($q = 4$) Kuyruk İzlemesi ve Bağlam Değişimi Maliyeti
Aynı veri setinde zaman dilimi $q = 4\text{ ms}$ olsun. (Kural: Yeni gelen süreç ile kuantumu biten süreç aynı anda $t$'de çakışırsa yeni gelen veya kuantumu biten sıralama kuralına dikkat edilir; bu örnekte yeni gelenler saat $t=1, 2, 3$'te zaten kuyruktadır, dolayısıyla $t=4$'te kuantumu biten $P_1$ kesinlikle $P_4$'ün arkasına geçer!)

- $t=0$: Kuyruk \`[P1]\`. $P_1$ başlar (\`0..4\`, kalan $4$). Bu arada $t=1$'de $P_2$, $t=2$'de $P_3$, $t=3$'te $P_4$ kuyruğa girer. $t=4$'te $P_1$ kesilip kuyruğun sonuna konur: Kuyruk \`[P2, P3, P4, P1]\`.
- \`4..8\`: $P_2(4)$ tamamlanır! Kuyruk \`[P3, P4, P1]\`.
- \`8..12\`: $P_3(9 \to 5)$ çalışır ve sona geçer. Kuyruk \`[P4, P1, P3]\`.
- \`12..16\`: $P_4(5 \to 1)$ çalışır ve sona geçer. Kuyruk \`[P1, P3, P4]\`.
- \`16..20\`: $P_1(4 \to 0)$ tamamlanır! Kuyruk \`[P3, P4]\`.
- \`20..24\`: $P_3(5 \to 1)$ çalışır ve sona geçer. Kuyruk \`[P4, P3]\`.
- \`24..25\`: $P_4(1 \to 0)$ erken tamamlanır ($1\text{ ms}$ sürer, CPU hemen $P_3$'e geçer).
- \`25..26\`: $P_3(1 \to 0)$ tamamlanır.

Gantt: \`[0..4: P1] [4..8: P2] [8..12: P3] [12..16: P4] [16..20: P1] [20..24: P3] [24..25: P4] [25..26: P3]\`.
- Waiting: $P_1 = 20 - 0 - 8 = 12$, $P_2 = 8 - 1 - 4 = 3$, $P_3 = 26 - 2 - 9 = 15$, $P_4 = 25 - 3 - 5 = 17 \implies \text{Ort. Waiting} = \mathbf{11.75\text{ ms}}$.
- **Response Time:** $P_1=0, P_2=3, P_3=6, P_4=9 \implies \text{Ort. Response} = \mathbf{4.50\text{ ms}}$ (etkileşim çok iyileşti).
- **Bağlam Değişimi Maliyeti:** Toplam 7 kez süreç değişimi olmuştur. Her context switch $0.2\text{ ms}$ sürseydi toplam süre $26 + 7 \times 0.2 = 27.4\text{ ms}$ olurdu; dolayısıyla $q$ değeri context switch süresinin en az 10–20 katı seçilmelidir.

---

### Örnek 3: \`fork()\` Süreç Ağacı ve Üssel Ortalama CPU Burst Tahmini
**A) \`fork()\` Çıktı Sayımı:**
\`\`\`c
int main() {
    fork();
    if (fork() == 0) {
        fork();
    }
    printf("OMU\\n");
    return 0;
}
\`\`\`
- İlk \`fork()\`: Toplam **2** süreç (P0, C1).
- İkinci \`fork()\`: Her iki süreç de çağırır $\implies$ toplam **4** süreç (2'si için \`fork() > 0\`, yeni doğan 2 çocuk için \`fork() == 0\`).
- \`if (fork() == 0)\` içine yalnızca yeni doğan **2 çocuk** girer ve her biri bir kez daha \`fork()\` çağırarak 1'er torun üretir ($+2$ süreç).
- Toplam süreç sayısı $4 + 2 = \mathbf{6}$, dolayısıyla ekrana **6 kez** \`OMU\` yazılır.

**B) SJF İçin Burst Tahmini:** $\alpha = 0.5$ ve başlangıç tahmini $\tau_0 = 10\text{ ms}$ iken ölçülen gerçek CPU burst'ler sırasıyla $t_0 = 6$, $t_1 = 4$, $t_2 = 6$ olsun:
- $\tau_1 = 0.5(6) + 0.5(10) = 8\text{ ms}$
- $\tau_2 = 0.5(4) + 0.5(8) = 6\text{ ms}$
- $\tau_3 = 0.5(6) + 0.5(6) = \mathbf{6\text{ ms}}$.

## 4. Karşılaştırma Tablosu ve Uygulama

| Algoritma | Kesintili mi? | Ort. Bekleme Süresi | Yanıt Süresi | Starvation (Açlık) | Temel Avantaj / Risk |
| :--- | :---: | :--- | :--- | :---: | :--- |
| **FCFS** | Hayır | Yüksek (Convoy Effect) | Kötü | Yok | Uygulaması en basit, I/O bağlı işleri bekletir |
| **SJF** | Hayır | Kesintisizler içinde minimum | Orta | **Var** (uzun işler) | Burst süresi önceden bilinemez, tahmin gerekir |
| **SRTF** | **Evet** | **Teorik mutlak minimum** | İyi (kısa işlere) | **Var** (uzun işler) | Sık kesme ve tahmin maliyeti |
| **Priority** | İkisi de | Önceliğe bağlı | Önceliğe bağlı | **Var** (Aging şart) | Gerçek zamanlı/sistem işlerine yüksek öncelik |
| **Round Robin** | **Evet** | Orta-Yüksek | **Çok İyi** | Yok | $q$ küçükse overhead artar, büyükse FCFS'ye döner |
| **MLFQ** | **Evet** | Çok Dengeli | **Çok İyi** | Aging ile önlenir | Geçmiş davranışa göre dinamik öncelik (Unix/Windows) |

Gerçek Linux çekirdeği (2.6.23 sonrası **CFS — Completely Fair Scheduler**, yeni sürümlerde **EEVDF**), sabit zaman dilimleri yerine sanal çalışma zamanını (**vruntime**) kırmızı-siyah ağaçta takip ederek en az CPU almış görevi seçer.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzağı 1 (Waiting Time vs Response Time):** Kesintisiz algoritmalarda (FCFS, SJF) bir süreç başladığında bitene kadar çalıştığı için **Waiting Time = Response Time** olur; ancak Round Robin ve SRTF'te bir süreç ilk kez çalıştıktan sonra tekrar kesilip bekleyebileceği için **Response Time $\le$ Waiting Time**'dır. İkisini aynı sanmayın!
>
> **Sınav Tuzağı 2 (SJF'te $t=0$ Kontrolü):** Sınavda en sık yapılan hata, $t=0$'da henüz sisteme varmamış çok kısa bir süreci ($T_a = 1, T_b = 2$) sanki $t=0$'da varmış gibi seçmektir. Daima o an **Ready kuyruğunda bulunan** süreçler arasından seçim yapın.
>
> **Sınav Tuzağı 3 (Thread Context Switch Maliyeti):** Aynı süreç içindeki iki thread arasında geçiş yapılırken bellek haritası değişmediği için **TLB boşaltılmaz (TLB flush olmaz)** ve sayfa tablosu yazmacı (CR3) güncellenmez; süreçler arası geçişi ucuz sanıp ikisini eşit görmeyin.
>
> **Sınav Tuzağı 4:** Birden fazla paralel \`fork()\` çiziminde kaç süreç oluştuğunu sayarken $2^n$ formülünü yalnızca koşulsuz ardışık \`fork()\` bloklarında kullanın; \`if\` veya \`&&\`/\`||\` kısa devre mantığı varsa süreç ağacını tek tek çizin.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $P_1(T_a=0, T_b=6)$, $P_2(T_a=2, T_b=2)$, $P_3(T_a=4, T_b=4)$ süreçleri için Round Robin ($q=2$) ortalama bekleme süresi kaçtır? (Varış ve kuantum bitimi çakışırsa yeni gelen süreci kuyrukta öne alın.)
2. Bir sürecin iki thread'i arasında hangisi **paylaşılmaz**: (a) Heap, (b) Global değişkenler, (c) Yığın (Stack), (d) Açık dosya tanımlayıcıları?
3. Öncelikli zamanlamada (Priority Scheduling) düşük öncelikli süreçlerin sonsuza kadar beklemesini önlemek için kullanılan teknik nedir?

**Kısa Cevap Anahtarı:**
1. Gantt: \`[0..2: P1] [2..4: P2(bitti)] [4..6: P3] [6..8: P1] [8..10: P3(bitti)] [10..12: P1(bitti)]\`. Waiting: $P_1 = 12-0-6=6$, $P_2=4-2-2=0$, $P_3=10-4-4=2 \implies$ Ort. $= \mathbf{8/3 \approx 2.67\text{ ms}}$.
2. **(c) Yığın (Stack)** (her thread'in kendi çağrı yığını ve yazmaçları vardır).
3. **Yaşlandırma (Aging)** — bekleyen sürecin önceliğini zamanla kademeli olarak artırmak.`,
  },
  {
    id: "bil311-t2",
    courseId: "bil311",
    order: 2,
    title: "Senkronizasyon, Deadlock (Banker) ve Sanal Bellek (Paging / LRU)",
    summary:
      "Semaforla Üretici-Tüketici kodu, Coffman şartları, Banker güvenli durum hesabı, TLB/EAT ve FIFO/LRU/Optimal sayfa değiştirme.",
    estimatedMinutes: 55,
    difficulty: "zor",
    tags: ["Semafor", "Deadlock", "Banker", "Paging", "TLB", "LRU"],
    sources: [
      {
        id: "s-311-3",
        title: "Operating System Concepts (10th Ed., Ch. 6-10)",
        author: "Silberschatz, Galvin & Gagne",
        category: "ders-kitabi",
      },
      {
        id: "s-311-4",
        title: "OMÜ BİL311 Çıkmış Sınav Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "cikmis-soru",
      },
    ],
    keyFormulas: [
      String.raw`\text{EAT} = h(T_{\text{TLB}} + T_{\text{mem}}) + (1-h)(T_{\text{TLB}} + 2T_{\text{mem}})`,
      String.raw`\text{Need}[i][j] = \text{Max}[i][j] - \text{Allocation}[i][j]`,
      String.raw`\text{EAT}_{\text{page fault}} = (1 - p_f) \cdot \text{EAT}_{\text{mem}} + p_f \cdot T_{\text{page fault}}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

İki iş parçacığı paylaşımlı bir banka bakiyesini veya ortak bir tamponu aynı anda güncellediğinde, zamanlamaya bağlı olarak verinin bozulmasına **Yarış Durumu (Race Condition)** denir. Bunu önlemek için kilitler (Mutex, Semafor) kullanırız; ancak kilitlerin yanlış sırayla edinilmesi süreçlerin birbirini sonsuza kadar beklediği **Kilitlenme (Deadlock)** felaketine yol açabilir.

Bellek yönetiminde ise süreçlerin fiziksel RAM boyutundan büyük programları çalıştırabilmesi, birbirinin belleğine taşmaması ve bellek parçalanmasının (external fragmentation) yok edilmesi gerekir. **Sanal Bellek (Virtual Memory)** ve **Sayfalama (Paging)**, her sürece $0$'dan başlayan kesintisiz bir sanal adres uzayı sunarken fiziksel RAM'i sabit boyutlu çerçevelere (frame) bölerek yüksek izolasyon ve talep üzerine sayfalama (Demand Paging) sağlar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Kritik Bölge ve Semafor Senkronizasyonu
Kritik bölge çözümü üç koşulu sağlamalıdır: **Mutual Exclusion** (aynı anda en fazla 1 süreç), **Progress** (kritik bölgede kimse yoksa girenlerden biri seçilir, sonsuz erteleme olmaz) ve **Bounded Waiting** (açlık sınırı vardır). Sayma semaforu $S$ üzerinde atomik \`wait(S)\` (değeri azaltır, $<0$ ise bloklar) ve \`signal(S)\` (değeri artırır, bekleyeni uyandırır) işlemleri tanımlıdır.

### Deadlock (Kilitlenme) — Coffman Şartları ve Banker Algoritması
Deadlock oluşması için şu **4 şartın tamamı** aynı anda sağlanmalıdır:
1. **Mutual Exclusion:** Kaynak aynı anda yalnızca tek sürece tahsis edilebilir.
2. **Hold and Wait:** Süreç elinde kaynak tutarken başka kaynaklar için bekler.
3. **No Preemption:** Kaynaklar zorla geri alınamaz, süreç kendi bırakır.
4. **Circular Wait:** $P_0 \to P_1 \to \dots \to P_n \to P_0$ biçiminde döngüsel bekleme zinciri vardır.

**Banker Algoritması (Deadlock Avoidance):** Sistem, bir kaynağın verilmesi halinde **Güvenli Durumda (Safe State)** kalıp kalmayacağını test eder. Güvenli durum, her sürecin sırayla $\text{Need}[i] \le \text{Work}$ koşulunu sağlayıp kaynaklarını iade ederek ($\text{Work} \leftarrow \text{Work} + \text{Allocation}[i]$) bitirebildiği en az bir **Güvenli Dizi (Safe Sequence)** bulunması demektir.

### Sanal Bellek, TLB ve Sayfa Değiştirme
$m$-bitlik mantıksal adreste sayfa boyutu $2^n$ baytsa, alt $n$ bit **Sayfa İçi Kayma (Offset — $d$)**, üst $m - n$ bit **Sayfa Numarası ($p$)** olur. Adres çevrimi RAM'deki sayfa tablosuna ek bir erişim gerektirdiğinden donanımda **TLB (Translation Lookaside Buffer)** önbelleği kullanılır. Tek seviyeli sayfa tablosunda TLB isabet oranı $h$ ise Etkin Erişim Süresi:

$$\text{EAT} = h(T_{\text{TLB}} + T_{\text{mem}}) + (1 - h)(T_{\text{TLB}} + 2T_{\text{mem}})$$

Fiziksel çerçeveler dolduğunda yeni bir sayfa hatasında (**Page Fault**) çıkarılacak kurban sayfayı seçmek için: **Optimal** (gelecekte en geç kullanılacak olan — teorik alt sınır), **LRU** (en uzun süredir kullanılmayan), **FIFO** (ilk giren ilk çıkar) kullanılır. FIFO, yığın (stack) özelliği taşımadığı için çerçeve sayısı arttığında hata sayısının da artabildiği **Belady Anomalisine** açıktır. Sistem toplam çalışma kümesini (Working Set) RAM'de tutamazsa sürekli diskten sayfa değiştirir; bu performans çöküşüne **Thrashing** denir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Banker Algoritması — Güvenli Dizi ve Kaynak İsteği Testi
Sistemde 5 süreç ($P_0..P_4$) ve 3 kaynak türü ($A=10, B=5, C=7$) vardır. Mevcut durum:

| Süreç | Allocation ($A,B,C$) | Max ($A,B,C$) | Need ($Max - Alloc$) |
| :---: | :---: | :---: | :---: |
| $P_0$ | $0, 1, 0$ | $7, 5, 3$ | **$7, 4, 3$** |
| $P_1$ | $2, 0, 0$ | $3, 2, 2$ | **$1, 2, 2$** |
| $P_2$ | $3, 0, 2$ | $9, 0, 2$ | **$6, 0, 0$** |
| $P_3$ | $2, 1, 1$ | $2, 2, 2$ | **$0, 1, 1$** |
| $P_4$ | $0, 0, 2$ | $4, 3, 3$ | **$4, 3, 1$** |

- Toplam tahsis edilen: $A=7, B=2, C=5 \implies \text{Available} = (10,5,7) - (7,2,5) = \mathbf{(3, 3, 2)}$.

**Adım 1 (Güvenli Dizi Kontrolü):** $\text{Work} = (3, 3, 2)$ ile başlayalım:
1. $P_0$: $(7,4,3) \not\le (3,3,2)$ (bekler).
2. $P_1$: $(1,2,2) \le (3,3,2) \implies$ **$P_1$ seçilir!** $\text{Work} = (3,3,2) + (2,0,0) = (5, 3, 2)$.
3. $P_3$: $(0,1,1) \le (5,3,2) \implies$ **$P_3$ seçilir!** $\text{Work} = (5,3,2) + (2,1,1) = (7, 4, 3)$.
4. $P_4$: $(4,3,1) \le (7,4,3) \implies$ **$P_4$ seçilir!** $\text{Work} = (7,4,3) + (0,0,2) = (7, 4, 5)$.
5. $P_0$: $(7,4,3) \le (7,4,5) \implies$ **$P_0$ seçilir!** $\text{Work} = (7,4,5) + (0,1,0) = (7, 5, 5)$.
6. $P_2$: $(6,0,0) \le (7,5,5) \implies$ **$P_2$ seçilir!** $\text{Work} = (10, 5, 7)$.
Sistem $\langle P_1, P_3, P_4, P_0, P_2 \rangle$ dizisiyle **Güvenli Durumdadır**.

**Adım 2 ($P_1$ İsteği: $\text{Request}_1 = (1, 0, 2)$ Gelirse):**
1. $\text{Request}_1 \le \text{Need}_1$? $(1,0,2) \le (1,2,2)$ (Evet).
2. $\text{Request}_1 \le \text{Available}$? $(1,0,2) \le (3,3,2)$ (Evet).
3. Geçici tahsis yapalım: $\text{Available}' = (2, 3, 0)$, $\text{Alloc}_1' = (3, 0, 2)$, $\text{Need}_1' = (0, 2, 0)$.
4. Tekrar güvenli dizi arayalım: $\text{Work}=(2,3,0)$ ile $P_1(0,2,0) \le (2,3,0)$ çalışır $\to \text{Work}=(5,3,2) \to P_3 \to P_4 \to P_0 \to P_2$. Güvenli dizi hâlâ var! İstek **derhal onaylanır**.

---

### Örnek 2: Sayfa Değiştirme İzlemesi (FIFO vs LRU vs Optimal)
**3 fiziksel çerçeve** için sayfa başvuru dizisi: \`7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2\` (13 erişim).

- **FIFO (İlk Giren İlk Çıkar):**
  \`7(F) [7] -> 0(F) [7,0] -> 1(F) [7,0,1] -> 2(F) [2,0,1] -> 0(H) -> 3(F) [2,3,1] -> 0(F) [2,3,0] -> 4(F) [4,3,0] -> 2(F) [4,2,0] -> 3(F) [4,2,3] -> 0(F) [0,2,3] -> 3(H) -> 2(H)\`
  - Toplam: **10 Sayfa Hatası (Page Fault)**, 3 Hit.

- **LRU (Least Recently Used — En Uzun Süredir Kullanılmayan):**
  \`7(F) [7] -> 0(F) [7,0] -> 1(F) [7,0,1] -> 2(F, 7 çıkar) [2,0,1] -> 0(H) -> 3(F, 1 çıkar) [2,0,3] -> 0(H) -> 4(F, 2 çıkar) [4,0,3] -> 2(F, 3 çıkar) [4,0,2] -> 3(F, 0 çıkar) [4,3,2] -> 0(F, 4 çıkar) [0,3,2] -> 3(H) -> 2(H)\`
  - Toplam: **9 Sayfa Hatası**, 4 Hit.

- **Optimal (Gelecekte En Geç Kullanılan Çıkar):**
  \`7(F) [7] -> 0(F) [7,0] -> 1(F) [7,0,1] -> 2(F, 7 yok -> çıkar) [2,0,1] -> 0(H) -> 3(F, 1 yok -> çıkar) [2,0,3] -> 0(H) -> 4(F, 0 en geç -> değil: 2 sonra 3 sonra 0; hayır 4 sonrası kalan '2,3,0,3,2' içinde 2 en yakın, 3 sonra, 0 en geç mi? Bakalım: 4'ten sonra 2(8.), 3(9.), 0(10.) -> 0 en geç? Hayır! 0(10.) en geç, oysa '7,0,1,2,0,3,0,4,2,3,0,3,2' dizisinde 4 noktasında RAM'de [2,0,3] var: 2 (adım 8), 3 (adım 9), 0 (adım 10). En geç 0 kullanılıyor! 0 çıkar: [2,4,3] -> 2(H) -> 3(H) -> 0(F, 4 hiç yok -> çıkar) [2,0,3] -> 3(H) -> 2(H)\`
  - Toplam: **7 Sayfa Hatası**, 6 Hit!

*(Not: \`1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5\` dizisinde FIFO 3 çerçevede **9** hata yaparken, 4 çerçevede **10** hata yaparak Belady Anomalisini gösterir.)*

---

### Örnek 3: TLB, Çok Seviyeli Sayfa Tablosu ve EAT Hesabı
32-bit mantıksal adreste sayfa boyutu $4\text{ KB} = 2^{12}\text{ B}$'tır. TLB erişimi $T_{\text{TLB}} = 10\text{ ns}$, RAM erişimi $T_{\text{mem}} = 100\text{ ns}$, TLB isabet oranı $h = 0.90$ olsun. (Tek seviyeli sayfa tablosu, sayfa hatası yokken vs varken):
1. **Adres Parçalama:** Offset = $12\text{ bit}$, Sayfa numarası ($p$) = $32 - 12 = 20\text{ bit}$ ($2^{20} \approx 1\text{ milyon}$ girdi). Her girdi $4\text{ B}$ ise tek süreç sayfa tablosu $4\text{ MB}$ yer kaplar (bu yüzden iki seviyeli sayfalama kullanılır).
2. **Sayfa Hatası Yokken EAT:**
   $$\text{EAT}_0 = 0.90 \times (10 + 100) + 0.10 \times (10 + 2 \times 100) = 0.90 \times 110 + 0.10 \times 210 = 99 + 21 = \mathbf{120\text{ ns}}$$
3. **Sayfa Hatası Oranı $p_f = 0.0001$ ($10^{-4}$) ve $T_{\text{page fault}} = 8\text{ ms} = 8\,000\,000\text{ ns}$ İse:**
   $$\text{EAT} = (1 - 0.0001) \times 120 + 0.0001 \times 8\,000\,000 \approx 119.99 + 800 = \mathbf{919.99\text{ ns}}$$
   Görüldüğü gibi on binde birlik bir sayfa hatası bile ortalama bellek hızını yaklaşık 8 kat yavaşlatır!

## 4. Karşılaştırma Tablosu ve Uygulama

| Algoritma | Sayfa Hatası Başarımı | Belady Anomalisi | Donanım / Yazılım Uygulama Maliyeti |
| :--- | :--- | :---: | :--- |
| **Optimal** | Teorik en iyi | Yok | Uygulanamaz (gelecek bilinemez), kıyas ölçütüdür |
| **LRU** | Optimal'e çok yakın | Yok (Stack alg.) | Her erişimde sayaç/yığın güncellemesi pahalıdır |
| **Clock (Second Chance)** | LRU'ya çok yakın | Yok / Çok nadir | **Düşük** — yalnızca donanım \`Reference (R)\` biti yeter |
| **FIFO** | Zayıf | **Var** | Çok düşük (basit dairesel kuyruk) |

**Producer-Consumer Semafor Kodu (Doğru Sıralama):**
\`\`\`c
semaphore mutex = 1, empty = N, full = 0;

void producer(item x) {
    wait(empty);    // MUTLAKA mutex'ten önce!
    wait(mutex);
    insert_item(x);
    signal(mutex);
    signal(full);
}
\`\`\`

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzağı 1 (Semafor Sırasının Ters Yazılması):** Üretici-Tüketici probleminde \`wait(mutex)\` çağrısını \`wait(empty)\` veya \`wait(full)\` öncesine alırsanız, tampon dolduğunda veya boşaldığında elinde \`mutex\` ile uyuyan süreç diğer tarafın kilidi almasını engelleyerek kesin **Deadlock** oluşturur!
>
> **Sınav Tuzağı 2 (EAT Formülünde TLB Iskası):** TLB ıskasında ($1 - h$) CPU yine de $T_{\text{TLB}}$ süresini harcamıştır; dolayısıyla terim $(T_{\text{TLB}} + 2T_{\text{mem}})$ olur, $2T_{\text{mem}}$ değil! İki seviyeli sayfa tablosunda ise TLB ıskası $T_{\text{TLB}} + 3T_{\text{mem}}$ maliyetlidir.
>
> **Sınav Tuzağı 3 (Banker'da Ön Koşul Kontrolü):** İstek geldiğinde önce $\text{Request} \le \text{Need}$ (hata kontrolü) ve $\text{Request} \le \text{Available}$ (bekleme kontrolü) şartlarını denetlemeden doğrudan güvenli dizi aramasına geçmeyin.
>
> **Sınav Tuzağı 4:** Deadlock oluşmaması için 4 Coffman şartından **en az birini** kırmak yeterlidir; örneğin tüm kaynaklara global numara verip artan sırada kilitlemek **Circular Wait** şartını yıkar.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. 3 çerçevede \`1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5\` dizisi için LRU kaç sayfa hatası üretir?
2. $T_{\text{TLB}} = 5\text{ ns}$, $T_{\text{mem}} = 80\text{ ns}$, $h = 0.95$ ve tek seviyeli sayfa tablosu varsa sayfa hatasız EAT kaç ns'dir?
3. Banker algoritmasında 3 süreç ve tek tip kaynak ($R=10$) var; her birinin $\text{Max}=4$ ve mevcut tahsisleri $(3, 3, 3)$ ise sistem güvenli durumda mıdır?

**Kısa Cevap Anahtarı:**
1. Adım adım LRU: \`1(F), 2(F), 3(F), 4(F), 1(F), 2(F), 5(F), 1(H), 2(H), 3(F), 4(F), 5(F)\` $\implies$ **10 sayfa hatası**.
2. $\text{EAT} = 0.95(5 + 80) + 0.05(5 + 160) = 0.95(85) + 0.05(165) = 80.75 + 8.25 = \mathbf{89\text{ ns}}$.
3. $\text{Available} = 10 - 9 = 1$. Her sürecin $\text{Need} = 4 - 3 = 1 \le \text{Available}$ olduğundan bir süreç bitip 4 kaynağı serbest bırakır, ardından diğerleri de biter $\implies$ **Evet, güvenli durumdadır**.`,
  },
  {
    id: "bil311-t3",
    courseId: "bil311",
    order: 3,
    title: "Disk Zamanlama ve Dosya Sistemi Mimarisi (Unix Inode)",
    summary:
      "FCFS, SSTF, SCAN, C-SCAN ve LOOK toplam kafa hareketi hesabı, Unix Inode direkt/dolaylı blok adresleme hesabı ve Journaling tutarlılığı.",
    estimatedMinutes: 40,
    difficulty: "orta",
    tags: ["Inode", "Disk Scheduling", "SCAN", "C-SCAN", "Journaling"],
    sources: [
      {
        id: "s-311-5",
        title: "Operating System Concepts (10th Ed., Ch. 11 & 13-14)",
        author: "Silberschatz, Galvin & Gagne",
        category: "ders-kitabi",
      },
      {
        id: "s-311-6",
        title: "OSTEP: File System Implementation & Crash Consistency",
        author: "Remzi & Andrea Arpaci-Dusseau",
        category: "akademik-makale",
      },
    ],
    keyFormulas: [
      String.raw`T_{\text{disk}} = T_{\text{seek}} + T_{\text{rotational}} + T_{\text{transfer}}`,
      String.raw`\text{Boyut}_{\text{maks}} = \big(N_{\text{dir}} + K + K^2 + K^3\big) \times B, \quad K = \frac{B}{P}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Mekanik sabit disklerde (HDD) bir veriye ulaşmanın en maliyetli kısmı elektromekanik okuma-yazma kafasının ilgili silindire hareket etmesi (**Seek Time**, 3–12 ms) ve plakanın dönerek sektörün kafa altına gelmesidir (**Rotational Latency**). Gelen rastgele disk istekleri geliş sırasıyla işlenirse kafa diskin bir ucundan diğer ucuna savrulur ve bant genişliği dramatik biçimde düşer. **Disk Zamanlama Algoritmaları**, kafa hareketini minimize ederek I/O verimini artırır.

Dosya sistemi düzeyinde ise hem birkaç yüz baytlık küçük yapılandırma dosyalarını ekstra arama maliyeti olmadan hızlı açmak, hem de gigabaytlar/terabaytlarca büyüklükteki medya dosyalarına doğrudan rastgele erişim ($O(1)$ blok adresi hesabı) sunabilmek gerekir. **Unix Inode** mimarisi, asimetrik çok seviyeli indeks ağacıyla bu iki uç ihtiyacı tek yapıda çözer; **Journaling** ise elektrik kesintisi anında dosya sisteminin bozulmasını önler.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Disk Zamanlama Algoritmaları
- **FCFS:** İstekleri geliş sırasıyla işler; adildir ancak toplam silindir hareketi çok yüksektir.
- **SSTF (Shortest Seek Time First):** Mevcut kafa konumuna en yakın silindiri seçer; toplam hareketi azaltır ancak uç silindirlerde **Starvation** riski taşır.
- **SCAN (Asansör Algoritması):** Kafa bir yönde **diskin en ucuna (\`0\` veya \`N-1\`) kadar** gider, yol üstündeki tüm istekleri karşılar, uca çarpınca yön değiştirip geri döner.
- **C-SCAN (Circular SCAN):** Yalnızca tek yönde hizmet verir; en uca (\`N-1\`) ulaştığında başa (\`0\`) döner ve tekrar aynı yönde tarar. Uç ve orta silindirler arasında **en homojen bekleme süresini** sağlar.
- **LOOK / C-LOOK:** SCAN ve C-SCAN'in pratik iyileştirmesidir; disk ucuna kadar boşuna gitmez, o yöndeki **son isteği** karşıladıktan hemen sonra geri döner veya ilk isteğe atlar.

### Unix Inode Mimarisi ve Journaling
Unix/Ext2-3-4 dosya sisteminde dosya adı Inode içinde değil, **dizin (directory) dosyasının** \`(dosya_adı, inode_no)\` eşleme tablosunda tutulur. Inode ise dosya boyutunu, izinleri, zaman damgalarını ve veri blok işaretçilerini barındırır:
- **$N_{\text{dir}}$ Direkt İşaretçi (genellikle 12):** Küçük dosyalar için doğrudan veri bloğunu gösterir (ek işaretçi bloğu okunmaz).
- **1 Tekli Dolaylı (Single Indirect):** $K = B / P$ adet veri bloğu adresi tutan bir işaretçi bloğunu gösterir.
- **1 İkili Dolaylı (Double Indirect):** $K \times K = K^2$ veri bloğunu adresler.
- **1 Üçlü Dolaylı (Triple Indirect):** $K^3$ veri bloğunu adresler.

Elektrik kesintisi sırasında veri bloğu yazılıp Inode veya bitmap güncellenemezse tutarsızlık oluşur. Eski \`fsck\` aracı tüm diski taramak zorunda kalırken, **Journaling (Ext3/Ext4, NTFS)** değişiklikleri önce ardışık bir günlüğe (**WAL**) yazar; çökme sonrası yalnızca günlüğü yeniden oynatarak (replay) saniyeler içinde tutarlılığa döner.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: FCFS, SSTF, SCAN, C-SCAN ve LOOK Toplam Kafa Hareketi Hesabı
0–199 silindirli bir diskte okuma kafası şu an **53** konumunda ve **büyük silindirlere doğru** (199 yönünde) hareket etmektedir. Bekleyen istek kuyruğu: \`98, 183, 37, 122, 14, 124, 65, 67\`.

1. **FCFS:** $53 \to 98 \to 183 \to 37 \to 122 \to 14 \to 124 \to 65 \to 67$
   $$|98-53|+|183-98|+|37-183|+|122-37|+|14-122|+|124-14|+|65-124|+|67-65|$$
   $$= 45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = \mathbf{640\text{ silindir}}$$

2. **SSTF:** En yakın komşular: $53 \to 65(12) \to 67(2) \to 37(30) \to 14(23) \to 98(84) \to 122(24) \to 124(2) \to 183(59)$
   $$= (67-53) + (67-14) + (183-14) = 14 + 53 + 169 = \mathbf{236\text{ silindir}}$$

3. **SCAN (199 ucuna kadar gider):** Sıra: $53 \to 65 \to 67 \to 98 \to 122 \to 124 \to 183 \to \mathbf{199} \to 37 \to 14$
   $$= (199 - 53) + (199 - 14) = 146 + 185 = \mathbf{331\text{ silindir}}$$

4. **LOOK (183'ten geri döner, 199'a gitmez):** Sıra: $53 \to 65 \to 67 \to 98 \to 122 \to 124 \to 183 \to 37 \to 14$
   $$= (183 - 53) + (183 - 14) = 130 + 169 = \mathbf{299\text{ silindir}}$$

5. **C-SCAN (199'a gider, 0'a atlar, artan yönde devam eder):** Sıra: $53 \to \dots \to 183 \to \mathbf{199} \to \mathbf{0} \to 14 \to 37$
   - Dönüş sıçraması ($199 \to 0$) dahil edilirse: $(199 - 53) + (199 - 0) + (37 - 0) = 146 + 199 + 37 = \mathbf{382\text{ silindir}}$.
   - *(C-LOOK olsaydı $183 \to 14$ dönüşü dahil toplam $(183-53)+(183-14)+(37-14) = 130+169+23 = \mathbf{322\text{ silindir}}$ olurdu.)*

---

### Örnek 2: Unix Inode Maksimum Boyut ve Belirli Ofsete Erişim Maliyeti
Blok boyutu $B = 4\text{ KB} = 4096\text{ B}$, blok adresi $P = 4\text{ B}$ olan bir Inode yapısında **12 direkt**, **1 tekli**, **1 ikili** ve **1 üçlü dolaylı** işaretçi vardır.

1. **Blok Başına İşaretçi Sayısı ($K$):** $K = \frac{4096}{4} = 1024 = 2^{10}$.
2. **Maksimum Dosya Boyutu:**
   - Direkt: $12 \times 4\text{ KB} = 48\text{ KB}$
   - Tekli dolaylı: $1024 \times 4\text{ KB} = 4\text{ MB}$
   - İkili dolaylı: $1024^2 \times 4\text{ KB} = 4\text{ GB}$
   - Üçlü dolaylı: $1024^3 \times 4\text{ KB} = 4\text{ TB}$
   - Toplam: $4\text{ TB} + 4\text{ GB} + 4\text{ MB} + 48\text{ KB} \approx \mathbf{4.004\text{ TB}}$.
3. **Bayt Ofseti \`5,000,000\` Okuma İzlemesi (Inode zaten RAM'de):**
   - Mantıksal blok numarası: $\lfloor 5\,000\,000 / 4096 \rfloor = \mathbf{1220}$ (blok içi ofset $2880$).
   - Blok aralıkları:
     - Direkt bloklar: $0 \dots 11$ (12 blok)
     - Tekli dolaylı: $12 \dots 1035$ ($12 + 1024 - 1 = 1035$)
     - İkili dolaylı: $1036 \dots 1\,049\,611$
   - $1220$ numaralı blok **ikili dolaylı (double indirect)** bölgededir ($1220 - 1036 = 184$. blok).
   - **Gerekli Disk Blok Okuması (Inode RAM'deyken):** (1) 1. seviye işaretçi bloğu + (2) 2. seviye işaretçi bloğu ($184 / 1024 = 0$. giriş) + (3) gerçek veri bloğu ($184 \bmod 1024 = 184$. giriş) = toplam **3 disk bloğu okunur**!

---

### Örnek 3: Contiguous vs FAT (Linked) vs Inode Rastgele Erişim Maliyeti
$100\text{ MB}$ boyutunda, $4\text{ KB}$ bloklu ($25\,600$ blok) bir dosyanın $20\,000$. mantıksal bloğuna rastgele erişmek istediğimizde:
- **Contiguous (Bitişik Tahsis):** Başlangıç bloğu $S_0$ bellidir $\implies S_0 + 20\,000$ hesaplanır; **1 disk I/O** (ancak dosya büyüyemez ve dış parçalanma olur).
- **Saf Linked Allocation (İşaretçi blok içinde):** Her blok sonrakinin adresini tutar; $20\,000$. bloğa gitmek için baştan $20\,000$ bloğu tek tek okumak gerekir (**20.000 disk I/O**!).
- **FAT (File Allocation Table):** Bağlı liste işaretçileri RAM'deki FAT tablosunda önbelleklenirse disk okuması **1 I/O**'ya düşer; ancak $1\text{ TB}$ diskte FAT tablosu yüzlerce MB RAM tüketir.
- **Unix Inode:** Yalnızca aktif açık dosyanın Inode'u RAM'de tutulur; $20\,000$. blok ikili dolaylıda olduğundan RAM maliyeti sabit (~128 B) iken yalnızca **3 disk I/O** ile ulaşılır!

## 4. Karşılaştırma Tablosu ve Uygulama

| Tahsis Yöntemi | Ardışık Erişim | Rastgele Erişim | Dış Parçalanma | Dosya Büyüme Esnekliği |
| :--- | :---: | :---: | :---: | :--- |
| **Contiguous** | En hızlı | $O(1)$ (1 I/O) | **Yüksek** | Çok kötü (yeniden kopyalama gerekir) |
| **Linked (Diskte)** | İyi | $O(N)$ (Çok yavaş) | Yok | Mükemmel |
| **FAT** | İyi | RAM'de $O(N)$, Diskte 1 I/O | Yok | İyi (büyük disklerde FAT büyür) |
| **Unix Inode / Extents** | Çok iyi | **$O(1)$ (En fazla 4 I/O)** | Yok | Mükemmel |

Günümüz SSD/NVMe sürücülerinde mekanik kafa ve dönme gecikmesi olmadığı için SCAN/SSTF gibi silindir sıralamaları yerine Linux çekirdeğinde çoklu kuyruklu **mq-deadline** veya **none (NOOP)** zamanlayıcıları kullanılır; Ext4 dosya sistemi ise klasik tek tek blok işaretçileri yerine ardışık blok aralıklarını tek kayıtta tutan **Extents** yapısıyla Inode'u daha da ölçeklenebilir hale getirmiştir.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzağı 1 (SCAN vs LOOK):** Klasik **SCAN** algoritması, son istek \`183\`'te bitse bile mutlaka diskin fiziksel ucu olan \`199\`'a (veya diğer yönde \`0\`'a) kadar gider; ancak **LOOK** \`183\`'te yön değiştirir. Soruda hangisinin istendiğine çok dikkat edin!
>
> **Sınav Tuzağı 2 (Inode'da Dosya Adı Yoktur):** "Inode hangi bilgileri tutar?" sorusunda **dosya adı** şıkkını işaretlemeyin; dosya adları dizin (directory) dosyasında saklanır (bu sayede aynı Inode'a birden fazla isimle **Hard Link** verilebilir).
>
> **Sınav Tuzağı 3 (C-SCAN Dönüş Mesafesi):** Çoğu ders kitabı (Silberschatz) C-SCAN'in \`199 -> 0\` dönüş zıplamasını da toplam kafa hareketine dahil ederken bazı kaynaklar yalnızca hizmet hareketini sayar; çözümde iki adımı da açıkça gösterip toplamı yazmak sınavda tam puanı garantiler.
>
> **Sınav Tuzağı 4:** Inode'un maksimum dosya boyutu hesaplanırken $K = \frac{\text{Blok Boyutu}}{\text{Adres Boyutu}}$ oranını bulduktan sonra blok boyutunu ($B$) tüm toplamla çarpmayı unutmayın.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. 0–99 silindirli diskte kafa \`40\` konumunda ve \`0\` yönüne doğru gidiyor. Kuyruk \`[15, 60, 25, 80]\` ise **SCAN** toplam kafa hareketi kaç silindirdir?
2. Blok boyutu $2\text{ KB}$, blok adresi $4\text{ B}$ olan bir Unix Inode'da 10 direkt ve 1 tekli dolaylı işaretçi varsa (ikili/üçlü yok) maksimum dosya boyutu kaç KB'tır?
3. Hard Link ile Symbolic (Soft) Link arasındaki temel Inode farkı nedir?

**Kısa Cevap Anahtarı:**
1. \`40 -> 25 -> 15 -> 0 -> 60 -> 80\` $\implies (40 - 0) + (80 - 0) = \mathbf{120\text{ silindir}}$.
2. $K = 2048 / 4 = 512$ adres. Toplam blok $= 10 + 512 = 522$ blok $\implies 522 \times 2\text{ KB} = \mathbf{1044\text{ KB}}$.
3. **Hard Link** doğrudan hedef dosyanın aynı Inode numarasına işaret eder (link sayacını artırır); **Symbolic Link** ise hedef dosya *yolunu* metin olarak tutan ayrı bir Inode'a sahip özel dosyadır.`,
  },
];
