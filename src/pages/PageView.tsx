// src/pages/PageView.tsx  (FRONTEND)
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5179";

type PageResponse = {
  id: string;
  slug: string;
  title: string;
  summary?: string | null;
  images: Array<{
    id: string;
    url: string;
    title?: string | null;
    alt?: string | null;
    createdAt?: string;
    tags?: string[]; // parsed on backend
  }>;
};

export default function PageView() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<PageResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);

    fetch(`${API}/pages/${encodeURIComponent(slug)}`)
      .then(r => {
        if (r.status === 404) {
          setNotFound(true);
          return null;
        }
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => setData(json))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container">
        <header className="header">
          <h1>Loading…</h1>
          <p className="muted"><Link to="/">← Back to gallery</Link></p>
        </header>
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="container">
        <header className="header">
          <h1>Not found</h1>
          <p className="muted"><Link to="/">← Back to gallery</Link></p>
        </header>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="header">
        <h1>{data.title}</h1>
        <p className="muted"><Link to="/">← Back to gallery</Link></p>
      </header>

      {data.summary && (
        <article className="prose">
          <p>{data.summary}</p>
        </article>
      )}

      {/* simple single-column gallery; you can swap this to your masonry columns if you prefer */}
      <section className="gallery">
        <div className="gallery__columns" style={{ marginTop: 12 }}>
          <div className="gallery__col">
            {data.images?.map((img) => (
              <figure key={img.id} className="card">
                <img className="card__image" src={img.url} alt={img.alt ?? img.title ?? ""} />
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
