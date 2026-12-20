"use client";

import { useState, useEffect, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../layout";
import { getAdminGame, updateGame } from "@/lib/api";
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

export default function EditGamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { token } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [form, setForm] = useState<Record<string, any>>({});

  const getReturnUrl = () => {
    if (typeof window === "undefined") return "/admin/games";
    const search = new URLSearchParams(window.location.search);
    const page = search.get("page");
    const limit = search.get("limit");
    const backParams = new URLSearchParams();
    if (page) backParams.set("page", page);
    if (limit) backParams.set("limit", limit);
    const qs = backParams.toString();
    return qs ? `/admin/games?${qs}` : "/admin/games";
  };

  const loadGame = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setLoadError("");
    try {
      const { game } = await getAdminGame(token, id);
      setForm({
        ...game,
        tags: game.tags?.join(", ") || "",
        screenshots: game.screenshots?.join(", ") || "",
        faqQ1: game.faq?.[0]?.question || "",
        faqA1: game.faq?.[0]?.answer || "",
        faqQ2: game.faq?.[1]?.question || "",
        faqA2: game.faq?.[1]?.answer || "",
        faqQ3: game.faq?.[2]?.question || "",
        faqA3: game.faq?.[2]?.answer || "",
        rating: String(game.rating || 4.5),
        position: String(game.position !== undefined ? game.position : 1000),
        releaseDate: (() => {
          if (!game.releaseDate) return "";
          try {
            const d = new Date(game.releaseDate);
            if (isNaN(d.getTime())) return "";
            return d.toISOString().slice(0, 16);
          } catch {
            return "";
          }
        })(),
      });
    } catch (err: any) {
      console.error(err);
      setLoadError(err.message || "Failed to load game");
    } finally {
      setLoading(false);
    }
  }, [token, id]);

  useEffect(() => {
    loadGame();
  }, [loadGame]);

  const updateField = (field: string, value: string | boolean) => {
    setForm((prev: Record<string, any>) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: "logo" | "screenshots") => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    
    setUploadingImage(true);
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
        const currentScreenshots = form.screenshots ? form.screenshots.split(",").map((s: string) => s.trim()) : [];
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
    if (!form.title?.trim()) {
      setError("Title is required");
      return;
    }
    if (!form.category?.trim()) {
      setError("Category is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const faq = [
        form.faqQ1 && form.faqA1 ? { question: form.faqQ1, answer: form.faqA1 } : null,
        form.faqQ2 && form.faqA2 ? { question: form.faqQ2, answer: form.faqA2 } : null,
        form.faqQ3 && form.faqA3 ? { question: form.faqQ3, answer: form.faqA3 } : null,
      ].filter(Boolean);

      const ratingNum = parseFloat(form.rating);
      const tagsStr = typeof form.tags === 'string' ? form.tags : '';
      const screenshotsStr = typeof form.screenshots === 'string' ? form.screenshots : '';

      await updateGame(token, id, {
        title: form.title?.trim(),
        slug: form.slug,
        shortDescription: form.shortDescription,
        description: form.description,
        category: form.category,
        tags: tagsStr ? tagsStr.split(",").map((t: string) => t.trim()).filter(Boolean) : [],
        logo: form.logo,
        screenshots: screenshotsStr ? screenshotsStr.split(",").map((s: string) => s.trim()).filter(Boolean) : [],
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

      router.push(getReturnUrl());
    } catch (err: any) {
      setError(err.message || "Failed to update game");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin h-8 w-8 border-2 border-green-cta border-t-transparent rounded-full" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-4xl">⚠️</p>
        <p className="text-red-500">{loadError}</p>
        <div className="flex justify-center gap-3">
          <Button onClick={loadGame} variant="outline">Retry</Button>
          <Button onClick={() => router.push(getReturnUrl())} variant="ghost">Back to Games</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
        ✏️ Edit: {form.title}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Title</label>
              <Input value={form.title || ""} onChange={(e) => updateField("title", e.target.value)} required />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Slug</label>
              <Input value={form.slug || ""} onChange={(e) => updateField("slug", e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Display Position (Lower numbers like 1, 2, 3 show up first)</label>
              <Input type="number" value={form.position || ""} onChange={(e) => updateField("position", e.target.value)} id="game-position" placeholder="1000" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Short Description</label>
              <Input value={form.shortDescription || ""} onChange={(e) => updateField("shortDescription", e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Full Description (HTML)</label>
              <Textarea value={form.description || ""} onChange={(e) => updateField("description", e.target.value)} rows={6} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Category</label>
                <Select value={form.category || "rummy"} onValueChange={(v) => updateField("category", v || "rummy")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Tags</label>
                <Input value={form.tags || ""} onChange={(e) => updateField("tags", e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Media & Links</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Logo URL</label>
                <Input value={form.logo || ""} onChange={(e) => updateField("logo", e.target.value)} />
              </div>
              <div className="w-1/3">
                <Input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, "logo")} disabled={uploadingImage} />
              </div>
            </div>
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Screenshots (comma separated URLs)</label>
                <Textarea value={form.screenshots || ""} onChange={(e) => updateField("screenshots", e.target.value)} rows={2} />
              </div>
              <div className="w-1/3 mb-2">
                <Input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, "screenshots")} disabled={uploadingImage} />
              </div>
            </div>
            {uploadingImage && <p className="text-sm text-blue-500">Uploading image to Cloudinary...</p>}
            <div>
              <label className="text-sm font-medium mb-1 block">Download URL</label>
              <Input value={form.downloadUrl || ""} onChange={(e) => updateField("downloadUrl", e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Referral URL</label>
              <Input value={form.referralUrl || ""} onChange={(e) => updateField("referralUrl", e.target.value)} />
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Bonus</label>
                <Input value={form.bonus || ""} onChange={(e) => updateField("bonus", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Version</label>
                <Input value={form.version || ""} onChange={(e) => updateField("version", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Size</label>
                <Input value={form.size || ""} onChange={(e) => updateField("size", e.target.value)} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Rating</label>
                <Input type="number" min="1" max="5" step="0.1" value={form.rating || "4.5"} onChange={(e) => updateField("rating", e.target.value)} />
              </div>
            </div>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.featured || false} onChange={(e) => updateField("featured", e.target.checked)} />
                Featured
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.trending || false} onChange={(e) => updateField("trending", e.target.checked)} />
                Trending
              </label>
              <label className="flex items-center gap-2 text-sm text-red-500 font-semibold">
                <input type="checkbox" checked={form.isNewGame || false} onChange={(e) => updateField("isNewGame", e.target.checked)} />
                New Game Tag
              </label>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2 text-sm text-blue-500 font-semibold">
                  <input type="checkbox" checked={form.isComingSoon || false} onChange={(e) => updateField("isComingSoon", e.target.checked)} />
                  Coming Soon
                </label>
                {form.isComingSoon && (
                  <Input type="datetime-local" value={form.releaseDate || ""} onChange={(e) => updateField("releaseDate", e.target.value)} />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">SEO & Content</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">SEO Title</label>
              <Input value={form.seoTitle || ""} onChange={(e) => updateField("seoTitle", e.target.value)} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">SEO Description</label>
              <Textarea value={form.seoDescription || ""} onChange={(e) => updateField("seoDescription", e.target.value)} rows={2} />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">How To Download (HTML)</label>
              <Textarea value={form.howToDownload || ""} onChange={(e) => updateField("howToDownload", e.target.value)} rows={4} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">FAQ</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="space-y-2 p-3 border border-border/50 rounded-lg">
                <Input value={form[`faqQ${n}`] || ""} onChange={(e) => updateField(`faqQ${n}`, e.target.value)} placeholder={`Question ${n}`} />
                <Textarea value={form[`faqA${n}`] || ""} onChange={(e) => updateField(`faqA${n}`, e.target.value)} placeholder={`Answer ${n}`} rows={2} />
              </div>
            ))}
          </CardContent>
        </Card>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div className="flex gap-3">
          <Button type="submit" className="bg-green-cta hover:bg-green-cta-hover flex-1" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push(getReturnUrl())}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
