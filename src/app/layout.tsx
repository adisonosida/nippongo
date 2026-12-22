import type { Metadata, Viewport } from "next";
import "@fontsource-variable/nunito";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: { default: "Nippongo — Belajar Bahasa Jepang", template: "%s · Nippongo" },
  description: "Belajar bahasa Jepang dari nol sampai JLPT N4 dengan latihan interaktif, streak, dan ulasan berjarak (SRS). Bisa dipakai offline.",
  applicationName: "Nippongo",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Nippongo", statusBarStyle: "default" },
  icons: { icon: [{ url: "/icons/icon-192.png", sizes: "192x192" }, { url: "/icons/icon.svg", type: "image/svg+xml" }], apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#38A169",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:font-bold">Lewati ke konten</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
