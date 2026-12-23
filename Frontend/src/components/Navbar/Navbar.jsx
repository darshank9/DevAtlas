import React, { useState, useEffect } from "react";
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
  faPuzzlePiece,
  faUniversalAccess,
  faBars,
  faTimes,
  faSun,
  faMoon,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../context/useAuth";
import { useTheme } from "../../context/useTheme";
import "../Navbar/Navbar.css";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isImageValid, setIsImageValid] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleDropdownToggle = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  const closeDropdown = () => setIsDropdownOpen(false);

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((part) => part[0].toUpperCase())
      .join("")
      .slice(0, 2);
  };

  useEffect(() => {
    if (user?.photoURL) {
      const img = new Image();
      img.src = user.photoURL;
      img.onload = () => setIsImageValid(true);
      img.onerror = () => setIsImageValid(false);
    } else {
      setIsImageValid(false);
    }
  }, [user?.photoURL]);

  return (
    <nav className="builder-navbar">
      {/* Logo */}
      <div className="logo-section">
        <Link to="/">
          <img
            src="/logo.png"
            alt="DevAtlas Logo"
            className="logo-image"
            draggable="false"
            onContextMenu={(e) => e.preventDefault()}
          />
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
          References ▾
          {isDropdownOpen && (
            <ul className="custom-mega-menu">
              <li>
                <Link to="/reference/html" className="menu-link html" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faCode} className="menu-icon" />
                  <div>
                    <strong>HTML</strong>
                    <p>Defines the page structure</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/reference/css" className="menu-link css" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faPaintBrush} className="menu-icon" />
                  <div>
                    <strong>CSS</strong>
                    <p>Styles and visual layout</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/javascript" className="menu-link js" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faBolt} className="menu-icon" />
                  <div>
                    <strong>JavaScript</strong>
                    <p>Interactive programming language</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/http" className="menu-link http" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faGlobe} className="menu-icon" />
                  <div>
                    <strong>HTTP</strong>
                    <p>Web communication protocol</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/reference/apis" className="menu-link api" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faCogs} className="menu-icon" />
                  <div>
                    <strong>Web APIs</strong>
                    <p>Browser-side functionality access</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/reference/extensions" className="menu-link ext" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faPuzzlePiece} className="menu-icon" />
                  <div>
                    <strong>Extensions</strong>
                    <p>Customize browser features</p>
                  </div>
                </Link>
              </li>

              <li>
                <Link to="/reference/accessibility" className="menu-link access" onClick={closeDropdown}>
                  <FontAwesomeIcon icon={faUniversalAccess} className="menu-icon" />
                  <div>
                    <strong>Accessibility</strong>
                    <p>Design for all users</p>
                  </div>
                </Link>
              </li>
            </ul>
          )}
        </li>

        <li>Learn ▾</li>
        <li>Blog ▾</li>
        <li>Resources ▾</li>
      </ul>

      {/* Right-side Auth Section */}
      <div className="auth-links">
        <div className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
          <FontAwesomeIcon icon={isDark ? faSun : faMoon} className="nav-icon" />
        </div>

        {user ? (
          <div className="profile-dropdown">
            <div className="profile-icon" onClick={() => navigate("/profile")}>
              {isImageValid ? (
                <img
                  src={user.photoURL}
                  alt="Profile"
                  className="rounded-circle"
                  width={32}
                  height={32}
                />
              ) : (
                <span className="profile-initial">
                  {getInitials(user.displayName)}
                </span>
              )}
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
