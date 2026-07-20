import type { Metadata } from "next";
import { Poppins, Outfit, Righteous } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const righteous = Righteous({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-logo",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "YonoAppBazaar – Yono APK Download, Rummy Games & Android Apps",
    template: "%s | YonoAppBazaar",
  },
  description:
    "YonoAppBazaar is your trusted platform to download the latest APK games and Yono apps. Safe, fast, and free downloads with exclusive bonuses for rummy, teen patti, slots and more.",
  keywords: [
    "yono apk download",
    "yono games",
    "yono rummy",
    "yono app bazaar",
    "apk download",
    "rummy app",
    "android games",
    "game download",
  ],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://yonoappbazaar.com"),
  icons: {
    icon: [
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-144.png", sizes: "144x144", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-icon-180.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    siteName: "YonoAppBazaar",
    title: "YonoAppBazaar – Yono APK Download, Rummy Games & Android Apps",
    description: "Your trusted platform for the latest APK games and Yono apps. Safe, fast downloads with exclusive bonuses.",
    images: [{ url: "/logo2.png", width: 500, height: 500, alt: "YonoAppBazaar Logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "YonoAppBazaar – Yono APK Download, Games & Apps",
    images: ["/logo2.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} ${outfit.variable} ${righteous.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
