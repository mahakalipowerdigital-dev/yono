"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../layout";
import { getAdminGames, deleteGame } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { Game } from "@/lib/types";

export default function AdminGamesPage() {
  const { token } = useAuth();
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchGames = async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await getAdminGames(token);
      setGames(data.games);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load games");
    }
    setLoading(false);
  };

  useEffect(() => { fetchGames(); }, [token]);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    if (!token) return;
    try {
      await deleteGame(token, id);
      fetchGames();
    } catch (err: any) {
      alert(err.message || "Delete failed");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin h-8 w-8 border-2 border-green-cta border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-4xl">⚠️</p>
        <p className="text-red-500">{error}</p>
        <Button onClick={fetchGames} variant="outline">Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
          🎮 All Games ({games.length})
        </h1>
        <Link href="/admin/games/new">
          <Button className="bg-green-cta hover:bg-green-cta-hover">➕ Add Game</Button>
        </Link>
      </div>

      {games.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-muted-foreground mb-4">No games yet</p>
          <Link href="/admin/games/new">
            <Button className="bg-green-cta hover:bg-green-cta-hover">Add Your First Game</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {games.map((game) => (
            <div
              key={game._id}
              className="bg-card border border-border rounded-xl p-4 flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
                {game.logo ? (
                  <img src={game.logo} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl">🎮</span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-sm">{game.title}</h3>
                  <Badge variant="secondary" className="text-xs capitalize">{game.category}</Badge>
                  {game.featured && <Badge className="text-xs bg-gold/20 text-gold border-gold/30">Featured</Badge>}
                  <Badge className="text-xs bg-blue-100 text-blue-700 hover:bg-blue-200">Pos: {game.position ?? 1000}</Badge>
                  {!game.isActive && <Badge variant="destructive" className="text-xs">Inactive</Badge>}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  v{game.version} • {game.downloads} downloads • ⭐ {game.rating}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <Link href={`/game/${game.slug}`} target="_blank">
                  <Button variant="ghost" size="sm" className="text-xs">View</Button>
                </Link>
                <Link href={`/admin/games/${game._id}/edit`}>
                  <Button variant="outline" size="sm" className="text-xs">Edit</Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-red-500 hover:text-red-600"
                  onClick={() => handleDelete(game._id, game.title)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
