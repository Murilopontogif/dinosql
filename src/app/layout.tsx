import type { Metadata } from "next";
import { Fredoka, Nunito, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fredoka",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-nunito",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "DinoSQL — Laboratório Paleontológico Phygital",
  description:
    "Escave fósseis 3D com NFC, monte consultas SQL com blocos estilo Scratch e desperte dinossauros no Vale Encantado!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${fredoka.variable} ${nunito.variable} ${jetbrains.variable}`}
    >
      <body className="font-sans antialiased min-h-screen selection:bg-amber-300 selection:text-amber-950">
        {children}
      </body>
    </html>
  );
}
