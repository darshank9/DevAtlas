import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { BACKEND_URL } from "../../config/api";
import "./Chatbot.css";

// ── Icons ─────────────────────────────────────────────────────────────────
const CopilotIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z" />
    <circle cx="10" cy="10" r="1.5" fill="currentColor" />
    <circle cx="14" cy="10" r="1.5" fill="currentColor" />
  </svg>
);

const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ExpandIcon = ({ isExpanded }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {isExpanded ? (
      <>
        <polyline points="4 14 10 14 10 20" />
        <polyline points="20 10 14 10 14 4" />
        <line x1="14" y1="10" x2="21" y2="3" />
        <line x1="3" y1="21" x2="10" y2="14" />
      </>
    ) : (
      <>
        <polyline points="15 3 21 3 21 9" />
        <polyline points="9 21 3 21 3 15" />
        <line x1="21" y1="3" x2="14" y2="10" />
        <line x1="3" y1="21" x2="10" y2="14" />
      </>
    )}
  </svg>
);

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);

const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const CopyIcon = ({ copied }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
    {copied ? (
      <polyline points="20 6 9 17 4 12" />
    ) : (
      <>
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </>
    )}
  </svg>
);

// Code Block Component with Copy Button
const CodeBlock = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="chat-code-card">
      <div className="chat-code-header">
        <span className="chat-code-lang">{lang || "code"}</span>
        <button className="chat-code-copy" onClick={handleCopy} title="Copy code">
          <CopyIcon copied={copied} />
          <span>{copied ? "Copied!" : "Copy"}</span>
        </button>
      </div>
      <pre className="chat-code-body">
        <code>{code}</code>
      </pre>
    </div>
  );
};

// Markdown-lite renderer with IDE-style Code Blocks
function renderMarkdown(text) {
  const lines = text.split("\n");
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(<CodeBlock key={i} lang={lang} code={codeLines.join("\n")} />);
      i++;
      continue;
    }

    if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      const items = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))
      ) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <ul key={i} className="chat-bullet-list">
          {items.map((it, idx) => (
            <li key={idx}>{inlineFormat(it)}</li>
          ))}
        </ul>
      );
      continue;
    }

    if (line.startsWith("> ")) {
      elements.push(
        <blockquote key={i} className="chat-quote">
          {inlineFormat(line.slice(2))}
        </blockquote>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h4 key={i} className="chat-h3">
          {inlineFormat(line.slice(4))}
        </h4>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h3 key={i} className="chat-h2">
          {inlineFormat(line.slice(3))}
        </h3>
      );
    } else if (line.trim() === "---") {
      elements.push(<hr key={i} className="chat-divider" />);
    } else if (line.trim() === "") {
      elements.push(<div key={i} className="chat-spacer" />);
    } else {
      elements.push(<p key={i} className="chat-paragraph">{inlineFormat(line)}</p>);
    }

    i++;
  }
  return elements;
}

function inlineFormat(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*"))
      return <em key={idx}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`"))
      return <code key={idx} className="inline-code">{part.slice(1, -1)}</code>;
    return part;
  });
}

const QUICK_CARDS = [
  { icon: "⚡", title: "JavaScript Promises", desc: "How async/await & callbacks work", prompt: "What is a Promise in JavaScript and how do I use async/await?" },
  { icon: "🎨", title: "CSS Flexbox & Grid", desc: "Modern responsive web layouts", prompt: "How does CSS Flexbox work compared to Grid layout?" },
  { icon: "🌐", title: "HTTP Status Codes", desc: "API methods & headers explained", prompt: "Explain HTTP GET vs POST methods and common status codes" },
  { icon: "🧩", title: "Semantic HTML", desc: "Best practices for clean structure", prompt: "What are semantic HTML tags and why are they important?" },
];

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showBadge, setShowBadge] = useState(true);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
      setShowBadge(false);
    }
  }, [isOpen]);

  const sendMessage = useCallback(
    async (textToSend) => {
      const trimmed = (typeof textToSend === "string" ? textToSend : input).trim();
      if (!trimmed || isLoading) return;

      const userMsg = { role: "user", text: trimmed };
      setMessages((prev) => [...prev, userMsg]);
      if (typeof textToSend !== "string") setInput("");
      setIsLoading(true);

      try {
        const res = await fetch(`${BACKEND_URL}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: trimmed }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Server error: ${res.status}`);
        }

        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          { role: "bot", text: data.answer, sources: data.sources || [] },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text: `⚠️ **Connection Notice:** Could not reach backend server.\n\n*Error details:* ${err.message}`,
            isError: true,
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [input, isLoading]
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        id="devbot-trigger"
        className={`chatbot-trigger ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Toggle AI Copilot"
      >
        {isOpen ? <CloseIcon /> : <CopilotIcon />}
        {!isOpen && showBadge && <span className="chatbot-badge" />}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div
          id="devbot-panel"
          className={`chatbot-panel ${isExpanded ? "expanded" : ""}`}
          role="dialog"
          aria-label="DevAtlas AI Copilot"
        >
          {/* Top Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-avatar">
              <CopilotIcon />
            </div>
            <div className="chatbot-header-info">
              <div className="chatbot-header-name">DevAtlas AI Copilot</div>
              <div className="chatbot-header-status">
                <span className="status-dot" /> Instant Documentation Engine
              </div>
            </div>
            <div className="chatbot-header-actions">
              {messages.length > 0 && (
                <button
                  className="chatbot-action-btn"
                  onClick={handleClearChat}
                  title="Clear conversation"
                >
                  <TrashIcon />
                </button>
              )}
              <button
                className="chatbot-action-btn"
                onClick={() => setIsExpanded((prev) => !prev)}
                title={isExpanded ? "Restore size" : "Expand window"}
              >
                <ExpandIcon isExpanded={isExpanded} />
              </button>
              <button
                className="chatbot-action-btn close"
                onClick={() => setIsOpen(false)}
                title="Close Copilot"
              >
                <CloseIcon />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="chatbot-messages">
            {messages.length === 0 ? (
              <div className="chat-welcome-container">
                <div className="chat-welcome-banner">
                  <div className="banner-icon">🚀</div>
                  <h3>How can I assist your coding today?</h3>
                  <p>
                    Trained directly on DevAtlas web docs & uploaded PDFs. Select an interactive topic below or ask any web development question!
                  </p>
                </div>

                <div className="chat-topics-grid">
                  {QUICK_CARDS.map((card, idx) => (
                    <div
                      key={idx}
                      className="chat-topic-card"
                      onClick={() => sendMessage(card.prompt)}
                    >
                      <div className="topic-icon">{card.icon}</div>
                      <div className="topic-content">
                        <h4>{card.title}</h4>
                        <p>{card.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className={`chat-message ${msg.role}`}>
                  <div className="chat-message-avatar">
                    {msg.role === "bot" ? <CopilotIcon /> : <UserIcon />}
                  </div>
                  <div className={`chat-bubble ${msg.isError ? "error" : ""}`}>
                    {msg.role === "bot" ? renderMarkdown(msg.text) : <p>{msg.text}</p>}
                    {msg.role === "bot" && Array.isArray(msg.sources) && msg.sources.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                        {msg.sources.map((src, sIdx) =>
                          src.link ? (
                            <Link
                              key={sIdx}
                              to={src.link}
                              style={{
                                fontSize: "0.72rem",
                                padding: "3px 8px",
                                borderRadius: 999,
                                background: "rgba(99, 102, 241, 0.16)",
                                color: "#a5b4fc",
                                textDecoration: "none",
                                border: "1px solid rgba(99, 102, 241, 0.3)",
                              }}
                            >
                              📄 {src.source}
                            </Link>
                          ) : (
                            <span
                              key={sIdx}
                              style={{
                                fontSize: "0.72rem",
                                padding: "3px 8px",
                                borderRadius: 999,
                                background: "rgba(255, 255, 255, 0.08)",
                                color: "#d1d5db",
                              }}
                            >
                              📄 {src.source}
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="chat-message bot">
                <div className="chat-message-avatar">
                  <CopilotIcon />
                </div>
                <div className="chat-bubble typing">
                  <div className="typing-pulse">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="typing-label">Synthesizing answer from docs...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Input Area */}
          <div className="chatbot-input-area">
            <textarea
              ref={inputRef}
              className="chatbot-input"
              placeholder="Ask anything about web development or docs..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={isLoading}
            />
            <button
              className="chatbot-send-btn"
              onClick={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              title="Send prompt (Enter)"
            >
              <SendIcon />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
