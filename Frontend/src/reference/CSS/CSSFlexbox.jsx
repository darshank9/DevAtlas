import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import "../../styling/CSSFlexbox.css";

const CSSFlexbox = () => {
  const [flexboxData, setFlexboxData] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/css_flexbox`)
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then((data) => {
        console.log("✅ Flexbox Data:", data);
        setFlexboxData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("❌ Error fetching CSS Flexbox:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <p className="loading">Loading Flexbox reference...</p>;

  return (
    <div className="flexbox-doc">
      <h1 className="doc-title">📘 CSS Flexbox Technical Reference</h1>
      <p className="doc-subtitle">
        Comprehensive guide to CSS Flexbox properties with syntax, defaults, and examples.
      </p>

      <div className="accordion">
        {flexboxData.map((item, index) => (
          <div
            key={index}
            className={`accordion-item ${
              expandedIndex === index ? "expanded" : ""
            }`}
          >
            <button
              className="accordion-header"
              onClick={() =>
                setExpandedIndex(expandedIndex === index ? null : index)
              }
            >
              {item["Property Name"] || item.property}
              <span className="toggle-icon">
                {expandedIndex === index ? "−" : "+"}
              </span>
            </button>

            {expandedIndex === index && (
              <div className="accordion-body">
                <p className="prop-description">{item["Description"] || item.description}</p>

                <div className="syntax-block">
                  <h3>Syntax</h3>
                  <pre>
                    <code>{item["Syntax"] || item.syntax}</code>
                  </pre>
                </div>

                <div className="default-block">
                  <strong>Default Value:</strong>{" "}
                  <code>{item["Default Value"] || item.defaultValue}</code>
                </div>

                <div className="example-block">
                  <h3>Example</h3>
                  <pre>
                    <code>{item["Example"] || item.example}</code>
                  </pre>
                </div>

                {(item["Notes"] || item.notes) && (
                  <div className="notes-block">
                    <h3>Notes</h3>
                    <p>{item["Notes"] || item.notes}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CSSFlexbox;
