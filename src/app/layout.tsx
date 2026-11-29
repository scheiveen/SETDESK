import type { Metadata, Viewport } from "next";
import { PwaRegister } from "@/components/pwa";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const jetbrainsMono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SETDESK",
  description: "Do briefing à entrega, tudo no set.",
  applicationName: "SETDESK",
  // iPhone: abre em tela cheia quando adicionado à Tela de Início
  appleWebApp: { capable: true, title: "SETDESK", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // usa a tela toda no iPhone (notch e barra de gestos tratados com safe-area)
  themeColor: "#0A0A0A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${jetbrainsMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* aplica o tema salvo antes da primeira pintura, sem piscar */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("sd-theme");if(t==="papel"||t==="ilha")document.documentElement.dataset.theme=t;if(t==="papel")document.querySelector('meta[name=theme-color]')?.setAttribute("content","#F4F0E8")}catch(e){}` }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <PwaRegister />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
