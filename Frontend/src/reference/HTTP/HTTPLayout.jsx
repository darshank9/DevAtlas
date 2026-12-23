// src/reference/HTTP/HTTPLayout.jsx
import React, { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { API_BASE_URL } from '../../config/api';
// You can reuse the JS layout CSS or duplicate it as HTTPLayout.css
import '../../styling/JSLayout.css';

const HTTPLayout = () => {
  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    // Fetch the HTTP topics for the sidebar
    fetch(`${API_BASE_URL}/http-topics`)
      .then(res => res.json())
      .then(data => setMenuItems(data))
      .catch(err => console.error("Failed to load HTTP sidebar:", err));
  }, []);

  return (
    <div className="js-layout-container">
      {/* 1. PERSISTENT SIDEBAR */}
      <aside className="js-sidebar">
        <div className="sidebar-header">
          <h3>HTTP Docs</h3>
        </div>
        <nav className="sidebar-nav">
          <NavLink 
            to="/http" 
            end 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="icon">🏠</span> Overview
          </NavLink>
          
          <div className="sidebar-divider">Core Concepts</div>
          
          {menuItems.map((item) => (
            <NavLink 
              key={item._id} 
              to={`/http/${item.slug}`} 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="icon">{item.icon || "🌐"}</span> {item.title}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* 2. DYNAMIC CONTENT AREA */}
      <main className="js-content-area">
        <Outlet /> 
      </main>
    </div>
  );
};

export default HTTPLayout;