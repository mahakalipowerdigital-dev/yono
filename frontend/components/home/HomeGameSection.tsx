"use client";

import { useState } from "react";
import type { Game } from "@/lib/types";
import GameGrid from "@/components/game/GameGrid";

interface Props {
  allGames: Game[];
  newGames: Game[];
}

export default function HomeGameSection({ allGames, newGames }: Props) {
  const [activeTab, setActiveTab] = useState<"all" | "new">("all");

  const displayGames = activeTab === "all" ? allGames : newGames;

  return (
    <section className="mb-10">
      {/* Filter Tabs */}
      <div className="flex justify-center mb-8">
        <div className="bg-muted p-1 rounded-full inline-flex border border-border">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${
              activeTab === "all" 
                ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md" 
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            All Games
          </button>
          <button
            onClick={() => setActiveTab("new")}
            className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${
              activeTab === "new" 
                ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md" 
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            New Games
          </button>
        </div>
      </div>

      {/* Grid */}
      <GameGrid 
        games={displayGames} 
        title={activeTab === "all" ? "All Games" : "New Games"} 
        icon={activeTab === "all" ? "🎮" : "⭐"} 
      />
    </section>
  );
}
