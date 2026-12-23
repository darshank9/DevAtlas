import { useState } from "react";
import { useNavigate } from "react-router-dom";
import heroImage from "../../assets/hero-image.png";
import "../../styling/Home.css";

const ADMIN_ROUTES = [
  { keywords: ["html", "tag", "semantic", "dom"], path: "/html-tags" },
  { keywords: ["flexbox", "flex"], path: "/css-flexbox" },
  { keywords: ["css", "style", "property"], path: "/css-basics" },
  { keywords: ["js", "javascript", "async", "promise", "array"], path: "/js-topics" },
  { keywords: ["http", "status", "header", "method"], path: "/http-topics" },
  { keywords: ["api", "webapi", "fetch"], path: "/webapis" },
  { keywords: ["pdf", "train", "upload", "rag"], path: "/pdf-upload" },
];

const HeroSection = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    const match = ADMIN_ROUTES.find((r) => r.keywords.some((k) => q.includes(k)));
    navigate(match ? match.path : "/js-topics");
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

        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Jump to admin section (HTML, CSS, JS, HTTP, PDF)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search admin sections"
          />
          <button type="submit">Search</button>
        </form>

        <div className="tags">
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/html-tags")}>HTML</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/css-basics")}>CSS</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/js-topics")}>JavaScript</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/webapis")}>Web APIs</span>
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
