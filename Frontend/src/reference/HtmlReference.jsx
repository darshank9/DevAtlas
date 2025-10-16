import React, { useEffect, useState } from "react";
import "../styling/html.css";

const HtmlReference = () => {
  const [htmlTagsData, setHtmlTagsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTag, setSelectedTag] = useState(null);

  useEffect(() => {
    const fetchHtmlTags = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/html-tags");
        if (!response.ok) throw new Error(`Network error (status: ${response.status})`);
        const data = await response.json();
        setHtmlTagsData(data);
      } catch (err) {
        setError(err.message || "Failed to fetch HTML tags");
      } finally {
        setLoading(false);
      }
    };

    fetchHtmlTags();
  }, []);

  const categories = ["All", ...new Set(htmlTagsData.map(item => item.Category))];

  const filteredTags = htmlTagsData.filter(tag => {
    const matchesSearch = 
      tag.Tag?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tag.Description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || tag.Category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="responsive-guide">
        <div className="loading-spinner"></div>
        <p>Loading HTML reference...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="responsive-guide">
        <div className="error-message">
          <i className="error-icon">⚠️</i>
          <p>Error: {error}</p>
          <button onClick={() => window.location.reload()} className="refresh-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="responsive-guide">
      <header className="guide-hero">
        <h1>📄 HTML Tag Reference</h1>
        <p>Complete reference for all HTML tags with examples and usage</p>
      </header>

      <section className="topics-section">
        <div className="controls-container">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search tags or descriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <i className="search-icon">🔍</i>
          </div>

          <div className="category-filter">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((category, index) => (
                <option key={index} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="results-count">
          Showing {filteredTags.length} of {htmlTagsData.length} tags
        </div>

        <div className="reference-table-container">
          <table className="html-tags-table">
            <thead>
              <tr>
                <th>Tag</th>
                <th>Category</th>
                <th>Description</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredTags.map((tag, index) => (
                <tr key={index} onClick={() => setSelectedTag(tag)}>
                  <td><code>&lt;{tag.Tag}&gt;</code></td>
                  <td><span className="category-badge">{tag.Category}</span></td>
                  <td>{tag.Description}</td>
                  <td><button className="view-details-btn">View Details</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selectedTag && (
        <div className="animation-modal" onClick={() => setSelectedTag(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedTag(null)}>
              ×
            </button>
            <h2>&lt;{selectedTag.Tag}&gt;</h2>
            <p className="tag-category">{selectedTag.Category}</p>
            <p className="tag-description">{selectedTag.Description}</p>
            
            <div className="tag-details-grid">
              <div className="detail-block">
                <h3>Attributes</h3>
                {selectedTag.Attributes ? (
                  <ul>
                    {selectedTag.Attributes.split(',').map((attr, i) => (
                      <li key={i}>{attr.trim()}</li>
                    ))}
                  </ul>
                ) : (
                  <p>No specific attributes</p>
                )}
              </div>

              <div className="detail-block">
                <h3>Example</h3>
                <pre className="code-snippet">
                  {selectedTag.Example ? 
                    `&lt;${selectedTag.Tag}&gt;${selectedTag.Example}&lt;/${selectedTag.Tag}&gt;` : 
                    `&lt;${selectedTag.Tag}&gt;&lt;/${selectedTag.Tag}&gt;`}
                </pre>
              </div>

              <div className="detail-block">
                <h3>Browser Support</h3>
                <p>All modern browsers</p>
              </div>

              <div className="detail-block">
                <h3>Usage Notes</h3>
                <p>{selectedTag.Notes || "No specific usage notes."}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HtmlReference;