import HomeGameSection from "@/components/home/HomeGameSection";
import { getGames } from "@/lib/api";
import TopSection from "@/components/home/TopSection";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.yonogamekaatufaan.com";

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "YonoGameKaaTufan",
  "url": SITE_URL,
  "logo": `${SITE_URL}/yonogamekaatufan.jpg`
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "YonoGameKaaTufan",
  "url": SITE_URL,
  "potentialAction": {
    "@type": "SearchAction",
    "target": `${SITE_URL}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string"
  }
};

export default async function HomePage() {
  let allGames: import("@/lib/types").Game[] = [];
  let newGames: import("@/lib/types").Game[] = [];

  try {
    const [allRes, newRes] = await Promise.all([
      getGames({ limit: 100 }),
      getGames({ featured: "true", limit: 50 }),
    ]);
    allGames = allRes.games;
    newGames = newRes.games;
  } catch {
    allGames = [];
    newGames = [];
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <div className="container-main py-4">
        {/* Top Section: Hero, Search, Dynamic Banners */}
        <TopSection topGames={allGames.slice(0, 2)} />

        {/* Games Grid */}
        {allGames.length > 0 && (
          <HomeGameSection allGames={allGames} newGames={newGames} />
        )}

        {/* Empty state */}
        {allGames.length === 0 && (
          <div className="text-center py-16">
            <p className="text-5xl mb-3">🎮</p>
            <h2 className="text-xl font-bold mb-2 text-gray-700" style={{ fontFamily: "var(--font-heading)" }}>
              Coming Soon
            </h2>
            <p className="text-gray-500 text-sm">
              We are adding new games and apps. Please check back later!
            </p>
          </div>
        )}
      </div>
    </>
  );
}
