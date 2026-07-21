import Link from 'next/link';
import type { Game } from '@/lib/types';
import { Crown, Send } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function TopSection({ topGames }: { topGames: Game[] }) {
  const game1 = topGames[0];
  const game2 = topGames[1];
  const game3 = topGames[2];

  return (
    <div className="w-full space-y-6 mb-10 mt-6">
      {/* 1. Simple Disclaimer Banner */}
      <div className="rounded-xl overflow-hidden bg-gradient-to-r from-yellow-700 via-yellow-600 to-yellow-800 text-white p-6 flex flex-col items-center justify-center text-center relative border-2 border-yellow-500/50 shadow-lg shadow-yellow-900/20">
        <div className="absolute top-0 right-0 bg-red-600 text-white text-[10px] md:text-xs font-bold px-3 py-1 rounded-bl-lg">
          18+ ONLY
        </div>
        <Badge variant="outline" className="mb-2 bg-black/40 text-yellow-300 border-yellow-500/50 text-[10px] md:text-xs px-4 py-1">
          YonoGameKaaTufan Informs You
        </Badge>
        <h2 className="text-lg md:text-2xl font-black uppercase tracking-wider mb-2 text-yellow-100 drop-shadow-md">
          India's Top Games Download Platform
        </h2>
        <p className="text-[10px] md:text-xs text-yellow-100/80 max-w-2xl font-medium leading-relaxed">
          The apps listed on YonoGameKaaTufan are not operated by us. These apps involve financial risk and can be addictive. Please play at your own risk.
        </p>
      </div>

      {/* 2. Top 3 Podium */}
      {(game1 || game2 || game3) && (
        <div className="flex justify-center items-end gap-1 md:gap-4 pt-16 pb-4 h-64 md:h-72">
          {/* Rank 2 (Left) */}
          <PodiumCard game={game2} rank={2} color="silver" height="h-[80%]" />
          
          {/* Rank 1 (Center) */}
          <PodiumCard game={game1} rank={1} color="gold" height="h-full" />
          
          {/* Rank 3 (Right) */}
          <PodiumCard game={game3} rank={3} color="bronze" height="h-[70%]" />
        </div>
      )}

      {/* 3. Telegram Banner */}
      <Link href="https://t.me/+-g4nKzzWKn9mZjk1" target="_blank" className="block">
        <div className="bg-white rounded-xl p-3 md:p-4 flex items-center justify-between shadow-md hover:shadow-lg transition-shadow border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="bg-[#0088cc] p-2 md:p-3 rounded-full text-white">
              <Send className="w-5 h-5 md:w-6 md:h-6 ml-[-2px] mt-[2px]" />
            </div>
            <span className="text-[#0088cc] font-bold text-sm md:text-xl">Join Our Telegram Channel</span>
          </div>
          <div className="bg-[#0088cc] text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-[#0077b3] transition-colors text-sm md:text-base">
            <Send size={16} /> Join Now
          </div>
        </div>
      </Link>
    </div>
  );
}

function PodiumCard({ game, rank, color, height }: { game?: Game, rank: number, color: string, height: string }) {
  if (!game) {
    return <div className={`w-1/3 max-w-[160px] ${height} opacity-0`}></div>; // Placeholder to keep spacing
  }
  
  const colors = {
    gold: {
      bg: "bg-gradient-to-t from-red-600 to-red-400",
      border: "border-red-500",
      crown: "text-yellow-400 fill-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]",
      ribbon: "bg-gradient-to-r from-yellow-500 via-yellow-300 to-yellow-500 text-yellow-900"
    },
    silver: {
      bg: "bg-gradient-to-t from-slate-500 to-slate-300",
      border: "border-slate-400",
      crown: "text-slate-200 fill-slate-200 drop-shadow-[0_0_8px_rgba(226,232,240,0.8)]",
      ribbon: "bg-gradient-to-r from-slate-300 via-white to-slate-300 text-slate-800"
    },
    bronze: {
      bg: "bg-gradient-to-t from-orange-600 to-orange-400",
      border: "border-orange-500",
      crown: "text-orange-300 fill-orange-300 drop-shadow-[0_0_8px_rgba(253,186,116,0.8)]",
      ribbon: "bg-gradient-to-r from-orange-400 via-orange-200 to-orange-400 text-orange-950"
    }
  }[color as "gold" | "silver" | "bronze"];

  return (
    <div className={`relative flex flex-col items-center w-1/3 max-w-[160px] ${height} ${colors.bg} rounded-t-lg shadow-xl justify-end pb-4 border-t-2 ${colors.border}`}>
      {/* Logo & Crown Container */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-[60%] z-10 flex flex-col items-center">
        {/* Crown */}
        <div className={`absolute -top-5 md:-top-7 ${rank === 1 ? '-left-2 md:-left-4 scale-125 -rotate-12' : '-left-1 -rotate-[15deg]'} z-20 drop-shadow-2xl`}>
          <Crown size={rank === 1 ? 48 : 36} className={colors.crown} />
        </div>
        
        {/* Game Logo */}
        <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border-4 border-white/20 shadow-[0_8px_16px_rgba(0,0,0,0.4)] overflow-hidden bg-card">
          {game.logo ? (
            <img src={game.logo} alt={game.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl bg-muted">🎮</div>
          )}
        </div>
      </div>

      {/* Rank Ribbon */}
      <div className={`absolute top-1/2 md:top-[45%] -translate-y-1/2 w-[110%] text-center py-1 font-black text-sm md:text-base rounded shadow-lg ${colors.ribbon} z-20 border border-black/10`}>
        NO{rank}
      </div>

      {/* Info & Button */}
      <div className="flex flex-col items-center mt-auto z-10 w-full px-2 pt-16 md:pt-14">
        <h3 className="text-white font-bold text-xs md:text-base text-center truncate w-full drop-shadow-md mb-2">
          {game.title}
        </h3>
        <Link href={`/game/${game.slug}`} className="w-full">
          <button className="w-full bg-gradient-to-b from-green-400 to-green-600 hover:from-green-300 hover:to-green-500 border border-green-300 rounded-full py-1.5 md:py-2 text-white text-[10px] md:text-sm font-black shadow-[0_4px_0_rgb(21,128,61)] active:shadow-none active:translate-y-[4px] transition-all">
            Download
          </button>
        </Link>
      </div>
    </div>
  );
}
