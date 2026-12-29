import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { StructuredData } from "@/components/structured-data";
import { supabase } from "@/lib/supabase";
import { SITE_URL } from "@/lib/site";


// Sayfayı dondurma, her istekte en güncel veriyi canlı çek
export const revalidate = 0;


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"], // latin-ext: ğ, ş, ı, İ
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"], // latin-ext: ğ, ş, ı, İ
});

// DİNAMİK METADATA (Admin panelinde ne yazdıysan Google onu görür)
export async function generateMetadata(): Promise<Metadata> {
  const { data: profile } = await supabase.from("profile").select("*").maybeSingle();

  const title = profile?.meta_title || "Kerem SALTIK | iOS & Full-Stack Software Engineer";
  const description = profile?.meta_description || "Software Engineering graduate building native iOS apps, web and backend systems.";
  const keywords = profile?.keywords || ["Kerem Saltık", "iOS Developer", "Software Engineer", "Swift", "Next.js"];

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: `%s | ${profile?.name || "Kerem SALTIK"}`,
    },
    description: description,
    keywords: keywords,
    icons: {
      icon: "/icon.svg",
      shortcut: "/icon.svg",
      apple: "/icon.svg",
    },
    alternates: {
      canonical: SITE_URL,
      languages: {
        "tr-TR": `${SITE_URL}/?lang=tr`,
        "en-US": `${SITE_URL}/?lang=en`,
      },
    },
    openGraph: {
      type: "website",
      locale: "tr_TR",
      url: SITE_URL,
      title: title,
      description: description,
      siteName: `${profile?.name || "Kerem Saltık"} Portfolio`,
    },
    twitter: {
      card: "summary_large_image",
      title: title,
      description: description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Sunucu tarafında en güncel verileri çekip doğrudan Yapay Zeka Şemasına (AEO/GEO) veriyoruz
  const { data: profile } = await supabase.from("profile").select("*").maybeSingle();
  const { data: publications } = await supabase.from("publications").select("*");
  const { data: projects } = await supabase.from("projects").select("*");
  const { data: skills } = await supabase.from("skills").select("*");

  return (
    <html lang="tr" className={`${geistSans.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className="antialiased selection:bg-zinc-800 selection:text-zinc-100">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
        {/* Admin panelinden beslenen %100 Dinamik Yapay Zeka Şeması.
            <head> elle yazılmaz: Netlify oraya bir HTML yorumu ekliyor ve React #418 veriyor. */}
        <StructuredData
          profile={profile}
          publications={publications || []}
          projects={projects || []}
          skills={skills || []}
        />
      </body>
    </html>
  );
}