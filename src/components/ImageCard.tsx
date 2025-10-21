// src/components/ImageCard.tsx
import React, { useRef, useState, useEffect } from "react";
import type { ImageItem } from "../lib/types";
import { useNavigate } from "react-router-dom";

export function ImageCard({ item, onOpen }: { item: ImageItem; onOpen: (id: string) => void }) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [liked, setLiked] = useState(false); // NEW
  const navigate = useNavigate();

  useEffect(() => {
    const el = imgRef.current as unknown as Element | null;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setIsVisible(true); }),
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    if (item.pageId) navigate(`/p/${item.pageId}`);
    else onOpen(item.id);
  };

  const toggleLike = (e: React.MouseEvent) => {
    e.stopPropagation();          // prevent navigation
    setLiked((v) => !v);          // toggle heart
  };

  return (
    <figure className="card" onClick={handleClick}>
      {isVisible ? (
        <img
          ref={imgRef}
          src={item.url}
          alt={item.alt ?? item.title ?? ""}
          loading="lazy"
          className="card__image"
        />
      ) : (
        <div ref={imgRef as any} className="card__placeholder" />
      )}

      {/* Top-left overlays */}
      <div
        className={`card__heart ${liked ? "card__heart--active" : ""}`}
        title={liked ? "Unlike" : "Like (coming soon)"}
        onClick={toggleLike}           // NEW
        role="button"
        aria-pressed={liked}
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleLike(e as any); } }}
      />
      {item.title ? <div className="card__titleBadge">{item.title}</div> : null}

      {/* Bottom-right menu */}
      <div
        className={`card__menu ${menuOpen ? "card__menu--open" : ""}`}
        onClick={(e) => { e.stopPropagation(); }}
      >
        <button
          className="card__menuBtn"
          aria-haspopup="true"
          aria-expanded={menuOpen}
          aria-label="More options"
          onClick={() => setMenuOpen((v) => !v)}
        >
          ⋯
        </button>
        <div className="card__menuPanel" role="menu">
          <button className="card__menuDownload" role="menuitem" title="Download (coming soon)">⤓</button>
        </div>
      </div>
    </figure>
  );
}
