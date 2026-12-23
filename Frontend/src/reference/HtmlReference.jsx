import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../config/api";
import { filterHtmlTags, groupHtmlTagsByCategory } from "../utils/docHelpers";
import "../styling/html.css";

const HtmlReference = () => {
  const [htmlTagsData, setHtmlTagsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [expandedTagId, setExpandedTagId] = useState(null);

  useEffect(() => {
    const fetchHtmlTags = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/html-tags`);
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

  const categories = ["All", ...new Set(htmlTagsData.map(item => item.Category || item.category || "General"))];

  const filteredTags = filterHtmlTags(htmlTagsData, searchTerm, selectedCategory);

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

  const groupedTags = groupHtmlTagsByCategory(filteredTags);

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
          {Object.keys(groupedTags).map((category) => (
            <div key={category} className="category-group-section">
              <h2 className="category-group-title">
                <span className={`category-badge ${category.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}>
                  {category} Tags
                </span>
              </h2>
              <div className="accordion">
                {groupedTags[category].map((tag) => {
                  const isExpanded = expandedTagId === tag._id;
                  return (
                    <div key={tag._id} className={`accordion-item ${isExpanded ? "expanded" : ""}`}>
                      <button
                        className="accordion-header"
                        onClick={() => setExpandedTagId(isExpanded ? null : tag._id)}
                      >
                        <code className="html-tag-code">{tag.Tag || tag.tag}</code>
                        <span className="toggle-icon">{isExpanded ? "−" : "+"}</span>
                      </button>

                      {isExpanded && (
                        <div className="accordion-body">
                          <p className="prop-description">{tag.Description || tag.description}</p>

                          {(tag.Attributes || tag.attributes) && (
                            <div className="syntax-block">
                              <h3>Attributes</h3>
                              <div className="attributes-list">
                                {(tag.Attributes || tag.attributes).split(',').map((attr, i) => (
                                  <span key={i} className="attr-pill">{attr.trim()}</span>
                                ))}
                              </div>
                            </div>
                          )}

                          {(tag.Example || tag.example) && (
                            <div className="example-block">
                              <h3>Example</h3>
                              <pre className="code-snippet">
                                <code>{tag.Example || tag.example}</code>
                              </pre>
                            </div>
                          )}

                          {tag.Notes && (
                            <div className="notes-block">
                              <h3>Notes</h3>
                              <p>{tag.Notes}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HtmlReference;