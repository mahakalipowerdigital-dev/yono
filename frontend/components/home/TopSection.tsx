// Vercel deployment trigger
import Link from 'next/link';
import Image from 'next/image';
import type { Game } from '@/lib/types';

export default function TopSection({ topGames = [] }: { topGames?: Game[] }) {
  const game1 = topGames[0];
  const game2 = topGames[1];

  return (
    <div className="w-full space-y-4 mb-6">
      {/* Hero Section with dark blue gradient */}
      <div className="bg-gradient-to-b from-[#2c3e50] via-[#34495e] to-[#3d566e] rounded-lg p-6 md:p-8 text-center">
        <h1 className="text-2xl md:text-3xl font-black text-white" style={{ fontFamily: "var(--font-heading)" }}>
          YonoGameKaaTufan
        </h1>
        <p className="text-xs md:text-sm text-blue-200 mt-2 font-medium">
          Download & Install All Yono Games, All Yono App, Yono Rummy App
        </p>
        <p className="text-xs text-blue-300 font-medium mt-1">
          <Link href="/search" className="hover:underline">Yono All Games</Link>
          {" | "}
          <Link href="/search" className="hover:underline">Yono All App</Link>
        </p>

        {/* Search Bar */}
        <div className="max-w-lg mx-auto mt-5">
          <form action="/search" method="GET" className="flex">
            <input
              type="text"
              name="q"
              placeholder="Yono Games App search"
              className="flex-1 min-w-0 px-4 py-2.5 bg-white border-2 border-gray-300 rounded-l-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-green-600"
            />
            <button
              type="submit"
              className="bg-green-700 hover:bg-green-800 text-white px-5 py-2.5 rounded-r-md transition-colors flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" x2="16.65" y1="21" y2="16.65" />
              </svg>
            </button>
          </form>
        </div>

        {/* Telegram Join Button */}
        <div className="mt-4">
          <Link href="https://t.me/yonogamekatufan" target="_blank" className="inline-block">
            <div className="bg-green-700 hover:bg-green-800 rounded-full flex items-center justify-center gap-2 py-2 px-6 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="white">
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
              </svg>
              <span className="text-white text-xs font-bold">Join Telegram</span>
            </div>
          </Link>
        </div>
      </div>

      {/* Dynamic Game Banners - White BG, showing first 2 games */}
      {game1 && (
        <GameBanner game={game1} />
      )}
      {game2 && (
        <GameBanner game={game2} />
      )}
    </div>
  );
}

function GameBanner({ game }: { game: Game }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="p-3 md:p-4 flex flex-col sm:flex-row sm:items-center gap-3 md:gap-5">
        
        <div className="flex items-center gap-3 md:gap-5 flex-1 min-w-0">
          {/* Game Logo */}
          <Link href={`/game/${game.slug}`} className="shrink-0">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden border border-gray-200 shadow-sm relative">
              {game.logo ? (
                <Image src={game.logo} alt={game.title} fill className="object-cover" sizes="(max-width: 768px) 80px, 96px" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl bg-gray-100">🎮</div>
              )}
            </div>
          </Link>

          {/* Game Info */}
          <div className="flex-1 min-w-0">
            <Link href={`/game/${game.slug}`}>
              <h3 className="text-base md:text-xl font-black text-red-700 leading-tight truncate md:whitespace-normal" style={{ fontFamily: "var(--font-heading)" }}>
                {game.title} Yono Download
              </h3>
            </Link>
            <p className="text-xs md:text-sm text-green-700 font-medium mt-1">
              📱मोबाइल से BIND करते ही मिलेगा
            </p>
            {game.bonus && (
              <p className="text-xs md:text-sm text-green-700 font-medium">
                {game.bonus}
              </p>
            )}
            <p className="text-xs md:text-sm font-black text-gray-800 mt-1 bg-yellow-100 inline-block px-2 py-0.5 rounded">
              Minimum Withdrawal ₹100
            </p>
          </div>
        </div>

        {/* Download Button */}
        <div className="shrink-0 mt-1 sm:mt-0">
          <Link
            href={`/game/${game.slug}`}
            className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-4 md:px-5 py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 w-full sm:w-auto"
          >
            <svg className="w-5 h-5 fill-current animate-bounce" viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
            DOWNLOAD NOW
          </Link>
        </div>
      </div>
    </div>
  );
}
