"use client";

import { useState } from "react";
import { trackDownload } from "@/lib/api";
import CountdownTimer from "./CountdownTimer";

export default function DownloadButton({
  slug,
  bonus,
  size = "lg",
  isComingSoon = false,
  releaseDate,
}: {
  slug: string;
  bonus?: string;
  size?: "sm" | "lg";
  isComingSoon?: boolean;
  releaseDate?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDownload = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await trackDownload(slug);

      // Priority: referralUrl first, then downloadUrl
      const redirectUrl = data.referralUrl || data.downloadUrl;

      if (redirectUrl && redirectUrl !== "#" && redirectUrl.trim() !== "") {
        window.open(redirectUrl, "_blank", "noopener,noreferrer");
      } else {
        setError("Download link coming soon!");
      }
    } catch (err: any) {
      const msg = err.message || "Could not connect. Please try again.";
      // Special case for missing links that caused backend failures
      if (msg.includes("Game not found")) {
        setError("Game no longer available.");
      } else {
        setError(msg);
      }
    }
    setLoading(false);
  };

  const isLarge = size === "lg";

  if (isComingSoon) {
    return (
      <div className="flex flex-col items-center gap-4 w-full">
        <button
          disabled
          className={`
            bg-gradient-to-r from-slate-700 to-slate-800 text-slate-400 font-bold rounded-xl
            cursor-not-allowed flex items-center justify-center gap-2 border border-slate-600/50 shadow-md
            ${isLarge ? "w-full max-w-sm py-4 px-8 text-lg" : "py-2 px-6 text-sm"}
          `}
          id={`download-btn-${slug}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width={isLarge ? 24 : 18} height={isLarge ? 24 : 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-pulse">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" x2="16" y1="2" y2="6" />
            <line x1="8" x2="8" y1="2" y2="6" />
            <line x1="3" x2="21" y1="10" y2="10" />
          </svg>
          COMING SOON
        </button>
        {releaseDate && (
          <div className="w-full flex flex-col items-center">
            <span className="text-xs text-muted-foreground font-semibold mb-2 tracking-widest uppercase">Launching In</span>
            <CountdownTimer targetDate={releaseDate} size={isLarge ? "md" : "sm"} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      {bonus && isLarge && (
        <div className="flex items-center gap-2 text-gold font-semibold text-sm animate-pulse">
          <span>🎁</span>
          <span>Get {bonus}!</span>
        </div>
      )}
      <button
        onClick={handleDownload}
        disabled={loading}
        className={`
          btn-download-pulse bg-green-cta hover:bg-green-cta-hover text-white font-bold rounded-xl
          transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
          flex items-center justify-center gap-2 shadow-lg hover:shadow-xl
          ${isLarge ? "w-full max-w-sm py-4 px-8 text-lg" : "py-2 px-6 text-sm"}
        `}
        id={`download-btn-${slug}`}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Redirecting...
          </span>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" width={isLarge ? 24 : 18} height={isLarge ? 24 : 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
            DOWNLOAD NOW
          </>
        )}
      </button>
      {error && (
        <p className="text-xs text-red-400 mt-1">{error}</p>
      )}
    </div>
  );
}
