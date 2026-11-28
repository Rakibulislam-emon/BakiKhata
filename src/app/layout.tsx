import type { Metadata } from "next";
import { ClientToaster } from "@/components/ClientToaster";
import { AnimationProvider } from "@/components/AnimationProvider";
import "./globals.css";

const themeInitializationScript = `
  (() => {
    const key = "baki-khata-theme";
    let theme = null;
    try {
      const savedTheme = window.localStorage.getItem(key);
      if (savedTheme === "light" || savedTheme === "dark") theme = savedTheme;
    } catch {
      theme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    if (!theme) {
      theme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  })();
`;

export const metadata: Metadata = {
  title: "বাকি খাতা - গ্রাহকদের বাকির ডিজিটাল হিসাব",
  description:
    "সহজেই গ্রাহকদের বাকির হিসাব রাখুন, পেমেন্ট ট্যাকিং করুন এবং আপনার ব্যবসাকে ডিজিটাল করুন।",
  keywords: [
    "বাকি খাতা",
    "Baki Khata",
    "Business Tracker",
    "Customer Management",
  ],
  authors: [{ name: "Baki Khata Team" }],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

import { Noto_Sans_Bengali } from "next/font/google";

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-noto-sans-bengali",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={notoSansBengali.className}>
        <AnimationProvider>
          {children}
          <ClientToaster />
        </AnimationProvider>
      </body>
    </html>
  );
}
