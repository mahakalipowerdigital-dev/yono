import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getGame, getGames } from "@/lib/api";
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
      <span className="stars-display text-base">{"★".repeat(Math.floor(rating))}{"☆".repeat(5 - Math.floor(rating))}</span>
      <span className="text-xs text-gray-500">({rating})</span>
    </div>
  );
}

export default async function GamePage({ params }: PageProps) {
  const { slug } = await params;
  let game: any, related: any[] = [];
  let latest: any[] = [];

  try {
    const data = await getGame(slug);
    game = data.game;
    related = data.related || [];

    try {
      const latestRes = await getGames({ sort: "-createdAt", limit: 5 });
      latest = latestRes.games || [];
    } catch {
      // Ignore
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
      <div className="container-main py-4 pb-24 md:pb-6">
        {/* Search Bar at the top */}
        <div className="mb-4">
          <form action="/search" method="GET" className="flex">
            <input
              type="text"
              name="q"
              placeholder="Yono App Search"
              className="flex-1 px-4 py-2 bg-white border-2 border-gray-300 rounded-l-md text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-green-600"
            />
            <button type="submit" className="bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-r-md transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" />
              </svg>
            </button>
          </form>
        </div>

        {/* Dynamic Game Banners */}
        {latest && latest.length >= 2 && (
          <div className="space-y-2 mb-4">
            {latest.slice(0, 2).map((g) => (
              <div key={g._id || g.slug} className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                <div className="flex items-center p-3 gap-3">
                  <Link href={`/game/${g.slug}`} className="shrink-0">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border border-gray-200 relative">
                      {g.logo ? (
                        <Image src={g.logo} alt={g.title} fill className="object-cover" sizes="(max-width: 768px) 64px, 80px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-3xl bg-gray-100">🎮</div>
                      )}
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/game/${g.slug}`}>
                      <h3 className="text-sm md:text-lg font-black text-red-700 leading-tight" style={{ fontFamily: "var(--font-heading)" }}>
                        {g.title} Best Yono Game&apos;s 2025
                      </h3>
                    </Link>
                    <p className="text-[10px] md:text-xs text-green-700 font-medium mt-0.5">📱मोबाइल से BIND करते ही मिलेगा</p>
                    {g.bonus && <p className="text-[10px] md:text-xs text-green-700">{g.bonus}</p>}
                    <p className="text-xs md:text-base font-black text-gray-800 mt-0.5">Minimum Withdrawal ₹100</p>
                  </div>
                  <div className="shrink-0 hidden sm:block">
                    <Link href={`/game/${g.slug}`} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 transition-colors shadow-md">
                      <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
                      DOWNLOAD
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid md:grid-cols-[1fr_280px] gap-6">
          {/* Left Column - Main Content */}
          <div className="space-y-5">
            {/* Breadcrumb */}
            <Breadcrumb items={[
              { label: "All Yono App List", href: "/search" },
              { label: game.title },
            ]} />

            {/* Game Title */}
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-gray-800 leading-tight" style={{ fontFamily: "var(--font-heading)" }}>
                {game.title} APK Download {game.bonus ? `& Get ${game.bonus}` : ""}
              </h1>
              <p className="text-orange-500 text-sm font-medium mt-1">Latest</p>
            </div>

            {/* Tag Pills */}
            <div className="flex flex-wrap gap-2">
              <Link href="/search" className="bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded hover:bg-green-800 transition-colors">
                All Yono App List
              </Link>
              <Link href="/search" className="bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded hover:bg-green-800 transition-colors">
                Latest New Games
              </Link>
              <Link href={`/category/${game.category}`} className="bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded hover:bg-green-800 transition-colors capitalize">
                {game.category.replace(/-/g, " ")}
              </Link>
            </div>

            {/* Game Info Card */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
                {/* Game Logo */}
                <div className="shrink-0">
                  <div className="w-28 h-28 rounded-xl overflow-hidden border border-gray-200 relative">
                    {game.logo ? (
                      <Image src={game.logo} alt={game.title} fill className="object-cover" sizes="112px" priority />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl bg-gray-100">🎮</div>
                    )}
                  </div>
                  {/* Download Button below logo */}
                  <div className="mt-3">
                    <DownloadButton slug={game.slug} bonus={game.bonus} size="sm" isComingSoon={game.isComingSoon} releaseDate={game.releaseDate} />
                  </div>
                  {/* Rating */}
                  <div className="flex items-center gap-2 mt-2">
                    <StarRating rating={game.rating || 4.5} />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5">Votes: {formatDownloads(game.downloads || 1000)}</p>
                </div>

                {/* Game Details Grid */}
                <div className="flex-1 w-full">
                  <h3 className="font-bold text-gray-800 text-sm mb-3">{game.title}</h3>
                  <div className="grid grid-cols-3 gap-y-3 text-xs">
                    <div>
                      <div className="font-bold text-gray-700">Updated</div>
                      <div className="text-orange-500">Today</div>
                    </div>
                    <div>
                      <div className="font-bold text-gray-700">Size</div>
                      <div className="text-gray-500">{game.size || "40.MB"}</div>
                    </div>
                    <div>
                      <div className="font-bold text-gray-700">Version</div>
                      <div className="text-gray-500">{game.version || "Latest"}</div>
                    </div>
                    <div>
                      <div className="font-bold text-gray-700">Requirements</div>
                      <div className="text-gray-500">Android</div>
                    </div>
                    <div>
                      <div className="font-bold text-gray-700">Downloads</div>
                      <div className="text-gray-500">{formatDownloads(game.downloads || 1000000)}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            {game.description && (
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <h2 className="text-lg font-bold text-gray-700 mb-1 uppercase tracking-wide" style={{ fontFamily: "var(--font-heading)" }}>
                  Description
                </h2>
                <div className="w-12 h-1 bg-green-700 mb-4"></div>
                <div
                  className="prose prose-sm max-w-none text-gray-600 prose-headings:text-gray-800 prose-headings:font-bold prose-a:text-blue-600"
                  dangerouslySetInnerHTML={{ __html: game.description }}
                />

                {/* Action Buttons in description */}
                <div className="flex flex-wrap gap-3 mt-6">
                  <DownloadButton slug={game.slug} bonus={game.bonus} size="lg" isComingSoon={game.isComingSoon} releaseDate={game.releaseDate} />
                </div>
              </div>
            )}

            {/* How To Download */}
            {game.howToDownload && (
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <h2 className="text-lg font-bold text-gray-700 mb-1" style={{ fontFamily: "var(--font-heading)" }}>
                  How To Download {game.title} APK
                </h2>
                <div className="w-12 h-1 bg-green-700 mb-4"></div>
                <div
                  className="how-to-download-steps"
                  dangerouslySetInnerHTML={{ __html: game.howToDownload }}
                />
              </div>
            )}

            {/* Screenshots */}
            {game.screenshots && game.screenshots.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <h2 className="text-base font-bold text-gray-700 mb-3" style={{ fontFamily: "var(--font-heading)" }}>
                  Screenshots
                </h2>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {game.screenshots.map((url: string, i: number) => (
                    <Image
                      key={i}
                      src={url}
                      alt={`${game.title} screenshot ${i + 1}`}
                      width={160}
                      height={320}
                      className="w-40 h-auto rounded-lg border border-gray-200 flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* FAQ */}
            <div className="bg-white rounded-lg border border-gray-200 p-5">
              <FAQSection faq={game.faq} gameTitle={game.title} />
            </div>

            {/* Related Apps */}
            {related && related.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <h2 className="text-lg font-bold text-gray-700 mb-1 uppercase tracking-wide" style={{ fontFamily: "var(--font-heading)" }}>
                  Related Apps
                </h2>
                <div className="w-12 h-1 bg-green-700 mb-4"></div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                  {related.slice(0, 5).map((g) => (
                    <GameCard key={g._id || g.slug} game={g} />
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {game.tags && game.tags.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 p-5">
                <h2 className="text-lg font-bold text-gray-700 mb-1 uppercase tracking-wide" style={{ fontFamily: "var(--font-heading)" }}>
                  Tags
                </h2>
                <div className="w-12 h-1 bg-green-700 mb-4"></div>
                <div className="flex flex-wrap gap-2">
                  {game.tags.map((tag: string) => (
                    <Link key={tag} href={`/tag/${tag}`} className="bg-green-700 text-white text-xs font-bold px-3 py-1.5 rounded hover:bg-green-800 transition-colors">
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Sidebar (hidden on mobile, shows on md+) */}
          <div className="hidden md:block space-y-5">
            {/* Sidebar Search */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <form action="/search" method="GET" className="flex">
                <input
                  type="text"
                  name="q"
                  placeholder="Search..."
                  className="flex-1 px-3 py-2 bg-gray-50 border border-gray-300 rounded-l text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-green-600"
                />
                <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-r text-xs font-bold transition-colors">
                  Search
                </button>
              </form>
            </div>

            {/* Recent Posts */}
            {latest && latest.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="font-bold text-gray-700 text-sm mb-3 uppercase tracking-wide">
                  Recent Posts
                </h3>
                <div className="space-y-3">
                  {latest.map((g) => (
                    <Link key={g._id || g.slug} href={`/game/${g.slug}`} className="flex items-start gap-3 group">
                      <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200 relative">
                        {g.logo ? (
                          <Image src={g.logo} alt={g.title} fill className="object-cover" sizes="48px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl bg-gray-100">🎮</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-700 group-hover:text-green-700 transition-colors leading-tight line-clamp-2">
                          {g.title} Download & Get {g.bonus || "Bonus Free"}
                        </p>
                      </div>
                    </Link>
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
