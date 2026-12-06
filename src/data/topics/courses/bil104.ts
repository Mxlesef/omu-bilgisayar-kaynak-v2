import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL104_TOPICS: Topic[] = [
  {
    id: "bil104-t3",
    courseId: "bil104",
    order: 1,
    title: "Ruby'den C'ye Geçiş: C Temelleri, Bellek Modeli ve Göstericiler (Pointers)",
    summary:
      "Birinci dönem Ruby alışkanlıklarından statik tipli C dünyasına geçiş, derleme süreci, değerle/adresle aktarım, & ve * operatörleri, pointer aritmetiği, const niteleyicileri ve çift göstericiler (int **).",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["C", "Ruby-to-C", "Pointer", "Call by Reference", "const"],
    sources: [
      {
        id: "s-104-0a",
        title: "The C Programming Language (Ch. 1 & 5)",
        author: "Brian W. Kernighan & Dennis M. Ritchie",
        category: "ders-kitabi",
      },
      {
        id: "s-104-0b",
        title: "MIT 6.S096 Introduction to C and C++",
        author: "MIT OpenCourseWare",
        category: "mit-ocw",
      },
      {
        id: "s-104-0c",
        title: "OMÜ BİL104 C Programlama ve Göstericiler Ders Föyü",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\text{adres}(p + k) = \text{adres}(p) + k \times \text{sizeof}(*p)`,
      String.raw`a[i] \equiv *(a + i)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Birinci dönem **BİL103 (Ruby)** dersinde değişkenlerin türünü belirtmeden \`x = 42\` yazmaya, dizilerin boyunu düşünmeden \`dizi.push(yeni)\` demeye ve belleğin otomatik olarak çöp toplayıcı (Garbage Collector) tarafından temizlenmesine alıştınız. Ruby size yüksek geliştirici konforu sundu; ancak bilgisayarın donanım düzeyinde tam olarak ne yaptığını bilerek perdeledi. İkinci dönem **BİL104 (C)** ise bu perdeyi aralar: işlemciye, belleğe (RAM) ve işletim sistemine doğrudan dokunacağınız seviyeye inersiniz.

C dünyasında bir değişken yalnızca değer taşıyan soyut bir etiket değil, **RAM üzerinde belirli sayıda byte kaplayan fiziksel bir kutudur**. Fonksiyonlara parametre aktarımı da varsayılan olarak **değerle aktarım (call by value)** ilkesiyle çalışır: Fonksiyona bir değişken gönderdiğinizde, fonksiyon o değişkenin yalnızca bir kopyasını alır. Kopya üzerinde yapılan hiçbir değişiklik çağırıcının (caller) elindeki asıl değişkeni etkilemez. Eğer iki sayıyı yer değiştirmek (\`swap\`), bir fonksiyondan birden fazla sonuç döndürmek ya da 100.000 elemanlı bir yapıyı bellekte kopyalamadan işlemek istiyorsanız, verinin kendisini değil **RAM üzerindeki ev adresini** göndermeniz gerekir. **Gösterici (pointer)** tam olarak bu açık adrestir.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Ruby'den C'ye Geçişte 4 Kritik Zihniyet Değişimi
C programları çalışma zamanında yorumlanmaz; \`gcc -Wall -Wextra -std=c11 program.c -o program\` komutuyla doğrudan makine koduna derlenir. Bu geçişte ilk hafta en çok karşılaşılan tuzaklar şunlardır:
1. **Statik Tipleme ve Başlatılmamış Değişken:** C'de her değişken (\`int\`, \`double\`, \`char\`) kullanılmadan önce türüyle bildirilmelidir. Başlatılmamış yerel değişkenlerde Ruby'deki gibi \`nil\` bulunmaz; o bellek hücresinde önceki programlardan kalan rastgele **çöp değer (garbage value)** vardır.
2. **Doğruluk (Truthiness) Farkı:** Ruby'de \`0\`, \`""\` ve \`[]\` mantıksal olarak **true** kabul edilirken, C'de mantıksal sıfır kuralı geçerlidir: **yalnızca \`0\` (ve \`NULL\`) yanlıştır (false); sıfır dışındaki her sayı doğrudur (true)**. Ruby'den kalma alışkanlıkla \`if (n)\` yazarken \`n = 0\` durumunun C'de *false* dalına düşeceğini unutmayın.
3. **Dizi Sınırları ve Negatif İndeks:** Ruby'de \`arr[-1]\` son elemanı verirken, C'de dizi sınır denetimi yoktur; \`arr[-1]\` dizinin başından bir önceki bellek hücresini okur (**Tanımsız Davranış / Undefined Behavior** — yalnızca \`p[-1]\` biçiminde geçerli bir dizi içindeki geri adım pointer aritmetiğinde güvenlidir).
4. **Tam Sayı Bölmesi ve \`char\` Dizisi:** C'de \`5 / 2\` sonucu \`2\`'dir (Ruby ile aynı, ancak C'de \`printf("%f", 5/2)\` yazarsanız tip uyuşmazlığı oluşur). Ayrıca C'de yerleşik bir \`String\` nesnesi yoktur; metinler sonunda \`'\0'\` (null terminator) bulunan \`char\` dizileriyle temsil edilir.

### Bellek Modeli, \`&\` ve \`*\` Operatörleri
RAM, her byte'ının benzersiz bir sayısal adrese sahip olduğu dev bir dizi gibi modellenebilir. Bir gösterici, başka bir değişkenin başlangıç bellek adresini saklayan özel türde bir değişkendir. 64-bit modern bir mimaride işaret ettiği veri türü ne olursa olsun (\`char *\`, \`int *\`, \`double *\`) adres genişliği aynı olduğu için tüm veri pointer'ları bellekte **8 byte** (32-bit sistemlerde 4 byte) yer kaplar.

- **\`&\` (Adres Operatörü):** Bir değişkenin bellekteki başlangıç adresini üretir. Örneğin \`x\` bir \`int\` ise \`&x\` ifadesinin türü \`int *\` olur.
- **\`*\` (Dolaylı Erişim / Dereference Operatörü):** Bir göstericinin tuttuğu adrese gider ve oradaki veriyi okur veya günceller. Tanımlamadaki \`int *p;\` yıldızı "bu bir pointer'dır" bildirimidir; ifade içindeki \`*p = 20;\` ise "p'nin gösterdiği adrese 20 yaz" eylemidir.
- **\`NULL\` Pointer:** Hiçbir geçerli nesneyi göstermeyen güvenli boş adres sabitidir. Başlatılmamış (wild) pointer'ları dereference etmek **Tanımsız Davranış (Segmentation Fault)** doğurur.

### Pointer Aritmetiği ve Dizi İlişkisi
Pointer türünün (\`int *\`, \`double *\`) derleyiciye söylediği en kritik bilgi, o adreste kaç byte'lık bir nesne yaşadığıdır. Bir \`p\` göstericisine \`k\` tam sayısı eklendiğinde adres \`k\` byte değil, işaret edilen tipin boyutu kadar ilerler:

$$\text{adres}(p + k) = \text{adres}(p) + k \times \text{sizeof}(*p)$$

Aynı dizi içinde yer alan iki pointer çıkarıldığında (\`q - p\`) sonuç aradaki byte farkı değil, **eleman sayısı farkıdır** (\`ptrdiff_t\`).

C dilinde bir dizi adı (\`arr\`), ifadelerin büyük çoğunluğunda otomatik olarak ilk elemanın adresine (\`&arr[0]\`) indirgenir (**array-to-pointer decay**). Bu nedenle \`arr[i]\` yazımı derleyici tarafından birebir \`*(arr + i)\` biçiminde yorumlanır. İki istisna dışında \`arr\` her zaman \`&arr[0]\` gibi davranır:
1. \`sizeof(arr)\` tüm dizinin byte boyutunu verir (pointer'a dönüştürülmez).
2. \`&arr\` ifadesi ilk elemanın değil, tüm $N$ elemanlı dizinin adresini (\`int (*)[N]\`) üretir; bu yüzden \`&arr + 1\` adresi tüm dizi boyutu kadar atlar.

### \`const\` Niteleyicileri ve Çift Gösterici (\`int **\`)
\`const\` karmaşasını çözmek için **sağdan sola okuma kuralı** uygulanır:
1. \`const int *p\` (veya \`int const *p\`): \`p\`, sabit bir \`int\`'i gösteren pointer'dır. \`*p = 5;\` **yasaktır**, fakat \`p = &y;\` **serbesttir**.
2. \`int * const p = &x;\`: \`p\`, \`int\`'i gösteren sabit bir pointer'dır. \`*p = 5;\` **serbesttir**, fakat \`p = &y;\` **yasaktır**.
3. \`const int * const p = &x;\`: Hem pointer'ın tuttuğu adres hem de gösterdiği veri salt okunurdur.

Bir fonksiyon içinde yalnızca adresin gösterdiği değeri değil, **çağırıcının elindeki pointer değişkeninin kendisini** (tuttuğu adresi) değiştirmek istiyorsanız pointer'ın adresini, yani **çift gösterici (\`int **\` veya \`Node **\`)** geçirmelisiniz.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): Referansla Çoklu Çıktı Üretme
Ruby'de bir metottan \`[min, max]\` dizisi döndürmeye alışıksınız; C'de ise bellek tahsisi yapmadan aynı anda birden fazla sonuç üretmenin en temiz yolu işaretçi parametreleri kullanmaktır:

\`\`\`c
#include <stdio.h>

void istatistik(const int *dizi, int n, int *minOut, int *maxOut) {
    *minOut = dizi[0];
    *maxOut = dizi[0];
    for (int i = 1; i < n; i++) {
        if (*(dizi + i) < *minOut) *minOut = *(dizi + i);
        if (*(dizi + i) > *maxOut) *maxOut = *(dizi + i);
    }
}

int main(void) {
    int notlar[] = {68, 92, 45, 81, 74};
    int enKucuk, enBuyuk;
    istatistik(notlar, 5, &enKucuk, &enBuyuk);
    printf("Min: %d, Max: %d\n", enKucuk, enBuyuk); // Min: 45, Max: 92
    return 0;
}
\`\`\`
Burada \`dizi\` parametresi \`const int *\` seçilerek fonksiyonun yanlışlıkla orijinal diziyi bozması derleme zamanında engellenmiştir.

### Örnek 2 (Tablo ve Bellek İzleme): Pointer Aritmetiği ve Öncelik Kuralları
\`int\` boyutunun 4 byte olduğu bir sistemde \`int a[] = {10, 20, 30, 40};\` dizisi \`0x1000\` adresinden başlasın. \`int *p = a;\` ataması sonrasında sırasıyla şu ifadeleri izleyelim:

| Adım | İfade | Açıklama ve Öncelik | İşlem Sonucu | \`p\` Adresi | Dizi Durumu |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | \`int *p = a;\` | \`a\`, \`&a[0]\` olur | \`p = 0x1000\` | \`0x1000\` | \`{10, 20, 30, 40}\` |
| 2 | \`int x = *p++;\` | Sonek \`++\` dereference'tan önceliklidir: \`*(p++)\` | \`x = 10\` (eski \`*p\`) | \`0x1004\` | \`{10, 20, 30, 40}\` |
| 3 | \`int y = (*p)++;\` | Parantez nedeniyle önce \`*p\` okunur, sonra değer artar | \`y = 20\`, \`a[1] = 21\` | \`0x1004\` | \`{10, 21, 30, 40}\` |
| 4 | \`int z = *++p;\` | Önek \`++\` önce adresi ilerletir, sonra okur | \`z = 30\` | \`0x1008\` | \`{10, 21, 30, 40}\` |
| 5 | \`ptrdiff_t d = p - a;\` | \`(0x1008 - 0x1000) / sizeof(int)\` | \`d = 2\` | \`0x1008\` | \`{10, 21, 30, 40}\` |

### Örnek 3 (İleri / Sınav Tipi): Çift Gösterici ile Pointer Güncelleme ve Karşı-Örnek
Aşağıdaki hatalı ve doğru yaklaşımları inceleyelim:

\`\`\`c
#include <stdio.h>

void hataliYonlendir(int *p, int *yeniHedef) {
    p = yeniHedef; // Yalnizca yerel kopya p degisir, main'deki ptr degismez!
}

void dogruYonlendir(int **pp, int *yeniHedef) {
    *pp = yeniHedef; // Caller'in elindeki pointer degiskeninin icerigi guncellenir
}

int main(void) {
    int a = 10, b = 99;
    int *ptr = &a;

    hataliYonlendir(ptr, &b);
    printf("Hatali sonrasi *ptr = %d\n", *ptr); // Hala 10!

    dogruYonlendir(&ptr, &b);
    printf("Dogru sonrasi *ptr = %d\n", *ptr);  // 99
    return 0;
}
\`\`\`
\`hataliYonlendir\` çağrıldığında \`ptr\`'nin tuttuğu adres değer olarak kopyalanır; fonksiyon bitince o kopya yok olur. \`dogruYonlendir\` ise \`&ptr\` (türü \`int **\`) aldığı için doğrudan \`main\`'deki \`ptr\` kutusunun içindeki adresi değiştirir.

## 4. Karşılaştırma Tablosu ve Uygulama

### BİL103 (Ruby) vs BİL104 (C) Dil Modeli Karşılaştırması

| Özellik | Ruby (BİL103) | C (BİL104) | C'de Dikkat Edilecek Nokta |
| :--- | :--- | :--- | :--- |
| Tip Sistemi | Dinamik (nesne tipi taşır) | Statik (değişken tipi taşır) | Derleme zamanında tür bildirimi ve uyum zorunludur |
| Çalışma Modeli | Yorumlayıcı / VM | Derlenmiş makine kodu | \`gcc -Wall -Wextra\` uyarılarını sıfırlayın |
| Truthiness | Yalnızca \`false\` ve \`nil\` falsy | \`0\` ve \`NULL\` falsy | C'de \`0\` sayısı koşulda **yanlış** sayılır |
| Bellek Yönetimi | Otomatik (Garbage Collector) | Manuel (Stack + \`malloc\`/\`free\`) | Ayrılan her dinamik alan serbest bırakılmalıdır |
| Parametre Aktarımı | Nesne referansının değeri | Değerle aktarım (\`&\` ile adres) | Değişiklik için pointer (\`int *\`, \`int **\`) gerekir |

### \`const\` ve Gösterici Bildirimleri Tablosu

| Kavram / Bildirim | Gösterdiği Veri Değişir mi? | Pointer'ın Kendisi Değişir mi? | Tipik Kullanım Senaryosu |
| :--- | :--- | :--- | :--- |
| \`int *p\` | Evet | Evet | Genel okuma/yazma ve dizi gezinme |
| \`const int *p\` | **Hayır** | Evet | Dizi/string okuyan güvenli fonksiyonlar |
| \`int * const p\` | Evet | **Hayır** | Sabit bir donanım yazmacını veya tamponu işaret etme |
| \`const int * const p\` | **Hayır** | **Hayır** | Sabit konfigürasyon tabloları |
| \`int **pp\` | Evet (\`**pp\`) | Evet (\`*pp\` ve \`pp\`) | Bağlı liste başı güncelleme, \`argv\`, dinamik 2B matris |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: Yerel Değişkenin Adresini Döndürmek (Dangling Pointer).** Bir fonksiyon içinde tanımlanan \`int sonuc = 42; return &sonuc;\` ifadesi derlense bile kritik bir hatadır. Fonksiyon sona erdiğinde Stack çerçevesi silinir ve dönen adres artık geçersiz belleği işaret eder. Ruby'de closure/GC nesneyi hayatta tutardı, ancak C'de Stack ömrü fonksiyon bitince biter.

> **Hata 2: \`*p++\` ile \`(*p)++\` İfadelerini Karıştırmak.** C operatör öncelik tablosunda sonek \`++\` operatörü \`*\` operatöründen daha yüksek önceliğe sahiptir. \`*p++\` ifadesi \`p\`'nin gösterdiği değeri artırıp \`p\`'yi sabit bırakmaz; aksine \`*p\` değerini okuyup \`p\` adresini bir sonraki elemana kaydırır.

> **Sınav İpucu:** \`sizeof(dizi)\` yalnızca dizinin tanımlandığı kapsamda gerçek byte boyutunu verir. Dizi bir fonksiyona \`void f(int dizi[])\` biçiminde geçirildiğinde parametre gerçekte \`int *dizi\` olduğu için fonksiyon içinde \`sizeof(dizi)\` sonucu daima pointer boyutunu (8 byte) verir; dizi uzunluğu mutlaka ayrı bir \`int n\` parametresiyle taşınmalıdır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. 64-bit bir sistemde \`double d[6];\` dizisi \`0x3000\` adresinde başlıyorsa (\`sizeof(double) = 8\`), \`d + 3\` adresi ve \`sizeof(d)\` / \`sizeof(&d[0])\` değerleri nedir?
2. \`int x = 5, y = 8; const int *p = &x;\` tanımlamasından sonra \`p = &y;\` ve \`*p = 10;\` satırlarından hangisi derleme hatası verir?
3. Bir fonksiyonun hem kendisinin ayırdığı belleğin adresini çağırıcıdaki \`int *sonuc\` pointer'ına yazması hem de başarılı/başarısız durum kodunu \`int\` olarak döndürmesi için fonksiyon imzası nasıl olmalıdır?

**Kısa Cevap Anahtarı:**
1. \`d + 3 = 0x3000 + 3 * 8 = 0x3018\`; \`sizeof(d) = 48\` byte, \`sizeof(&d[0]) = 8\` byte.
2. \`p = &y;\` geçerlidir; \`*p = 10;\` veriyi değiştirmeye çalıştığı için derleme hatası verir.
3. \`int bellekAyir(int **outPtr, int elemanSayisi);\` (çağrısı: \`bellekAyir(&sonuc, 10)\`).`,
  },
  {
    id: "bil104-t1",
    courseId: "bil104",
    order: 2,
    title: "Dinamik Bellek Yönetimi (Heap) ve Struct Bellek Hizalaması",
    summary:
      "Stack ve Heap bellek mimarisi, malloc/calloc/realloc/free iç mekanizması, dangling pointer ve memory leak önlemleri, struct padding/alignment hesabı ve amortize dinamik dizi uygulaması.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Heap", "malloc", "struct", "Padding", "C"],
    sources: [
      {
        id: "s-104-1",
        title: "OMÜ BİL104 Dinamik Bellek Ders Notu",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
      {
        id: "s-104-1b",
        title: "C How to Program (9th Ed.)",
        author: "Paul Deitel & Harvey Deitel",
        category: "ders-kitabi",
      },
    ],
    keyFormulas: [
      String.raw`\text{offset}(m_i) \equiv 0 \pmod{\text{align}(m_i)}`,
      String.raw`\text{sizeof}(S) \equiv 0 \pmod{\max_i \text{align}(m_i)}`,
      String.raw`T_{\text{amortize}}(\text{push}) = O(1)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Bir C programında \`int notlar[100];\` yazdığınızda dizinin boyutu derleme zamanında (compile-time) sabitlenir. Ancak gerçek mühendislik yazılımlarında—örneğin bir ağ sunucusuna kaç istemcinin bağlanacağı, bir dosyada kaç satır log bulunduğu veya bir çizge (graph) yapısının kaç düğüm içereceği—program çalışana kadar (run-time) bilinemez. İhtiyacı karşılamak için en kötü duruma göre devasa statik diziler açmak hem belleği israf eder hem de yığın (Stack) sınırını aşarak programı çökertir.

Bunu iki farklı çalışma alanına benzetebilirsiniz: **Stack**, çalışma masanızın üstüdür; elinizin altındaki defter ve kalemleri hızla koyup alırsınız ama alanı küçüktür (genellikle 1–8 MB) ve işiniz bitince masa otomatik temizlenir. **Heap** ise binanın bodrumundaki kiralık depodur; ihtiyacınız kadar raf kiralarsınız, rafı dilediğiniz zaman büyütürsünüz ve anahtarı teslim etmediğiniz (\`free\`) sürece eşyalar orada kalır. Bilgisayar mühendisleri bağlı listeler, ağaçlar, dinamik tamponlar ve işletim sistemi bellek ayırıcıları (allocator) tasarlamak için Heap yönetimini ve donanımın belleği verimli okuyabilmesi adına **struct bellek hizalamasını (alignment)** eksiksiz bilmek zorundadır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

İşletim sistemi çalışan bir sürece sanal adres uzayı tahsis eder. Bu uzayda en altta makine kodları (\`Text\`), ardından global/statik değişkenler (\`Data\`/\`BSS\`) yer alır. **Heap** yüksek adreslere doğru yukarı büyürken, **Stack** en üst adresten aşağı doğru büyür.

### Dinamik Bellek Fonksiyonları ve Ayırıcı Mekanizması
C standart kütüphanesi (\`<stdlib.h>\`), işletim sisteminden \`brk\`/\`sbrk\` veya \`mmap\` sistem çağrılarıyla büyük bellek sayfaları alır ve bunları kullanıcıya küçük bloklar halinde dağıtır:
- \`void *malloc(size_t size)\`: En az \`size\` byte boyutunda blok ayırır; içeriği sıfırlamaz (eski bellek artıkları kalır). Başarısızlıkta \`NULL\` döner.
- \`void *calloc(size_t nmemb, size_t size)\`: \`nmemb * size\` toplam baytını taşma kontrolü yaparak ayırır ve tüm bitleri \`0\` ile başlatır.
- \`void *realloc(void *ptr, size_t new_size)\`: Mevcut bloğu yeniden boyutlandırır. Bloğun hemen arkasında boş alan varsa yerinde genişletir; yoksa Heap'te yeni bir yer ayırır, eski veriyi kopyalar ve eski bloğu otomatik \`free\` eder.
- \`void free(void *ptr)\`: Bloğun hemen önündeki gizli **başlık (header)** meta verisinden bloğun boyutunu okur ve alanı serbest blok listesine (free list) iade eder. \`free(NULL)\` güvenlidir ve hiçbir işlem yapmaz.

### Struct Bellek Hizalaması (Alignment & Padding) Kuralları
Modern 64-bit CPU'lar belleği tek tek byte'lar halinde değil, 4 veya 8 byte'lık kelimeler (word) halinde okur. Hizalanmamış bir \`int\` veya \`double\` okumak için işlemci iki ayrı bellek erişimi yapmak zorunda kalır (veya bazı RISC mimarilerinde donanım hatası — *Bus Error* — üretir). Derleyici şu iki matematiksel kuralı uygular:

1. **Üye Hizalama Kuralı:** Bir yapının $i$. üyesi $m_i$'nin başlangıç göreli adresi (offset), kendi hizalama gereksiniminin tam katı olmalıdır:
   $$\text{offset}(m_i) \equiv 0 \pmod{\text{align}(m_i)}$$
   Temel tiplerde $\text{align}(T) = \text{sizeof}(T)$ kabul edilir (\`char\`: 1, \`short\`: 2, \`int\`: 4, \`double\` ve pointer'lar: 8 byte).
2. **Yapı Sonu Dolgu (Tail Padding) Kuralı:** Bir \`struct S\` dizisinde (\`S arr[10]\`) her elemanın doğru hizalanmış başlaması için toplam yapı boyutu, içindeki en büyük üye hizalamasının katı olmalıdır:
   $$\text{sizeof}(S) \equiv 0 \pmod{\max_{i} \text{align}(m_i)}$$

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): Güvenli \`realloc\` Kullanımı ve Sızıntısız Temizlik
Bir diziyi büyütürken doğrudan \`dizi = realloc(dizi, ...)\` yazmak tehlikelidir. Bellek yetersizliğinde \`realloc\` \`NULL\` döndürürse \`dizi\` işaretçisinin üzerine \`NULL\` yazılır ve eski bellek bloğunun adresi sonsuza dek kaybolur (**Memory Leak**). Doğru desen şudur:

\`\`\`c
int *tmp = (int *)realloc(dizi, yeniKapasite * sizeof(int));
if (tmp == NULL) {
    // Eski 'dizi' hala geçerli! Güvenle temizleyip çıkabiliriz.
    free(dizi);
    dizi = NULL;
    return -1;
}
dizi = tmp;
\`\`\`

### Örnek 2 (Tablo/İzleme): Struct Bellek Haritası ve Boyut Optimizasyonu
Aşağıdaki iki yapının 64-bit mimaride kapladığı byte miktarını adım adım hesaplayalım:

\`\`\`c
struct Kötü { char a; double b; int c; char d; };
struct İyi  { double b; int c; char a; char d; };
\`\`\`

\`struct Kötü\` için en büyük hizalama $\max(1, 8, 4, 1) = 8$ byte'tır:

| Üye | Tip (Boyut) | Gereken Hizalama | Eklenen Padding | Başlangıç–Bitiş Offset |
| :--- | :--- | :--- | :--- | :--- |
| \`a\` | \`char\` (1 B) | 1 | 0 B | \`0 .. 0\` |
| \`b\` | \`double\` (8 B) | 8 | **7 B** (1..7 arası) | \`8 .. 15\` |
| \`c\` | \`int\` (4 B) | 4 | 0 B | \`16 .. 19\` |
| \`d\` | \`char\` (1 B) | 1 | 0 B | \`20 .. 20\` |
| *(Son)* | Tail Padding | 8'in katı | **3 B** (21..23 arası) | Toplam: **24 byte** |

\`struct İyi\` üyeleri büyükten küçüğe sıralandığında: \`b\` (\`0..7\`), \`c\` (\`8..11\`), \`a\` (\`12\`), \`d\` (\`13\`) ve 8'in katına tamamlamak için yalnızca **2 byte** tail padding eklenir. Toplam boyut **24 byte'tan 16 byte'a** (%33 tasarruf) iner!

### Örnek 3 (İleri/Sınav Tipi): Dinamik 2B Matris Tahsisi ve Kısmi Hata Geri Sarması
$R \times C$ boyutlu bir matris ayırırken $i$. satırda \`malloc\` başarısız olursa önceki $0 \dots i-1$ satırlar serbest bırakılmalıdır:

\`\`\`c
int **matrisOlustur(int R, int C) {
    int **m = (int **)malloc((size_t)R * sizeof(int *));
    if (!m) return NULL;
    for (int i = 0; i < R; i++) {
        m[i] = (int *)calloc((size_t)C, sizeof(int));
        if (!m[i]) {
            for (int k = 0; k < i; k++) free(m[k]); // Geri sarma (Rollback)
            free(m);
            return NULL;
        }
    }
    return m;
}
void matrisSil(int **m, int R) {
    if (!m) return;
    for (int i = 0; i < R; i++) free(m[i]); // Önce satırlar
    free(m);                                 // En son işaretçi dizisi
}
\`\`\`

### Örnek 4 (Sınav Tipi İzleme): Bellek Hatalarını Teşhis Etme
Aşağıdaki kod parçasındaki 3 kritik bellek hatasını inceleyelim:
\`\`\`c
int *p = (int *)malloc(10);      // Hata 1: 10 byte, 3 int bile etmez! sizeof(int) eksik.
int *q = p;
free(p);
*q = 42;                         // Hata 2: Use-After-Free (q artık Dangling Pointer).
free(q);                         // Hata 3: Double Free (aynı blok iki kez serbest bırakılamaz).
\`\`\`
Çözüm: Tahsiste \`10 * sizeof(int)\` yazılmalı, \`free(p)\` sonrası hem \`p = NULL;\` hem de \`q\` kullanılmayacaksa \`q = NULL;\` yapılmalıdır.

## 4. Karşılaştırma Tablosu ve Uygulama

| Fonksiyon | Başlangıç Değeri | Yeniden Boyutlandırma | Başlıca Kullanım Amacı |
| :--- | :--- | :--- | :--- |
| \`malloc(n)\` | Tanımsız (çöp veri) | Yok | Hemen üzerine veri yazılacak ham tamponlar |
| \`calloc(k, s)\` | Sıfırlanmış (\`0x00\`) | Yok | Sayaç dizileri, bayraklar, struct dizileri |
| \`realloc(p, n)\` | Eski veri korunur | Var (kopyalayabilir) | Kapasitesi dolan dinamik dizileri 2 katına çıkarma |

Aşağıdaki uygulama, kapasitesi dolduğunda 2 katına çıkan ve amortize $O(1)$ sürede ekleme yapan tam bir dinamik tamsayı dizisi örneğidir:

\`\`\`c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    int *veri;
    size_t uzunluk;
    size_t kapasite;
} DinamikDizi;

int diziEkle(DinamikDizi *d, int deger) {
    if (d->uzunluk == d->kapasite) {
        size_t yeniKap = (d->kapasite == 0) ? 4 : d->kapasite * 2;
        int *tmp = (int *)realloc(d->veri, yeniKap * sizeof(int));
        if (!tmp) return -1;
        d->veri = tmp;
        d->kapasite = yeniKap;
    }
    d->veri[d->uzunluk++] = deger;
    return 0;
}

int main(void) {
    DinamikDizi d = {NULL, 0, 0};
    for (int i = 1; i <= 6; i++) diziEkle(&d, i * 10);
    for (size_t i = 0; i < d.uzunluk; i++) printf("%d ", d.veri[i]);
    free(d.veri);
    d.veri = NULL;
    return 0;
}
\`\`\`

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **1. \`sizeof(p)\` ile \`sizeof(*p)\` Karışıklığı:** \`int *p = malloc(n * sizeof(p));\` yazmak sık yapılan bir hatadır; 64-bit sistemde \`sizeof(p)\` daima \`8\` döner (pointer boyutu). Doğrusu \`sizeof(*p)\` veya \`sizeof(int)\` yazmaktır.

> **2. Tail Padding Tuzakları:** Sınavlarda \`struct\` sonundaki son üyeden sonra gelen dolgu baytları sıklıkla unutulur. Örneğin \`struct { double x; char c; }\` 9 byte değil, **16 byte** yer kaplar; çünkü dizideki ikinci elemanın \`double x\` alanı 8'in katında başlamak zorundadır.

> **3. İşaretçiyi Değerle Döndürmek Yerine \`free\` Sırasını Bozmak:** 2 boyutlu dinamik dizide önce \`free(m)\` yapıp sonra \`m[i]\` elemanlarını serbest bırakmaya çalışmak Use-After-Free hatasıdır; silme işlemi daima tahsis sırasının tersine (içten dışa) yapılır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. 64-bit bir sistemde \`struct Kayit { char bayrak; int id; short kod; double puan; };\` yapısının \`sizeof(struct Kayit)\` değeri kaç byte'tır? Üyelerin sırasını değiştirerek en küçük boyutu elde ediniz.
2. \`int *a = calloc(100, sizeof(int));\` çağrısı sonrası neden \`realloc(a, 50 * sizeof(int))\` başarısız olma ihtimaline karşı bile geçici \`tmp\` işaretçisi kullanılmalıdır?
3. Dinamik dizi kapasitesini her dolduğunda $+1$ artırmak yerine neden $\times 2$ katına çıkarırız? ($n$ eleman eklemenin toplam kopyalama maliyeti açısından açıklayınız.)

**Kısa Cevap Anahtarı:**
1. Mevcut sıralama: \`bayrak\` (0) + 3 padding + \`id\` (4..7) + \`kod\` (8..9) + 6 padding + \`puan\` (16..23) = **24 byte**. En iyi sıra (\`puan\`, \`id\`, \`kod\`, \`bayrak\`): \`puan\` (0..7), \`id\` (8..11), \`kod\` (12..13), \`bayrak\` (14) + 1 tail padding = **16 byte**.
2. Standart, küçültme dahil herhangi bir \`realloc\` çağrısının başarısız olup \`NULL\` döndürebilmesine izin verir; doğrudan \`a\`'nın üzerine yazılırsa eski 400 byte'lık bloğun adresi kaybolur.
3. $+1$ artışında toplam kopyalama $1+2+\dots+n = \Theta(n^2)$ olurken, $\times 2$ geometrik artışında $1+2+4+\dots+n < 2n = O(n)$ olur; böylece ekleme başına amortize maliyet $O(1)$ kalır.`,
  },
  {
    id: "bil104-t2",
    courseId: "bil104",
    order: 3,
    title: "C Dilinde İkili (Binary) ve Metin Dosya İşlemleri",
    summary:
      "FILE akışı ve tamponlama mekanizması, fopen kipleri, metin ve ikili dosyaların farkı, fseek/ftell ile O(1) rastgele erişim ve fread/fwrite ile kayıt güncelleme.",
    estimatedMinutes: 45,
    difficulty: "orta",
    tags: ["Dosya İşlemleri", "Binary File", "fseek", "C"],
    sources: [
      {
        id: "s-104-2",
        title: "C How to Program (Ch. 11: File Processing)",
        author: "Deitel & Deitel",
        category: "ders-kitabi",
      },
      {
        id: "s-104-3",
        title: "OMÜ BİL104 Dosya İşlemleri Laboratuvar Föyü",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\text{Byte Konumu}(k) = k \times \text{sizeof}(\text{Kayit})`,
      String.raw`\text{Kayıt Sayısı} = \frac{\text{ftell}(fp_{\text{son}})}{\text{sizeof}(\text{Kayit})}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Programınızdaki tüm değişkenler ve dinamik Heap yapıları elektrik kesildiğinde veya süreç sonlandığında RAM'den silinir. Verileri kalıcı (persistent) hale getirmek için ikincil depolamaya (SSD/HDD) yazmamız gerekir. Ancak veriyi diske nasıl yazdığımız hem hızı hem de erişim esnekliğini belirler.

**Metin dosyalarını** bir romana, **ikili (binary) dosyaları** ise sabit sayfa şablonlu bir ansiklopediye benzetebilirsiniz. Bir romanda 450. cümleye gitmek için baştan itibaren tüm satır sonu karakterlerini saymak zorundasınızdır ($O(n)$ sıralı erişim); çünkü her satır farklı uzunluktadır. Oysa her kaydı tam olarak $B$ byte olan bir ikili dosyada 450. kaydın başlangıç adresi doğrudan $450 \times B$ formülüyle hesaplanır ve disk imleci tek bir hamlede ($O(1)$ rastgele erişim) o adrese zıplar. Veri tabanı motorları, derleyiciler, görüntü işleme formatları ve işletim sistemi indeksleri tam da bu nedenle ikili dosya mekanizmasını kullanır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

C dilinde her açık dosya, \`<stdio.h>\` içinde tanımlı bir \`FILE\` yapısı üzerinden yönetilir. İşletim sistemi düzeyinde disk yazma/okuma işlemleri çok yavaş (mikrosaniye–milisaniye) olduğu için C kütüphanesi arada bir **RAM tamponu (buffer)** kullanır. Veriler önce bu tampona yazılır; tampon dolduğunda, \`fflush(fp)\` çağrıldığında veya \`fclose(fp)\` ile dosya kapatıldığında diske aktarılır.

### Metin (Text) vs İkili (Binary) Akış Mekanizması
- **Metin Kipinde (\`"r"\`, \`"w"\`, \`"a"\`):** Sayılar \`fprintf\`/\`fscanf\` ile okunabilir ASCII karakter dizilerine dönüştürülür. Örneğin \`int x = 1000000;\` metin dosyasında 7 byte (\`'1','0','0','0','0','0','0'\`), \`12\` ise 2 byte yer kaplar; kayıt boyutları sabit değildir. Ayrıca Windows sistemlerde \`\\n\` karakteri diske \`\\r\\n\` olarak çevrilir.
- **İkili Kipinde (\`"rb"\`, \`"wb"\`, \`"ab"\`):** Bellekten ham byte blokları hiçbir karakter çevrimi yapılmadan doğrudan \`fwrite\`/\`fread\` ile diske aktarılır. \`int x = 1000000;\` da \`int x = 12;\` de tam olarak \`sizeof(int)\` (4 byte) yer kaplar.

### Dosya Konum Göstergesi ve Rastgele Erişim Matematiği
Her açık \`FILE *\` akışı bir **dosya konum göstergesi (file position indicator)** tutar. Sabit boyutlu $S = \text{sizeof}(\text{Kayit})$ baytlık kayıtlar içeren bir ikili dosyada $0$-indeksli $k$. kaydın byte konumu:

$$\text{offset}(k) = k \times S$$

Bu konuma atlamak için \`fseek(FILE *fp, long offset, int origin)\` kullanılır:
- \`SEEK_SET\`: Dosya başından (\`0\`) itibaren \`offset\` kadar ileri git.
- \`SEEK_CUR\`: Mevcut imleç konumundan itibaren \`offset\` (negatif olabilir) kadar kaydır.
- \`SEEK_END\`: Dosya sonundan itibaren \`offset\` kadar git (\`ftell(fp)\` ile toplam dosya boyutu ölçülür).
- \`rewind(fp)\`: \`fseek(fp, 0L, SEEK_SET)\` ile eşdeğerdir ve ek olarak hata bayrağını (\`ferror\`) temizler.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): Metin Dosyasından Güvenli Satır Okuma
Metin dosyalarını okurken \`while (!feof(fp))\` yazmak klasik bir hatadır; çünkü \`feof\` ancak başarısız bir okuma **sonrasında** doğru döner ve son satırı iki kez işler. Doğrusu okuma fonksiyonunun dönüş değerini kontrol etmektir:

\`\`\`c
FILE *fp = fopen("notlar.txt", "r");
if (!fp) { perror("Dosya açılamadı"); return 1; }

char satir[128];
int ogrNo;
double notDegeri;
while (fgets(satir, sizeof(satir), fp) != NULL) {
    if (sscanf(satir, "%d %lf", &ogrNo, &notDegeri) == 2) {
        printf("Öğrenci %d -> %.2f\\n", ogrNo, notDegeri);
    }
}
fclose(fp);
\`\`\`

### Örnek 2 (Tablo/İzleme): \`fseek\` / \`ftell\` ile Dosya İmleci İzleme
\`sizeof(Ogrenci) = 48\` byte olduğunu ve \`"ogr.bin"\` dosyasında 5 kayıt (toplam 240 byte) bulunduğunu varsayalım. Aşağıdaki çağrıların imleci nasıl değiştirdiğini izleyelim:

| Adım | Çağrılan Fonksiyon | İmleç Konumu (\`ftell\`) | Açıklama |
| :--- | :--- | :--- | :--- |
| 1 | \`fopen("ogr.bin", "rb+")\` | \`0\` | Dosya başında açıldı |
| 2 | \`fseek(fp, 2 * 48L, SEEK_SET)\` | \`96\` | 2. indeksli (3. sıradaki) kaydın başına atlandı |
| 3 | \`fread(&ogr, 48, 1, fp)\` | \`144\` | 48 byte okundu; imleç otomatik 1 kayıt ilerledi |
| 4 | \`fseek(fp, -48L, SEEK_CUR)\` | \`96\` | Güncellenen kaydın üzerine yazmak için geri çekildi |
| 5 | \`fwrite(&ogr, 48, 1, fp)\` | \`144\` | Yeni veri 96..143 baytlarının üzerine yazıldı |
| 6 | \`fseek(fp, 0L, SEEK_END)\` | \`240\` | Toplam kayıt sayısı: \`240 / 48 = 5\` |

### Örnek 3 (İleri/Sınav Tipi): İkili Dosyada Doğrudan Kayıt Güncelleme ve Mantıksal Silme
İkili bir dosyadan fiziksel olarak aradan kayıt silmek tüm sonraki kayıtları kaydırmayı ($O(n)$) gerektirir. Bunun yerine her kayda \`int aktif;\` alanı eklenip \`aktif = 0\` yapılarak **mantıksal silme (tombstone)** uygulanır; böylece hem silme hem güncelleme $O(1)$ olur:

\`\`\`c
typedef struct {
    int ogrNo;
    char ad[32];
    double gano;
    int aktif; // 1: geçerli kayıt, 0: silinmiş kayıt
} Ogrenci;

int kayitGuncelle(const char *yol, int indeks, double yeniGano) {
    FILE *fp = fopen(yol, "rb+");
    if (!fp) return -1;

    if (fseek(fp, (long)indeks * (long)sizeof(Ogrenci), SEEK_SET) != 0) {
        fclose(fp);
        return -1;
    }
    Ogrenci ogr;
    if (fread(&ogr, sizeof(Ogrenci), 1, fp) != 1 || ogr.aktif == 0) {
        fclose(fp);
        return -1;
    }
    ogr.gano = yeniGano;
    fseek(fp, -(long)sizeof(Ogrenci), SEEK_CUR); // Okumadan yazmaya geçiş şartı!
    size_t yazilan = fwrite(&ogr, sizeof(Ogrenci), 1, fp);
    fclose(fp);
    return (yazilan == 1) ? 0 : -1;
}
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

### \`fopen\` Kipleri Karşılaştırması

| Kip (Metin / İkili) | Dosya Yoksa | Dosya Varsa | İzin Verilen İşlem |
| :--- | :--- | :--- | :--- |
| \`"r"\` / \`"rb"\` | \`NULL\` döner | Başından okur | Yalnızca okuma |
| \`"w"\` / \`"wb"\` | Yeni oluşturur | **İçeriği sıfırlar (truncate)** | Yalnızca yazma |
| \`"a"\` / \`"ab"\` | Yeni oluşturur | İçeriği korur | Yalnızca dosya sonuna ekleme |
| \`"r+"\` / \`"rb+"\` | \`NULL\` döner | İçeriği korur | Okuma ve üzerine yazma |
| \`"w+"\` / \`"wb+"\` | Yeni oluşturur | **İçeriği sıfırlar (truncate)** | Okuma ve yazma |

### Tam Çalışan İkili Kayıt Oluşturma ve Raporlama Programı

\`\`\`c
#include <stdio.h>

typedef struct { int id; double sicaklik; } Olcum;

int main(void) {
    Olcum veriler[3] = {{101, 23.4}, {102, 27.8}, {103, 19.5}};
    FILE *fp = fopen("sensor.bin", "wb");
    if (!fp) return 1;
    fwrite(veriler, sizeof(Olcum), 3, fp);
    fclose(fp);

    fp = fopen("sensor.bin", "rb");
    if (!fp) return 1;
    fseek(fp, 0L, SEEK_END);
    long toplamKayit = ftell(fp) / (long)sizeof(Olcum);
    rewind(fp);

    Olcum okunan;
    for (long i = 0; i < toplamKayit; i++) {
        if (fread(&okunan, sizeof(Olcum), 1, fp) == 1) {
            printf("Kayit #%ld -> ID: %d, Sicaklik: %.1f C\\n",
                   i, okunan.id, okunan.sicaklik);
        }
    }
    fclose(fp);
    return 0;
}
\`\`\`

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **1. \`"rb+"\` Kipinde \`fread\` Sonrası \`fwrite\` Çağrısı:** C standardına göre okuma ve yazma kipleri arasında doğrudan geçiş yapmak tanımsız davranıştır (undefined behavior). \`fread\` sonrası \`fwrite\` yapmadan önce mutlaka \`fseek\`, \`fsetpos\` veya \`fflush\` çağırılmalıdır.

> **2. \`"w+"\` İle Kayıt Güncellemeye Çalışmak:** Mevcut bir dosyayı güncellemek için \`"w+"\` veya \`"wb+"\` kullanırsanız dosya açıldığı anda sıfırlanır ve tüm verileriniz silinir! Güncelleme için daima \`"r+"\` / \`"rb+"\` kullanın.

> **3. Pointer İçeren Struct'ları Diske Yazmak:** \`struct { char *ad; int no; }\` yapısını \`fwrite\` ile diske yazarsanız diske metnin kendisi değil, yalnızca o anki RAM bellek adresi yazılır. Programı kapatıp yeniden açtığınızda o adres artık geçersizdir! İkili dosya kayıtlarında \`char ad[32]\` gibi sabit boyutlu diziler kullanın.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Bir \`"rb"\` ikili dosyasında \`sizeof(Kayit) = 64\` byte olan kayıtlardan toplam \`3200\` byte veri bulunmaktadır. 10. kaydı (0-indeksli \`k = 10\`) okumak için \`fseek\` hangi bayta konumlanmalıdır ve okuma bittiğinde \`ftell(fp)\` kaç döner?
2. \`while (!feof(fp)) { fscanf(fp, "%d", &x); toplam += x; }\` kodunda dosya sonunda neden son sayı toplama **iki kez** eklenir?
3. Neden \`"a+"\` (ekleme + okuma) kipinde açılan bir dosyada \`fseek(fp, 0, SEEK_SET)\` yapıp ardından \`fwrite\` çağırsanız bile veri dosya başına değil yine dosya sonuna yazılır?

**Kısa Cevap Anahtarı:**
1. Başlangıç konumu $10 \times 64 = \mathbf{640}$. Okuma tamamlandığında imleç 64 byte ilerleyeceğinden \`ftell(fp) = 704\` döner.
2. Son sayı okunduktan sonra \`EOF\` bayrağı henüz set edilmez; döngü bir kez daha girer, \`fscanf\` başarısız olup \`x\`'i değiştirmez ve \`EOF\` set edilir, ancak \`toplam += x;\` satırı eski \`x\` değeriyle bir kez daha çalışmış olur.
3. POSIX/C standardı gereği \`"a"\` / \`"a+"\` kiplerinde tüm yazma işlemleri atomik olarak daima dosyanın mevcut sonuna zorlanır; \`fseek\` yalnızca okuma konumunu etkiler.`,
  },
];
