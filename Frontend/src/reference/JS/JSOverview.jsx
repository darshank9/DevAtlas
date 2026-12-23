// src/reference/JS/JSOverview.jsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../../config/api';
import '../../styling/JSOverview.css';

const JSOverview = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // REPLACED: Local import with API fetch
    const fetchTopics = async () => {
      try {
        // Adjust this URL to match your actual Backend API endpoint
        const response = await fetch(`${API_BASE_URL}/js-topics`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch topics');
        }

        const data = await response.json();
        setTopics(data); // Assuming your API returns an array of topics
        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchTopics();
  }, []);

  if (loading) return <div className="loading">Loading Docs...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="js-overview">
      <header className="overview-hero">
        <h1>JavaScript Documentation</h1>
        <p>Your interactive guide to modern web logic.</p>
      </header>

      <div className="topic-grid">
        {topics.map((item) => (
          // key={item._id} is standard for MongoDB documents
          <Link to={`/javascript/${item.slug}`} key={item._id} className="topic-card">
            {/* If you store icon as a string/emoji in DB */}
            <div className="card-icon">{item.icon}</div> 
            
            <div className="card-info">
              <h3>{item.title}</h3>
              <p>{item.description || "Explore concepts, examples, and pro-tips."}</p>
            </div>
            <div className="card-arrow">→</div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default JSOverview;