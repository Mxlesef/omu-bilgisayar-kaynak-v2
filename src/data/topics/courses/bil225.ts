import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL225_TOPICS: Topic[] = [
  {
    id: "bil225-t1",
    courseId: "bil225",
    order: 1,
    title: "Çok Biçimlilik (Polymorphism) ve SOLID Tasarım Prensipleri",
    summary:
      "Kapsülleme, kalıtım vs bileşim (composition), sanal metot tablosu (vtable) ve 5 SOLID prensibinin somut Java kod örnekleri.",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["OOP", "SOLID", "Polymorphism", "vtable", "Java"],
    sources: [
      {
        id: "s-225-1",
        title: "Effective Java (3rd Ed.)",
        author: "Joshua Bloch",
        category: "ders-kitabi",
      },
      {
        id: "s-225-2",
        title: "OMÜ BİL225 Nesneye Yönelik Programlama Notları",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\text{Dinamik Bağlama: } \text{Derleme Tipi (Referans)} \neq \text{Çalışma Tipi (Nesne)} \implies \text{vtable ile çözümleme}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Küçük bir ödev projesinde tüm iş mantığını tek bir sınıfa ve uzun \`if-else\` zincirlerine yazmak hızlı görünebilir; ancak kurumsal yazılımlarda maliyetin %80'i ilk yazımda değil, sonraki bakım ve özellik ekleme aşamalarında ortaya çıkar. Sıkı bağlı (tightly coupled) bir mimaride yeni bir ödeme yöntemi veya yeni bir rapor biçimi eklemek onlarca test edilmiş sınıfı açıp düzenlemeyi gerektirir ve regresyon hatalarına yol açar.

**Çok biçimlilik (Polymorphism)** ve **SOLID tasarım ilkeleri**, değişmesi muhtemel parçaları soyut arayüzlerin arkasına gizleyerek mevcut kodu bozmadan yeni davranışlar ekleyebileceğimiz esnek, test edilebilir ve modüler yazılım mimarileri kurmak için vardır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Statik vs Dinamik Bağlama ve Sanal Metot Tablosu (\`vtable\`)
- **Erken (Statik) Bağlama:** Metot aşırı yükleme (**Overloading** — aynı isim, farklı parametre listesi), \`static\`, \`private\` ve \`final\` metotlar derleme zamanında referansın bildirilen tipine göre çözümlenir.
- **Geç (Dinamik) Bağlama:** Metot geçersiz kılma (**Overriding**) durumunda JVM (veya C++'ta \`virtual\`), çağrılacak metot adresini çalışma zamanında nesnenin gerçek sınıfına ait **Sanal Metot Tablosu (vtable)** üzerinden çözer. Referans tipi \`Hayvan\` olsa bile nesne \`Kedi\` ise \`Kedi.sesCikar()\` çalışır.

### Kalıtım (\`is-a\`) vs Bileşim (\`has-a\`)
Kalıtım üst sınıfın iç implementasyon detaylarını alt sınıfa sızdırır (**Kırılgan Taban Sınıf — Fragile Base Class** sorunu). Örneğin \`Effective Java\` (Item 18)'da gösterildiği gibi, \`HashSet\`'ten türetilen bir sınıf \`addAll()\` metodunun içeride \`add()\` çağırıp çağırmadığına bağımlı hale gelir. Gerçek bir davranışsal **"is-a"** ilişkisi yoksa **Bileşim (Composition)** kullanarak hedef sınıfı \`private\` alan olarak tutmak ve çağrıları ona yönlendirmek (forwarding) çok daha güvenlidir.

### 5 SOLID Prensibi
1. **S — Single Responsibility (SRP):** Bir sınıfın değişmesi için yalnızca **tek bir neden (tek bir aktör/sorumluluk)** olmalıdır.
2. **O — Open/Closed (OCP):** Yazılım varlıkları genişletmeye açık, mevcut kaynak kodunun değiştirilmesine kapalı olmalıdır.
3. **L — Liskov Substitution (LSP):** $S$, $T$'nin alt tipi ise programdaki $T$ nesneleri davranışsal doğruluk bozulmadan $S$ nesneleriyle değiştirilebilmelidir (alt sınıf önkoşulları güçlendiremez, sonkoşulları zayıflatamaz).
4. **I — Interface Segregation (ISP):** İstemciler kullanmadıkları metotları içeren şişkin arayüzleri uygulamaya zorlanmamalıdır.
5. **D — Dependency Inversion (DIP):** Üst seviye iş mantığı sınıfları alt seviye somut sınıflara değil, her ikisi de **soyutlamalara (arayüzlere)** bağımlı olmalıdır.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: SRP ve OCP İhlali $\to$ Strateji Arayüzü ile Düzeltme
**Kötü Tasarım (SRP + OCP İhlali):**
\`\`\`java
class OdemeIsleyici {
    public void ode(String tip, double tutar) {
        if (tip.equals("KART")) {
            System.out.println("Kart ile cekildi: " + tutar);
        } else if (tip.equals("HAVALE")) {
            System.out.println("Havale yapildi: " + tutar);
        }
        // Yeni her yontemde bu sinifi degistirmek gerekir (OCP ihlali)
        // Veritabani kaydi da buraya yazilirsa SRP ihlali olusur
    }
}
\`\`\`
**Temiz Tasarım (OCP & SRP Uyumlu):**
\`\`\`java
interface OdemeYontemi {
    void ode(double tutar);
}

class KartOdemesi implements OdemeYontemi {
    public void ode(double tutar) { System.out.println("Kart: " + tutar); }
}

class OdemeServisi {
    public void isle(OdemeYontemi yontem, double tutar) {
        yontem.ode(tutar); // Yeni yontemler icin bu kod HIC degismez
    }
}
\`\`\`

### Örnek 2: LSP İhlali — Klasik Dikdörtgen / Kare Tuzağı
Matematikte her kare bir dikdörtgendir; ancak OOP'de \`Dikdortgen\` değiştirilebilir (mutable) ise \`Kare extends Dikdortgen\` **LSP'yi ihlal eder**:
\`\`\`java
// LSP IHLALI:
class Dikdortgen {
    protected int genislik, yukseklik;
    public void setGenislik(int g) { this.genislik = g; }
    public void setYukseklik(int y) { this.yukseklik = y; }
    public int alan() { return genislik * yukseklik; }
}

class Kare extends Dikdortgen {
    @Override public void setGenislik(int g) { this.genislik = this.yukseklik = g; }
    @Override public void setYukseklik(int y) { this.genislik = this.yukseklik = y; }
}

// Test metodu d.setGenislik(5); d.setYukseklik(4); dediginde
// Dikdortgen sozlesmesi alan() == 20 beklerken Kare 16 dondurur!
\`\`\`
**LSP Çözümü:** İkisi de ortak bir \`Sekil\` arayüzünü (\`int alan()\`) bağımsız olarak uygular; \`Kare\` ile \`Dikdortgen\` arasında kalıtım kurulmaz.

### Örnek 3: ISP ve DIP — Bağımlılık Enjeksiyonu (Constructor Injection)
\`\`\`java
// ISP: Siskin AkilliYazici yerine ayrilmis roller
interface Yazdirabilir { void yazdir(String belge); }
interface Tarayabilir { void tara(String belge); }

class EkonomikYazici implements Yazdirabilir {
    public void yazdir(String belge) { System.out.println("Baski: " + belge); }
}

// DIP: BildirimServisi somut MySQL/SMTP sinifini kendi 'new'lemez
interface MesajKanali { void gonder(String mesaj); }

class EpostaKanali implements MesajKanali {
    public void gonder(String mesaj) { System.out.println("Mail: " + mesaj); }
}

class SiparisServisi {
    private final MesajKanali kanal; // Soyutlamaya bagimlilik

    public SiparisServisi(MesajKanali kanal) {
        this.kanal = kanal; // Disaridan enjekte edilir
    }

    public void tamamla(String siparisNo) {
        kanal.gonder("Siparis onaylandi: " + siparisNo);
    }
}
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

| Tasarım Kavramı | Kalıtım (\`extends\`) | Bileşim (Composition) | Arayüz (\`implements\`) |
| :--- | :--- | :--- | :--- |
| İlişki Türü | \`is-a\` (Katı hiyerarşi) | \`has-a\` (Esnek parça) | \`can-do\` (Yetkinlik sözleşmesi) |
| Bağlılık Seviyesi | Yüksek (kırılgan taban) | Düşük (sarmalama) | Çok Düşük (sadece imza) |
| Çalışma Zamanı Değişimi | Mümkün değil | Mümkün (\`setter\` / DI ile) | Çoklu arayüz uygulanabilir |
| Örnek Kullanım | \`ArrayList extends AbstractList\` | \`SiparisServisi -> MesajKanali\` | \`Comparable<T>\`, \`AutoCloseable\` |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Kritik Notlar:**
> 1. **Override vs Overload:** Alt sınıfta parametre tipini değiştirirseniz (ör. \`equals(Ogrenci o)\` yerine \`equals(Object o)\` yazmamak) metot geçersiz kılınmaz, yalnızca aşırı yüklenir ve \`vtable\` üzerinden polimorfizm çalışmaz! Daima \`@Override\` notasyonu kullanın.
> 2. **Constructor İçinde Sanal Metot Çağırmak:** Üst sınıf yapıcısı (constructor) içinden override edilmiş bir metot çağrılırsa, alt sınıfın alanları henüz ilklendirilmeden (\`0\` / \`null\`) metot çalışır ve gizli hatalar üretir.
> 3. **SRP Yanılgısı:** SRP "her sınıfta yalnızca tek bir metot olmalıdır" demek değildir; aynı iş sorumluluğu etrafındaki metotlar aynı sınıfta toplanır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Bir üst sınıf referansı \`Ust x = new Alt();\` üzerinden çağrılan \`static\` bir metot neden \`Alt\` sınıfındakini değil \`Ust\` sınıfındakini çalıştırır?
2. Bir \`Kus\` sınıfında \`uc()\` metodu varken \`Penguen extends Kus\` yapıp \`uc()\` içinde \`UnsupportedOperationException\` fırlatmak hangi SOLID ilkesini doğrudan ihlal eder?
3. Birim test (Unit Test) yazarken gerçek veritabanına bağlanmadan sahte (Mock) nesne verebilmemizi hangi iki SOLID ilkesi doğrudan sağlar?

**Kısa Cevap Anahtarı:**
1. \`static\` metotlar nesneye değil sınıfa aittir; \`vtable\` üzerinden dinamik bağlanmaz, derleme zamanında referans tipine (\`Ust\`) bağlanır (Method Hiding).
2. **Liskov Substitution Principle (LSP)** ihlalidir (alt sınıf üst sınıfın beklenen sözleşmesini bozup istisna fırlatamaz).
3. **Dependency Inversion (DIP)** ve arayüz ayrımı (**ISP**) sayesinde testte sahte arayüz uygulaması enjekte edilebilir.`,
  },
  {
    id: "bil225-t2",
    courseId: "bil225",
    order: 2,
    title: "Jenerikler (Generics), Koleksiyonlar ve İstisna Yönetimi",
    summary:
      "Tip silme (type erasure), PECS kuralı, equals/hashCode sözleşmesi, ArrayList/LinkedList/HashMap/TreeMap karmaşıklıkları ve try-with-resources.",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["Generics", "PECS", "Collections", "hashCode", "Exceptions", "Java"],
    sources: [
      {
        id: "s-225-3",
        title: "Effective Java (Items 11, 26, 31)",
        author: "Joshua Bloch",
        category: "ders-kitabi",
      },
      {
        id: "s-225-2b",
        title: "OMÜ BİL225 Java Koleksiyonlar ve İstisnalar",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\text{PECS: Producer } \Rightarrow \texttt{? extends T}, \qquad \text{Consumer } \Rightarrow \texttt{? super T}`,
      String.raw`a.\texttt{equals}(b) = \text{true} \implies a.\texttt{hashCode}() == b.\texttt{hashCode}()`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Java 5 öncesinde koleksiyonlar her şeyi \`Object\` olarak tutuyordu; bir \`List\` içine yanlışlıkla \`Integer\` yerine \`String\` atıldığında hata derlemede değil, aylar sonra üretim ortamında \`ClassCastException\` ile sistemi çökertiyordu. **Jenerikler (Generics)** tip güvenliğini çalışma zamanından **derleme zamanına** çekerek bu sınıf hataları daha kod yazılırken yakalar.

Aynı şekilde seçilen koleksiyon yapısının (\`ArrayList\` vs \`HashMap\` vs \`TreeMap\`) altındaki veri yapısını ve \`equals/hashCode\` sözleşmesini bilmemek $O(1)$ beklenen sistemin $O(n)$'e veya sessiz veri kayıplarına düşmesine neden olur. Son olarak, dosya veya veritabanı bağlantısı gibi sistem kaynaklarının hata anında bile sızdırılmadan kapatılması için yapısal **istisna yönetimi** zorunludur.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Type Erasure (Tip Silme) ve Invariance (Değişmezlik)
Java derleyicisi geriye dönük uyumluluk için jenerik tip parametrelerini bayt koduna üretirken siler (**Type Erasure**): sınırsız \`<T>\` ifadeleri \`Object\`'e, \`<T extends Number>\` ise \`Number\`'a dönüşür ve gerekli tip dönüşümleri (cast) derleyici tarafından gizlice eklenir. Bu nedenle çalışma zamanında \`new T()\` veya \`new T[10]\` yazılamaz.

Diziler *covariant*tır (\`Integer[]\`, \`Number[]\`'in alt tipidir); ancak **Jenerikler invarianttır (değişmez)**: \`Integer\`, \`Number\`'ın alt tipi olsa bile \`List<Integer>\`, \`List<Number>\`'ın alt tipi **değildir** (çünkü \`List<Number>\` referansıyla listeye \`Double\` eklenebilirdi). Bu esnekliği güvenli biçimde sağlamak için sınırlı joker karakterler (**Wildcards**) ve **PECS** kuralı kullanılır:
- **Producer Extends:** Veri **okuduğunuz** (üretici) parametrelerde \`? extends T\` kullanın.
- **Consumer Super:** İçine veri **yazdığınız** (tüketici) parametrelerde \`? super T\` kullanın.

### \`equals()\` ve \`hashCode()\` Sözleşmesi
\`HashMap\` ve \`HashSet\` gibi yapılar önce \`hashCode()\` ile nesnenin düşeceği kovayı (bucket) bulur, sonra o kovadaki elemanlarla \`equals()\` kontrolü yapar (Java 8+'da bir kovada $8$'den fazla eleman birikirse ve kapasite $\ge 64$ ise bağlı liste Red-Black ağacına dönüşür — *treeification*). Sözleşme gereği:
1. \`a.equals(b) == true\` ise **kesinlikle** \`a.hashCode() == b.hashCode()\` olmalıdır.
2. Tersinin doğru olması şart değildir (farklı nesneler aynı hash kodunu üretebilir — hash çakışması).
3. \`equals\` yansımalı, simetrik, geçişli ve tutarlı olmalıdır; \`null\` için daima \`false\` dönmelidir.

### İstisna Hiyerarşisi ve \`try-with-resources\`
\`Throwable\` iki kola ayrılır: \`Error\` (JVM çökmesi — yakalanmamalı) ve \`Exception\`. \`RuntimeException\` altındaki sınıflar **Unchecked** (programcı hatası: \`NullPointerException\`), diğer \`Exception\` alt sınıfları ise **Checked** (derleyicinin \`try-catch\` veya \`throws\` zorunlu kıldığı dış ortam hatası: \`IOException\`) istisnalardır. \`AutoCloseable\` uygulayan kaynaklar \`try (Kaynak k = ...)\` bloğunda açıldığında JVM çıkarken ters sırada \`close()\` metodunu otomatik çağırır.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1: PECS Kuralı ile Güvenli Jenerik Kopyalama
\`\`\`java
import java.util.*;

public class PecsOrnegi {
    // src'den T veya T'nin alt tipini OKURUZ (Producer -> extends)
    // dest'e T veya T'nin ust tipini YAZARIZ (Consumer -> super)
    public static <T> void kopyala(List<? super T> dest, List<? extends T> src) {
        for (T eleman : src) {
            dest.add(eleman);
        }
    }

    public static void main(String[] args) {
        List<Integer> tamsayilar = List.of(1, 2, 3);
        List<Number> sayilar = new ArrayList<>();
        List<Object> nesneler = new ArrayList<>();

        kopyala(sayilar, tamsayilar);  // T=Integer veya T=Number: Gecerli!
        kopyala(nesneler, tamsayilar); // T=Integer: Object super Integer -> Gecerli!
        // sayilar.add(...) okunabilir ama List<? extends Number>'a null disinda eleman EKLENEMEZ!
    }
}
\`\`\`

### Örnek 2: \`hashCode()\` Unutulduğunda \`HashMap\` Neden \`null\` Döndürür?
\`\`\`java
class Ogrenci {
    private final int id;
    public Ogrenci(int id) { this.id = id; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Ogrenci other)) return false;
        return this.id == other.id;
    }

    // Eger hashCode() yazilmazsa Object.hashCode() bellek adresine gore farkli sayi uretir!
    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}
\`\`\`
**İzleme:** \`map.put(new Ogrenci(101), "Ali")\` işleminde \`hashCode()\` geçersiz kılınmasaydı, ilk nesne örneğin kova #4'e yazılırdı. Ardından \`map.get(new Ogrenci(101))\` çağrıldığında yeni nesnenin varsayılan \`hashCode()\`'u kova #11'i işaret eder; \`HashMap\` kova #11'i boş görüp **\`equals()\` metodunu çağırmaya bile tenezzül etmeden** \`null\` döner!

### Örnek 3: \`try-with-resources\` ve İstisna Bastırma (Suppressed Exceptions)
Eski \`try-finally\` yapısında \`try\` bloğu bir \`IOException\` fırlatır ve \`finally\` bloğundaki \`close()\` da başka bir hata fırlatırsa asıl hata tamamen kaybolurdu. \`try-with-resources\` asıl hatayı korur ve \`close()\` hatasını \`getSuppressed()\` dizisine ekler:
\`\`\`java
try (BufferedReader br = new BufferedReader(new FileReader("veri.txt"))) {
    System.out.println(br.readLine());
} catch (IOException e) {
    System.err.println("Ana hata: " + e.getMessage());
    for (Throwable t : e.getSuppressed()) {
        System.err.println("Kapatma sirasinda bastirilan: " + t.getMessage());
    }
}
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

| Koleksiyon Sınıfı | İç Veri Yapısı | Ekleme | Arama / Erişim | Sıralama Garantisi | \`null\` İzni |
| :--- | :--- | :--- | :--- | :--- | :--- |
| \`ArrayList\` | Dinamik Dizi | Sona $O(1)$ amortize | İndeks $O(1)$, Değer $O(n)$ | Ekleme sırası | Evet |
| \`LinkedList\` | Çiftli Bağlı Liste | Baş/Son $O(1)$ | İndeks $O(n)$ | Ekleme sırası | Evet |
| \`HashMap\` | Hash + Kova/RB-Tree | Ort. $O(1)$ | Ort. $O(1)$ | Yok (sırasız) | 1 \`null\` anahtar |
| \`LinkedHashMap\` | Hash + Çiftli Liste | Ort. $O(1)$ | Ort. $O(1)$ | Ekleme veya Erişim (LRU) | 1 \`null\` anahtar |
| \`TreeMap\` | Red-Black Ağacı | $O(\log n)$ | $O(\log n)$ | Doğal / \`Comparator\` | Hayır (\`NullPointerException\`) |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Kritik Hatalar:**
> 1. **Mutable Anahtar Tuzağı:** \`HashMap\` veya \`HashSet\` içine eklenen bir anahtar nesnenin \`hashCode()\` hesabına giren bir alanı sonradan değiştirilirse nesne eski kovada kalır, yeni aramada bulunamaz ve bellek sızıntısı (ghost entry) oluşur. Anahtarlar daima **immutable (değişmez)** olmalıdır.
> 2. **İstisnayı Yutmak:** \`catch (Exception e) {}\` yazmak hatayı sessizce gizleyerek sistemin tutarsız veriyle devam etmesine yol açar.
> 3. **Döngü İçi Koleksiyon Silme:** \`for-each\` döngüsü içinde \`list.remove(x)\` çağırmak \`ConcurrentModificationException\` fırlatır; bunun yerine \`Iterator.remove()\` veya \`list.removeIf(...)\` kullanın.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. \`List<? extends Number> liste = new ArrayList<Integer>();\` tanımı geçerliyken neden \`liste.add(10);\` satırı derleme hatası verir?
2. Bir sınıfta \`equals()\` sabit olarak \`true\`, \`hashCode()\` ise sabit olarak \`42\` döndürürse sözleşme bozulur mu ve performansa etkisi ne olur?
3. \`try\` bloğunda \`return 1;\` ve \`finally\` bloğunda \`return 2;\` varsa metot hangi değeri döndürür ve bu neden kötü bir pratiktir?

**Kısa Cevap Anahtarı:**
1. Derleyici \`liste\`'nin çalışma zamanında \`List<Double>\` mı yoksa \`List<Integer>\` mı olduğunu bilemez; tip güvenliğini korumak için \`null\` dışında hiçbir eklemeye izin vermez.
2. Sözleşme teknik olarak bozulmaz (tüm eşit nesnelerin hash'i $42$'dir); ancak tüm nesneler aynı kovaya yığılacağı için \`HashMap\` araması $O(1)$'den **$O(n)$**'e düşer.
3. \`2\` döndürür; \`finally\` bloğu \`try\` içindeki dönüş değerini ve hatta fırlatılan istisnaları bile bastırıp ezer.`,
  },
];
