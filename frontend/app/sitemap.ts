import type { MetadataRoute } from "next";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.yonogamekaatufaan.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    // Homepage
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "daily", priority: 1 },

    // SEO Landing Pages (high priority)
    { url: `${SITE_URL}/yono-apk-download`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/yono-games`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/yono-rummy`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },

    // Search
    { url: `${SITE_URL}/search`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.5 },

    // Static / Trust pages
    { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/contact-us`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/terms-of-use`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/disclaimer`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    // Fetch all games
    const gamesRes = await fetch(`${API_BASE}/games?limit=500`, { cache: "no-store" });
    if (gamesRes.ok) {
      const { games } = await gamesRes.json();
      for (const game of games) {
        entries.push({
          url: `${SITE_URL}/game/${game.slug}`,
          lastModified: new Date(game.updatedAt || game.createdAt),
          changeFrequency: "weekly",
          priority: 0.8,
        });
      }
    }

    // Fetch categories
    const catRes = await fetch(`${API_BASE}/categories`, { cache: "no-store" });
    if (catRes.ok) {
      const { categories } = await catRes.json();
      for (const cat of categories) {
        entries.push({
          url: `${SITE_URL}/category/${cat.slug}`,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }
  } catch {
    // Return basic sitemap if API is down
  }

  return entries;
}
