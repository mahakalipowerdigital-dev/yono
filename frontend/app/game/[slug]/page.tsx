import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame, getGames } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import DownloadButton from "@/components/game/DownloadButton";
import FAQSection from "@/components/game/FAQSection";
import GameCard from "@/components/game/GameCard";
import StickyDownloadBanner from "@/components/layout/StickyDownloadBanner";
import Breadcrumb from "@/components/seo/Breadcrumb";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { game } = await getGame(slug);
    return {
      title: game.seoTitle || `${game.title} APK Download`,
      description: game.seoDescription || `Download ${game.title} APK latest version. ${game.bonus || ""}`,
      openGraph: {
        title: game.seoTitle || `${game.title} APK Download`,
        description: game.seoDescription || `Download ${game.title} APK`,
        images: game.logo ? [{ url: game.logo }] : [],
        type: "article",
      },
      twitter: { card: "summary_large_image" },
    };
  } catch {
    return { title: "Game Not Found" };
  }
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      <span className="stars-display text-lg">{"★".repeat(Math.floor(rating))}{"☆".repeat(5 - Math.floor(rating))}</span>
      <span className="text-sm text-muted-foreground">({rating})</span>
    </div>
  );
}

export default async function GamePage({ params }: PageProps) {
  const { slug } = await params;
  let game: any, related: any[] = [];
  let trending: any[] = [];
  let latest: any[] = [];

  try {
    const data = await getGame(slug);
    game = data.game;
    related = data.related || [];

    // Fetch trending and latest for internal linking
    try {
      const [trendingRes, latestRes] = await Promise.all([
        getGames({ trending: "true", limit: 4 }),
        getGames({ sort: "-createdAt", limit: 4 })
      ]);
      trending = trendingRes.games || [];
      latest = latestRes.games || [];
    } catch (e) {
      // Ignore if fetch fails, they are just sidebars
    }
  } catch {
    notFound();
  }

  if (!game) notFound();

  const formatDownloads = (n: number) => {
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M+`;
    if (n >= 1000) return `${(n / 1000).toFixed(0)}K+`;
    return `${n}+`;
  };

  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": game.title,
    "operatingSystem": "ANDROID",
    "applicationCategory": "GameApplication",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": game.rating || "4.5",
      "ratingCount": game.downloads && game.downloads > 0 ? game.downloads : 1500
    },
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
      />
      <div className="container-main py-6 pb-24 md:pb-6">
        {/* Breadcrumb with Schema */}
        <Breadcrumb items={[
          { label: game.category.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()), href: `/category/${game.category}` },
          { label: game.title },
        ]} />

        <div className="grid md:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Top Banners (Promoted/Trending) */}
            {trending && trending.length > 0 && (
              <div className="space-y-3">
                {trending.slice(0, 3).map((g) => (
                  <div key={g._id || g.slug} className="relative overflow-hidden bg-gradient-to-r from-card to-card/50 rounded-2xl border border-border p-4 flex items-center shadow-sm hover:shadow-md transition-all group">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                    <Link href={`/game/${g.slug}`} className="shrink-0 mr-4 relative z-10">
                      {g.logo ? (
                        <img src={g.logo} alt={g.title} className="w-16 h-16 rounded-2xl object-cover shadow-sm ring-2 ring-border/50 group-hover:ring-green-cta transition-all" />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center text-2xl shadow-sm ring-2 ring-border/50">🎮</div>
                      )}
                    </Link>
                    <div className="flex-1 min-w-0 relative z-10">
                      <h3 className="font-bold text-red-500 group-hover:text-red-400 text-lg md:text-xl leading-tight truncate transition-colors" style={{ fontFamily: "var(--font-heading)" }}>
                        <Link href={`/game/${g.slug}`}>{g.title} APK Download</Link>
                      </h3>
                      <p className="text-sm text-muted-foreground font-medium mt-1 truncate flex items-center gap-1">
                        <span className="text-yellow-500">🎁</span> BIND करते ही मिलेगा
                      </p>
                      <p className="text-sm font-bold mt-1 text-foreground flex items-center gap-1">
                        Withdrawal <span className="bg-green-cta/10 text-green-cta px-1.5 py-0.5 rounded text-xs">₹100</span>
                      </p>
                    </div>
                    <div className="hidden sm:block ml-4 shrink-0 relative z-10">
                      <Link href={`/game/${g.slug}`} className="bg-gradient-to-b from-red-500 to-red-700 hover:from-red-400 hover:to-red-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-[0_0_15px_rgba(239,68,68,0.3)] inline-flex items-center gap-2 transition-all transform hover:scale-105">
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
                        DOWNLOAD
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {/* Main Game Header Redesign - Premium Look */}
            <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-green-cta/30 to-border shadow-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-green-cta/5 to-transparent" />
              <div className="relative bg-card rounded-3xl p-6 lg:p-8 h-full">
                <div className="flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
                  
                  {/* Left Side: Logo & Rating */}
                  <div className="flex flex-col items-center gap-4 shrink-0">
                    <div className="w-36 h-36 rounded-3xl bg-gradient-to-br from-green-cta/20 to-gold/20 flex items-center justify-center overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/10 relative group">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      {game.logo ? (
                        <img src={game.logo} alt={game.title} className="w-full h-full object-cover rounded-3xl transform group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <span className="text-7xl">🎮</span>
                      )}
                    </div>
                    
                    <div className="bg-background/50 backdrop-blur-sm border border-border/50 rounded-full px-4 py-1.5 flex items-center gap-2 shadow-sm">
                      <div className="flex text-yellow-400 text-sm">
                        ★★★★<span className="text-yellow-400/30">★</span>
                      </div>
                      <div className="text-xs font-bold text-foreground">
                        {game.rating || "4.5"}
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Info & Actions */}
                  <div className="flex-1 space-y-5 w-full">
                    
                    <div>
                      <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-3">
                        {game.isNewGame && (
                          <Badge className="bg-green-cta/10 text-green-cta hover:bg-green-cta/20 border-0 rounded-full font-semibold uppercase text-[10px] tracking-wider px-3 py-1">New</Badge>
                        )}
                        <Badge className="bg-gold/10 text-gold hover:bg-gold/20 border-0 rounded-full font-semibold uppercase text-[10px] tracking-wider px-3 py-1">Verified ✅</Badge>
                        <Link href={`/category/${game.category}`}>
                          <Badge className="bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 border-0 rounded-full font-semibold uppercase text-[10px] tracking-wider px-3 py-1 capitalize">{game.category.replace(/-/g, " ")}</Badge>
                        </Link>
                      </div>
                      
                      <h1 className="text-3xl md:text-4xl font-extrabold leading-tight text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
                        {game.title} <span className="text-green-cta text-2xl md:text-3xl">APK</span>
                      </h1>
                      
                      {game.bonus && (
                        <p className="text-gold font-bold text-lg mt-1 flex items-center justify-center md:justify-start gap-1">
                          <span>🎁</span> Upto {game.bonus} Bonus Free
                        </p>
                      )}
                    </div>

                    <div className="w-full max-w-xs mx-auto md:mx-0">
                      <DownloadButton slug={game.slug} bonus={game.bonus} size="lg" isComingSoon={game.isComingSoon} releaseDate={game.releaseDate} />
                    </div>

                    {/* Premium Info Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-border/30">
                      <div className="bg-background/50 rounded-xl p-3 border border-border/50 text-center md:text-left">
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Updated</div>
                        <div className="text-sm font-bold text-foreground">Today</div>
                      </div>
                      <div className="bg-background/50 rounded-xl p-3 border border-border/50 text-center md:text-left">
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Size</div>
                        <div className="text-sm font-bold text-foreground">{game.size || "40MB"}</div>
                      </div>
                      <div className="bg-background/50 rounded-xl p-3 border border-border/50 text-center md:text-left">
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Version</div>
                        <div className="text-sm font-bold text-foreground">{game.version || "Latest"}</div>
                      </div>
                      <div className="bg-background/50 rounded-xl p-3 border border-border/50 text-center md:text-left">
                        <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Downloads</div>
                        <div className="text-sm font-bold text-foreground">{formatDownloads(game.downloads || 1000000)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description (Blog Area) */}
            {game.description && (
              <div className="bg-card rounded-3xl border border-border p-6 lg:p-8 shadow-sm">
                <h2 className="text-2xl font-bold mb-6 border-b border-border/50 pb-3 text-foreground flex items-center gap-2" style={{ fontFamily: "var(--font-heading)" }}>
                  <span className="text-green-cta">📖</span> Description
                </h2>
                <div
                  className="prose prose-sm md:prose-base max-w-none text-muted-foreground prose-headings:text-foreground prose-headings:font-bold prose-a:text-green-cta hover:prose-a:text-green-cta-hover"
                  dangerouslySetInnerHTML={{ __html: game.description }}
                />
              </div>
            )}

            {/* How To Download */}
            {game.howToDownload && (
              <div className="bg-gradient-to-br from-card to-card/50 rounded-2xl border border-green-cta/20 p-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-cta/5 rounded-bl-full -z-10" />
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-foreground" style={{ fontFamily: "var(--font-heading)" }}>
                  <span className="bg-green-cta/10 text-green-cta p-2 rounded-lg inline-flex">📲</span>
                  How To Download & Install
                </h2>
                <div
                  className="how-to-download-steps"
                  dangerouslySetInnerHTML={{ __html: game.howToDownload }}
                />
              </div>
            )}

            {/* Screenshots */}
            {game.screenshots && game.screenshots.length > 0 && (
              <div className="bg-card rounded-2xl border border-border p-6">
                <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "var(--font-heading)" }}>
                  📸 Screenshots
                </h2>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {game.screenshots.map((url: string, i: number) => (
                    <img
                      key={i}
                      src={url}
                      alt={`${game.title} screenshot ${i + 1}`}
                      className="w-48 h-auto rounded-lg border border-border flex-shrink-0"
                      loading="lazy"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* FAQ */}
            <div className="bg-card rounded-2xl border border-border p-6">
              <FAQSection faq={game.faq} gameTitle={game.title} />
            </div>

            {/* Tags */}
            {game.tags && game.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {game.tags.map((tag: string) => (
                  <Link key={tag} href={`/tag/${tag}`}>
                    <Badge variant="secondary" className="hover:bg-green-cta/10 transition-colors cursor-pointer">
                      #{tag}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Quick Download Card */}
            <div className="bg-card rounded-2xl border border-border p-6 sticky top-20 hidden md:block">
              <h3 className="font-bold mb-4" style={{ fontFamily: "var(--font-heading)" }}>
                Quick Download
              </h3>
              <DownloadButton slug={game.slug} bonus={game.bonus} size="lg" isComingSoon={game.isComingSoon} releaseDate={game.releaseDate} />

              <Separator className="my-4" />

              <div className="text-xs text-muted-foreground space-y-1">
                <p>✅ 100% Safe & Verified</p>
                <p>✅ Free Download</p>
                <p>✅ Latest Version</p>
              </div>
            </div>

            {/* Related Games */}
            {related && related.length > 0 && (
              <div>
                <h3 className="font-bold mb-4 text-lg" style={{ fontFamily: "var(--font-heading)" }}>
                  🎮 More {game.category.replace(/-/g, " ")} Games
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-1 gap-3">
                  {related.slice(0, 4).map((g) => (
                    <GameCard key={g._id || g.slug} game={g} />
                  ))}
                </div>
              </div>
            )}

            {/* Trending Games */}
            {trending && trending.length > 0 && (
              <div className="mt-8">
                <h3 className="font-bold mb-4 text-lg" style={{ fontFamily: "var(--font-heading)" }}>
                  🔥 Trending APK Apps
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-1 gap-3">
                  {trending.map((g) => (
                    <GameCard key={g._id || g.slug} game={g} />
                  ))}
                </div>
              </div>
            )}

            {/* Latest Downloads */}
            {latest && latest.length > 0 && (
              <div className="mt-8">
                <h3 className="font-bold mb-4 text-lg" style={{ fontFamily: "var(--font-heading)" }}>
                  🆕 Latest Downloads
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-1 gap-3">
                  {latest.map((g) => (
                    <GameCard key={g._id || g.slug} game={g} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Banner (mobile) */}
      <StickyDownloadBanner slug={game.slug} title={game.title} bonus={game.bonus} isComingSoon={game.isComingSoon} releaseDate={game.releaseDate} />
    </>
  );
}
