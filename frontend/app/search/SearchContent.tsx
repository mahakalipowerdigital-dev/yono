"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { searchGames } from "@/lib/api";
import GameGrid from "@/components/game/GameGrid";
import { Input } from "@/components/ui/input";
import type { Game } from "@/lib/types";

export default function SearchPageContent({ defaultGames = [] }: { defaultGames?: Game[] }) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Game[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const performSearch = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await searchGames(q);
      setResults(data.games);
    } catch {
      setResults([]);
    }
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  return (
    <div className="container-main py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-6" style={{ fontFamily: "var(--font-heading)" }}>
        🔍 Search Games
      </h1>

      <form onSubmit={handleSubmit} className="mb-8">
        <div className="relative max-w-xl">
          <Input
            type="search"
            placeholder="Search by game name, category, or tag..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10 py-3 text-base"
            id="search-page-input"
            autoFocus
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18" height="18" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </div>
      </form>

      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin h-8 w-8 border-2 border-green-cta border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-muted-foreground">Searching...</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <GameGrid games={results} title={`Results for "${query}"`} />
      )}

      {!loading && !searched && !query && defaultGames && defaultGames.length > 0 && (
        <GameGrid games={defaultGames} title="All Games" icon="🎮" />
      )}

      {!loading && searched && results.length === 0 && (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">😕</p>
          <p className="text-muted-foreground">No games found for &ldquo;{query}&rdquo;</p>
        </div>
      )}
    </div>
  );
}
