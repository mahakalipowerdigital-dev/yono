"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../layout";
import { getAdminGames, deleteGame } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { Game } from "@/lib/types";

type PaginationInfo = {
  page: number;
  limit: number;
  total: number;
  pages: number;
};

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | "...")[] = [1];
  if (current > 3) pages.push("...");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  if (current < total - 2) pages.push("...");
  pages.push(total);
  return pages;
}

export default function AdminGamesPage() {
  const { token } = useAuth();
  const [games, setGames] = useState<Game[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(50);
  const [queryReady, setQueryReady] = useState(false);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 50,
    total: 0,
    pages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlPage = Math.max(1, parseInt(params.get("page") || "1", 10) || 1);
    const parsedLimit = Number(params.get("limit"));
    const urlLimit = [25, 50, 100].includes(parsedLimit) ? parsedLimit : 50;
    setPage(urlPage);
    setLimit(urlLimit);
    setQueryReady(true);
  }, []);

  useEffect(() => {
    if (!queryReady) return;
    const params = new URLSearchParams();
    if (page > 1) params.set("page", String(page));
    if (limit !== 50) params.set("limit", String(limit));
    const qs = params.toString();
    const targetUrl = qs ? `/admin/games?${qs}` : "/admin/games";
    window.history.replaceState(null, "", targetUrl);
  }, [queryReady, page, limit]);

  const fetchGames = useCallback(async () => {
    if (!token || !queryReady) return;
    setLoading(true);
    setError("");
    try {
      const data = await getAdminGames(token, page, limit);
      if (data.pagination.pages > 0 && page > data.pagination.pages) {
        setPage(data.pagination.pages);
        return;
      }
      setGames(data.games);
      setPagination(data.pagination);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to load games");
    }
    setLoading(false);
  }, [token, page, limit, queryReady]);

  useEffect(() => {
    fetchGames();
  }, [fetchGames]);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.pages || newPage === page) return;
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    if (!token) return;
    try {
      await deleteGame(token, id);
      if (games.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        fetchGames();
      }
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

  const startItem = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(pagination.page * pagination.limit, pagination.total);
  const pageNumbers = getPageNumbers(pagination.page, pagination.pages);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
            🎮 All Games ({pagination.total})
          </h1>
          {pagination.total > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Showing {startItem}–{endItem} of {pagination.total} games
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Per page:</span>
            <select
              value={limit}
              onChange={(e) => handleLimitChange(Number(e.target.value))}
              className="h-8 rounded-lg border border-border bg-card px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-green-cta"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>
          <Link href="/admin/games/new">
            <Button className="bg-green-cta hover:bg-green-cta-hover">➕ Add Game</Button>
          </Link>
        </div>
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
        <>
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
                  <Link href={`/admin/games/${game._id}/edit?page=${pagination.page}&limit=${pagination.limit}`}>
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

          {pagination.pages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Page {pagination.page} of {pagination.pages}
              </p>
              <div className="flex items-center gap-1.5 flex-wrap">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                >
                  ← Previous
                </Button>
                {pageNumbers.map((item, idx) =>
                  item === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-2 text-xs text-muted-foreground">
                      ...
                    </span>
                  ) : (
                    <Button
                      key={item}
                      variant={item === pagination.page ? "default" : "outline"}
                      size="sm"
                      className={
                        item === pagination.page
                          ? "bg-green-cta hover:bg-green-cta-hover text-white"
                          : ""
                      }
                      onClick={() => handlePageChange(item)}
                    >
                      {item}
                    </Button>
                  )
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                >
                  Next →
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
