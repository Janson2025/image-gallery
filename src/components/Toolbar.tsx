// src/components/Toolbar.tsx
import React, { useRef, useState } from "react";

type ToolbarProps = {
  title?: string;
  query: string;
  setQuery: (v: string) => void;
  tags: string[];
  activeTag: string | null;
  onSelectTag: (t: string | null) => void;
  onCycleCols?: () => void;
  showColsLabel?: string;
  onAdd: () => void; // NEW: open the "Add Image" modal
};

export function Toolbar(props: ToolbarProps) {
  const {
    title = "Image Gallery",
    query, setQuery, tags, activeTag, onSelectTag,
    onCycleCols, showColsLabel,
    onAdd, // NEW
  } = props;

  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const focusSearch = () => inputRef.current?.focus();
  const isActive = focused || query.length > 0;

  return (
    <div className="toolbar toolbar--compact">
      {/* Title (left) */}
      <h1 className="toolbar__title" aria-label="Site title">{title}</h1>

      {/* Search (collapsible on small screens) */}
      <div className={`toolbar__searchWrap ${isActive ? "is-active" : ""}`}>
        <button
          type="button"
          className="toolbar__searchIcon"
          aria-label="Focus search"
          onClick={focusSearch}
        >
          <svg
            width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"
            fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>

        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search…"
          className="toolbar__searchInput"
          aria-label="Search images"
        />
      </div>

      {/* Categories — fills available space, horizontally scrollable */}
      <div className="toolbar__tagsScroll" role="tablist" aria-label="Categories">
        <button
          onClick={() => onSelectTag(null)}
          className={`tag ${activeTag === null ? "tag--active" : ""}`}
          role="tab"
          aria-selected={activeTag === null}
        >
          All
        </button>
        {tags.map((t) => (
          <button
            key={t}
            onClick={() => onSelectTag(t)}
            className={`tag ${activeTag === t ? "tag--active" : ""}`}
            role="tab"
            aria-selected={activeTag === t}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Actions (right): Add (+) then Columns */}
      <div className="toolbar__actions">
        <button
          type="button"
          className="toolbar__addBtn btn btn--green"   // style .btn--green in SCSS
          title="Add image"
          aria-label="Add image"
          onClick={onAdd}
        >
          +
        </button>

        <button
          type="button"
          className="toolbar__colsBtn"
          title="Change columns"
          aria-label="Change columns"
          onClick={onCycleCols}
        >
          {showColsLabel ?? "▢"}
        </button>
      </div>
    </div>
  );
}
