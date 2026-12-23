import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import heroImage from "../../assets/hero-image.png";
import { API_BASE_URL } from "../../config/api";
import "../../styling/Home.css";

const FALLBACK_SHORTCUTS = [
  { title: "HTML Tag Reference", source: "HTML", link: "/reference/html" },
  { title: "CSS Reference Hub", source: "CSS", link: "/reference/css" },
  { title: "JavaScript Documentation", source: "JavaScript", link: "/javascript" },
  { title: "HTTP Protocol Guide", source: "HTTP", link: "/http/intro" },
  { title: "Web APIs Reference", source: "Web APIs", link: "/reference/apis" },
];

const HeroSection = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setSearching(true);
    setHasSearched(true);
    try {
      const res = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(trimmed)}&limit=6`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results || []);
      } else {
        const lower = trimmed.toLowerCase();
        setResults(FALLBACK_SHORTCUTS.filter((s) => s.title.toLowerCase().includes(lower) || s.source.toLowerCase().includes(lower)));
      }
    } catch {
      const lower = trimmed.toLowerCase();
      setResults(FALLBACK_SHORTCUTS.filter((s) => s.title.toLowerCase().includes(lower) || s.source.toLowerCase().includes(lower)));
    } finally {
      setSearching(false);
    }
  };

  return (
    <section className="hero">
      <div className="hero-left">
        <div className="hero-eyebrow gradient-text">DevAtlas</div>
        <h1>
          Resources for Coders, <br />
          <span className="gradient-text">Crafted by Coders</span>
        </h1>

        <p>
          A curated toolkit of documentation, snippets, and solutions —
          built by and for developers.
        </p>

        <form className="search-bar" onSubmit={handleSearch} style={{ position: "relative" }}>
          <input
            type="text"
            placeholder="Search documentation (e.g. Flexbox, Promise, HTTP 404)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!e.target.value.trim()) {
                setResults([]);
                setHasSearched(false);
              }
            }}
            aria-label="Search documentation"
          />
          <button type="submit" disabled={searching}>
            {searching ? "..." : "Search"}
          </button>
        </form>

        {hasSearched && (
          <div
            style={{
              marginTop: 10,
              background: "rgba(17, 24, 39, 0.96)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 12,
              padding: "10px 14px",
              maxWidth: 520,
            }}
          >
            {results.length === 0 ? (
              <p style={{ margin: 0, fontSize: "0.875rem", color: "#9ca3af" }}>
                No matching documentation found for &ldquo;{query}&rdquo;.
              </p>
            ) : (
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
                {results.map((item, idx) => (
                  <li key={idx}>
                    {item.link ? (
                      <Link
                        to={item.link}
                        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", textDecoration: "none", color: "#f9fafb", fontSize: "0.9rem" }}
                      >
                        <span>{item.title}</span>
                        <span style={{ fontSize: "0.75rem", color: "#818cf8" }}>{item.source} →</span>
                      </Link>
                    ) : (
                      <span style={{ color: "#e5e7eb", fontSize: "0.9rem" }}>
                        {item.title} ({item.source})
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="tags">
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/reference/html")}>HTML</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/reference/css")}>CSS</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/javascript")}>JavaScript</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/reference/apis")}>Web APIs</span>
        </div>
      </div>

      <div className="hero-right">
        <img
          src={heroImage}
          alt="Hero"
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>
    </section>
  );
};

export default HeroSection;
