import React, { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import { API_BASE_URL } from "../../config/api";
import { filterCssTopics } from "../../utils/docHelpers";
import "../../styling/CSSBasics.css";

const CSSBasics = () => {
  const [cssTopics, setCssTopics] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/css_basics`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! Status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        console.log("✅ Data received in frontend:", data);
        setCssTopics(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("❌ Error fetching CSS Basics:", error);
        setLoading(false);
      });
  }, []);

  const filteredTopics = filterCssTopics(cssTopics, searchTerm);

  return (
    <section className="css-basics">
      <h2 className="section-title">CSS Basics</h2>

      {/* Search Bar */}
      <div className="search-container">
        <input
          type="text"
          placeholder="Search CSS topics..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="loading">Loading CSS topics...</p>
      ) : filteredTopics.length > 0 ? (
        <ul className="topics-list">
          {filteredTopics.map((topic, index) => (
            <li key={index} className="topic-card">
              <h3 className="topic-title">
                {topic["Property/Feature"] || topic.property || "Untitled"}
              </h3>
              <p className="topic-desc">
                {topic.Description || topic.description || "No description available"}
              </p>

              {/* Show Syntax */}
              {(topic.Syntax || topic.syntax) && (
                <p className="topic-syntax">
                  <strong>Syntax:</strong> {topic.Syntax || topic.syntax}
                </p>
              )}

              {/* Show Example */}
              {(topic.Example || topic.example) && (
                <pre className="topic-example">
                  <code>{topic.Example || topic.example}</code>
                </pre>
              )}

              {/* Additional info */}
              <p className="topic-meta">
                <strong>Default:</strong> {topic.Default || topic.defaultValue || "N/A"} |{" "}
                <strong>Applies To:</strong> {topic["Applies To"] || topic.appliesTo || "N/A"} |{" "}
                <strong>Inherited:</strong> {topic.Inherited || topic.inherited || "N/A"} |{" "}
                <strong>Difficulty:</strong> {topic.Difficulty || topic.difficulty || "N/A"}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="no-results">No topics found.</p>
      )}
    </section>
  );
};

export default CSSBasics;
