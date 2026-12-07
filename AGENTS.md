<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

---

# Tasarım Anayasası (Design Constitution) — OMÜ Bilgisayar Kaynak v2

Bu belge, `omu-bilgisayar-kaynak-v2` projesindeki tüm arayüz, bileşen ve hareket kararlarının bağlayıcı tasarım anayasasıdır. Tüm ekranlar ve yeni bileşenler bu kurallara uymak zorundadır.

## 1. Estetik Referans & Görsel Hedef
- **Referans çizgi**: `exmachina.ca`, `slsh.studio`, `askane.agency`, `vensaone.com` ve `100yearsmonet.com` estetiği.
- **Karakter**: Yüksek kontrastlı karanlık mod (dark-mode), editoryal ızgara disiplini, hassas mühendislik telemetrisi ve dokunsal 3D (tactile 3D) yüzey derinliği.
- **Yasaklar**: Kalın veya bulanık neon glow çerçeveler, düşük kontrastlı gri-üzeri-gri metinler, süs amaçlı ağır drop-shadow blokları ve jenerik SaaS kart şablonları kullanılmaz.

## 2. Yüzey & Renk Sistemi (Derin Grafit / Kömür)
Hardcoded `#030303` veya `#080809` değerleri yerine daima semantik CSS/Tailwind token'ları (`bg-background`, `bg-card`, `bg-muted`, `border-border`, `text-foreground`, `text-muted-foreground`) kullanılmalıdır.

- **Ana Tuval (`--surface-0` / `--background`)**: `#08080A`
- **Kart & Yükseltilmiş Yüzey (`--surface-1` / `--card`)**: `#101014`
- **Etkileşimli / İkincil Yüzey (`--surface-2` / `--muted`)**: `#17171D`
- **Birincil Metin (`--foreground`)**: `#F4F4F6` (pik vurgu `#FFFFFF`)
- **İkincil Metin (`--muted-foreground`)**: `#9A9AA6`
- **Metrik / Üçüncül Meta (`--metric`)**: `#63636F`
- **Kontrollü Vurgu (`--accent`)**: `#00D4FF` (yalnızca aktif durum, telemetri, odak halkası ve kritik rozetler için)
- **Sınırlar (1px Hairline)**:
  - Varsayılan: `--border` (`rgba(255, 255, 255, 0.08)`)
  - Güçlü / Hover: `--border-strong` (`rgba(255, 255, 255, 0.14)`)
  - Speküler / Parıltı: `--border-glow` (`rgba(255, 255, 255, 0.22)`)
  - Tüm kartlar, paneller ve ayraçlar keskin `1px solid` hairline yapıda olmalıdır.

## 3. Tipografi Hiyerarşisi
- **Başlıklar (`--font-display` / `font-display`, `h1–h3`)**: Keskin geometrik sans-serif `Syne` (`400–800`), sıkı satır yüksekliği ve `-0.03em` harf aralığı.
- **Gövde & UI (`--font-sans` / `font-sans`)**: Keskin ve yüksek okunabilirlikli `Geist Sans`.
- **Teknik Meta (`--font-mono` / `font-mono` + `tabular-nums`)**: Ders kodları (`BİL101`, `MAT204`), dönem/yarıyıl, kredi/AKTS, metrik sayacı, klavye kısayolları ve durum etiketleri daima monospace + `tabular-nums` ile yazılır (`.meta-mono` veya `font-mono tabular-nums`).

## 4. Hareket Fiziği & Dokunsal 3D Kuralları
- **Yaylı Fizik (Spring Physics)**: Tüm Framer Motion geçişleri `src/lib/motion.ts` içindeki preset'leri ve `ClientWrapper` içindeki global `<MotionConfig>` varsayılanını (`stiffness: 320, damping: 28, mass: 0.8`) kullanır. CSS geçişlerinde `--ease-spring` ve `--ease-studio` eğrileri kullanılır.
- **İmleç Eğimi & Speküler Işık (3D Tilt)**: Kartlar ve dokunsal bloklar `useTiltCard` (`perspective(1000px)`, `rotateX`/`rotateY`) ve `.specular-glare` radial yansıması ile fiziksel derinlik kazanır. Dokunsal yüzeyler için `.surface-tactile` (1px hairline + üst iç highlight + `preserve-3d`) kullanılır.
- **Akıcı Kaydırma & Erişilebilirlik**: Lenis smooth scroll aktif tutulur ve tüm animasyon/tilt/scroll mekanizmaları `prefers-reduced-motion: reduce` altında güvenli biçimde devre dışı kalır.
