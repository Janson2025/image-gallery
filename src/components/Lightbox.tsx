// src/components/Lightbox.tsx
import React, { useEffect } from "react";
import type { ImageItem } from "../lib/types";

export function Lightbox({ item, onClose }: { item: ImageItem | null; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!item) return null;
  return (
    <div role="dialog" aria-modal="true" className="lightbox" onClick={onClose}>
      <div className="lightbox__content" onClick={(e) => e.stopPropagation()}>
        <img src={item.url} alt={item.alt ?? item.title ?? ""} className="lightbox__image" />
        <div className="lightbox__footer">
          <div>
            <div className="lightbox__title">{item.title}</div>
            {item.tags?.length ? <div className="lightbox__tags">{item.tags.join(" · ")}</div> : null}
          </div>
          <button onClick={onClose} className="btn">Close</button>
        </div>
      </div>
    </div>
  );
}