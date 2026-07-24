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
    default: "YonoGameKaaTufan – Yono APK Download, Rummy Games & Android Apps",
    template: "%s | YonoGameKaaTufan",
  },
  description:
    "YonoGameKaaTufan is your trusted platform to download the latest APK games and Yono apps. Safe, fast, and free downloads with exclusive bonuses for rummy, teen patti, slots and more.",
  keywords: [
    "yono apk download",
    "yono games",
    "yono rummy",
    "yono game kaa tufan",
    "apk download",
    "rummy app",
    "android games",
    "game download",
  ],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.yonogamekaatufaan.com"),
  icons: {
    icon: "/yonogamekaatufan.jpg",
    shortcut: "/yonogamekaatufan.jpg",
    apple: "/yonogamekaatufan.jpg",
  },
  openGraph: {
    type: "website",
    siteName: "YonoGameKaaTufan",
    title: "YonoGameKaaTufan – Yono APK Download, Rummy Games & Android Apps",
    description: "Your trusted platform for the latest APK games and Yono apps. Safe, fast downloads with exclusive bonuses.",
    images: [{ url: "/yonogamekaatufan.jpg", width: 500, height: 500, alt: "YonoGameKaaTufan Logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "YonoGameKaaTufan – Yono APK Download, Games & Apps",
    images: ["/yonogamekaatufan.jpg"],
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
      <body className="min-h-screen flex flex-col antialiased bg-[#e9ecf1]">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
