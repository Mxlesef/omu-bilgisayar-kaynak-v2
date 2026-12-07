import type { Metadata, Viewport } from "next";
import { Syne } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { StudyProvider } from "@/context/StudyContext";
import { CommunityProvider } from "@/context/CommunityContext";
import { ClientWrapper } from "./client-wrapper";

const geistSans = localFont({
  src: [
    { path: "./fonts/geist-latin.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/geist-latin-ext.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = localFont({
  src: [
    { path: "./fonts/geist-mono-latin.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/geist-mono-latin-ext.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-geist-mono",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#08080A",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: "OMÜ BİLGİSAYAR KAYNAK | Ders Kaynakları & Not Paylaşım Arşivi",
  description:
    "Ondokuz Mayıs Üniversitesi Bilgisayar Mühendisliği lisans dersleri, konu anlatımları, MIT OCW referansları ve öğrenci katkıları tek cinematic çalışma alanında.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('omu-cs-theme');
    var dark = saved !== 'light';
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      suppressHydrationWarning
      className={`dark ${syne.variable} ${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className="min-h-screen bg-background text-foreground antialiased selection:bg-accent/25 selection:text-foreground font-sans overflow-x-hidden"
      >
        <ThemeProvider>
          <AuthProvider>
            <StudyProvider>
              <CommunityProvider>
                <ClientWrapper>{children}</ClientWrapper>
              </CommunityProvider>
            </StudyProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
