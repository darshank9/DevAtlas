import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div style={{ padding: "80px 24px", textAlign: "center", maxWidth: 560, margin: "40px auto" }}>
      <h1 style={{ fontSize: "3.5rem", fontWeight: 700, marginBottom: 8 }}>404</h1>
      <p style={{ color: "#9ca3af", marginBottom: 24 }}>
        The documentation page you are looking for could not be found.
      </p>
      <Link to="/" className="btn btn-primary">
        Return Home
      </Link>
    </div>
  );
}
