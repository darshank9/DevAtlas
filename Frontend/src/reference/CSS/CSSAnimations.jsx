import React, { useState } from "react";
import cssAnimationData from "../../data/cssAnimationData.json";
import "../../styling/CSSAnimations.css";

const CSSAnimations = () => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeIndex, setActiveIndex] = useState(null);

  const applyDemoStyles = (item) => {
    const properties = item.animationProperties || {};
    return {
      '--duration': properties.duration,
      '--timing': properties.timing,
      '--delay': properties.delay,
      '--iteration': properties.iteration,
      '--direction': properties.direction,
      '--fill': properties.fill,
      '--playState': properties.playState
    };
  };

  const handleItemClick = (item, index) => {
    setSelectedItem(item);
    // Trigger animation restart
    setActiveIndex(index);
    setTimeout(() => {
      setActiveIndex(null);
      setTimeout(() => setActiveIndex(index), 10);
    }, 10);
  };

  return (
    <div className="responsive-guide">
      <header className="guide-hero">
        <h1>🎨 CSS Animations</h1>
        <p>Learn and explore animation properties with live demos</p>
      </header>

      <section className="topics-section">
        <div className="topics-container">
          {cssAnimationData.map((item, index) => (
            <div
              key={index}
              className={`topic-item ${activeIndex === index ? 'active' : ''}`}
              onClick={() => handleItemClick(item, index)}
            >
              <div className="topic-header">
                <h3>{item.title}</h3>
                <p>{item.purpose}</p>
              </div>
              <div 
                className={`card-demo demo-${item.demoType}`}
                style={applyDemoStyles(item)}
              ></div>
            </div>
          ))}
        </div>
      </section>

      {selectedItem && (
        <div className="animation-modal" onClick={() => setSelectedItem(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedItem(null)}>
              ×
            </button>
            <h2>{selectedItem.title}</h2>
            <p>{selectedItem.purpose}</p>
            <pre className="code-snippet">{selectedItem.syntax}</pre>
            <pre className="code-snippet">{selectedItem.example}</pre>
            <p><strong>Browser Support:</strong> {selectedItem.support}</p>
            <p>{selectedItem.details}</p>
            <div 
              className={`modal-demo demo-${selectedItem.demoType}`}
              style={applyDemoStyles(selectedItem)}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CSSAnimations;