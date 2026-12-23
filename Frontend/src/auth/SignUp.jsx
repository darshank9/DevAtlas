import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faEnvelope, faLock } from "@fortawesome/free-solid-svg-icons";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "../styling/Login.css"; // Reuse the login card styles

const Signup = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long");
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      await register(formData.username.trim(), formData.email.trim(), formData.password);
      navigate("/");
    } catch (err) {
      console.error("Signup error:", err.message);
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="container">
        <div className="login-card">
          <div className="p-4 p-sm-5">
            <div className="text-center mb-4">
              <h2 className="fw-bold mb-3 d-inline-flex align-items-center">
                <span className="me-2">Create Your Account</span><br />
              </h2>
              <p className="text-muted">Start your coding journey with us 🚀</p>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label" htmlFor="formUsername">Username</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FontAwesomeIcon icon={faUser} />
                  </span>
                  <input
                    id="formUsername"
                    className="form-control"
                    type="text"
                    placeholder="Enter your username"
                    required
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="formEmail">Email address</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FontAwesomeIcon icon={faEnvelope} />
                  </span>
                  <input
                    id="formEmail"
                    className="form-control"
                    type="email"
                    placeholder="name@example.com"
                    required
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="formPassword">Password</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FontAwesomeIcon icon={faLock} />
                  </span>
                  <input
                    id="formPassword"
                    className="form-control"
                    type="password"
                    placeholder="Create password"
                    required
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                  />
                </div>
                <small className="text-muted" style={{ display: 'block', marginTop: 4 }}>Minimum 8 characters</small>
              </div>

              <div className="mb-4">
                <label className="form-label" htmlFor="formConfirmPassword">Confirm Password</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FontAwesomeIcon icon={faLock} />
                  </span>
                  <input
                    id="formConfirmPassword"
                    className="form-control"
                    type="password"
                    placeholder="Confirm your password"
                    required
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <button
                className="btn btn-primary w-100 mb-3"
                type="submit"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>

              <div className="text-center mt-3">
                <span className="text-muted" style={{ fontSize: '0.825rem' }}>Already have an account? </span>
                <Link to="/login" className="login-footer">
                  Log In
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
