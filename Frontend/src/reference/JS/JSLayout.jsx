// src/reference/JS/JSLayout.jsx
import React, { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { API_BASE_URL } from '../../config/api';
import '../../styling/JSLayout.css';

const JSLayout = () => {
  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    // Fetch only the titles/slugs for the sidebar to keep it light
    fetch(`${API_BASE_URL}/js-topics`)
      .then(res => res.json())
      .then(data => setMenuItems(data))
      .catch(err => console.error("Failed to load sidebar:", err));
  }, []);

  return (
    <div className="js-layout-container">
      {/* 1. PERSISTENT SIDEBAR */}
      <aside className="js-sidebar">
        <div className="sidebar-header">
          <h3>JavaScript Docs</h3>
        </div>
        <nav className="sidebar-nav">
          <NavLink 
            to="/javascript" 
            end 
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <span className="icon">🏠</span> Overview
          </NavLink>
          
          <div className="sidebar-divider">Topics</div>
          
          {menuItems.map((item) => (
            <NavLink 
              key={item._id} 
              to={`/javascript/${item.slug}`} 
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              {/* If icon is stored in DB, use item.icon, else fallback */}
              <span className="icon">{item.icon || "📄"}</span> {item.title}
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

export default JSLayout;