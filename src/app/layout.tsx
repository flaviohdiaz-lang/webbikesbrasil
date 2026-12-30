import { ClerkProvider } from "@clerk/nextjs";
import Footer from "@/components/Footer";
import { ptBR } from "@clerk/localizations/pt-BR";
import SiteNav from "@/components/SiteNav";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "WebBikesBrasil — Comprar e vender bicicletas",
  description: "Seu marketplace de bicicletas novas e usadas de todo o Brasil.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "WebBikesBrasil",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a1733",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      localization={ptBR}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      appearance={{
        variables: { colorPrimary: "#184ef2", borderRadius: "0.75rem" },
      }}
    >
      <html lang="pt-BR" className="h-full antialiased">
        <body className="flex min-h-full flex-col font-sans">
          {process.env.VERCEL_ENV === "production" && (
            <Script
              async
              src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1456514035021669"
              crossOrigin="anonymous"
              strategy="lazyOnload"
            />
          )}
          <SiteNav />
          <div className="flex-1">{children}</div>
          <Footer />
        </body>
      </html>
    </ClerkProvider>
  );
}
