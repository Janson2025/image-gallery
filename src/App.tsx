// src/App.tsx  (FRONTEND)
import React, { useMemo, useState, useEffect } from "react";
import { Routes, Route, Link } from "react-router-dom";
import { useLocalImages } from "./lib/useLocalData";
import { Toolbar } from "./components/Toolbar";
import { GalleryGrid } from "./components/GalleryGrid";
import PageView from "./pages/PageView";

export default function App() {
  // Hook now fetches from API (see useLocalData.ts)
  const { query, setQuery, tag, setTag, page, setPage, totalPages, items, all } = useLocalImages();

  // Derive tags from the images we actually loaded
  const tags = useMemo(
    () => Array.from(new Set(all.flatMap(i => i.tags ?? []))).sort(),
    [all]
  );

  // User-controlled column count
  const [userCols, setUserCols] = useState<number | undefined>(undefined);
  const [isMobile, setIsMobile] = useState<boolean>(() => window.innerWidth < 520);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 520);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const cycleCols = () => {
    const min = 1;
    const max = isMobile ? 2 : 4;
    setUserCols(prev => (prev === undefined ? min : prev < max ? prev + 1 : undefined));
  };

  const colsLabel = userCols === undefined ? "—" : String(userCols);

  const GalleryPage = (
    <>
      {/* Title lives in the toolbar */}
      <Toolbar
        title="Image Gallery"
        query={query}
        setQuery={setQuery}
        tags={tags}
        activeTag={tag}
        onSelectTag={setTag}
        onCycleCols={cycleCols}
        showColsLabel={colsLabel}
        onAdd={() => setAdding(true)}   // opens AddImageModal
      />

      {/* Scrollable gallery viewport */}
      <div className="gallery-viewport">
        <GalleryGrid items={items} userCols={userCols} />
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="btn"
          aria-disabled={page === 1}
        >
          Prev
        </button>
        <span className="pagination__status">Page {page} / {totalPages}</span>
        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="btn"
          aria-disabled={page === totalPages}
        >
          Next
        </button>
      </div>

      <footer className="footer" />
    </>
  );

  return (
    <main className="container app-shell">
      <Routes>
        <Route path="/" element={GalleryPage} />
        <Route path="/p/:slug" element={<PageView />} />
        <Route path="*" element={<div>Not found. <Link to="/">Go home</Link></div>} />
      </Routes>
    </main>
  );
}
function setAdding(arg0: boolean): void {
  throw new Error("Function not implemented.");
}

