import React, { useState } from "react";
import { Container, Form, Button, Card, Alert } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faEnvelope, faLock } from "@fortawesome/free-solid-svg-icons";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { db } from "../components/firebase";
import { collection, doc, setDoc, serverTimestamp } from "firebase/firestore";
import { getAuth, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import "../styling/Signup.css";

const Signup = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const auth = getAuth();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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
      // 🔥 Create user with Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );

      const user = userCredential.user;

      // Update display name
      await updateProfile(user, { displayName: formData.username });

      // Save to Firestore
      await setDoc(doc(collection(db, "users"), user.uid), {
        username: formData.username,
        email: formData.email,
        createdAt: serverTimestamp(),
      });

      // Save in AuthContext
      const userObj = {
        uid: user.uid,
        username: formData.username,
        email: formData.email,
      };

      login(userObj, user.accessToken);
      navigate("/dashboard");
    } catch (err) {
      console.error("Signup error:", err.message);
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <Container className="d-flex align-items-center justify-content-center min-vh-100">
        <Card className="signup-card shadow-lg animate__animated animate__fadeIn">
          <Card.Body className="p-4 p-sm-5">
        <div className="text-center mb-4">
            <h2 className="fw-bold mb-3 d-inline-flex align-items-center">
            <span className="me-2">Create Your Account</span><br />
             </h2>
            <p className="text-muted">Start your coding journey with us 🚀</p>
        </div>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="formBasicUsername">
                <Form.Label>Username</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FontAwesomeIcon icon={faUser} />
                  </span>
                  <Form.Control
                    type="text"
                    placeholder="Enter your username"
                    required
                    className="form-control-lg"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    aria-label="Username"
                  />
                </div>
              </Form.Group>

              <Form.Group className="mb-3" controlId="formBasicEmail">
                <Form.Label>Email address</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FontAwesomeIcon icon={faEnvelope} />
                  </span>
                  <Form.Control
                    type="email"
                    placeholder="name@example.com"
                    required
                    className="form-control-lg"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    aria-label="Email"
                  />
                </div>
              </Form.Group>

              <Form.Group className="mb-3" controlId="formBasicPassword">
                <Form.Label>Password</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FontAwesomeIcon icon={faLock} />
                  </span>
                  <Form.Control
                    type="password"
                    placeholder="Create password"
                    required
                    className="form-control-lg"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    aria-label="Password"
                  />
                </div>
                <small className="text-muted">Minimum 8 characters</small>
              </Form.Group>

              <Form.Group className="mb-4" controlId="formBasicConfirmPassword">
                <Form.Label>Confirm Password</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FontAwesomeIcon icon={faLock} />
                  </span>
                  <Form.Control
                    type="password"
                    placeholder="Confirm your password"
                    required
                    className="form-control-lg"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    aria-label="Confirm Password"
                  />
                </div>
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="w-100 btn-lg mb-3 signup-btn"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
              </Button>

              <div className="text-center">
                <span className="text-muted">Already have an account? </span>
                <Link to="/login" className="text-decoration-none fw-bold">
                  Log In
                </Link>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
};

export default Signup;
