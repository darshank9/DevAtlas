import React from "react";
import "../../styling/Home.css"

const Footer = () => {
  return (
    <footer className="footer">
      <div>DevAtlas</div>
      <div className="footer-links">
        <span>About</span>
        <span>GitHub</span>
        <span>Discord</span>
        <span>Privacy</span>
      </div>
      <div>© 2026 DevAtlas. All rights reserved.</div>
    </footer>
  );
};

export default Footer;