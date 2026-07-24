import Link from "next/link";
import Image from "next/image";
import type { Game } from "@/lib/types";

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return (
    <span className="stars-display text-xs" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(full)}
      {half ? "★" : ""}
      {"☆".repeat(empty)}
    </span>
  );
}

export default function GameCard({ game }: { game: Game }) {
  return (
    <Link href={`/game/${game.slug}`} id={`game-card-${game.slug}`} className="block h-full group">
      <div className="game-card-hover bg-white rounded-lg border border-gray-200 p-3 flex flex-col items-center text-center gap-1.5 h-full cursor-pointer relative overflow-hidden">
        
        {/* NEW ribbon */}
        {game.isNewGame && (
          <div className="new-ribbon">NEW</div>
        )}

        {/* Coming Soon badge */}
        {game.isComingSoon && (
          <div className="absolute top-1 right-1 z-10">
            <span className="bg-blue-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">
              SOON
            </span>
          </div>
        )}

        {/* Game Icon */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0 relative">
          {game.logo ? (
            <Image src={game.logo} alt={game.title} fill className="object-cover rounded-xl" sizes="(max-width: 640px) 64px, 80px" />
          ) : (
            <span className="text-4xl">🎮</span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-xs leading-tight line-clamp-2 text-gray-800" style={{ fontFamily: "var(--font-heading)" }}>
          {game.title}
        </h3>

        {/* Latest label */}
        <span className="text-[10px] text-orange-500 font-medium">Latest</span>

        {/* Star Rating */}
        <StarRating rating={game.rating} />

        {/* Bonus */}
        {game.bonus && (
          <span className="text-[10px] font-semibold text-green-700">{game.bonus}</span>
        )}
      </div>
    </Link>
  );
}
