import React, { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import "../../styling/CSSBasics.css";

const CSSBasics = () => {
  const [cssTopics, setCssTopics] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/css_basics")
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

  // filter using Topic or Property/Feature
  const filteredTopics = cssTopics.filter((topic) =>
    (topic["Property/Feature"] || topic.Topic || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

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
                {topic["Property/Feature"] || "Untitled"}
              </h3>
              <p className="topic-desc">
                {topic.Description || "No description available"}
              </p>

              {/* Show Syntax */}
              {topic.Syntax && (
                <p className="topic-syntax">
                  <strong>Syntax:</strong> {topic.Syntax}
                </p>
              )}

              {/* Show Example */}
              {topic.Example && (
                <pre className="topic-example">
                  <code>{topic.Example}</code>
                </pre>
              )}

              {/* Additional info */}
              <p className="topic-meta">
                <strong>Default:</strong> {topic.Default || "N/A"} |{" "}
                <strong>Applies To:</strong> {topic["Applies To"] || "N/A"} |{" "}
                <strong>Inherited:</strong> {topic.Inherited || "N/A"} |{" "}
                <strong>Difficulty:</strong> {topic.Difficulty || "N/A"}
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
