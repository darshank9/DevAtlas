
import React from 'react';
import "../../styling/CSSResponsiveDesign.css";

const ResponsiveDesignGuide = () => {
  const responsiveData = {
    topics: [
      {
        id: "viewport",
        title: "Viewport Meta Tag",
        description: "Fundamental tag for responsive design that controls layout on mobile browsers.",
        code: `<meta name="viewport" content="width=device-width, initial-scale=1">`,
        useCase: "Required in all HTML documents for proper mobile rendering",
        bestPractice: "Always include minimum-scale=1 and maximum-scale=5 for accessibility"
      },
      {
        id: "media-queries",
        title: "Media Queries",
        description: "Conditional CSS rules applied based on device characteristics.",
        code: `@media (min-width: 768px) {\n  .container { padding: 2rem; }\n}`,
        useCase: "Adapt layouts for different screen sizes",
        commonBreakpoints: [
          "Mobile: <576px",
          "Tablet: 576px - 992px",
          "Desktop: >992px"
        ]
      }
      // Add more topics here if needed
    ],
    frameworks: [
      {
        name: "Bootstrap",
        gridSystem: "12-column responsive grid",
        breakpoints: ["xs", "sm", "md", "lg", "xl", "xxl"]
      },
      {
        name: "Tailwind CSS",
        approach: "Utility-first responsive design",
        breakpoints: ["sm:640px", "md:768px", "lg:1024px", "xl:1280px"]
      }
    ],
    testingMethods: [
      "Chrome DevTools Device Mode",
      "BrowserStack cross-device testing",
      "CSS @media feature detection"
    ],
    bestPractices: [
      "Use relative units (em/rem/%/vw/vh)",
      "Implement touch-friendly targets (min 44px)",
      "Optimize performance for mobile networks",
      "Test on actual devices",
      "Use CSS containment for complex layouts"
    ]
  };

  return (
    <div className="responsive-guide">
      {/* Hero Section */}
      <header className="guide-hero">
        <div className="hero-content">
          <h1>CSS Responsive Design</h1>
          <p>Essential techniques for creating fluid web experiences across all devices</p>
        </div>
      </header>

      {/* Topics Section */}
      <section className="topics-section">
        <h2>Core Concepts</h2>
        <div className="topics-container">
          {responsiveData.topics.map((topic) => (
            <div key={topic.id} className="topic-item">
              <div className="topic-header">
                <h3>{topic.title}</h3>
                <p>{topic.description}</p>
              </div>

              {topic.code && (
                <pre className="code-snippet">{topic.code}</pre>
              )}

              <div className="topic-details">
                {topic.useCase && (
                  <div className="detail-group">
                    <strong>Use Case:</strong>
                    <p>{topic.useCase}</p>
                  </div>
                )}

                {topic.commonBreakpoints && (
                  <div className="detail-group">
                    <strong>Common Breakpoints:</strong>
                    <ul>
                      {topic.commonBreakpoints.map((bp, i) => (
                        <li key={i}>{bp}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {topic.techniques && (
                  <div className="detail-group">
                    <strong>Techniques:</strong>
                    <ul>
                      {topic.techniques.map((tech, i) => (
                        <li key={i}>{tech}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Frameworks Section */}
      <section className="frameworks-section">
        <h2>Responsive Frameworks</h2>
        <div className="frameworks-grid">
          {responsiveData.frameworks.map((framework) => (
            <div key={framework.name} className="framework-item">
              <h3>{framework.name}</h3>
              <p>
                <strong>Approach:</strong>{" "}
                {framework.approach || framework.gridSystem}
              </p>
              <div className="breakpoints">
                <strong>Breakpoints:</strong>
                <ul>
                  {framework.breakpoints.map((bp, i) => (
                    <li key={i}>{bp}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Best Practices Section */}
      <section className="practices-section">
        <div className="practices-container">
          <div className="practices-list">
            <h2>Best Practices</h2>
            <ol>
              {responsiveData.bestPractices.map((practice, i) => (
                <li key={i}>{practice}</li>
              ))}
            </ol>
          </div>

          <div className="testing-methods">
            <h2>Testing Methods</h2>
            <ul>
              {responsiveData.testingMethods.map((method, i) => (
                <li key={i}>{method}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ResponsiveDesignGuide;
