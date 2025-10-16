import React from 'react';
import './HeroSection.css';
import heroImage from '/hero-image.png'; 
import { FaSearch } from 'react-icons/fa';// Place image in /src

const HeroSection = () => {
  return (
    <section className="hero">
      <div className="hero-left">
        <h1>
          Resources for Coders, <br />
          <span className="green-color-h1">Crafted by Coders</span> <br />
          
        </h1>
        <p>
          A curated toolkit of documentation, snippets, and solutions — built by and for developers.
        </p>
       <div className="search-area">
      <div className="search-input-wrapper">
        {/* <FaSearch className="search-icon" /> */}
        <input
          type="text"
          className="search-input"
          placeholder="Search documentation..."
        />
      </div>
      <button className="search-button">Search</button>
    </div>

      </div>

      <div className="hero-right">
        <img
          src={heroImage}
          alt="Creative Hero"
          draggable="false"
          onContextMenu={(e) => e.preventDefault()}
          className="protected-image"
        />

      </div>
    </section>
  );
};

export default HeroSection;
