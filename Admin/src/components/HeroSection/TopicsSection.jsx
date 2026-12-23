import { Link } from "react-router-dom";
import {
  FileCode2,
  Palette,
  Code2,
  Globe,
  Boxes,
  Plug,
  Accessibility,
  Shield,
  FileText
} from "lucide-react";
import "../../styling/Home.css";

const topics = [
  {
    icon: FileText,
    title: "AI PDF Training",
    desc: "Upload PDFs to train DevBot",
    color: "purple",
    path: "/pdf-upload"
  },
  {
    icon: FileCode2,
    title: "HTML",
    desc: "Semantic markup & elements",
    color: "orange",
    path: "/html-tags"
  },
  {
    icon: Palette,
    title: "CSS",
    desc: "Styling, layout & animations",
    color: "blue",
    path: "/css-basics"
  },
  {
    icon: Code2,
    title: "JavaScript",
    desc: "Language fundamentals & APIs",
    color: "yellow",
    path: "/js-topics"
  },
  {
    icon: Globe,
    title: "HTTP",
    desc: "Protocols, headers & status codes",
    color: "green",
    path: "/http-topics"
  },
  {
    icon: Boxes,
    title: "Web APIs",
    desc: "Browser APIs & interfaces",
    color: "purple",
    path: "/webapis"
  },
  {
    icon: Plug,
    title: "Extensions",
    desc: "Browser extension development",
    color: "pink",
    path: "/"
  },
  {
    icon: Accessibility,
    title: "Accessibility",
    desc: "WCAG, ARIA & inclusive design",
    color: "teal",
    path: "/"
  },
  {
    icon: Shield,
    title: "Security",
    desc: "Web security best practices",
    color: "red",
    path: "/"
  }
];

const ExploreTopics = () => {
  return (
    <section className="explore">
      <div className="explore-container">
        <h1 className="explore-title">
          Explore <span>Topics</span>
        </h1>
        <p className="explore-subtitle">
          Dive into comprehensive documentation across core web technologies.
        </p>

        <div className="topics-grid">
          {topics.map((topic, index) => {
            const Icon = topic.icon;
            return (
              <Link to={topic.path} key={index} className="topic-card" style={{ textDecoration: 'none' }}>
                <div className={`icon-box ${topic.color}`}>
                  <Icon size={22} />
                </div>

                <h3>{topic.title}</h3>
                <p>{topic.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ExploreTopics;