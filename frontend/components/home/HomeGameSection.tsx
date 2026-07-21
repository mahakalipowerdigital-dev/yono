"use client";

import type { Game } from "@/lib/types";
import GameGrid from "@/components/game/GameGrid";

interface Props {
  allGames: Game[];
  newGames: Game[];
}

export default function HomeGameSection({ allGames, newGames }: Props) {
  return (
    <div>
      {/* Latest Yono Apps heading */}
      <h2 className="text-lg font-bold mb-3 text-gray-800 border-b-2 border-green-700 pb-2 inline-block" style={{ fontFamily: "var(--font-heading)" }}>
        Latest Yono Apps
      </h2>

      {/* All Games Grid */}
      <div className="mt-4">
        <GameGrid games={allGames} />
      </div>
    </div>
  );
}
