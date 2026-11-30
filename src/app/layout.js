import { Geist, Geist_Mono } from "next/font/google";
import "./globals.scss";
import { profile } from "@/data/portfolio";
import { LanguageProvider } from "@/context/LanguageContext";
import BootScreen from "@/components/BootScreen/BootScreen";
import { BOOT_INLINE_SCRIPT } from "@/lib/boot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: `${profile.name} — ${profile.role.pt}`,
  description: profile.tagline.pt,
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: o script abaixo pode gravar data-boot no
    // <html> antes da hidratação.
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_INLINE_SCRIPT }} />
      </head>
      <body>
        <LanguageProvider>
          <BootScreen />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
