import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ padding: '64px 24px', textAlign: 'center', maxWidth: 540, margin: '40px auto' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: 8 }}>404</h1>
      <p style={{ color: '#9ca3af', marginBottom: 24 }}>
        The admin page you requested does not exist.
      </p>
      <Link to="/" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>
        Back to Dashboard
      </Link>
    </div>
  );
}
