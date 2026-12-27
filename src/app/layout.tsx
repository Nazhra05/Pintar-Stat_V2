import type { Metadata, Viewport } from "next";
import { Anton, Poppins } from "next/font/google";
import type { ReactNode } from "react";
import { KeyboardFocus } from "@/components/shell/keyboard-focus";
import { OfflineRegister } from "@/components/shell/offline-register";
import "./globals.css";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PINTAR-STAT | BPS Kabupaten Solok Selatan",
  description: "Microlearning pembinaan statistik sektoral Kabupaten Solok Selatan.",
  applicationName: "PINTAR-STAT",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-64.png", sizes: "64x64", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0d2b45",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    // KeyboardFocus may set an attribute here before React starts
    <html lang="id" className={`${anton.variable} ${poppins.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        <KeyboardFocus />
        <OfflineRegister />
        {children}
      </body>
    </html>
  );
}
