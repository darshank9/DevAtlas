import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSignInAlt,
  faUserPlus,
  faSignOutAlt,
  faCode,
  faPaintBrush,
  faBolt,
  faGlobe,
  faCogs,
  faBars,
  faTimes,
  faSun,
  faMoon,
} from "@fortawesome/free-solid-svg-icons";
import "./Navbar/Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Admin mock states
  const [isDark, setIsDark] = useState(true);
  const user = { displayName: "Admin User" };

  const handleLogout = () => {
    // Just mock
    navigate("/");
  };

  const handleDropdownToggle = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  const closeDropdown = () => setIsDropdownOpen(false);

  const getInitials = (name) => {
    if (!name) return "A";
    return name
      .split(" ")
      .map((part) => part[0].toUpperCase())
      .join("")
      .slice(0, 2);
  };

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  useEffect(() => {
    const theme = isDark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
  }, [isDark]);

  return (
    <nav className="builder-navbar">
      {/* Logo */}
      <div className="logo-section">
        <Link to="/">
          <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '8px' }}>
             <span style={{color: 'var(--accent)'}}>⚡</span> DevAtlas <span style={{ fontSize: '0.7rem', padding: '2px 6px', background: 'var(--accent)', color: 'black', borderRadius: '4px', marginLeft: '5px'}}>Admin</span>
          </span>
        </Link>
      </div>

      {/* Mobile Menu Toggle */}
      <div className="mobile-menu-toggle" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
        <FontAwesomeIcon icon={isMobileMenuOpen ? faTimes : faBars} />
      </div>

      {/* Navigation Links */}
      <ul className={`nav-links ${isMobileMenuOpen ? "mobile-open" : ""}`}>
        <li
          className={`dropdown ${isDropdownOpen ? "open" : ""}`}
          onClick={handleDropdownToggle}
          onMouseLeave={handleDropdownToggle}
        >
          Manage Content ▾
          {isDropdownOpen && (
            <ul className="custom-mega-menu">
              <li>
                <Link to="/html-tags" className="menu-link html" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faCode} className="menu-icon" />
                  <div>
                    <strong>HTML</strong>
                    <p>Manage HTML Tags</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/css-basics" className="menu-link css" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faPaintBrush} className="menu-icon" />
                  <div>
                    <strong>CSS Basics</strong>
                    <p>Manage CSS Properties</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/css-flexbox" className="menu-link css" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faPaintBrush} className="menu-icon" />
                  <div>
                    <strong>CSS Flexbox</strong>
                    <p>Manage Flexbox Reference</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/js-topics" className="menu-link js" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faBolt} className="menu-icon" />
                  <div>
                    <strong>JavaScript</strong>
                    <p>Manage JS Topics</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/http-topics" className="menu-link http" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faGlobe} className="menu-icon" />
                  <div>
                    <strong>HTTP</strong>
                    <p>Manage HTTP Topics</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/webapis" className="menu-link api" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faCogs} className="menu-icon" />
                  <div>
                    <strong>Web APIs</strong>
                    <p>Manage Web APIs</p>
                  </div>
                </Link>
              </li>
            </ul>
          )}
        </li>
      </ul>

      {/* Right-side Auth Section */}
      <div className="auth-links">
        <div className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
          <FontAwesomeIcon icon={isDark ? faSun : faMoon} className="nav-icon" />
        </div>

        {user ? (
          <div className="profile-dropdown">
            <div className="profile-icon">
                <span className="profile-initial">
                  {getInitials(user.displayName)}
                </span>
            </div>

            <div className="logout-btn" onClick={handleLogout}>
              <FontAwesomeIcon icon={faSignOutAlt} className="nav-icon" />
            </div>
          </div>
        ) : (
          <>
            <Link to="/login" className="nav-auth-link">
              <FontAwesomeIcon icon={faSignInAlt} className="nav-icon" />
              Login
            </Link>

            <Link to="/signup" className="nav-auth-link signup">
              <FontAwesomeIcon icon={faUserPlus} className="nav-icon" />
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
