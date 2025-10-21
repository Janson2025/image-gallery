import { useEffect, useMemo, useState } from "react";
import type { ImageItem } from "./types";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5179";

// tiny id generator (no dependency)
function makeId(prefix = "img") {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function useLocalImages() {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 24;

  const [items, setItems] = useState<ImageItem[]>([]);
  const [total, setTotal] = useState(0);
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (tag) params.set("tag", tag);
    params.set("page", String(page));
    params.set("perPage", String(perPage));

    fetch(`${API}/images?${params.toString()}`)
      .then(r => r.ok ? r.json() : Promise.reject(r))
      .then(data => {
        setItems(data.items ?? []);
        setTotal(data.total ?? 0);
      })
      .catch(() => {
        setItems([]);
        setTotal(0);
      });
  }, [query, tag, page]);

  useEffect(() => setPage(1), [query, tag]);

  const all = useMemo(() => items, [items]);

  // ---- NEW: create image via multipart/form-data ----
  async function createImage(input: {
    file: File;
    title?: string;
    alt?: string;
    tags?: string[];   // categories
    pageId?: string;
  }): Promise<ImageItem> {
    const id = makeId();
    const createdAt = new Date().toISOString();

    const fd = new FormData();
    fd.append("file", input.file);
    fd.append("id", id);
    if (input.title) fd.append("title", input.title);
    if (input.alt) fd.append("alt", input.alt);
    if (input.pageId) fd.append("pageId", input.pageId);
    if (input.tags && input.tags.length) fd.append("tags", JSON.stringify(input.tags));
    fd.append("createdAt", createdAt);

    const res = await fetch(`${API}/images`, { method: "POST", body: fd });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const created = await res.json();

    // Prepend to local list for instant feedback
    setItems(prev => [created, ...prev]);
    setTotal(t => t + 1);

    return created;
  }

  // (You already added these earlier, listing here for completeness)
  async function updateImage(id: string, patch: Partial<ImageItem>): Promise<ImageItem> {
    const body: any = {};
    if (patch.title !== undefined) body.title = patch.title;
    if (patch.alt !== undefined) body.alt = patch.alt;
    if (patch.pageId !== undefined) body.pageId = patch.pageId;
    if (patch.url !== undefined) body.url = patch.url;
    if (patch.tags !== undefined) body.tags = patch.tags;

    const res = await fetch(`${API}/images/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const updated = await res.json();
    setItems(prev => prev.map(i => i.id === updated.id ? updated : i));
    return updated;
  }

  async function deleteImage(id: string): Promise<void> {
    const res = await fetch(`${API}/images/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    setItems(prev => prev.filter(i => i.id !== id));
    setTotal(t => Math.max(0, t - 1));
  }

  return {
    query, setQuery, tag, setTag, page, setPage, totalPages, items, all,
    createImage, updateImage, deleteImage
  };
}
