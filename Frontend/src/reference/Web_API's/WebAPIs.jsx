import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import "../../styling/WebAPIs.css";

const WebAPIs = () => {
  const [data, setData] = useState(null);
  const [activeSection, setActiveSection] = useState(null);
  const [activeTopic, setActiveTopic] = useState(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/webapis`)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load Web APIs (${res.status})`);
        return res.json();
      })
      .then((resData) => {
        setData(resData);
        const sections = Array.isArray(resData?.content) ? resData.content : [];
        if (sections.length > 0) {
          const firstSection = sections[0];
          setActiveSection(firstSection);
          setActiveTopic(Array.isArray(firstSection.content) ? firstSection.content[0] : null);
        }
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
      });
  }, []);

  if (error) return (
    <div className="webapis-page">
      <div style={{ padding: 40, color: '#f87171' }}>Error: {error}</div>
    </div>
  );

  if (!data || !activeSection) return (
    <div className="webapis-page">
      <div style={{ padding: 40, color: '#8b949e' }}>Loading Web APIs…</div>
    </div>
  );

  const steps = activeTopic
    ? [
        { title: "🧠 What is it?",    content: simplify(activeTopic.content) },
        { title: "⚡ Why it matters", content: "This concept is widely used in real-world applications for communication between frontend and backend." },
        { title: "💻 Example",        content: activeTopic.example || "No example available", code: true },
        { title: "🎯 Real Use",       content: "Used in apps like Instagram, dashboards, e-commerce, and APIs." },
      ]
    : [];

  return (
    <div className="webapis-page">
      {/* SIDEBAR */}
      <aside className="webapis-sidebar">
        {data.content.map((sec, i) => (
          <div key={i}>
            <h4>{sec.title}</h4>
            {Array.isArray(sec.content) ? (
              sec.content.map((topic, j) => (
                <p
                  key={j}
                  className={activeTopic?.title === topic.title ? "active" : ""}
                  onClick={() => { setActiveSection(sec); setActiveTopic(topic); setStep(0); }}
                >
                  {topic.title}
                </p>
              ))
            ) : (
              <p
                className={activeSection?.id === sec.id && !activeTopic ? "active" : ""}
                onClick={() => { setActiveSection(sec); setActiveTopic(null); setStep(0); }}
              >
                {sec.title}
              </p>
            )}
          </div>
        ))}
      </aside>

      {/* MAIN */}
      <main className="webapis-main">
        <h1>{activeSection.title}</h1>

        {!activeTopic && (
          <div className="webapis-step-box">
            <h3>📘 Overview</h3>
            <p>{activeSection.content}</p>
          </div>
        )}

        {activeTopic && (
          <>
            <h2>{activeTopic.title}</h2>
            <div className="webapis-step-box">
              <h3>{steps[step].title}</h3>
              {steps[step].code
                ? <pre className="webapis-code">{steps[step].content}</pre>
                : <p>{steps[step].content}</p>}
            </div>
            <div className="webapis-controls">
              <button disabled={step === 0}              onClick={() => setStep(step - 1)}>⬅ Prev</button>
              <button disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Next ➡</button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

const simplify = (text) => {
  if (!text) return "";
  return text.split(".")[0];
};

export default WebAPIs;