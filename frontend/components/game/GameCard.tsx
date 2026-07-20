import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { Game } from "@/lib/types";

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  return (
    <span className="stars-display text-xs" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(full)}
      {half ? "½" : ""}
      {"☆".repeat(5 - full - half)}
    </span>
  );
}

import CountdownTimer from "./CountdownTimer";

export default function GameCard({ game }: { game: Game }) {
  return (
    <Link href={`/game/${game.slug}`} id={`game-card-${game.slug}`} className="block h-full group">
      <div className="game-card-hover bg-card rounded-xl border border-border p-4 flex flex-col items-center text-center gap-2 h-full cursor-pointer relative overflow-hidden transition-all duration-300">
        
        {/* Coming Soon Tag */}
        {game.isComingSoon ? (
          <div className="absolute top-2 right-2 z-10 flex items-center">
            <span className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-sm shadow-sm uppercase tracking-wider">
              SOON
            </span>
          </div>
        ) : game.isNewGame ? (
          <div className="absolute top-2 right-2 z-10 flex items-center">
            <span className="relative flex h-2.5 w-2.5 mr-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
            <span className="bg-gradient-to-r from-red-500 to-pink-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-sm shadow-sm uppercase tracking-wider">
              NEW
            </span>
          </div>
        ) : null}

        {/* Logo */}
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-cta/20 to-gold/20 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
          {game.logo ? (
            <img src={game.logo} alt={game.title} className="w-full h-full object-cover rounded-2xl" loading="lazy" />
          ) : (
            <span className="text-4xl">🎮</span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-sm leading-tight line-clamp-2 text-card-foreground" style={{ fontFamily: "var(--font-heading)" }}>
          {game.title}
        </h3>

        {/* Version */}
        <span className="text-xs text-muted-foreground">v{game.version}</span>

        {/* Rating or Countdown */}
        {game.isComingSoon && game.releaseDate ? (
          <div className="mt-1 w-full flex justify-center">
            <CountdownTimer targetDate={game.releaseDate} size="sm" />
          </div>
        ) : (
          <StarRating rating={game.rating} />
        )}

        {/* Category Badge */}
        <Badge variant="secondary" className="text-xs capitalize">
          {game.category.replace(/-/g, " ")}
        </Badge>

        {/* Bonus highlight */}
        {game.bonus && (
          <span className="text-xs font-semibold text-green-cta">{game.bonus}</span>
        )}
      </div>
    </Link>
  );
}
