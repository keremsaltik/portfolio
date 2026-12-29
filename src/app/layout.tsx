import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { StructuredData } from "@/components/structured-data";
import { getPortfolioRows, localizePortfolio } from "@/lib/portfolio-service";
import { getRequestLanguage } from "@/lib/request-language";
import { SITE_URL } from "@/lib/site";

// latin-ext: ğ, ş, ı, İ
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

// Yalnızca /admin kullanıyor; ana sayfada indirilmesin diye preload kapalı
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"], preload: false });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin", "latin-ext"], preload: false });

const fontVariables = [inter, bricolage, geistSans, geistMono].map((font) => font.variable).join(" ");

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = localizePortfolio(await getPortfolioRows(), await getRequestLanguage());

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: profile.metaTitle, template: `%s | ${profile.name}` },
    icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [lang, rows] = await Promise.all([getRequestLanguage(), getPortfolioRows()]);

  return (
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <body className="antialiased selection:bg-zinc-800 selection:text-zinc-100">
        {/* color-scheme globals.css'te: tarayıcının zorla koyu modu açık temayı bozmasın */}
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem enableColorScheme={false}>
          {children}
        </ThemeProvider>
        {/* <head> elle yazılmaz: Netlify oraya bir HTML yorumu ekliyor ve React #418 veriyor. */}
        <StructuredData {...rows} />
      </body>
    </html>
  );
}
