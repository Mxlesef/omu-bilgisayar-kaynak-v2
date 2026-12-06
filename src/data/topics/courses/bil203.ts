import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL203_TOPICS: Topic[] = [
  {
    id: "bil203-t1",
    courseId: "bil203",
    order: 1,
    title: "Asimptotik Analiz ve Bağlı Listeler (Linked Lists)",
    summary:
      "Big-O, Big-Omega, Big-Theta resmi sınırları, amortize analiz, tekli/çiftli/dairesel bağlı listeler, yerinde ters çevirme ve Floyd döngü tespiti.",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["Big-O", "Amortize Analiz", "Bağlı Liste", "Floyd Cycle", "C++"],
    sources: [
      {
        id: "s-203-1",
        title: "OMÜ BİL203 Veri Yapıları Ders Notu",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
      {
        id: "s-203-2",
        title: "Data Structures and Algorithm Analysis in C++ (Ch. 2-3)",
        author: "Mark Allen Weiss",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`f(n) = O(g(n)) \iff \exists c>0,\, n_0>0:\; 0 \le f(n) \le c\,g(n)\;\forall n \ge n_0`,
      String.raw`O(1) < O(\log n) < O(n) < O(n\log n) < O(n^2) < O(2^n) < O(n!)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bir algoritmanın kalitesini yalnızca saniye cinsinden çalışma süresiyle ölçmek yanıltıcıdır; çünkü aynı kod farklı işlemcilerde, derleyici optimizasyonlarında veya girdi boyutlarında bambaşka süreler verir. Donanımdan bağımsız bir karşılaştırma yapabilmek için girdi boyutu $n \to \infty$ iken işlem sayısının büyüme hızını inceleyen **asimptotik analiz** kullanılır.

Veri düzenleme tarafında ise klasik sabit boyutlu diziler bellekte ardışık yer kapladığı için iki temel sorun doğurur: boyut dolduğunda yeniden tahsis maliyeti ve ortaya/başa eklemede tüm elemanları kaydırma ($O(n)$) zorunluluğu. **Bağlı listeler (Linked Lists)** verileri belleğin farklı adreslerine dağıtarak her düğümün bir sonraki düğümün adresini (pointer) tutması sayesinde yapısal esneklik sağlar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Asimptotik Sınırlar
Pozitif değerler alan $f(n)$ ve $g(n)$ fonksiyonları için üç temel küme tanımlanır:
- **Üst Sınır — $O(g(n))$:** $\exists c > 0,\; n_0 > 0$ öyle ki $\forall n \ge n_0$ için $0 \le f(n) \le c \cdot g(n)$.
- **Alt Sınır — $\Omega(g(n))$:** $\exists c > 0,\; n_0 > 0$ öyle ki $\forall n \ge n_0$ için $0 \le c \cdot g(n) \le f(n)$.
- **Sıkı Sınır — $\Theta(g(n))$:** Hem $f(n) = O(g(n))$ hem de $f(n) = \Omega(g(n))$ sağlanıyorsa (yani $\exists c_1, c_2, n_0$ için $c_1 g(n) \le f(n) \le c_2 g(n)$) $f(n) = \Theta(g(n))$ yazılır.

### Dinamik Dizide Amortize Analiz (Agrega Yöntemi)
Başlangıç kapasitesi $1$ olan dinamik bir dizide her dolduğunda kapasite $2$ katına çıkarılırsa, $n$ adet ekleme işleminin toplam kopyalama maliyeti $1 + 2 + 4 + \dots + 2^{\lfloor \log_2 n \rfloor} < 2n$ olur. Kendi ekleme maliyetleriyle birlikte toplam iş $\le 3n$ olduğundan tek bir eklemenin **amortize maliyeti** $\frac{3n}{n} = O(1)$'dir.

### Bağlı Liste Çeşitleri ve Bellek Yerleşimi
- **Tekli Bağlı Liste:** Her düğüm \`data\` ve \`next\` işaretçisi taşır. \`head\` üzerinden başa ekleme/silme $O(1)$'dir; ancak önceki düğüme erişim olmadığı için sondan silme $O(n)$'dir.
- **Çiftli Bağlı Liste (Doubly Linked List):** \`prev\` ve \`next\` işaretçileri taşır. Verilen bir düğüm referansı $O(1)$ zamanda listeden koparılabilir. Başta ve sonda **nöbetçi (sentinel/dummy)** düğüm kullanmak \`nullptr\` kenar durumlarını ortadan kaldırır.
- **Dairesel Bağlı Liste:** Son düğümün \`next\` alanı \`head\`'i gösterir; işletim sistemlerinde Round-Robin zamanlayıcılarında sıkça kullanılır.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Asimptotik Sınır İspatı ve İç İçe Döngü Analizi
**Soru:** $f(n) = 3n^2 + 5n\log_2 n + 12$ fonksiyonunun $\Theta(n^2)$ olduğunu gösteriniz ve aşağıdaki kodun zaman karmaşıklığını bulunuz:
\`\`\`cpp
for (int i = 1; i <= n; i *= 2)
    for (int j = 1; j <= i; j++)
        sum++;
\`\`\`
**Çözüm:**
1. Üst sınır için $n \ge 1$ iken $n\log_2 n \le n^2$ ve $12 \le 12n^2$ olduğundan:
   $$3n^2 + 5n\log_2 n + 12 \le 3n^2 + 5n^2 + 12n^2 = 20n^2 \implies c_2 = 20,\; n_0 = 1$$
2. Alt sınır için $\forall n \ge 1$ durumunda $3n^2 + 5n\log_2 n + 12 \ge 3n^2 \implies c_1 = 3,\; n_0 = 1$. İki eşitsizlik birlikte $f(n) = \Theta(n^2)$ verir.
3. Döngüde dış döngü $i = 1, 2, 4, \dots, 2^k$ ($2^k \le n$) değerlerini alır. İç döngünün toplam çalışma sayısı geometrik seridir:
   $$1 + 2 + 4 + \dots + 2^k = 2^{k+1} - 1 \le 2n - 1 = \mathbf{\Theta(n)}$$
   *(İlk bakışta $\Theta(n \log n)$ gibi görünse de iç döngü $i$'ye bağlı olduğu için gerçek maliyet doğrusaldır.)*

### Örnek 2: Tekli Bağlı Listeyi Yerinde Ters Çevirme (\`reverseList\`)
\`10 -> 20 -> 30 -> nullptr\` listesini $O(1)$ ek bellekle ters çevirelim:

| Adım | \`prev\` | \`curr\` | \`nxt\` | İşlem Sonrası Bağlantı |
| :--- | :--- | :--- | :--- | :--- |
| Başlangıç | \`null\` | \`10\` | \`-\` | \`10 -> 20 -> 30 -> null\` |
| İterasyon 1 | \`10\` | \`20\` | \`20\` | \`10 -> null\`, \`20 -> 30 -> null\` |
| İterasyon 2 | \`20\` | \`30\` | \`30\` | \`20 -> 10 -> null\`, \`30 -> null\` |
| İterasyon 3 | \`30\` | \`null\` | \`null\` | \`30 -> 20 -> 10 -> null\` |

\`\`\`cpp
struct Node {
    int data;
    Node* next;
};

Node* reverseList(Node* head) {
    Node *prev = nullptr, *curr = head;
    while (curr != nullptr) {
        Node* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}
\`\`\`

### Örnek 3: Floyd Döngü Tespiti ve Başlangıç Düğümü İspatı
Kaplumbağa (\`slow\`) her adımda 1, tavşan (\`fast\`) 2 düğüm ilerler. Liste başında döngüye kadar $L$ kenar, döngü uzunluğu $C$ ve buluşma noktasının döngü başlangıcından uzaklığı $x$ olsun. Buluşma anında \`fast\` iki kat yol aldığı için:
$$2(L + x) = L + x + kC \implies L + x = kC \implies L = kC - x$$
Bu denklem, \`slow\`'u \`head\`'e çekip ikisini de 1'er adım yürüttüğümüzde tam $L$ adım sonra ikisinin de döngü başlangıcında buluşacağını kanıtlar!

\`\`\`cpp
Node* detectCycleStart(Node* head) {
    Node *slow = head, *fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            slow = head;
            while (slow != fast) {
                slow = slow->next;
                fast = fast->next;
            }
            return slow;
        }
    }
    return nullptr;
}
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

| Özellik / İşlem | Dinamik Dizi | Tekli Bağlı Liste | Çiftli Bağlı Liste | Dairesel Bağlı Liste |
| :--- | :--- | :--- | :--- | :--- |
| İndeksle Erişim (\`i\`) | $O(1)$ | $O(n)$ | $O(n)$ | $O(n)$ |
| Başa Ekleme / Silme | $O(n)$ | $O(1)$ | $O(1)$ | $O(1)$ *(tail ile)* |
| Sona Ekleme | $O(1)$ amortize | $O(n)$ *(tail varsa $O(1)$)* | $O(1)$ | $O(1)$ *(tail ile)* |
| Sondan Silme | $O(1)$ | $O(n)$ | $O(1)$ | $O(n)$ *(tekli)* |
| Ek İşaretçi Belleği | Yok | Düğüm başı 1 | Düğüm başı 2 | Düğüm başı 1 veya 2 |
| Önbellek (Cache) Uyumu | Yüksek | Düşük | Düşük | Düşük |

**Gerçek Dünya Uygulaması:** İşletim sistemleri ve tarayıcılar **LRU (Least Recently Used) Önbellek** tasarlarken çiftli bağlı listeyi bir özetleme tablosuyla (HashMap) birleştirir; böylece hem erişim hem de en eski elemanı çıkarma $O(1)$ sürede yapılır.

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Kritik Hatalar:**
> 1. **Sıfır İşaretçi Hatası (Null Dereference):** Floyd algoritmasında \`while (fast->next != nullptr)\` yazıp \`fast != nullptr\` kontrolünü atlamak, döngüsüz çift elemanlı listelerde çökme yaratır.
> 2. **Bağlantı Koparma Sırası:** Bağlı listeye düğüm eklerken \`prev->next = newNode;\` komutunu \`newNode->next = prev->next;\` komutundan önce yazmak listenin geri kalanını bellek sızıntısıyla (memory leak) kaybetmeye yol açar.
> 3. **Döngü Maliyeti Yanılgısı:** Her iç içe döngü $O(n^2)$ değildir; her döngü adımının toplam çalışma sayısını seri toplamıyla ($\sum$) hesaplamak zorundasınız.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Tekli bağlı bir listede yalnızca silinecek düğümün adresi \`node\` veriliyor (\`head\` verilmiyor ve \`node\` son düğüm değil). Bu düğümü $O(1)$ zamanda listeden nasıl silersiniz?
2. $T_1(n) = 1000n$ ve $T_2(n) = 0.01n^2$ algoritmaları hangi $n$ değerinden itibaren asimptotik teorinin pratikte de üstünlüğünü gösterir?
3. Dinamik dizide kapasite 2 katına çıkarılmak yerine her dolduğunda sabit $K = 10$ eleman artırılsaydı, $n$ ekleme için toplam maliyet ne olurdu?

**Kısa Cevap Anahtarı:**
1. \`node->data = node->next->data;\` yapılıp \`node->next\` düğümü atlanarak silinir ($O(1)$).
2. $0.01n^2 > 1000n \implies n > 100\,000$ sonrasında $T_1$ daha hızlıdır.
3. Aritmetik seri oluşur: $10 + 20 + \dots + n = \Theta(n^2)$ toplam maliyet, yani ekleme başı amortize $\Theta(n)$.`,
  },
  {
    id: "bil203-t2",
    courseId: "bil203",
    order: 2,
    title: "Yığın (Stack), Dairesel Kuyruk (Queue) ve İfade Dönüşümleri",
    summary:
      "LIFO ve FIFO yapıları, Dairesel Kuyrukta taşma/boşluk ayrımı, Shunting-Yard ile adım adım Infix-Postfix dönüşümü ve Postfix değerlendirme.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Stack", "Queue", "Dairesel Kuyruk", "Postfix", "Shunting-Yard"],
    sources: [
      {
        id: "s-203-3",
        title: "OMÜ BİL203 Hafta 4-5 Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
      {
        id: "s-203-2b",
        title: "Data Structures and Algorithm Analysis in C++ (Ch. 3)",
        author: "Mark Allen Weiss",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\text{rear}_{\text{next}} = (\text{rear} + 1) \bmod \text{CAP}, \qquad \text{Dolu} \iff (\text{rear} + 1) \bmod \text{CAP} == \text{front}`,
      String.raw`\text{Yığınsal İşlemler (push, pop, peek, enqueue, dequeue)} = O(1)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Her veri yapısının her yönden erişime izin vermesi gerekmez; aksine erişimi bilinçli olarak kısıtlamak hem güvenliği artırır hem de belirli algoritmik kalıpları $O(1)$ maliyete indirir. İşlemcilerde fonksiyon çağrılarının dönüş adreslerini saklamak, tarayıcıda geri tuşunu yönetmek veya derleyicide parantezleri eşleştirmek için **en son giren ilk çıkar (LIFO — Stack)** disiplini gerekir.

Buna karşılık, yazıcı kuyrukları, ağ paket tamponları veya işletim sistemi görev çizelgeleyicileri adaletli hizmet sırası gerektirir; burada **ilk giren ilk çıkar (FIFO — Queue)** disiplini devreye girer. Düz diziyle kurulan kuyruklarda eleman silindikçe baş tarafta oluşan ölü boşlukları yeniden kullanmak için ise **modüler aritmetikli dairesel kuyruk** zorunludur.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Yığın (Stack) Soyut Veri Tipi
\`push(x)\` (tepeye ekle), \`pop()\` (tepeden çıkar) ve \`peek()/top()\` (tepeyi oku) temel işlemlerinin tamamı $O(1)$ zaman karmaşıklığına sahiptir. Dizi tabanlı gerçeklemede \`top\` indeksi \`-1\` ile başlar; bağlı liste gerçeklemesinde ise tüm ekleme ve çıkarmalar \`head\` ucundan yapılır.

### Dairesel Kuyruk (Circular Queue) Mekanizması
Kapasitesi \`CAP\` olan bir dizide \`front\` çıkarılacak ilk elemanı, \`rear\` ise eklenen son elemanın bir sonrasını (veya son elemanı) gösterir. En yaygın yöntemde \`front == rear\` durumu **boş kuyruk**, bir göz kasıtlı olarak boş bırakılarak \`(rear + 1) % CAP == front\` durumu **dolu kuyruk** kabul edilir (bu durumda en fazla \`CAP - 1\` eleman saklanabilir). Alternatif yöntemde \`size\` sayacı tutularak dizinin tamamı (\`CAP\` adet) kullanılabilir.

### Shunting-Yard (Infix $\to$ Postfix) Kuralları
Bilgisayarlar işlem önceliği ve parantez kuralları içeren Infix (\`A + B * C\`) ifadeler yerine parantez gerektirmeyen **Postfix (Reverse Polish Notation)** ifadeleri tek geçişte değerlendirir.
Operatör önceliği ve birleşim yönü:
1. \`^\` (üs alma): En yüksek öncelik, **sağdan sola birleşmeli** (right-associative).
2. \`*, /\`: Orta öncelik, **soldan sağa birleşmeli** (left-associative).
3. \`+, -\`: En düşük öncelik, **soldan sağa birleşmeli**.

Kural: Soldan birleşmeli bir operatör okunduğunda, yığın tepesindeki operatörün önceliği **büyük veya eşit ($\ge$)** ise yığından çıkarılıp çıktıya yazılır. Sağdan birleşmeli \`^\` için ise yalnızca **kesinlikle büyük ($>$)** ise çıkarılır.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: 5 Gözlü Dairesel Kuyruk İzleme Tablosu (\`CAP = 5\`, 1 Göz Boş Kuralı)
Başlangıç: \`front = 0, rear = 0\` (en fazla $4$ eleman alır). Sırasıyla \`enq(10)\`, \`enq(20)\`, \`enq(30)\`, \`deq()\`, \`enq(40)\`, \`enq(50)\`, \`enq(60)\` uygulayalım:

| İşlem | \`front\` | \`rear\` | Dizi İçeriği \`[0..4]\` | Durum / Açıklama |
| :--- | :---: | :---: | :--- | :--- |
| Başlangıç | \`0\` | \`0\` | \`[-, -, -, -, -]\` | \`front == rear\` (Boş) |
| \`enq(10), enq(20), enq(30)\` | \`0\` | \`3\` | \`[10, 20, 30, -, -]\` | \`rear\` $0 \to 3$ ilerler |
| \`deq()\` | \`1\` | \`3\` | \`[-, 20, 30, -, -]\` | \`10\` çıkar, \`front = (0+1)%5 = 1\` |
| \`enq(40)\` | \`1\` | \`4\` | \`[-, 20, 30, 40, -]\` | \`rear = 4\` |
| \`enq(50)\` | \`1\` | \`0\` | \`[-, 20, 30, 40, 50]\` | \`rear = (4+1)%5 = 0\` (başa sarar!) |
| \`enq(60)\` | \`1\` | \`0\` | \`[-, 20, 30, 40, 50]\` | \`(0+1)%5 == 1 == front\` $\implies$ **TAŞMA (Full)** |

### Örnek 2: \`A + B * (C - D ^ E ^ F) / G\` Infix $\to$ Postfix Dönüşümü
Sağdan birleşmeli \`^\` operatörüne dikkat ederek Shunting-Yard izlemesi yapalım:

| Okunan Token | Yığın (Tepe Sağda) | Postfix Çıktısı | Açıklama |
| :--- | :--- | :--- | :--- |
| \`A\` | \`[]\` | \`A\` | Operand doğrudan çıktıya |
| \`+\` | \`[+]\` | \`A\` | Yığın boş, \`+\` eklenir |
| \`B\` | \`[+]\` | \`A B\` | Operand çıktıya |
| \`*\` | \`[+, *]\` | \`A B\` | \`*\` önceliği \`+\`'dan büyük |
| \`(\` | \`[+, *, (]\` | \`A B\` | Açma parantezi yığına |
| \`C\` | \`[+, *, (]\` | \`A B C\` | Operand çıktıya |
| \`-\` | \`[+, *, (, -]\` | \`A B C\` | \`(\` üstüne \`-\` eklenir |
| \`D\` | \`[+, *, (, -]\` | \`A B C D\` | Operand çıktıya |
| \`^\` | \`[+, *, (, -, ^]\` | \`A B C D\` | \`^\` önceliği \`-\`'den büyük |
| \`E\` | \`[+, *, (, -, ^]\` | \`A B C D E\` | Operand çıktıya |
| \`^\` | \`[+, *, (, -, ^, ^]\` | \`A B C D E\` | Sağdan birleşmeli! Eşit öncelikli \`^\` çıkarılmaz |
| \`F\` | \`[+, *, (, -, ^, ^]\` | \`A B C D E F\` | Operand çıktıya |
| \`)\` | \`[+, *]\` | \`A B C D E F ^ ^ -\` | \`(\` görene kadar çıkarılır, \`(\` atılır |
| \`/\` | \`[+, /]\` | \`A B C D E F ^ ^ - *\` | \`*\` soldan birleşmeli ve eşit öncelikli $\to$ çıkar |
| \`G\` ve Bitiş | \`[]\` | \`A B C D E F ^ ^ - * G / +\` | Kalan tüm operatörler çıkarılır |

### Örnek 3: Postfix Değerlendirme İzlemesi ve C++ Kodu
**İfade:** \`5 3 2 * + 8 4 / -\`
1. \`5, 3, 2\` yığına atılır: \`[5, 3, 2]\`
2. \`*\` okunur: sağ \`b = 2\`, sol \`a = 3\` çekilir $\to 3 \times 2 = 6$ atılır: \`[5, 6]\`
3. \`+\` okunur: \`b = 6, a = 5\` $\to 5 + 6 = 11$ atılır: \`[11]\`
4. \`8, 4\` atılır: \`[11, 8, 4]\`
5. \`/\` okunur: \`b = 4, a = 8\` $\to 8 / 4 = 2$ atılır: \`[11, 2]\`
6. \`-\` okunur: \`b = 2, a = 11\` $\to 11 - 2 = \mathbf{9}$ sonuç yığında kalır.

\`\`\`cpp
int evalPostfix(const std::vector<std::string>& tokens) {
    std::stack<int> st;
    for (const auto& t : tokens) {
        if (t == "+" || t == "-" || t == "*" || t == "/") {
            int b = st.top(); st.pop();
            int a = st.top(); st.pop();
            if (t == "+") st.push(a + b);
            else if (t == "-") st.push(a - b);
            else if (t == "*") st.push(a * b);
            else st.push(a / b);
        } else {
            st.push(std::stoi(t));
        }
    }
    return st.top();
}
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

| Veri Yapısı | Erişim Disiplini | Ekleme / Silme | Bellek Düzeni | Tipik Kullanım Alanı |
| :--- | :--- | :--- | :--- | :--- |
| **Stack (Yığın)** | LIFO (Tek uçtan) | $O(1)$ / $O(1)$ | Dizi veya Liste | Çağrı yığını, DFS, Parantez kontrolü |
| **Doğrusal Kuyruk** | FIFO (İki uçtan) | $O(1)$ / $O(1)$ | Dizi *(boşluk israfı)* | Basit tek seferlik tamponlar |
| **Dairesel Kuyruk** | FIFO (Modüler) | $O(1)$ / $O(1)$ | Sabit Dizi *(Ring Buffer)* | Ağ kartı tamponu, BFS, OS CPU sırası |
| **Deque (Çift Uçlu)** | Her iki uçtan | $O(1)$ / $O(1)$ | Parçalı Dizi / Çiftli Liste | Kayan pencere maksimumu, Work-Stealing |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzakları:**
> 1. **Postfix Operand Sırası:** Çıkarma ve bölmede yığından ilk çekilen eleman **sağ operand ($b$)**, ikinci çekilen **sol operand ($a$)** olmalıdır (\`a - b\` yerine \`b - a\` hesaplamak işareti ters çevirir).
> 2. **Kapasite Kaybı:** \`(rear + 1) % CAP == front\` koşulu kullanılıyorsa kapasitesi 8 olan dizi en fazla **7** eleman saklar.
> 3. **Üs Alma Birleşim Yönü:** \`A ^ B ^ C\` ifadesinin Postfix karşılığı \`A B ^ C ^\` değil, sağdan birleşmeli olduğu için \`A B C ^ ^\` şeklindedir.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. İki adet yığın (\`S1\` ve \`S2\`) kullanarak bir FIFO Kuyruk nasıl tasarlanır? Amortize \`dequeue\` maliyeti nedir?
2. \`6 2 3 + - 3 8 2 / + *\` Postfix ifadesinin sayısal sonucu nedir?
3. \`CAP = 6\` olan bir dairesel kuyrukta \`front = 4\` ve \`rear = 1\` ise kuyrukta kaç eleman vardır?

**Kısa Cevap Anahtarı:**
1. \`enqueue\` her zaman \`S1\`'e \`push\` yapar ($O(1)$); \`dequeue\` ise \`S2\` boşsa \`S1\`'deki tüm elemanları \`S2\`'ye aktarır ve \`S2\`'den \`pop\` yapar. Her eleman en fazla 1 kez aktarıldığından amortize $O(1)$'dir.
2. $(6 - (2 + 3)) \times (3 + 8 / 2) = 1 \times 7 = \mathbf{7}$.
3. \`(rear - front + CAP) % CAP = (1 - 4 + 6) % 6 = 3\` eleman.`,
  },
  {
    id: "bil203-t3",
    courseId: "bil203",
    order: 3,
    title: "İkili Arama Ağaçları (BST), AVL Dengeli Ağaçlar ve Binary Heap",
    summary:
      "BST silmenin 3 durumu, AVL denge faktörü ve LL/RR/LR/RL döndürme kodları, Binary Heap ve Build-Heap O(n) matematiksel analizi.",
    estimatedMinutes: 60,
    difficulty: "zor",
    tags: ["BST", "AVL", "Döndürme", "Binary Heap", "Build-Heap"],
    sources: [
      {
        id: "s-203-4",
        title: "MIT 6.006 AVL Trees Lecture",
        author: "MIT OCW",
        category: "mit-ocw",
      },
      {
        id: "s-203-5",
        title: "Weiss Ch. 4 & 6: Trees and Priority Queues",
        author: "Mark Allen Weiss",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\text{BF}(v) = h(\text{left}(v)) - h(\text{right}(v)) \in \{-1, 0, +1\}`,
      String.raw`\sum_{h=0}^{\lfloor \log_2 n \rfloor} \left\lceil \frac{n}{2^{h+1}} \right\rceil O(h) = O(n)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Sıralı bir dizide ikili arama $O(\log n)$ olsa da ekleme ve silme kaydırma nedeniyle $O(n)$ sürer. Bağlı listede ise ekleme hızlıdır fakat arama $O(n)$'dir. **İkili Arama Ağacı (BST)**, her düğümde sol alt ağacı küçük, sağ alt ağacı büyük tutarak her üç işlemi de ortalama $O(\log n)$'e taşır.

Ancak BST'ye zaten sıralı (\`1, 2, 3, 4, 5\`) veri eklendiğinde ağaç sağa yatık bir bağlı listeye dönüşür ve yükseklik $O(n)$ olur. **AVL ağaçları** her ekleme/silme sonrası yerel döndürmelerle yüksekliği katı biçimde $O(\log n)$'de sabitler. Öte yandan tüm düğümleri tam sıralamak yerine yalnızca en küçük/en büyük elemana hızlı ulaşmak gerektiğinde tam ikili ağaç düzenine sahip **Binary Heap** çok daha az bellek ve yüksek önbellek performansıyla öncelik kuyruğu (Priority Queue) ihtiyacını karşılar.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### BST Silme İşleminin 3 Durumu
1. **Yaprak Düğüm:** Doğrudan ebeveyn bağlantısı \`nullptr\` yapılarak silinir.
2. **Tek Çocuklu Düğüm:** Silinen düğümün ebeveyni doğrudan tek çocuğa bağlanır.
3. **İki Çocuklu Düğüm:** BST sırasını bozmamak için düğümün değeri sağ alt ağacın en küçük elemanı (**Inorder Successor**) veya sol alt ağacın en büyük elemanı (**Inorder Predecessor**) ile değiştirilir; ardından bu halef düğüm (en fazla 1 çocuğu olabileceğinden Durum 1 veya 2 ile) silinir.

### AVL Ağacı Denge Faktörü ve Yükseklik Teoremi
Boş alt ağacın yüksekliği $-1$, yaprağın yüksekliği $0$ kabul edildiğinde denge faktörü $\text{BF}(v) = h(\text{left}(v)) - h(\text{right}(v))$ şeklindedir. AVL invaryantı her düğüm için $|\text{BF}(v)| \le 1$ şartını zorunlu kılar. Yüksekliği $h$ olan bir AVL ağacındaki minimum düğüm sayısı $N(h) = N(h-1) + N(h-2) + 1$ Fibonacci bağıntısına uyduğundan $h < 1.44 \log_2(n + 2)$ garantilenir.

| Dengesizlik Türü | Tespit Koşulu | Uygulanan Döndürme |
| :--- | :--- | :--- |
| **LL (Sol-Sol)** | $\text{BF}(z) > +1$ ve $\text{BF}(z.\text{left}) \ge 0$ | \`rightRotate(z)\` |
| **RR (Sağ-Sağ)** | $\text{BF}(z) < -1$ ve $\text{BF}(z.\text{right}) \le 0$ | \`leftRotate(z)\` |
| **LR (Sol-Sağ)** | $\text{BF}(z) > +1$ ve $\text{BF}(z.\text{left}) < 0$ | \`z.left = leftRotate(z.left)\`, sonra \`rightRotate(z)\` |
| **RL (Sağ-Sol)** | $\text{BF}(z) < -1$ ve $\text{BF}(z.\text{right}) > 0$ | \`z.right = rightRotate(z.right)\`, sonra \`leftRotate(z)\` |

### Binary Heap ve Floyd Build-Heap ($O(n)$) İspatı
0-tabanlı dizide \`i\` indeksli düğümün ebeveyni \`(i-1)/2\`, sol çocuğu \`2i+1\`, sağ çocuğu \`2i+2\`'dir. Verilen $n$ elemanlı karışık bir diziyi tek tek \`insert\` ile heap yapmak $O(n \log n)$ sürer; ancak son iç düğümden (\`n/2 - 1\`) köke (\`0\`) doğru \`heapifyDown\` çalıştıran **Floyd Build-Heap** $O(n)$ zaman alır. Çünkü $n$ düğümlü ağaçta yaprakların yarısı ($n/2$) hiç aşağı inmez, tabandan $h$ yükseklikteki düğüm sayısı en fazla $\lceil n/2^{h+1} \rceil$'dir:
$$\sum_{h=0}^{\lfloor \log_2 n \rfloor} \frac{n}{2^{h+1}} c h \le c n \sum_{h=0}^{\infty} \frac{h}{2^{h+1}} = c n \cdot 1 = \mathbf{O(n)}$$

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: İki Çocuklu BST Düğümü Silme
Ağacımız: Kök \`30\`, sol \`20\` (çocukları \`10, 25\`), sağ \`40\` (çocukları \`35, 50\`). Kök olan \`30\` düğümünü silelim:
1. \`30\`'un iki çocuğu var. Sağ alt ağaç \`{40, 35, 50}\` içinde en sola gidilerek Inorder Successor **\`35\`** bulunur.
2. Kökün değeri \`35\` ile güncellenir.
3. Sağ alt ağaçtan eski \`35\` yaprak düğümü (Durum 1) silinir.
Sonuç Inorder dizilimi: \`10, 20, 25, 35, 40, 50\` (sıralılık korunur).

### Örnek 2: AVL Ağacına Ardışık Ekleme ve Döndürme İzlemesi
Boş AVL ağacına sırasıyla \`10, 20, 30, 15, 12\` ekleyelim:
1. **\`10, 20, 30\` eklenir:** \`10\`'un BF değeri $h(-1) - h(1) = -2$ olur (RR dengesizliği, çünkü \`BF(20) = -1\`). \`leftRotate(10)\` uygulanır $\to$ yeni kök \`20\`, sol \`10\`, sağ \`30\`.
2. **\`15\` eklenir:** \`10\`'un sağına yerleşir. \`BF(10) = -1\`, \`BF(20) = +1\` (tüm düğümler dengeli).
3. **\`12\` eklenir:** \`15\`'in soluna yerleşir. Yukarı çıkarken \`BF(15) = +1\`, **\`BF(10) = -2\`** (dengesiz!). Sağ alt düğüm \`15\`'in denge faktörü \`BF(15) = +1 > 0\` olduğu için bu bir **RL (Sağ-Sol)** durumudur:
   - Önce \`rightRotate(15)\`: \`12\` yukarı çıkar, \`15\` onun sağına geçer.
   - Sonra \`leftRotate(10)\`: \`12\` alt ağacın kökü olur; sol \`10\`, sağ \`15\`. Tüm düğümlerde $|\text{BF}| \le 1$ sağlanır.

\`\`\`cpp
Node* rightRotate(Node* y) {
    Node* x = y->left;
    Node* T2 = x->right;
    x->right = y;
    y->left = T2;
    y->height = 1 + std::max(height(y->left), height(y->right));
    x->height = 1 + std::max(height(x->left), height(x->right));
    return x;
}
\`\`\`

### Örnek 3: Bottom-Up \`Build-Max-Heap\` İzlemesi
Dizi: \`A = [4, 1, 3, 2, 16, 9, 10, 14, 8, 7]\` ($n = 10$). Son iç düğüm indeksi $\lfloor 10/2 \rfloor - 1 = 4$:
- \`i = 4 (16)\`: çocuk \`9 (7)\`, \`16 > 7\` $\implies$ değişim yok.
- \`i = 3 (2)\`: çocuklar \`14\` ve \`8\`. En büyük \`14\` ile takas: \`[4, 1, 3, 14, 16, 9, 10, 2, 8, 7]\`.
- \`i = 2 (3)\`: çocuklar \`9\` ve \`10\`. \`10\` ile takas: \`[4, 1, 10, 14, 16, 9, 3, 2, 8, 7]\`.
- \`i = 1 (1)\`: çocuklar \`14, 16\`. \`16\` ile takas; ardından \`1\` yeni yeri \`i=4\`'te \`7\` ile takas: \`[4, 16, 10, 14, 7, 9, 3, 2, 8, 1]\`.
- \`i = 0 (4)\`: \`16\` ile takas, sonra \`14\` ile, sonra \`8\` ile takas $\implies$ Sonuç Max-Heap: \`[16, 14, 10, 8, 7, 9, 3, 2, 4, 1]\`.

## 4. Karşılaştırma Tablosu ve Uygulama

| Yapı | Arama | Ekleme | Min/Max Bulma | Bellek / Katılık |
| :--- | :--- | :--- | :--- | :--- |
| **Dengesiz BST** | Ort. $O(\log n)$, En kötü $O(n)$ | Ort. $O(\log n)$, En kötü $O(n)$ | En kötü $O(n)$ | Düşük ek yük |
| **AVL Ağacı** | Kesin $O(\log n)$ | Kesin $O(\log n)$ | $O(\log n)$ | Katı denge (okuma yoğun işler) |
| **Red-Black Ağacı** | Kesin $O(\log n)$ | Kesin $O(\log n)$ *(en fazla 2 rotasyon)* | $O(\log n)$ | Gevşek denge (\`std::map\`, \`TreeMap\`) |
| **Binary Heap** | $O(n)$ *(sıralı arama yok)* | $O(\log n)$ | **$O(1)$** | Dizi tabanlı, çok yüksek cache uyumu |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Kritik Notlar:**
> 1. **Yükseklik Güncelleme Sırası:** \`rightRotate(y)\` içinde yeni alt düğüm olan \`y\`'nin yüksekliği mutlaka önce, yeni kök \`x\`'in yüksekliği ise sonra güncellenmelidir.
> 2. **Heap'te Arama:** Binary Heap'te bir anahtarın varlığını kontrol etmek veya rastgele bir değeri bulmak $O(\log n)$ değil, **$O(n)$** sürer.
> 3. **Çift Döndürme:** LR durumunda ilk döndürme kök üzerinde değil, kökün sol çocuğu (\`z->left\`) üzerinde yapılır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Yüksekliği $h = 4$ olan bir AVL ağacının sahip olabileceği en az düğüm sayısı kaçtır? *(Tek düğümün yüksekliği $0$ kabul edilir.)*
2. $15$ elemanlı bir Min-Heap dizisinde (\`0\`-tabanlı) en büyük eleman hangi indeks aralığında bulunabilir?
3. AVL ağacında tek bir ekleme işlemi en fazla kaç döndürme (tek veya çift) gerektirir? Silmede bu durum değişir mi?

**Kısa Cevap Anahtarı:**
1. $N(0)=1, N(1)=2, N(2)=4, N(3)=7, N(4)=\mathbf{12}$.
2. Yaprak düğümlerindedir: indeks $\lfloor 15/2 \rfloor = 7$ ile $14$ arasında (\`7..14\`).
3. Eklemede ilk dengesiz düğüm düzeltilince üstteki yükseklik eski haline döner (en fazla 1 tek veya 1 çift döndürme). Silmede ise dengesizlik köke kadar yayılıp $O(\log n)$ döndürme gerektirebilir.`,
  },
  {
    id: "bil203-t4",
    courseId: "bil203",
    order: 4,
    title: "Özetleme Tabloları (Hash Tables) ve Çakışma Çözümleri",
    summary:
      "Yük faktörü α, Separate Chaining, Open Addressing (Linear, Quadratic, Double Hashing) sayısal yerleştirme örneği, kümeleme ve Rehashing.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Hashing", "Chaining", "Linear Probing", "Double Hashing", "Rehashing"],
    sources: [
      {
        id: "s-203-6",
        title: "CLRS Chapter 11: Hash Tables",
        author: "Cormen et al.",
        category: "ders-kitabi",
      },
      {
        id: "s-203-1b",
        title: "OMÜ BİL203 Özetleme Tabloları Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\alpha = \frac{n}{m}, \qquad h(k, i) = \big(h_1(k) + i \cdot h_2(k)\big) \bmod m`,
      String.raw`\text{Başarısız Arama (Linear Probing)} \approx \frac{1}{2}\left(1 + \frac{1}{(1-\alpha)^2}\right)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Arama ağaçları (AVL, Red-Black) karşılaştırma tabanlı olduğu için $\Omega(\log n)$ alt sınırını aşamaz. Oysa veritabanı indekslerinden derleyici sembol tablolarına kadar pek çok sistem anahtar üzerinden doğrudan **$O(1)$ beklenen erişim** ister. **Özetleme (Hashing)**, anahtarı matematiksel bir $h(k)$ fonksiyonuyla doğrudan dizi indeksine dönüştürerek karşılaştırma yapmadan hedef adrese atlar.

Ancak olası anahtar evreni $|U|$ (örneğin tüm string'ler) tablo boyutu $m$'den katbekat büyük olduğu için **Güvercin Yuvası İlkesi (Pigeonhole Principle)** gereği farklı iki anahtarın aynı yuvaya düşmesi (**çakışma — collision**) matematiksel olarak kaçınılmazdır. Bu bölüm, çakışmaları performansı bozmadan yönetmenin tekniklerini inceler.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

Tablo boyutu $m$, depolanan eleman sayısı $n$ olmak üzere **yük faktörü** $\alpha = \frac{n}{m}$ olarak tanımlanır.

### 1. Ayrı Zincirleme (Separate Chaining)
Her tablo gözü aynı indekse düşen anahtarları tutan bir bağlı liste (veya Java 8 \`HashMap\`'teki gibi liste boyu $8$'i geçince Red-Black ağacı) işaret eder. $\alpha > 1$ olabilir. Basit Tekdüze Özetleme Varsayımı (SUHA) altında hem başarısız hem başarılı arama beklenen süresi $\Theta(1 + \alpha)$'dır.

### 2. Açık Adresleme (Open Addressing)
Tüm kayıtlar harici liste olmadan doğrudan $m$ boyutlu dizinin içinde saklanır ($\alpha \le 1$ zorunludur). Çakışma olduğunda $i = 0, 1, 2, \dots, m-1$ için bir sonda (probe) dizisi izlenir:
- **Linear Probing:** $h(k, i) = (h_1(k) + i) \bmod m$. Önbellek dostudur ancak dolu yuvalar birleşerek uzun bloklar oluşturur (**Primary Clustering**); $\alpha > 0.7$ olduğunda başarısız arama süresi $\frac{1}{2}(1 + \frac{1}{(1-\alpha)^2})$ formülüyle hızla patlar.
- **Quadratic Probing:** $h(k, i) = (h_1(k) + c_1 i + c_2 i^2) \bmod m$ (genellikle $c_1=0, c_2=1 \implies h_1(k) + i^2$). Primary clustering'i önler fakat aynı başlangıç indeksine düşen anahtarlar aynı yolu izler (**Secondary Clustering**). **Teorem:** $m$ asal sayı ve tablo en az yarı boş ($\alpha < 0.5$) ise her yeni anahtar için boş yuva bulunması kesinlikle garantidir.
- **Double Hashing:** $h(k, i) = (h_1(k) + i \cdot h_2(k)) \bmod m$. İkinci fonksiyon adım büyüklüğünü anahtara özel belirlediği için hem primary hem secondary clustering'i ortadan kaldırır. Tüm tabloyu gezebilmek için $h_2(k)$ hiçbir zaman $0$ olmamalı ve $\gcd(h_2(k), m) = 1$ olmalıdır (örneğin $m$ asal iken $h_2(k) = R - (k \bmod R)$, $R < m$ asal).

### Rehashing ve Tombstone (Mezar Taşı)
Open Addressing'de $\alpha$ eşiği (genelde $0.5$–$0.75$) aşıldığında tablo boyutu yaklaşık $2m$'den büyük ilk asal sayıya çıkarılır ve tüm geçerli elemanlar yeniden hash'lenir (tek işlem $O(n)$, amortize $O(1)$). Silme sırasında yuvayı doğrudan \`EMPTY\` yapmak, o yuvadan atlayarak ilerlemiş sonraki anahtarlara erişimi keser; bu yüzden yuva \`DELETED (Tombstone)\` olarak işaretlenir.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: Linear vs Quadratic Probing Yerleştirme ($m = 11$, $h_1(k) = k \bmod 11$)
Anahtar sırası: \`15, 26, 37, 19, 30, 41\` ($h_1$: \`15->4, 26->4, 37->4, 19->8, 30->8, 41->8\`).
- **Linear Probing:**
  - \`15\`: $(4+0) \bmod 11 = 4$ (1 sonda)
  - \`26\`: $4$ dolu $\to (4+1) = 5$ (2 sonda)
  - \`37\`: $4, 5$ dolu $\to (4+2) = 6$ (3 sonda)
  - \`19\`: $8$ boş $\to 8$ (1 sonda)
  - \`30\`: $8$ dolu $\to 9$ (2 sonda)
  - \`41\`: $8, 9$ dolu $\to 10$ (3 sonda). Toplam = $12$ sonda.
- **Quadratic Probing ($+i^2 \bmod 11$):**
  - \`15\`: $4$ (1 sonda)
  - \`26\`: $4$ dolu $\to (4 + 1^2) = 5$ (2 sonda)
  - \`37\`: $4$ dolu ($i=0$), $5$ dolu ($i=1$) $\to (4 + 2^2) = 8$ (3 sonda)
  - \`19\`: $8$ dolu ($i=0$) $\to (8 + 1^2) = 9$ (2 sonda)
  - \`30\`: $8, 9$ dolu $\to (8 + 2^2) \bmod 11 = 1$ (3 sonda)
  - \`41\`: $8, 9, 1$ dolu $\to (8 + 3^2) \bmod 11 = 6$ (4 sonda).

### Örnek 2: Double Hashing Tam Tablosu ($m = 7$)
$h_1(k) = k \bmod 7$, $h_2(k) = 5 - (k \bmod 5)$. Anahtarlar: \`19, 26, 13, 33, 40\`:

| Anahtar $k$ | $h_1(k)$ | $h_2(k)$ | Sonda Dizisi $(h_1 + i \cdot h_2) \bmod 7$ | Yerleştiği İndeks |
| :---: | :---: | :---: | :--- | :---: |
| \`19\` | $5$ | $5 - 4 = 1$ | $i=0 \to 5$ | **5** |
| \`26\` | $5$ | $5 - 1 = 4$ | $i=0 \to 5$ (dolu), $i=1 \to (5+4)\bmod 7 = 2$ | **2** |
| \`13\` | $6$ | $5 - 3 = 2$ | $i=0 \to 6$ | **6** |
| \`33\` | $5$ | $5 - 3 = 2$ | $i=0 \to 5$ (dolu), $i=1 \to (5+2)\bmod 7 = 0$ | **0** |
| \`40\` | $5$ | $5 - 0 = 5$ | $i=0 \to 5$ (dolu), $i=1 \to 3$ | **3** |

### Örnek 3: Tombstone (Silme) ve Arama Davranışı
Yukarıdaki tabloda \`26\` (indeks 2) silindikten sonra \`40\` aransaydı sorun olmazdı; ancak \`33\` yerleştirilirken $h_2(33)=2$ yerine $h_2=4$ olsaydı ve indeks 2 üzerinden atlayıp başka bir yuvaya yerleşseydi, indeks 2'yi \`EMPTY\` yapmak aramayı indeks 2'de durdurup "bulunamadı" hatasına yol açardı. Bu nedenle:
\`\`\`cpp
enum SlotState { EMPTY, OCCUPIED, DELETED };

int searchKey(int key, int m, const std::vector<int>& table,
              const std::vector<SlotState>& state) {
    int h1 = key % m;
    int h2 = 5 - (key % 5);
    for (int i = 0; i < m; ++i) {
        int idx = (h1 + i * h2) % m;
        if (state[idx] == EMPTY) return -1;          // Zincir bitti
        if (state[idx] == OCCUPIED && table[idx] == key) return idx;
        // DELETED ise aramaya devam et!
    }
    return -1;
}
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

| Strateji | Max $\alpha$ | Kümeleme | Önbellek Yerelliği | Silme Karmaşıklığı |
| :--- | :--- | :--- | :--- | :--- |
| **Separate Chaining** | $> 1$ olabilir | Yok | Orta *(işaretçi takibi)* | Kolay *(listeden düğüm sil)* |
| **Linear Probing** | $\le 1$ *(öneri $< 0.7$)* | Primary (Yüksek) | Çok Yüksek *(ardışık)* | Tombstone gerektirir |
| **Quadratic Probing** | $< 0.5$ *(garanti için)* | Secondary (Orta) | Yüksek | Tombstone gerektirir |
| **Double Hashing** | $\le 1$ *(öneri $< 0.75$)* | Yok | Düşük *(atlamalı)* | Tombstone gerektirir |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Sınav Tuzakları:**
> 1. **Double Hashing'de Sıfır Adım:** $h_2(k) = k \bmod 5$ seçilirse $k = 25$ için $h_2 = 0$ olur ve sonsuz döngüye girilir; bu yüzden daima $R - (k \bmod R)$ kullanın.
> 2. **Eklemede Tombstone Kullanımı:** Arama sırasında \`DELETED\` yuvaları atlanır; ancak yeni eleman **eklerken** ilk \`DELETED\` yuvasına yazmak geçerlidir (yine de önce anahtarın tabloda zaten olup olmadığı ilk \`EMPTY\` görülene kadar taranmalıdır!).
> 3. **Kötü Durum Analizi:** Tüm anahtarların aynı yuvaya düştüğü en kötü durumda tüm yöntemler $O(n)$'e düşer.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $m = 10$ boyutlu bir tabloda $h_1(k) = k \bmod 10$ ve Quadratic Probing $h(k, i) = (h_1(k) + i^2) \bmod 10$ kullanılıyor. $h_1(k) = 2$ olan bir anahtar en fazla hangi indekslere yerleşebilir?
2. Separate Chaining kullanan bir tabloda $m = 500$ ve $n = 2000$ ise başarısız arama ortalama kaç karşılaştırma yapar?
3. Open Addressing'de çok sayıda ekleme-silme sonrası tablo \`DELETED\` yuvalarıyla dolarsa arama performansı neden düşer ve nasıl çözülür?

**Kısa Cevap Anahtarı:**
1. $i^2 \bmod 10 \in \{0, 1, 4, 9, 6, 5\}$ olduğu için yalnızca $\{2, 3, 6, 1, 8, 7\}$ indekslerine ulaşılabilir ($0, 4, 5, 9$ asla erişilemez; $m$ asal olmadığındandır).
2. $\alpha = 2000 / 500 = 4 \implies$ ortalama $\approx 4$ karşılaştırma.
3. Arama yalnızca \`EMPTY\` görünce durduğu için tüm tabloyu taramaya başlar ($O(m)$). Çözüm: \`DELETED + OCCUPIED\` oranı eşiği geçince tabloyu yeniden özetlemektir (Rehash).`,
  },
  {
    id: "bil203-t5",
    courseId: "bil203",
    order: 5,
    title: "Grafların Temsili, BFS/DFS Gezintileri ve Topolojik Sıralama",
    summary:
      "Komşuluk matrisi vs listesi bellek analizi, BFS ile en kısa yol, DFS zaman damgaları/kenar sınıflandırması ve Kahn algoritması.",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["Graf", "BFS", "DFS", "Topolojik Sıralama", "DAG"],
    sources: [
      {
        id: "s-203-7",
        title: "OMÜ BİL203 Graf Veri Yapıları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
      {
        id: "s-203-6b",
        title: "CLRS Chapter 20: Elementary Graph Algorithms",
        author: "Cormen et al.",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\text{Komşuluk Listesi} = O(|V| + |E|), \qquad \text{Komşuluk Matrisi} = O(|V|^2)`,
      String.raw`\text{Yönlü Graf Döngülüdür} \iff \text{DFS Geri Kenar (Back Edge) Bulur}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Ağaç yapıları hiyerarşik "ebeveyn-çocuk" ilişkilerini modeller ancak gerçek dünyadaki pek çok problem (haritalar, internet yönlendirme ağları, sosyal bağlantılar, yazılım modül bağımlılıkları) döngü içerebilir ve katı bir kök düğüme sahip değildir. Bu keyfi ikili ilişkileri modellemek için **Graflar** $G = (V, E)$ kullanılır.

Graf üzerindeki problemleri çözmenin ilk adımı onu bellekte verimli temsil etmek, ikinci adımı ise düğümleri sistematik olarak gezerek erişilebilirlik, en kısa kenar yolu, döngü varlığı ve bağımlılık sırası gibi yapısal soruları yanıtlamaktır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Bellek Temsili: Matris vs Liste
- **Komşuluk Matrisi:** $|V| \times |V|$ boyutlu ikili (veya ağırlıklı) matristir. $(u, v)$ kenar varlığını $O(1)$'de kontrol eder; ancak seyrek graflarda ($|E| \ll |V|^2$) bellek ve tüm grafı gezme maliyeti $O(|V|^2)$ olarak pahalıdır.
- **Komşuluk Listesi:** Her düğümün komşularını bir vektör/bağlı listede tutar. Bellek ve tam graf gezintisi $O(|V| + |E|)$'dir.

### BFS (Genişlik Öncelikli Arama) ve En Kısa Yol Teoremi
BFS bir FIFO kuyruk kullanarak kaynaktan $s$ uzaklığı $k$ olan tüm düğümleri tüketmeden $k+1$ uzaklığındakilere geçmez. **Teorem:** Kenar ağırlıklarının eşit ($1$) olduğu yönlü veya yönsüz bir grafta BFS, kaynaktan erişilebilen her $v$ düğümüne olan **en kısa kenar sayılı yolu** $\delta(s, v)$ kesin olarak $O(|V| + |E|)$ zamanda bulur.

### DFS (Derinlik Öncelikli Arama) ve Kenar Sınıflandırması
DFS her düğümün keşif zamanını $d[u]$ (Gri olma anı) ve bitiş zamanını $f[u]$ (Siyah olma anı) kaydeder. Yönlü bir grafta $(u, v)$ kenarları 4 sınıfa ayrılır:
1. **Ağaç Kenarı (Tree Edge):** $v$ ilk kez Beyaz iken keşfedildiyse.
2. **Geri Kenar (Back Edge):** $v$ şu an aktif/Gri ise (yani $v$, DFS ağacında $u$'nun atasıdır). **Teorem:** Bir yönlü graf ancak ve ancak DFS sırasında en az bir Back Edge içeriyorsa döngüye sahiptir.
3. **İleri Kenar (Forward Edge):** $v$ Siyah ve $d[u] < d[v]$ (torun).
4. **Çapraz Kenar (Cross Edge):** $v$ Siyah ve $f[v] < d[u]$ (farklı alt ağaçlar).

### Topolojik Sıralama (DAG)
Yönlü Çevrimsiz Graf (DAG) içindeki her $(u, v)$ kenarı için $u$'nun $v$'den önce yer aldığı doğrusal sıralamadır:
- **Kahn Algoritması:** Giriş derecesi (\`inDegree\`) $0$ olan düğümleri kuyruğa al, çıkarıp komşuların \`inDegree\`'sini azalt. Çıktı boyutu $< |V|$ kalırsa grafta döngü vardır.
- **DFS Yöntemi:** DFS çalıştır ve düğümleri bitiş zamanı $f[u]$ **azalan** sırada yazdır.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: BFS Kuyruk ve Mesafe İzleme Tablosu
Yönsüz graf kenarları: \`A-B, A-C, B-D, B-E, C-F, E-F\`. Kaynak \`A\` (komşular alfabetik gezilir):

| Adım | Çıkarılan | Kuyruk Durumu | \`dist\` Güncellemeleri |
| :--- | :--- | :--- | :--- |
| Başlangıç | \`-\` | \`[A]\` | \`dist[A]=0\`, diğerleri $\infty$ |
| 1 | \`A\` | \`[B, C]\` | \`dist[B]=1, dist[C]=1\` |
| 2 | \`B\` | \`[C, D, E]\` | \`dist[D]=2, dist[E]=2\` |
| 3 | \`C\` | \`[D, E, F]\` | \`dist[F]=2\` (\`A\` zaten ziyaretli) |
| 4..6 | \`D, E, F\` | \`[]\` | Yeni düğüm yok (\`F\`'den \`E\`'ye geçilmez) |

### Örnek 2: Yönlü Grafta DFS Zaman Damgaları ve Kenar Sınıflandırması
Düğümler \`{1, 2, 3, 4}\`, kenarlar: \`1->2, 2->3, 3->1, 1->4, 4->3\`. \`1\`'den başlayalım:
1. \`1\` keşif ($d[1]=1$, Gri) $\to$ \`2\` ($d[2]=2$) $\to$ \`3\` ($d[3]=3$).
2. \`3\`'ün komşusu \`1\` hâlâ **Gri**! Dolayısıyla \`3->1\` kenarı bir **Back Edge**'dir (döngü kanıtlandı!).
3. \`3\` biter ($f[3]=4$, Siyah) $\to$ \`2\` biter ($f[2]=5$) $\to$ \`1\`'in diğer komşusu \`4\` keşfedilir ($d[4]=6$).
4. \`4\`'ün komşusu \`3\` ise **Siyah** ($f[3]=4 < d[4]=6$); yani \`4->3\` bir **Cross Edge**'dir.
5. \`4\` biter ($f[4]=7$), \`1\` biter ($f[1]=8$).

\`\`\`cpp
void bfs(int start, const std::vector<std::vector<int>>& adj) {
    std::vector<int> dist(adj.size(), -1);
    std::queue<int> q;
    dist[start] = 0;
    q.push(start);
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) { // Kuyruğa alırken işaretle!
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
}
\`\`\`

### Örnek 3: Kahn Algoritması ile Topolojik Sıralama
Ders bağımlılıkları: \`Mat1 -> Fiz1\`, \`Mat1 -> Alg\`, \`Fiz1 -> Devre\`, \`Alg -> VeriYap\`, \`Devre -> Mimari\`, \`VeriYap -> Mimari\`.
- Başlangıç \`inDegree\`: \`Mat1:0, Fiz1:1, Alg:1, Devre:1, VeriYap:1, Mimari:2\`. Kuyruk: \`[Mat1]\`.
- \`Mat1\` çıkar $\to$ \`Fiz1, Alg\` \`0\` olur $\to$ Kuyruk: \`[Fiz1, Alg]\`. Çıktı: \`Mat1\`.
- \`Fiz1\` çıkar $\to$ \`Devre\` \`0\` olur $\to$ Kuyruk: \`[Alg, Devre]\`. Çıktı: \`Mat1, Fiz1\`.
- \`Alg\` çıkar $\to$ \`VeriYap\` \`0\` olur $\to$ Kuyruk: \`[Devre, VeriYap]\`.
- \`Devre\` çıkar $\to$ \`Mimari\` \`1\` kalır.
- \`VeriYap\` çıkar $\to$ \`Mimari\` \`0\` olur $\to$ Kuyruk: \`[Mimari]\`.
- \`Mimari\` çıkar $\to$ **Geçerli Topolojik Sıra:** \`Mat1, Fiz1, Alg, Devre, VeriYap, Mimari\`.

## 4. Karşılaştırma Tablosu ve Uygulama

| Özellik | BFS | DFS |
| :--- | :--- | :--- |
| Kullanılan Yardımcı Yapı | Kuyruk (FIFO Queue) | Yığın (Stack / Recursion) |
| Zaman Karmaşıklığı (Liste) | $O(\lvert V \rvert + \lvert E \rvert)$ | $O(\lvert V \rvert + \lvert E \rvert)$ |
| Ağırlıksız En Kısa Yol | Evet, garanti eder | Hayır |
| Bellek İhtiyacı (Geniş Graf) | Yüksek *(tüm katmanı tutar)* | Düşük *(yalnızca yol derinliği)* |
| Temel Uygulamalar | GPS yol bulma, İki parçalı graf, Web crawler | Döngü tespiti, Topolojik sıralama, SCC |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Kritik Hatalar:**
> 1. **BFS İşaretleme Zamanı:** Düğümü kuyruktan çıkarırken değil, **kuyruğa eklerken** ziyaret edildi işaretlemelisiniz; aksi halde aynı düğüm ortak komşular tarafından kuyruğa defalarca eklenir.
> 2. **Yönsüz Grafta Kenar Türleri:** Yönsüz bir grafta DFS yaparken yalnızca Tree Edge ve Back Edge oluşabilir; Forward ve Cross kenar asla görülmez.
> 3. **Döngü ve Kahn Algoritması:** Kahn algoritmasında \`while\` döngüsü bittiğinde işlenen düğüm sayısı $|V|$'den küçükse, kalan düğümler mutlaka bir döngünün içindedir veya bir döngüye bağımlıdır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. $|V| = 10\,000$ ve $|E| = 25\,000$ olan bir grafta Komşuluk Matrisi ile Komşuluk Listesi yaklaşık kaç kat bellek farkı yaratır?
2. Yönsüz bir grafta $(u, v)$ kenarının var olup olmadığını $O(1)$'de kontrol etmek isteyen fakat seyrek grafla çalışan bir sistem neden matris yerine hash set tabanlı komşuluk listesi kullanabilir?
3. Bir DAG'ın tek bir benzersiz (unique) topolojik sıralamaya sahip olmasının gerek ve yeter şartı nedir?

**Kısa Cevap Anahtarı:**
1. Matris $10^8$ hücre tutar; liste ise $\approx 10^4 + 5\times 10^4 = 6\times 10^4$ eleman tutar (yaklaşık $1500\times$ fark).
2. \`unordered_set\` kenar kontrolünü ortalama $O(1)$'de tutarken belleği $O(|V| + |E|)$ seviyesinde bırakır.
3. Topolojik sırada ardışık her iki düğüm çifti $(v_i, v_{i+1})$ arasında yönlü bir kenar bulunması (Hamiltonian yolu içermesi); Kahn algoritmasında kuyrukta her an en fazla $1$ düğüm olmasıdır.`,
  },
];
