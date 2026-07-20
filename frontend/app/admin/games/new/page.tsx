"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../layout";
import { createGame } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const CATEGORIES = [
  { value: "rummy", label: "Rummy" },
  { value: "casino", label: "Casino" },
  { value: "slots", label: "Slots" },
  { value: "card-games", label: "Card Games" },
  { value: "fantasy", label: "Fantasy" },
  { value: "earning", label: "Earning" },
];

export default function NewGamePage() {
  const { token } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    title: "", slug: "", 
    shortDescription: "Play the best games and win exciting rewards daily.", 
    description: "<h2>About This Game</h2><p>Experience the thrill of playing one of the most exciting games available today. With stunning graphics and smooth gameplay, you will never want to put it down.</p><h2>Features</h2><ul><li>Smooth gameplay</li><li>Daily bonuses and rewards</li><li>Secure and fast withdrawals</li><li>24/7 customer support</li></ul>",
    category: "rummy", tags: "", logo: "", screenshots: "",
    downloadUrl: "", referralUrl: "", bonus: "₹500 Bonus",
    version: "1.0.0", size: "45 MB", rating: "4.8",
    featured: true, trending: true, isNewGame: true,
    isComingSoon: false, releaseDate: "",
    seoTitle: "", seoDescription: "",
    howToDownload: "<ol><li>Click the <strong>DOWNLOAD NOW</strong> button above.</li><li>If prompted, go to your phone settings and <strong>Allow installation from unknown sources</strong>.</li><li>Open the downloaded APK file from your notifications or file manager.</li><li>Click <strong>Install</strong> and wait for the process to complete.</li><li>Open the app, register with your mobile number, and claim your free bonus!</li></ol>",
    faqQ1: "Is this game safe to download and play?", faqA1: "Yes, this game is 100% safe, secure, and verified. We ensure all downloads are free from viruses.", 
    faqQ2: "How can I claim the free bonus?", faqA2: "Simply download the app using the link above, install it, and register a new account to receive your bonus instantly.", 
    faqQ3: "Can I withdraw my winnings?", faqA3: "Absolutely! You can easily withdraw your winnings directly to your bank account or via UPI securely.",
    position: "1000",
  });

  const updateField = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: "logo" | "screenshots") => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    
    setUploadingImage(true);
    setError("");
    const formData = new FormData();
    formData.append("image", file);
    formData.append("type", field === "logo" ? "logo" : "screenshot");

    try {
      const res = await fetch(`${API_BASE}/admin/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      
      if (field === "logo") {
        updateField("logo", data.url);
      } else {
        const currentScreenshots = form.screenshots ? form.screenshots.split(",").map(s => s.trim()) : [];
        currentScreenshots.push(data.url);
        updateField("screenshots", currentScreenshots.join(", "));
      }
    } catch (err: any) {
      const msg = err.message?.includes("Failed to fetch")
        ? "Cannot connect to server. Make sure the backend is running."
        : (err.message || "Failed to upload image");
      setError(msg);
    }
    setUploadingImage(false);
    
    // Clear input
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    // Client-side validation
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    if (!form.category.trim()) {
      setError("Category is required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const faq = [
        form.faqQ1 && form.faqA1 ? { question: form.faqQ1, answer: form.faqA1 } : null,
        form.faqQ2 && form.faqA2 ? { question: form.faqQ2, answer: form.faqA2 } : null,
        form.faqQ3 && form.faqA3 ? { question: form.faqQ3, answer: form.faqA3 } : null,
      ].filter(Boolean);

      const ratingNum = parseFloat(form.rating);

      await createGame(token, {
        title: form.title.trim(),
        slug: form.slug.trim() || generateSlug(form.title),
        shortDescription: form.shortDescription,
        description: form.description,
        category: form.category,
        tags: form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        logo: form.logo,
        screenshots: form.screenshots ? form.screenshots.split(",").map((s) => s.trim()).filter(Boolean) : [],
        downloadUrl: form.downloadUrl,
        referralUrl: form.referralUrl,
        bonus: form.bonus,
        version: form.version || "1.0",
        size: form.size,
        rating: isNaN(ratingNum) ? 4.5 : Math.min(5, Math.max(1, ratingNum)),
        featured: form.featured,
        trending: form.trending,
        isNewGame: form.isNewGame,
        isComingSoon: form.isComingSoon,
        releaseDate: form.releaseDate,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
        howToDownload: form.howToDownload,
        faq: faq as { question: string; answer: string }[],
        position: isNaN(parseInt(form.position)) ? 1000 : parseInt(form.position),
      });

      router.push("/admin/games");
    } catch (err: any) {
      setError(err.message || "Failed to create game");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
        ➕ Add New Game
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Title *</label>
              <Input value={form.title} onChange={(e) => { updateField("title", e.target.value); if (!form.slug) updateField("slug", generateSlug(e.target.value)); }} required id="game-title" placeholder="Joy Rummy" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Slug</label>
              <Input value={form.slug} onChange={(e) => updateField("slug", e.target.value)} id="game-slug" placeholder="joy-rummy" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Display Position (Lower numbers like 1, 2, 3 show up first)</label>
              <Input type="number" value={form.position} onChange={(e) => updateField("position", e.target.value)} id="game-position" placeholder="1000" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Short Description</label>
              <Input value={form.shortDescription} onChange={(e) => updateField("shortDescription", e.target.value)} placeholder="Play rummy and win cash prizes" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Full Description (HTML)</label>
              <Textarea value={form.description} onChange={(e) => updateField("description", e.target.value)} rows={6} placeholder="<h2>About...</h2><p>...</p>" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Category *</label>
                <Select value={form.category} onValueChange={(v) => updateField("category", v || "rummy")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Tags (comma separated)</label>
                <Input value={form.tags} onChange={(e) => updateField("tags", e.target.value)} placeholder="yono, rummy, cash" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Media */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Media</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Logo URL</label>
                <Input value={form.logo} onChange={(e) => updateField("logo", e.target.value)} placeholder="https://res.cloudinary.com/..." />
              </div>
              <div className="w-1/3">
                <Input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, "logo")} disabled={uploadingImage} />
              </div>
            </div>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Screenshot URLs (comma separated)</label>
                <Textarea value={form.screenshots} onChange={(e) => updateField("screenshots", e.target.value)} rows={2} placeholder="https://..., https://..." />
              </div>
              <div className="w-1/3 mb-2">
                <Input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, "screenshots")} disabled={uploadingImage} />
              </div>
            </div>
            {uploadingImage && <p className="text-sm text-blue-500">Uploading image to Cloudinary...</p>}
          </CardContent>
        </Card>

        {/* Download & Links */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Download & Links</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Download URL</label>
              <Input value={form.downloadUrl} onChange={(e) => updateField("downloadUrl", e.target.value)} placeholder="https://example.com/app.apk" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Referral URL</label>
              <Input value={form.referralUrl} onChange={(e) => updateField("referralUrl", e.target.value)} placeholder="https://example.com/ref/123" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Bonus</label>
                <Input value={form.bonus} onChange={(e) => updateField("bonus", e.target.value)} placeholder="₹500 Bonus" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Version</label>
                <Input value={form.version} onChange={(e) => updateField("version", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Size</label>
                <Input value={form.size} onChange={(e) => updateField("size", e.target.value)} placeholder="45 MB" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Rating</label>
                <Input type="number" min="1" max="5" step="0.1" value={form.rating} onChange={(e) => updateField("rating", e.target.value)} />
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input type="checkbox" checked={form.featured} onChange={(e) => updateField("featured", e.target.checked)} id="featured" />
                <label htmlFor="featured" className="text-sm">Featured</label>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input type="checkbox" checked={form.trending} onChange={(e) => updateField("trending", e.target.checked)} id="trending" />
                <label htmlFor="trending" className="text-sm">Trending</label>
              </div>
              <div className="flex items-center gap-2 pt-6">
                <input type="checkbox" checked={form.isNewGame} onChange={(e) => updateField("isNewGame", e.target.checked)} id="isNewGame" />
                <label htmlFor="isNewGame" className="text-sm text-red-500 font-semibold">New Game Tag</label>
              </div>
              <div className="flex flex-col gap-2 pt-6">
                <div className="flex items-center gap-2">
                  <input type="checkbox" checked={form.isComingSoon} onChange={(e) => updateField("isComingSoon", e.target.checked)} id="isComingSoon" />
                  <label htmlFor="isComingSoon" className="text-sm text-blue-500 font-semibold">Coming Soon</label>
                </div>
                {form.isComingSoon && (
                  <Input type="datetime-local" value={form.releaseDate} onChange={(e) => updateField("releaseDate", e.target.value)} className="mt-1" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SEO */}
        <Card>
          <CardHeader><CardTitle className="text-lg">SEO</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">SEO Title</label>
              <Input value={form.seoTitle} onChange={(e) => updateField("seoTitle", e.target.value)} placeholder="Auto-generated if empty" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">SEO Description</label>
              <Textarea value={form.seoDescription} onChange={(e) => updateField("seoDescription", e.target.value)} rows={2} placeholder="Auto-generated if empty" />
            </div>
          </CardContent>
        </Card>

        {/* How To Download */}
        <Card>
          <CardHeader><CardTitle className="text-lg">How To Download</CardTitle></CardHeader>
          <CardContent>
            <Textarea value={form.howToDownload} onChange={(e) => updateField("howToDownload", e.target.value)} rows={4} />
          </CardContent>
        </Card>

        {/* FAQ */}
        <Card>
          <CardHeader><CardTitle className="text-lg">FAQ (up to 3)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="space-y-2 p-3 border border-border/50 rounded-lg">
                <Input value={form[`faqQ${n}` as keyof typeof form] as string} onChange={(e) => updateField(`faqQ${n}`, e.target.value)} placeholder={`Question ${n}`} />
                <Textarea value={form[`faqA${n}` as keyof typeof form] as string} onChange={(e) => updateField(`faqA${n}`, e.target.value)} placeholder={`Answer ${n}`} rows={2} />
              </div>
            ))}
          </CardContent>
        </Card>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex gap-3">
          <Button type="submit" className="bg-green-cta hover:bg-green-cta-hover flex-1" disabled={loading}>
            {loading ? "Creating..." : "Create Game"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
