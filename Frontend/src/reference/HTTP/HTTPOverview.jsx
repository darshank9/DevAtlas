// src/reference/HTTP/HTTPOverview.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../../config/api';
import '../../styling/JSOverview.css'; // Reusing the JS styles for consistency

const HTTPOverview = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch from the HTTP API endpoint
    const fetchTopics = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/http-topics`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch HTTP topics');
        }

        const data = await response.json();
        setTopics(data); 
        setLoading(false);
      } catch (err) {
        console.error("Error fetching HTTP data:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchTopics();
  }, []);

  if (loading) return <div className="loading">Loading HTTP Docs...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="js-overview"> {/* Using js-overview class to reuse CSS */}
      <header className="overview-hero">
        <h1>HTTP Documentation</h1>
        <p>Master the language of the web: Methods, Headers, and Status Codes.</p>
      </header>

      <div className="topic-grid">
        {topics.map((item) => (
          <Link to={`/http/${item.slug}`} key={item._id} className="topic-card">
            <div className="card-icon">{item.icon}</div>
            
            <div className="card-info">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            <div className="card-arrow">→</div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default HTTPOverview;