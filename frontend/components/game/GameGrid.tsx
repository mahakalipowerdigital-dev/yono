import GameCard from "./GameCard";
import type { Game } from "@/lib/types";

export default function GameGrid({
  games,
  title,
  icon,
}: {
  games: Game[];
  title?: string;
  icon?: string;
}) {
  if (!games || games.length === 0) return null;

  return (
    <section className="mb-10">
      {title && (
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{ fontFamily: "var(--font-heading)" }}>
          {icon && <span className="text-2xl">{icon}</span>}
          {title}
        </h2>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {games.map((game) => (
          <GameCard key={game._id || game.slug} game={game} />
        ))}
      </div>
    </section>
  );
}
