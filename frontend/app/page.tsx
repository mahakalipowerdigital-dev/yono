import Link from "next/link";
import HomeGameSection from "@/components/home/HomeGameSection";
import { getGames, getCategories } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import InternalLinkSection from "@/components/seo/InternalLinkSection";
import TopSection from "@/components/home/TopSection";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://yonogamekaatufan.com";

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
    // Fallback: show empty state if API is down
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
      <div className="container-main py-8">
        {/* Top Section: Banner, Podium, Telegram */}
        {allGames.length > 0 && (
          <TopSection topGames={allGames.slice(0, 3)} />
        )}

        {/* Filterable Games Section */}
        {allGames.length > 0 && (
          <HomeGameSection allGames={allGames} newGames={newGames} />
        )}

        {/* Internal Links to SEO Pages */}
        <InternalLinkSection />

        {/* Empty state */}
        {allGames.length === 0 && (
          <div className="text-center py-20">
            <p className="text-6xl mb-4">🎮</p>
            <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-heading)" }}>
              Coming Soon
            </h2>
            <p className="text-muted-foreground">
              We are adding new games and apps. Please check back later!
            </p>
          </div>
        )}
      </div>
    </>
  );
}
