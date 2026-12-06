import type { Topic } from "@/types/curriculum";

const md = (strings: TemplateStringsArray, ...values: unknown[]) =>
  String.raw(strings, ...values).replace(/\\`/g, "`");

export const BIL103_TOPICS: Topic[] = [
  {
    id: "bil103-t1",
    courseId: "bil103",
    order: 1,
    title: "Ruby Temelleri: Nesne Modeli, Veri Tipleri, Doğruluk (Truthiness), Kontrol Yapıları ve Metotlar",
    summary:
      "Her şey nesnedir yaklaşımı, dinamik tipleme, Integer/Float/String/Symbol/nil, Ruby truthiness kuralı, if/unless/case..when, döngüler, metotlarda örtük return ve ! / ? gelenekleri.",
    estimatedMinutes: 50,
    difficulty: "kolay",
    tags: ["Ruby", "Nesne Modeli", "Symbol", "Truthiness", "Metotlar"],
    sources: [
      {
        id: "s-103-1",
        title: "Programming Ruby 3.3 (5th Ed. — Pickaxe)",
        author: "Noel Rappin & Dave Thomas",
        category: "ders-kitabi",
      },
      {
        id: "s-103-2",
        title: "OMÜ BİL103 Ruby Temelleri Ders Föyü",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\text{Falsy}_{\text{Ruby}} = \{ \text{false}, \text{nil} \}`,
      String.raw`\forall x \notin \{ \text{false}, \text{nil} \} \implies \text{Truthy}(x) = \text{true}`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Programlamaya yeni başlayan bir mühendislik öğrencisinin önündeki en büyük ilk engel, problemin algoritmik mantığını kurmak yerine makineye özgü sözdizimi kalıplarıyla boğuşmaktır. Yukihiro "Matz" Matsumoto Ruby dilini tasarlarken **"En Az Şaşırtma İlkesi" (Principle of Least Surprise)** ve **insan odaklı okunabilirlik** fikrinden yola çıkmıştır: Kod önce bilgisayara değil, başka bir insana niyetini açıkça anlatabilmelidir.

Bir marangoz atölyesi düşünün: Bazı dillerde bir tahtanın uzunluğunu ölçmek için ayrı bir cetvel fonksiyonuna (\`len(x)\`), sayının mutlak değerini almak için başka bir kütüphane çağrısına (\`abs(x)\`) gidersiniz; çünkü sayılar veya metinler edilgen birer veri yığınıdır. Ruby'de ise **her şey bir nesnedir (everything is an object)**: \`-42\` sayısının kendisine \`-42.abs\` diyebilirsiniz, \`5\` sayısına \`5.times\` diyerek döngü başlatabilirsiniz, hatta \`nil\` bile \`NilClass\` sınıfından doğmuş canlı bir nesnedir (\`nil.nil?\` -> \`true\`). Bu bütüncül nesne modeli sayesinde birinci sınıfta algoritma düşüncesini temiz, tutarlı ve gereksiz kalıp kod (boilerplate) olmadan öğrenirsiniz.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Dinamik Tipleme ve Temel Ruby Nesneleri
Ruby **dinamik tipli (dynamically typed)** ve **güçlü tipli (strongly typed)** bir dildir. Değişkenler tür taşımaz; değişkenler yalnızca bellekteki nesnelere bağlanan birer **referans (etiket)** gibidir. Tür bilgisi nesnenin kendisindedir (\`"merhaba".class\` -> \`String\`). Aynı zamanda Ruby otomatik tür dönüşümü konusunda katıdır: \`"3" + 2\` ifadesi JavaScript'teki gibi \`"32"\` üretmez, \`TypeError\` fırlatır.

- **\`Integer\` ve \`Float\`:** Ruby 2.4+ sürümlerinden itibaren tüm tam sayılar tek bir \`Integer\` sınıfındadır ve taşma (overflow) yaşamadan keyfi büyüklükteki sayıları hesaplar (\`2 ** 200\` hatasız çalışır). İki \`Integer\` bölündüğünde **tam sayı bölmesi** uygulanır: \`7 / 2\` sonucu \`3\`'tür; ondalıklı sonuç için en az bir taraf \`Float\` olmalıdır (\`7.0 / 2\` -> \`3.5\` veya \`7.fdiv(2)\`).
- **\`String\`:** Çift tırnak (\`"..."\`) içinde **string interpolasyonu** (\`#{ifade}\`) ve kaçış dizileri (\`\n\`, \`\t\`) yorumlanır; tek tırnak (\`'...' \`) ise metni ham haliyle saklar.
- **\`Symbol\` (\`:ad\`):** İki nokta ile başlayan değişmez (immutable) tanımlayıcılardır. Bellekte aynı isme sahip her \`"omu"\` literal string'i yeni bir nesne tahsis edebilirken, \`:omu\` sembolü program boyunca **tek bir sabit nesne** (aynı \`object_id\`) olarak tutulur; Hash anahtarlarında ve durum etiketlerinde çok hızlı eşitlik kontrolü sağlar.
- **\`nil\`:** "Değer yok / tanımsız sonuç" anlamındaki özel nesnedir. C'deki \`NULL\` işaretçisinden farklı olarak bellek çökmesine yol açmaz; üzerine metot çağrılabilir (\`nil.to_s\` -> \`""\`).

### Ruby Doğruluk Kuralı (Truthiness)
C veya Python bilenlerin Ruby'de en çok şaşırdığı kural koşul değerlendirmesidir. Ruby'de bir ifadenin \`if\` / \`while\` içinde doğru sayılması için küme kuralı son derece basittir:

$$\text{Falsy}_{\text{Ruby}} = \{ \text{false}, \text{nil} \}$$

Bunun dışındaki **her nesne**—\`0\`, \`0.0\`, boş string \`""\`, boş dizi \`[]\`, boş hash \`{}\` dahil olmak üzere—mantıksal bağlamda **truthy (doğru)** kabul edilir!

### Kontrol Yapıları ve Döngüler
Ruby blok sonlarını süslü parantez \`{}\` veya girinti ile değil, **\`end\`** anahtar kelimesiyle kapatır:
- \`if ... elsif ... else ... end\` (dikkat: \`else if\` veya \`elif\` değil, **\`elsif\`**).
- \`unless koşul ... end\`: \`if !(koşul)\` ifadesinin okunabilir eşdeğeridir; yalnızca koşul **falsy** iken çalışır. Kısa tek satırlık koruma ifadelerinde \`return nil if x < 0\` veya \`puts "Hata" unless gecerli?\` (statement modifier) çok yaygındır.
- \`case hedef when şablon ... end\`: \`break\` gerektirmez, düşme (fall-through) yapmaz. Arka planda \`===\` (case equality) operatörünü kullandığı için \`when 90..100\` gibi aralıkları ve sınıfları doğrudan eşleştirir.
- **Döngüler:** \`while\` ve \`until\` klasik koşul döngüleridir; Ruby tarzı sayma işlemleri için ise \`n.times\`, \`a.upto(b)\` ve \`a.downto(b)\` metotları tercih edilir.

### Metotlar, Örtük Dönüş ve İsimlendirme Gelenekleri
\`def ad(parametre = varsayilan) ... end\` yapısıyla tanımlanır. Bir metotta açıkça \`return\` yazılmazsa, **yürütülen son ifadenin değeri otomatik olarak döndürülür (implicit return)**.
- **\`?\` (Predicate) Geleneği:** Doğruluk değeri (\`true\`/\`false\`) döndüren metotların sonuna soru işareti konur (\`even?\`, \`empty?\`, \`nil?\`).
- **\`!\` (Bang) Geleneği:** Aynı metodu alıcı nesneyi yerinde değiştirerek (**in-place mutation**) yapan veya başarısızlıkta hata fırlatan tehlikeli sürümünün sonuna ünlem konur (\`upcase\` yeni kopya döndürürken, \`upcase!\` orijinal string'i değiştirir).

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): Truthiness ve Aralıklı \`case..when\` ile Harf Notu Hesaplama
Aşağıdaki Ruby metodunu \`harf_notu(0)\` ve \`harf_notu(87)\` çağrıları için adım adım izleyelim:

\`\`\`ruby
def harf_notu(puan)
  return "Gecersiz" unless puan.is_a?(Numeric) && (0..100).include?(puan)

  case puan
  when 90..100 then "AA"
  when 80...90 then "BA"
  when 70...80 then "BB"
  when 60...70 then "CB"
  when 50...60 then "CC"
  else "FF"
  end
end

skor = 0
puts "Baslangic durumu: #{skor ? 'Tanimli (Truthy)' : 'Yok'}"
puts "Not: #{harf_notu(skor)} / #{harf_notu(87)}"
\`\`\`

**Adım adım izleme:**
1. \`skor = 0\` tanımlandığında, \`skor ? ... : ...\` üçlü koşulu \`0\`'ı değerlendirir. Ruby'de \`0\` ne \`false\` ne de \`nil\` olduğu için **truthy**'dir; ilk satır \`"Baslangic durumu: Tanimli (Truthy)"\` basar.
2. \`harf_notu(0)\` çağrısında \`(0..100).include?(0)\` doğru olduğundan koruma satırı atlanır. \`case\` son ifadeyi (**örtük return**) döndürür ve \`"FF"\` üretir.
3. \`harf_notu(87)\` için dikkat: \`80...90\` üç noktalı aralıktır ($[80, 90)$ yarı açık aralığı, \`90\` hariç); \`87\` bu aralığa düştüğünden \`"BA"\` döner.

### Örnek 2 (Tablo ve Nesne Kimliği İzleme): \`String\` vs \`Symbol\` ve Eşitlik Operatörleri
Aşağıdaki ifadelerin dönüş değerlerini bellek kimliği (\`object_id\`) ve tür açısından izleyelim:

| İfade | Sonuç | Neden / İç Mekanizma |
| :--- | :--- | :--- |
| \`"omu" == "omu"\` | \`true\` | \`==\` içerik (değer) eşitliğine bakar |
| \`"omu".equal?("omu")\` | \`false\` | İki ayrı String nesnesi, farklı \`object_id\` adresleri |
| \`:omu.equal?(:omu)\` | \`true\` | Aynı sembol bellekte daima **tek** nesneyi paylaşır |
| \`5 == 5.0\` | \`true\` | \`==\` sayısal değer eşitliğinde esnektir |
| \`5.eql?(5.0)\` | \`false\` | \`eql?\` hem değerin hem sınıfın (\`Integer\` vs \`Float\`) aynı olmasını ister |
| \`"bil".object_id == :bil.object_id\` | \`false\` | String ve Symbol farklı sınıflardır, asla eşit değildir (\`"bil" == :bil\` da \`false\`) |

### Örnek 3 (İleri / Sınav Tipi): Referansın Değerle Aktarımı ve Yerinde Değişiklik (\`!\` vs Yeniden Atama)
Ruby'de bir metoda nesne gönderdiğinizde metot, aynı nesneyi gösteren referansın bir kopyasını alır. Aşağıdaki kodun çıktısını dikkatle inceleyelim:

\`\`\`ruby
def yeniden_bagla(metin)
  metin = metin + " 2025"  # Yeni bir String olusturur ve yalnizca yerel etiketi baglar
  metin.upcase
end

def yerinde_degistir(metin)
  metin << " - OMU"        # Ayni bellek nesnesini yerinde (in-place) degistirir
  metin.upcase!            # Orijinal nesneyi buyuk harfe cevirir (degismezse nil!)
end

a = +"Algoritma"
sonuc1 = yeniden_bagla(a)
puts "1 -> a: #{a}, sonuc1: #{sonuc1}"

b = +"Algoritma"
sonuc2 = yerinde_degistir(b)
puts "2 -> b: #{b}, sonuc2: #{sonuc2}"
\`\`\`

**Çözüm:**
- \`yeniden_bagla(a)\` içinde \`metin = metin + " 2025"\` yeni bir \`String\` nesnesi üretip yalnızca yerel \`metin\` değişkenini ona yönlendirir; \`a\` değişmeden \`"Algoritma"\` kalır, \`sonuc1\` ise \`"ALGORITMA 2025"\` olur.
- \`yerinde_degistir(b)\` içinde \`<<\` ve \`upcase!\` doğrudan \`b\`'nin işaret ettiği nesneyi değiştirir. \`upcase!\` değişiklik yaptığı için güncellenmiş nesneyi döndürür; dolayısıyla hem \`b\` hem \`sonuc2\` \`"ALGORITMA - OMU"\` olur.

### Örnek 4 (Algoritma Uygulaması): Doğrulama ve Örtük Dönüş ile Asal Kontrolü
Ruby'de temiz bir asal sayı kontrolü ve ilk $N$ asal toplamı:

\`\`\`ruby
def asal?(n)
  return false if n < 2
  return true if n == 2
  return false if n.even?

  sinir = Integer.sqrt(n)
  3.step(sinir, 2) do |bolen|
    return false if (n % bolen).zero?
  end
  true
end

toplam = 0
2.upto(20) { |sayi| toplam += sayi if asal?(sayi) }
puts "20'ye kadar asallarin toplami: #{toplam}" # 2+3+5+7+11+13+17+19 = 77
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

### \`puts\`, \`print\` ve \`p\` Çıktı Metotları ile Aralık Operatörleri

| Yapı / Metot | Davranışı | Dönüş Değeri | Ne Zaman Kullanılır? |
| :--- | :--- | :--- | :--- |
| \`puts x\` | \`x.to_s\` yazar, sonuna yeni satır (\`\n\`) ekler; \`nil\` için boş satır basar | \`nil\` | Kullanıcıya okunaklı satır çıktısı verirken |
| \`print x\` | \`x.to_s\` yazar, yeni satır eklemez | \`nil\` | Aynı satırda ilerleyen istem ve çıktılarda |
| \`p x\` | \`x.inspect\` yazar, yeni satır ekler (\`"abc"\` tırnaklarıyla, \`nil\` açıkça \`nil\` görünür) | **\`x\` nesnesinin kendisi** | Hata ayıklama (debug) ve tip farkını görmede |
| \`1..5\` | İki noktalı kapalı aralık: \`1, 2, 3, 4, 5\` | \`Range\` | Bitiş dahil tüm aralık ve \`case\` eşleştirmelerinde |
| \`1...5\` | Üç noktalı yarı açık aralık: \`1, 2, 3, 4\` (5 hariç) | \`Range\` | Dizi indekslerinde (\`0...dizi.length\`) |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: \`0\` veya \`""\` Değerini Falsy Sanmak.** C veya Python alışkanlığıyla \`if kalan\` ya da \`while sayac\` yazdığınızda \`kalan == 0\` iken döngü durmaz ve \`if\` bloğu çalışmaya devam eder! Ruby'de sıfır kontrolü için mutlaka \`kalan.zero?\` veya \`kalan > 0\`, boş metin kontrolü için \`metin.empty?\` kullanın.

> **Hata 2: Bang (\`!\`) Metotlarının \`nil\` Döndürebilmesini Unutmak.** \`"ABC".upcase!\` çağrısı string üzerinde hiç değişiklik yapmadığı için \`"ABC"\` değil **\`nil\`** döndürür! Bu nedenle \`ad = girdi.strip.upcase!\` yazmak, girdi zaten büyük harfse \`ad\` değişkenini sessizce \`nil\` yapabilir. Zincirleme işlemlerde ünlemsiz (\`upcase\`) sürümleri tercih edin.

> **Sınav İpucu:** \`puts\` dönüş değeri \`nil\` iken \`p\` metodu aldığı argümanı döndürür; ayrıca \`case x\` yapısında \`elsif\` değil \`when\`, normal koşullarda \`else if\` değil \`elsif\` yazılır (\`else if\` Ruby'de iç içe ikinci bir \`end\` beklediği için sözdizimi hatası üretir).

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Aşağıdaki Ruby kodunun ekrana yazacağı çıktı nedir?
   \`x = 0; y = ""; puts(x && y ? "Evet" : "Hayir")\`
2. \`"ruby".upcase!\` ile \`"RUBY".upcase!\` ifadelerinin dönüş değerleri neden farklıdır?
3. Ruby'de \`7 / 2\` ile \`7 / 2.0\` ifadelerinin sonuçları ve sınıfları nedir? \`(1..4).to_a\` ile \`(1...4).to_a\` dizilerini yazınız.

**Kısa Cevap Anahtarı:**
1. Ekrana **\`Evet\`** yazar; çünkü Ruby'de hem \`0\` hem \`""\` truthy'dir, dolayısıyla \`x && y\` ifadesi \`""\` döner ve üçlü koşul \`"Evet"\` dalını seçer.
2. \`"ruby".upcase!\` değişiklik yaptığı için \`"RUBY"\` döndürür; \`"RUBY".upcase!\` ise zaten büyük harf olduğundan değişiklik yapmaz ve \`nil\` döndürür.
3. \`7 / 2\` -> \`3\` (\`Integer\`), \`7 / 2.0\` -> \`3.5\` (\`Float\`). \`(1..4).to_a\` = \`[1, 2, 3, 4]\`, \`(1...4).to_a\` = \`[1, 2, 3]\`.`,
  },
  {
    id: "bil103-t2",
    courseId: "bil103",
    order: 2,
    title: "Ruby Koleksiyonları (Array, Hash), Bloklar (Blocks) ve Enumerable Yineleyicileri",
    summary:
      "Array indeksleme ve dilimleme, kopyalama (aliasing) tuzağı, Hash ve Symbol anahtarları, Hash.new(0), do..end vs { } önceliği, yield mekanizması ve each/map/select/reduce veri hatları.",
    estimatedMinutes: 50,
    difficulty: "orta",
    tags: ["Ruby", "Array", "Hash", "Blocks", "Enumerable", "yield"],
    sources: [
      {
        id: "s-103-3",
        title: "The Well-Grounded Rubyist (3rd Ed., Ch. 9–10)",
        author: "David A. Black & Joseph Leo III",
        category: "ders-kitabi",
      },
      {
        id: "s-103-4",
        title: "OMÜ BİL103 Koleksiyonlar ve Bloklar Ders Notu",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`\text{arr}[-k] \equiv \text{arr}[n - k], \quad 1 \le k \le n`,
      String.raw`\text{reduce}(acc_0): \quad acc_{i} = f(acc_{i-1}, x_i)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Tek bir öğrencinin notunu tutmak için bir değişken yeterlidir; ancak bir fakültedeki 1.200 öğrencinin notlarını, ders kodlarına göre devamsızlık kayıtlarını ve harf dağılımlarını tekil değişkenlerle yönetemezsiniz. Veriyi bellekte düzenlemenin iki temel yolu vardır: sıraya bağlı listeler (**\`Array\`**) ve anahtar-değer sözlükleri (**\`Hash\`**).

Daha da önemlisi, klasik dillerde bir dizi üzerinde gezinirken sürekli \`for (int i = 0; i < n; i++)\` yazmak, sınır taşması (*off-by-one*) hatalarına kapı açar ve okuyucuya kodun "ne yapmak istediğini" değil "sayacı nasıl artırdığını" anlatır. Ruby bu karmaşayı **bloklar (blocks)** ve **\`Enumerable\` modülü** ile tersine çevirir: Döngü mekanizmasını koleksiyonun içine gizler, size yalnızca *"her elemanla ne yapılacağını"* belirten anonim bir kod parçacığı (blok) yazmayı bırakır. Bu **bildirimsel (declarative)** düşünme biçimi, modern veri işleme hatlarının ve fonksiyonel programlamanın temel taşıdır.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### \`Array\`: Dinamik Diziler, Negatif İndeks ve Aliasing
Ruby dizileri heterojen (farklı türde nesneleri aynı anda tutabilen) ve dinamik boyutlu koleksiyonlardır.
- **Negatif İndeksleme:** $n$ elemanlı bir dizide \`arr[-1]\` son elemanı, \`arr[-k]\` ise sondan $k$. elemanı ($\text{arr}[n - k]$) döndürür. Sınır dışı okuma hata vermez, \`nil\` döner.
- **Dilimleme (Slicing):** \`arr[1..3]\` 1'den 3'e kadar (dahil) alt dizi döndürür; \`arr[1, 3]\` ise 1. indeksten başlayarak **3 eleman** alır.
- **Aliasing (Takma Ad) Tuzağı:** \`b = a\` ataması diziyi kopyalamaz; yalnızca \`a\` ve \`b\` etiketlerini RAM'deki **aynı \`Array\` nesnesine** bağlar. \`b.push(99)\` yazdığınızda \`a\` da değişir. Bağımsız kopya için \`b = a.dup\` kullanmalısınız (iç içe dizilerde derin kopyalama gerekir).

### \`Hash\`: Anahtar-Değer Sözlükleri ve Varsayılan Değerler
\`Hash\`, herhangi bir nesneyi anahtar olarak başka bir nesneye eşleyen arama tablosudur (ortalama $O(1)$ erişim). Modern Ruby sözdiziminde anahtar olarak \`Symbol\` kullanmak standarttır:
\`ogr = { ad: "Elif", no: 240105, gano: 3.42 }\` yazımı \`{ :ad => "Elif", ... }\` ile birebir aynıdır ve erişim \`ogr[:ad]\` biçiminde yapılır (**uyarı:** \`ogr["ad"]\` farklı anahtar sayıldığı için \`nil\` döner!).

Frekans sayma problemlerinde eksik anahtar kontrolünü ortadan kaldırmak için **\`Hash.new(0)\`** kullanılır: Var olmayan bir anahtara erişildiğinde \`nil\` yerine \`0\` döndürür. Ancak varsayılan değer olarak **değiştirilebilir bir nesne (\`Hash.new([])\`) asla verilmemelidir**; çünkü tüm anahtarlar aynı tek dizi nesnesini paylaşır! Doğru yöntem bloklu formdur: \`Hash.new { |h, k| h[k] = [] }\`.

### Bloklar (\`do..end\` vs \`{ }\`) ve \`yield\` Mekanizması
Ruby'de blok, bir metot çağrısına eklenen **isimsiz kod gövdesidir**.
1. **Sözdizimi ve Öncelik:** Tek satırlık kısa bloklarda \`{ ... }\`, çok satırlı bloklarda \`do ... end\` kullanılır. Kritik iç fark **operatör önceliğidir**: \`{ }\` daha yüksek öncelikle en yakın metot çağrısına bağlanırken, \`do ... end\` daha gevşek bağlanır.
2. **\`yield\` Nasıl Çalışır?** Bir metot kendi gövdesinde \`yield(deger)\` gördüğünde yürütmeyi geçici olarak duraklatır, çağırıcıdan gelen bloğu o argümanla çalıştırır, bloğun ürettiği son değeri alır ve metoda kaldığı yerden devam eder. Blok verilip verilmediğini \`block_given?\` ile sınayabilirsiniz.

### \`Enumerable\` Çekirdek Metotları
\`Array\`, \`Hash\` ve \`Range\` sınıfları \`Enumerable\` modülünü içerir. Her metodun **geri dönüş değerini** bilmek sınavların temel konusudur:
- **\`each\`:** Yalnızca yan etki (yazdırma, toplama) için gezer; **her zaman orijinal koleksiyonun kendisini döndürür!** (Bloğun ürettiği değerleri çöpe atar.)
- **\`map\` (eşanlamlısı \`collect\`):** Her elemanı bloğun ürettiği yeni değere dönüştürür ve **aynı uzunlukta yeni bir \`Array\`** döndürür.
- **\`select\` (ve \`filter\`):** Bloğun *truthy* döndürdüğü elemanları seçip yeni bir koleksiyon döndürür; **\`reject\`** ise bunun tam tersini (elenmeyenleri) döndürür.
- **\`reduce\` (eşanlamlısı \`inject\`):** Bir başlangıç biriktiricisi (\`acc\`) ile tüm elemanları tek bir özet değere indirger.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel): \`each\` ile \`map\` Farkı ve Öğrenci Not Hattı
Aşağıdaki Ruby kodunda \`ham_sonuc\` ve \`duzeltilmis\` değerlerini ayrı ayrı izleyelim:

\`\`\`ruby
notlar = [38, 55, 72, 91, 44]

# Yanlis beklenti: each yeni dizi uretmez!
ham_sonuc = notlar.each { |n| n + 5 }

# Dogru donusum: 50 ve ustunu sec, 5'er puan ekle, ortalamayi bul
gecenler = notlar.select { |n| n >= 50 }
duzeltilmis = gecenler.map { |n| [n + 5, 100].min }
toplam = duzeltilmis.reduce(0) { |acc, n| acc + n }

puts "ham_sonuc: #{ham_sonuc.inspect}"
puts "duzeltilmis: #{duzeltilmis.inspect}, toplam: #{toplam}"
\`\`\`

**Adım adım çözüm:**
1. \`notlar.each { |n| n + 5 }\` her eleman için \`n + 5\` hesaplar ama sonucu saklamaz; \`each\` daima alıcıyı döndürdüğü için \`ham_sonuc\` = \`[38, 55, 72, 91, 44]\` olur!
2. \`select\` koşulu sağlayanları alır: \`gecenler\` = \`[55, 72, 91]\`.
3. \`map\` her elemana 5 ekler (100 sınırıyla): \`duzeltilmis\` = \`[60, 77, 96]\`.
4. \`reduce(0)\` adımları: $0+60=60 \to 60+77=137 \to 137+96=233$. Toplam = \`233\`.

### Örnek 2 (Tablo ve Bellek İzleme): \`Hash.new(0)\` ile Kelime Frekansı Analizi
\`cumle = "ruby guzel ruby hizli guzel"\` metnindeki kelimeleri \`Hash.new(0)\` ile sayalım:

\`\`\`ruby
sayac = Hash.new(0)
cumle.split.each do |kelime|
  sayac[kelime] += 1
end
sirali = sayac.sort_by { |kelime, adet| [-adet, kelime] }
\`\`\`

| Adım | Okunan \`kelime\` | \`sayac[kelime]\` (Önce) | \`sayac[kelime] += 1\` Sonrası \`sayac\` Durumu |
| :--- | :--- | :--- | :--- |
| 1 | \`"ruby"\` | \`0\` (varsayılan) | \`{ "ruby" => 1 }\` |
| 2 | \`"guzel"\` | \`0\` (varsayılan) | \`{ "ruby" => 1, "guzel" => 1 }\` |
| 3 | \`"ruby"\` | \`1\` | \`{ "ruby" => 2, "guzel" => 1 }\` |
| 4 | \`"hizli"\` | \`0\` (varsayılan) | \`{ "ruby" => 2, "guzel" => 1, "hizli" => 1 }\` |
| 5 | \`"guzel"\` | \`1\` | \`{ "ruby" => 2, "guzel" => 2, "hizli" => 1 }\` |

\`[-adet, kelime]\` anahtarıyla \`sort_by\` önce adede göre büyükten küçüğe, eşitlikte alfabetik sıraya dizer: \`[["guzel", 2], ["ruby", 2], ["hizli", 1]]\`.

### Örnek 3 (İleri / İç Mekanizma): \`yield\` ile Kendi \`kendi_map\` Metodumuzu Yazmak
\`Enumerable#map\`'in arka planda nasıl çalıştığını kendi yazdığımız metotla görelim:

\`\`\`ruby
def kendi_map(dizi)
  return dizi.dup unless block_given?

  sonuc = []
  dizi.each do |eleman|
    donusen = yield(eleman) # Kontrolu cagiricinin bloguna devret
    sonuc << donusen
  end
  sonuc
end

kareler = kendi_map([2, 4, 6]) { |x| x * x }
puts kareler.inspect # [4, 16, 36]
\`\`\`

### Örnek 4 (Uygulama): \`group_by\` ve \`Hash.new { |h, k| h[k] = [] }\` ile Sınıf Dağılımı
\`\`\`ruby
ogrenciler = [
  { ad: "Can", sube: :A, puan: 85 },
  { ad: "Ece", sube: :B, puan: 92 },
  { ad: "Mert", sube: :A, puan: 74 }
]

gruplar = ogrenciler.group_by { |o| o[:sube] }
ozet = gruplar.transform_values do |liste|
  liste.sum { |o| o[:puan] }.fdiv(liste.size).round(2)
end
puts ozet.inspect # {:A=>79.5, :B=>92.0}
\`\`\`

## 4. Karşılaştırma Tablosu ve Uygulama

### \`Enumerable\` Yineleyicileri Karşılaştırması

| Metot | Bloğun İşlevi | Dönen Sonuç Türü | Orijinal Diziyi Değiştirir mi? |
| :--- | :--- | :--- | :--- |
| \`each\` | Eleman başına yan etki çalıştırır | **Orijinal koleksiyonun kendisi** | Hayır |
| \`map\` | Her elemanı dönüştürür | Aynı uzunlukta yeni \`Array\` | Hayır (\`map!\` değiştirir) |
| \`select\` | Koşul sağlayanları ayırır | Şartı sağlayanlardan yeni \`Array\` / \`Hash\` | Hayır (\`select!\` değiştirir) |
| \`reject\` | Koşul sağlayanları eler | Kalanlardan yeni \`Array\` / \`Hash\` | Hayır |
| \`reduce(x)\` | Akümülatörü günceller | Tek bir özet nesne (sayı, hash vb.) | Hayır |
| \`any?\` / \`all?\` | Doğruluk sınaması yapar | \`true\` veya \`false\` (kısa devreli) | Hayır |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: \`map\` Yerine \`each\` Kullanıp Sonucu Atamak.** \`kareler = [1, 2, 3].each { |x| x ** 2 }\` yazdığınızda \`kareler\` değeri \`[1, 2, 3]\` olur, \`[1, 4, 9]\` olmaz! Dönüşüm için her zaman \`map\` kullanın.

> **Hata 2: \`Hash.new([])\` ile Paylaşılan Dizi Tuzağı.** \`h = Hash.new([]); h[:a] << 1\` yaptığınızda Ruby varsayılan olan tek diziye \`1\` ekler, ancak anahtarı \`h\` içine kaydetmez; sonra \`h[:b]\` sorduğunuzda karşınıza \`[1]\` çıkar ve \`h.keys\` hala boştur! Her anahtara ayrı dizi oluşturmak için daima \`Hash.new { |hash, key| hash[key] = [] }\` yazın.

> **Sınav İpucu:** \`puts [1, 2, 3].map { |x| x * 2 }\` ile \`puts [1, 2, 3].map do |x| x * 2 end\` aynı değildir! \`{ }\` operatörü \`map\` metoduna yüksek öncelikle bağlanırken, \`do..end\` bloğu en dıştaki \`puts\` metoduna bağlanır ve \`map\` argümansız kalarak \`Enumerator\` nesnesi döndürür.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. \`d = [10, 20, 30, 40, 50]\` için \`d[-2]\`, \`d[1..3]\` ve \`d[1, 2]\` ifadelerinin sonuçları nelerdir?
2. \`[1, 2, 3, 4].select { |x| x.odd? }.map { |x| x * 10 }\` zincirinin çıktısı nedir? Aynı blok \`each\` ile yazılsaydı sonuç ne olurdu?
3. \`h = { kod: "BIL103" }\` tanımlı iken \`h["kod"]\` neden \`nil\` döndürür?

**Kısa Cevap Anahtarı:**
1. \`d[-2] = 40\`, \`d[1..3] = [20, 30, 40]\`, \`d[1, 2] = [20, 30]\`.
2. Çıktı \`[10, 30]\`. \`select\` yerine değil, \`map\` yerine \`each\` yazılsaydı \`select\` sonucunu yani \`[1, 3]\` döndürürdü; ilk \`select\` yerine \`each\` yazılsaydı \`[1, 2, 3, 4]\` dönüp ardından \`[10, 20, 30, 40]\` üretirdi.
3. Ruby'de \`kod: "BIL103"\` anahtarı \`:kod\` (\`Symbol\`) olarak saklar; \`"kod"\` bir \`String\` olduğu için farklı bir anahtardır.`,
  },
  {
    id: "bil103-t3",
    courseId: "bil103",
    order: 3,
    title: "Ruby'de Özyineleme (Recursion), Sınıflara Giriş (OOP), Dosya İşlemleri ve Temel Algoritmalar",
    summary:
      "Taban durum ve çağrı yığını, Ruby Hash ile Memoization (||=), class/initialize/attr_accessor ile nesne yönelimli tasarım, bloklu File.open ve Ruby ile İkili Arama / Eklemeli Sıralama.",
    estimatedMinutes: 55,
    difficulty: "orta",
    tags: ["Ruby", "Özyineleme", "Memoization", "OOP", "File.open", "Binary Search"],
    sources: [
      {
        id: "s-103-5",
        title: "Programming Ruby 3.3 (Ch. 4: Classes, Objects, and Variables)",
        author: "Noel Rappin & Dave Thomas",
        category: "ders-kitabi",
      },
      {
        id: "s-103-6",
        title: "OMÜ BİL103 Özyineleme, OOP ve Algoritmalar Föyü",
        author: "OMÜ Bilgisayar Mühendisliği",
        category: "omu-notu",
      },
    ],
    keyFormulas: [
      String.raw`T_{\text{ikili arama}}(n) = T(\lfloor n/2 \rfloor) + O(1) = O(\log_2 n)`,
      String.raw`F(n) = F(n-1) + F(n-2), \quad T_{\text{memo}}(n) = \Theta(n)`,
    ],
    contentMarkdown: md`## 1. Temel Mantık: Bu Konu Neden Var?

Basit veri tiplerini ve koleksiyonları öğrendikten sonra yazılım mühendisliğinde üç kritik aşamaya geçersiniz: (1) kendi kendini daha küçük parçalara bölen problemleri **özyineleme (recursion)** ile zarifçe çözmek, (2) birbirine ait veri ve davranışları (\`ad\`, \`no\`, \`not_ekle\`) dağınık Hash'ler yerine kendi oluşturduğunuz **sınıflar (\`class\`)** içinde kapsüllemek ve (3) program kapansa bile kaybolmaması gereken verileri **dosyalara (\`File\`)** güvenle okuyup yazmak.

İç içe geçmiş Matruşka bebeklerini düşünün: Özyineleme büyük problemi en küçük "taban bebeğe" inene kadar kendi cinsinden ifade etmenizi sağlar; ancak aynı alt problemi tekrar tekrar çözerseniz bilgisayar kilitlenir. **Memoization** (bellekleme) bu tekrarları Ruby'nin \`Hash\` ve \`||=\` operatörüyle ortadan kaldırır. Benzer şekilde, bir öğrencinin notunu negatif girilmekten korumak için yalnızca ham bir Hash yetmez; veriyi ve o veriyi koruyan metotları aynı çatı altında toplayan **Nesne Yönelimli Programlama (OOP)** yapısına ihtiyaç duyarız.

## 2. Resmi Tanım, Teorem ve İç Mekanizma

### Ruby'de Özyineleme, Çağrı Yığını ve Memoization
Her özyinelemeli metodun iki zorunlu kuralı vardır:
1. **Taban Durum (Base Case):** Çağrı zincirini durduran, kendisini yeniden çağırmayan en küçük durum. Eksikse Ruby çağrı yığınını doldurur ve **\`SystemStackError: stack level too deep\`** hatası verir.
2. **İlerleme Adımı (Recursive Step):** Problemi boyutça kesin biçimde taban duruma yaklaştıran alt çağrı.

Klasik \`fib(n) = fib(n - 1) + fib(n - 2)\` tanımı alt ağaçları üstel sayıda ($\Theta(\varphi^n)$) tekrarlar. Ruby'de bunu **\`memo = {}\`** ve **\`memo[n] ||= ...\`** (memo'da \`n\` anahtarı yoksa veya \`nil\`/\`false\` ise hesaplayıp kaydet) kalıbıyla $O(n)$ zamana indirebilirsiniz.

### Sınıflar (\`class\`), Örnek Değişkenleri (\`@var\`) ve \`attr_*\` Makroları
Ruby'de bir \`class Ogrenci ... end\` tanımı yeni bir nesne şablonu oluşturur:
- **\`initialize\`:** \`Ogrenci.new(...)\` çağrıldığında Ruby bellekte nesneyi ayırır ve otomatik olarak \`initialize\` yapıcı metodunu çalıştırır.
- **\`@degisken\` (Instance Variable):** Her nesne örneğine özel durum verisidir; varsayılan olarak dışarıdan doğrudan erişilemez (kapsülleme). Okunmamış bir \`@var\` nil değerindedir.
- **\`attr_reader\`, \`attr_writer\`, \`attr_accessor\`:** Arka planda otomatik getter ve setter metotları üreten sınıf düzeyinde metotlardır (\`attr_accessor :ad\` hem \`ad\` okuyucusunu hem \`ad=\` yazıcısını üretir).
- **\`self\`:** O anda metodu çalıştıran nesnenin kendisini gösterir; sınıf içinde setter metodu çağırırken (\`self.puan = ...\`) yerel değişken atamasıyla karışmaması için \`self.\` yazmak zorunludur.
- **\`to_s\`:** Nesnenin \`puts\` veya \`#{nesne}\` içinde nasıl metne çevrileceğini belirler.

### Bloklu \`File.open\` ile Güvenli Dosya İşlemleri
Dosya tanıtıcıları (file descriptors) işletim sisteminin sınırlı kaynaklarıdır. Bir dosyayı \`f = File.open("veri.txt", "r")\` ile açıp okumak sırasında hata oluşursa \`f.close\` satırına hiç ulaşılamayabilir. Ruby'de **bloklu \`File.open\`** kullanımı:
\`\`\`ruby
File.open("notlar.txt", "w") { |f| f.puts "BİL103: Ruby" }
\`\`\`
blok tamamlandığında veya arada bir istisna (exception) fırlatılsa bile **dosyayı otomatik ve garantili olarak kapatır**. Tek adımda tüm satırları okumak için \`File.readlines(yol, chomp: true)\` da sıkça kullanılır.

## 3. Adım Adım Çözümlü Örnekler

### Örnek 1 (Temel ve Memoization): Fibonacci'yi $\Theta(\varphi^n)$'den $O(n)$'e İndirmek
Saf özyineleme \`fib(40)\` için 331 milyondan fazla çağrı yaparken, Ruby Hash memoization ile yalnızca 79 çağrıda sonucu bulur:

\`\`\`ruby
def fib_memo(n, memo = { 0 => 0, 1 => 1 })
  return memo[n] if memo.key?(n)

  memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
end

puts "fib(10) = #{fib_memo(10)}" # 55
puts "fib(50) = #{fib_memo(50)}" # 12586269025 (aninda hesaplanir, tasma yok!)
\`\`\`

### Örnek 2 (OOP Tasarımı): \`Ogrenci\` Sınıfı, Kapsülleme ve \`Enumerable\` Uyumu
Aşağıdaki sınıf puan doğrulaması yapar, ortalama hesaplar ve nesneleri temiz metne çevirir:

\`\`\`ruby
class Ogrenci
  attr_reader :no, :ad, :notlar

  def initialize(no, ad)
    @no = no
    @ad = ad
    @notlar = []
  end

  def not_ekle(puan)
    raise ArgumentError, "Puan 0..100 olmali" unless (0..100).include?(puan)
    @notlar << puan
    self # Zincirleme cagri (method chaining) icin nesneyi dondur
  end

  def ortalama
    return 0.0 if @notlar.empty?
    @notlar.sum.fdiv(@notlar.size).round(2)
  end

  def gecti_mi?(baraj = 50)
    ortalama >= baraj
  end

  def to_s
    "#{@no} - #{@ad} (Ort: #{ortalama})"
  end
end

ogr = Ogrenci.new(240101, "Deniz")
ogr.not_ekle(70).not_ekle(88)
puts "#{ogr} | Durum: #{ogr.gecti_mi? ? 'Gecti' : 'Kaldi'}"
\`\`\`

### Örnek 3 (Tablo ve İzleme): Ruby'de İkili Arama (Binary Search) — $O(\log n)$
Sıralı \`dizi = [4, 9, 15, 23, 38, 42, 56]\` içinde \`hedef = 38\` değerini özyinelemeli ikili arama ile bulalım:

\`\`\`ruby
def ikili_ara(dizi, hedef, sol = 0, sag = dizi.length - 1)
  return nil if sol > sag

  orta = sol + (sag - sol) / 2
  return orta if dizi[orta] == hedef

  if hedef < dizi[orta]
    ikili_ara(dizi, hedef, sol, orta - 1)
  else
    ikili_ara(dizi, hedef, orta + 1, sag)
  end
end
\`\`\`

| Çağrı Adımı | \`sol\` | \`sag\` | \`orta\` İndeksi | \`dizi[orta]\` | Karşılaştırma ve Sonraki Adım |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1. Çağrı | \`0\` | \`6\` | \`3\` | \`23\` | \`38 > 23\` olduğundan sağ yarıya git (\`sol = 4, sag = 6\`) |
| 2. Çağrı | \`4\` | \`6\` | \`5\` | \`42\` | \`38 < 42\` olduğundan sol yarıya git (\`sol = 4, sag = 4\`) |
| 3. Çağrı | \`4\` | \`4\` | \`4\` | \`38\` | \`38 == 38\` **Bulundu! İndeks \`4\` döndürülür.** |

### Örnek 4 (Uygulama): Dosyadan Not Okuma ve Eklemeli Sıralama (Insertion Sort)
\`\`\`ruby
def eklemeli_sirala(dizi)
  arr = dizi.dup
  (1...arr.length).each do |i|
    anahtar = arr[i]
    j = i - 1
    while j >= 0 && arr[j] > anahtar
      arr[j + 1] = arr[j]
      j -= 1
    end
    arr[j + 1] = anahtar
  end
  arr
end

File.open("sinav_notlari.txt", "w") { |f| f.puts("62\n95\n41\n78") }
sayilar = File.readlines("sinav_notlari.txt", chomp: true).map(&:to_i)
puts "Sirali notlar: #{eklemeli_sirala(sayilar).inspect}" # [41, 62, 78, 95]
\`\`\`
Burada \`.map(&:to_i)\` Ruby'nin kısa blok sözdizimidir (\`{ |s| s.to_i }\` ile eşdeğerdir).

## 4. Karşılaştırma Tablosu ve Uygulama

### Özyineleme Yaklaşımları ve \`attr_*\` Makroları Tablosu

| Kavram / Makro | Ne Üretir / Nasıl Çalışır? | Zaman / Bellek Etkisi veya Kullanım |
| :--- | :--- | :--- |
| Saf Özyineleme (\`fib\`) | Alt problemleri yeniden hesaplar | $\Theta(\varphi^n)$ zaman, $O(n)$ çağrı yığını |
| Hash Memoization (\`fib_memo\`) | Hesaplanan değeri \`memo\` içinde saklar | $\Theta(n)$ zaman, $\Theta(n)$ yığın ve Hash alanı |
| Döngü (İterasyon) | Yalnızca son iki değeri tutar | $\Theta(n)$ zaman, $O(1)$ ek bellek |
| \`attr_reader :ad\` | Yalnızca \`def ad; @ad; end\` üretir | Dışarıdan sadece okunabilir alanlar (salt okunur) |
| \`attr_writer :ad\` | Yalnızca \`def ad=(v); @ad = v; end\` üretir | Dışarıdan sadece yazılabilir alanlar (nadir) |
| \`attr_accessor :ad\` | Hem okuyucu hem yazıcı üretir | Okunup değiştirilebilen nesne özellikleri |

## 5. Sık Yapılan Hatalar ve Sınav İpuçları

> **Hata 1: Sınıf İçinde Setter Çağırırken \`self.\` Unutmak.** Bir metot içinde \`puan = 100\` yazdığınızda Ruby bunu \`self.puan=(100)\` setter metoduna yönlendirmez; aksine metot bitince yok olacak yeni bir **yerel değişken** oluşturur! Nesne niteliğini güncellemek için \`@puan = 100\` veya \`self.puan = 100\` yazmalısınız.

> **Hata 2: \`@degisken\` Yazım Hatası Yüzünden Sessiz \`nil\`.** \`initialize\` içinde \`@ortalama\` tanımlayıp başka bir metotta yanlışlıkla \`@ortalam\` yazarsanız Ruby sözdizimi hatası vermez; başlatılmamış örnek değişkenini otomatik olarak \`nil\` sayar ve \`NoMethodError (undefined method for nil:NilClass)\` ile karşılaşırsınız.

> **Sınav İpucu:** \`File.open(yol, kip) { |f| ... }\` bloklu formu istisna (hata) durumunda dahi dosyayı otomatik kapatırken, bloksuz \`f = File.open(...)\` çağrısında \`ensure f&.close end\` bloğu yazılmazsa dosya tanıtıcısı sızıntısı (resource leak) oluşur. Ayrıca \`memo[n] ||= ...\` kalıbı sonucun \`false\` veya \`nil\` olabildiği boolean problemlerde \`memo.key?(n)\` kontrolü kadar güvenli değildir; doğrusu \`return memo[n] if memo.key?(n)\` kullanmaktır.

## 6. Kendini Dene (Mini Kontrol Soruları)

1. Aşağıdaki Ruby özyinelemeli metodu \`yaz(3)\` ile çağrıldığında ekrana ne yazar?
   \`def yaz(n); return if n <= 0; yaz(n - 1); print "#{n} "; end\`
2. Bir \`Kitap\` sınıfında \`attr_reader :isbn\` ve \`attr_accessor :fiyat\` tanımlanırsa \`kitap.isbn = "123"\` ve \`kitap.fiyat = 90\` satırlarından hangisi hata verir? Neden?
3. 1.048.576 ($2^{20}$) elemanlı sıralı bir Ruby dizisinde \`ikili_ara\` en fazla kaç karşılaştırma yapar ve neden \`File.open\` içinde blok kullanmak tercih edilir?

**Kısa Cevap Anahtarı:**
1. Ekrana **\`1 2 3 \`** yazar; \`print\` çağrısı özyinelemeden sonra olduğu için taban durumdan geri dönerken küçükten büyüğe yazdırılır.
2. \`kitap.isbn = "123"\` \`NoMethodError\` hatası verir; çünkü \`attr_reader\` yalnızca okuma metodu (\`isbn\`) üretir, atama metodu (\`isbn=\`) üretmez.
3. En fazla $\lfloor \log_2(2^{20}) \rfloor + 1 = \mathbf{21}$ karşılaştırma yapar. Bloklu \`File.open\`, işlem bitince veya beklenmedik bir hata oluşsa bile dosyayı otomatik olarak kapatarak kaynak sızıntısını önler.`,
  },
];
