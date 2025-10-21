// src/components/GalleryGrid.tsx
import React, { useEffect, useMemo, useState } from "react";
import type { ImageItem } from "../lib/types";
import { ImageCard } from "./ImageCard";
import { Lightbox } from "./Lightbox";

// thresholds must match your SCSS
const COL_BREAKS = [
  { min: 1160, cols: 4 },
  { min: 820,  cols: 3 },
  { min: 520,  cols: 2 },
  { min: 0,    cols: 1 },
];

function useColumnCount() {
  const [w, setW] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const onResize = () => setW(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  for (const br of COL_BREAKS) if (w >= br.min) return br.cols;
  return 1;
}

// Estimate rendered height of an image at a given column width
function estimateHeight(img: ImageItem, columnWidth: number) {
  if (!img.width || !img.height) return 240; // fallback
  const ratio = img.height / img.width;
  return Math.max(120, Math.round(columnWidth * ratio));
}

export function GalleryGrid({ items, userCols }: { items: ImageItem[]; userCols?: number }) {
  const [openId, setOpenId] = useState<string | null>(null);

  // Responsive baseline
  const responsiveCols = useColumnCount();

  // Determine actual column count (user override if provided)
  const columnCount = userCols ?? responsiveCols;

  const columns = useMemo(() => {
    // Measure approximate column width (container max ~1120px with 12px gaps)
    const containerMax = 1120;
    const gap = 12;
    const colW = Math.floor((containerMax - gap * (columnCount - 1)) / columnCount);

    // init buckets
    const cols: ImageItem[][] = Array.from({ length: columnCount }, () => []);
    const heights = new Array<number>(columnCount).fill(0);

    // greedy pack: put next image into current shortest column
    for (const img of items) {
      let target = 0;
      for (let i = 1; i < columnCount; i++) {
        if (heights[i] < heights[target]) target = i;
      }
      const h = estimateHeight(img, colW);
      cols[target].push(img);
      heights[target] += h + gap; // include vertical gap
    }
    return cols;
  }, [items, columnCount]);

  const openItem = useMemo(() => items.find(i => i.id === openId) ?? null, [items, openId]);

  // Apply CSS var + class when user override is active (keeps grid columns in sync with packing)
  const galleryProps =
    userCols !== undefined
      ? { className: "gallery gallery--userCols", style: { ["--cols" as any]: userCols } }
      : { className: "gallery" as const };

  return (
    <div {...galleryProps}>
      {/* JS-balanced columns */}
      <div className="gallery__columns">
        {columns.map((col, idx) => (
          <div key={idx} className="gallery__col">
            {col.map(it => (
              <ImageCard key={it.id} item={it} onOpen={setOpenId} />
            ))}
          </div>
        ))}
      </div>

      {/* keep Lightbox for items without pageId (if you still want it) */}
      <Lightbox item={openItem} onClose={() => setOpenId(null)} />
    </div>
  );
}
