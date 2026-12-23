// src/reference/JS/DocPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { API_BASE_URL } from '../../config/api';
import '../../styling/DocPage.css'; // We will add the CSS below

const DocPage = () => {
  const { slug } = useParams(); // Grabs "arrays" from /javascript/arrays
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Call your Backend API
        // Make sure your backend has a route like: GET /api/js-topics/:slug
        const response = await fetch(`${API_BASE_URL}/js-topics/${slug}`);
        
        if (!response.ok) {
          throw new Error('Topic not found');
        }

        const result = await response.json();
        setData(result);
        setLoading(false);
      } catch (err) {
        console.error("Error loading topic:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchData();
  }, [slug]); // Re-run this if the user clicks a different link in the sidebar

  if (loading) return <div className="doc-loading">Loading content...</div>;
  if (error) return <div className="doc-error">Error: {error}</div>;
  if (!data) return null;

  return (
    <div className="doc-page">
      {/* 1. Page Header */}
      <header className="doc-header">
        <h1>{data.category_meta?.title || data.title}</h1>
        <p>{data.category_meta?.description || data.description}</p>
      </header>

      {/* 2. Sections Loop */}
      {data.sections?.map((section, index) => (
        <section key={index} id={section.section_title.replace(/\s+/g, '-')} className="doc-section">
          
          <h2>{section.section_title}</h2>
          {section.intro && <p className="section-intro">{section.intro}</p>}

          {/* 3. Concepts/Items Loop */}
          {section.items?.map((item) => (
            <div key={item.id || item.name} className="concept-card">
              
              <div className="card-header">
                {item.keyword && <span className="keyword-badge">{item.keyword}</span>}
                <h3>{item.name}</h3>
              </div>
              
              <div className="card-body">
                <p><strong>The Gist:</strong> {item.human_readable_summary || item.description}</p>
                
                {item.code_example && (
                  <div className="code-block">
                    <pre><code>{item.code_example}</code></pre>
                  </div>
                )}

                {item.pro_tip && (
                  <div className="pro-tip">
                    <strong>💡 Pro Tip:</strong> {item.pro_tip}
                  </div>
                )}
              </div>

            </div>
          ))}
        </section>
      ))}
    </div>
  );
};

export default DocPage;