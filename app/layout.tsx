import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const heroDisplay = Noto_Sans_KR({
  weight: "900",
  subsets: ["latin"],
  variable: "--font-hero-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "과거의 나 VS 현재의 나",
  description: "과거와 현재의 나를 비교하는 소셜 파이 랜딩",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} ${heroDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
