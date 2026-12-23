import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import "../../styling/CSSPage.css";

const MotionHeading = motion.h1;
const MotionCard = motion.div;

const cssTopics = [
  { title: "CSS Basics", path: "/reference/css/basics", desc: "Learn the syntax, selectors, and box model." },
  { title: "CSS Flexbox", path: "/reference/css/flexbox", desc: "Build responsive layouts with flexbox." },
  { title: "CSS Grid", path: "/reference/css/grid", desc: "Create powerful grid layouts easily." },
  { title: "CSS Animations", path: "/reference/css/animations", desc: "Bring life to your website with animations." },
  { title: "CSS Responsive Design", path: "/reference/css/responsive", desc: "Make your site mobile-friendly." },
];

const CSSLandingPage = () => {
  return (
    <div className="css-landing-container">
      <MotionHeading
        className="css-title"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        🎨 CSS Reference Hub
      </MotionHeading>
      <p className="css-subtitle">Master CSS step by step with examples, guides, and real-world use cases.</p>

      <div className="css-cards-grid">
        {cssTopics.map((topic, index) => (
          <MotionCard
            key={index}
            className="css-card"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
          >
            <h3>{topic.title}</h3>
            <p>{topic.desc}</p>
            <Link to={topic.path} className="css-btn">Explore</Link>
          </MotionCard>
        ))}
      </div>
    </div>
  );
};

export default CSSLandingPage;
