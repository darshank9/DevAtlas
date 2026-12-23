import React from "react";
import { BookOpen, MonitorPlay, Users } from "lucide-react";
import "../../styling/Home.css"

const FeaturesSection = () => {
  return (
    <section className="features">
      <div className="feature-card">
        <div style={{ marginBottom: '16px', color: '#7c6af7' }}>
          <BookOpen size={32} />
        </div>
        <h3>Structured Docs</h3>
        <p>Clear examples, syntax highlighting & compatibility tables. Everything you need to learn quickly.</p>
      </div>

      <div className="feature-card">
        <div style={{ marginBottom: '16px', color: '#06b6d4' }}>
          <MonitorPlay size={32} />
        </div>
        <h3>Interactive Examples</h3>
        <p>Live code editors and runnable snippets. Practice and test your code right in the browser.</p>
      </div>

      <div className="feature-card">
        <div style={{ marginBottom: '16px', color: '#28c76f' }}>
          <Users size={32} />
        </div>
        <h3>Community Driven</h3>
        <p>Open-source contributions & discussions. Join a thriving community of developers.</p>
      </div>
    </section>
  );
};

export default FeaturesSection;