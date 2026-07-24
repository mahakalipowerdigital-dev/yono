import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#1b1e23] text-gray-400 py-4 mt-0">
      <div className="container-main flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
        <p>© {new Date().getFullYear()} - All rights reserved - <Link href="/" className="text-red-500 hover:text-red-400 font-semibold">YonoGameKaaTufaan.Com</Link></p>
        <div className="flex items-center gap-3">
          <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy</Link>
          <Link href="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link>
          <Link href="/contact-us" className="hover:text-white transition-colors">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
