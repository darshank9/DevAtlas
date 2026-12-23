import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { API_BASE_URL } from '../../config/api';
import '../../styling/DocPage.css'; // Ensure this path matches your file structure

const HTTPDocPage = () => {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/http-topics/${slug}`);
        
        if (!response.ok) {
          throw new Error('Topic not found');
        }

        const result = await response.json();
        setData(result);
      } catch (err) {
        console.error("Error loading HTTP topic:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug]);

  if (loading) return <div className="doc-loading">Loading content...</div>;
  if (error) return <div className="doc-error">Error: {error}</div>;
  if (!data) return null;

  return (
    <div className="doc-page">
      <header className="doc-header">
        <h1>{data.category_meta?.title}</h1>
        <p>{data.category_meta?.description}</p>
      </header>

      {data.sections?.map((section, index) => (
        <section key={index} id={section.section_title.replace(/\s+/g, '-')} className="doc-section">
          
          <h2>{section.section_title}</h2>
          {section.intro && <p className="section-intro">{section.intro}</p>}

          {section.items?.map((item) => (
            <div key={item.id || item.name} className="concept-card">
              
              <div className="card-header">
                {item.keyword && <span className="keyword-badge">{item.keyword}</span>}
                <h3>{item.name}</h3>
              </div>
              
              <div className="card-body">
                
                {/* 📸 IMAGE LOGIC: Only renders if 'image_url' exists in MongoDB */}
                {item.image_url && (
                  <div className="concept-image-container" style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <img 
                      src={item.image_url} 
                      alt={item.name} 
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '300px', 
                        borderRadius: '8px', 
                        border: '1px solid #eee',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.05)' 
                      }} 
                    />
                  </div>
                )}

                <p><strong>The Gist:</strong> {item.human_readable_summary}</p>
                
                {item.technical_desc && (
                  <p style={{ color:'#555', fontSize:'0.95rem', fontStyle:'italic', marginTop:'10px', borderLeft:'3px solid #eee', paddingLeft:'10px' }}>
                    {item.technical_desc}
                  </p>
                )}
                
                {item.code_example && (
                  <div className="code-block"><pre><code>{item.code_example}</code></pre></div>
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

export default HTTPDocPage;