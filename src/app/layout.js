import { Geist, Geist_Mono } from "next/font/google";
import "./globals.scss";
import { profile } from "@/data/portfolio";
import { LanguageProvider } from "@/context/LanguageContext";
import BootScreen from "@/components/BootScreen/BootScreen";
import AchievementToast from "@/components/Achievements/AchievementToast";
import { BOOT_INLINE_SCRIPT } from "@/lib/boot";
import { THEME_INLINE_SCRIPT } from "@/lib/theme";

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
    // suppressHydrationWarning: o script abaixo pode gravar data-boot e
    // data-theme no <html> antes da hidratação.
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `${THEME_INLINE_SCRIPT};${BOOT_INLINE_SCRIPT}`,
          }}
        />
      </head>
      <body>
        <LanguageProvider>
          <BootScreen />
          {/* Antes do conteúdo: os efeitos rodam na ordem da árvore, e o aviso
              precisa já estar ouvindo quando a página desbloqueia algo ao
              carregar (ex.: abrir direto a página de um projeto). */}
          <AchievementToast />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
