import Link from "next/link";
import Image from "next/image";
import { Separator } from "@/components/ui/separator";

export default function Footer() {
  return (
    <footer className="bg-navy text-gray-300 mt-12">
      <div className="container-main py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-white mb-3" style={{ fontFamily: "var(--font-logo)" }}>
              <Image src="/yonogamekaatufan.jpg" alt="YonoGameKaaTufan Logo" width={32} height={32} className="h-7 w-auto object-contain" />
              YonoGameKaaTufan
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mt-4">
              YonoGameKaaTufan is your trusted platform to download the latest APK games and Yono apps. Safe, fast, and free downloads with exclusive bonuses.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/search" className="hover:text-white transition-colors">All Games</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact-us" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Popular Downloads — SEO internal links */}
          <div>
            <h3 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Popular Downloads</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/yono-apk-download" className="hover:text-white transition-colors">Yono APK Download</Link></li>
              <li><Link href="/yono-games" className="hover:text-white transition-colors">Yono Games</Link></li>
              <li><Link href="/yono-rummy" className="hover:text-white transition-colors">Yono Rummy</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/privacy-policy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms-of-use" className="text-gray-400 hover:text-white transition-colors">Terms of Use</Link></li>
              <li><Link href="/disclaimer" className="text-gray-400 hover:text-white transition-colors">Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-white/10" />

        <div className="text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} yonogamekaatufan.com. All rights reserved.</p>
          <p className="mt-1 text-xs">
            Disclaimer: This website is for informational purposes only. We do not promote gambling.
            Please check local laws before downloading any application.
          </p>
        </div>
      </div>
    </footer>
  );
}
