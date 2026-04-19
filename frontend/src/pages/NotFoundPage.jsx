import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)', padding: '2rem', flexDirection: 'column', textAlign: 'center',
    }}>
      <div style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>🗺️</div>
      <h1 style={{ fontSize: '5rem', fontWeight: 800, color: 'var(--primary-500)', lineHeight: 1 }}>404</h1>
      <h2 style={{ marginBottom: '0.75rem', marginTop: '0.5rem' }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-secondary)', maxWidth: 400, marginBottom: '2rem' }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/" className="btn btn-primary">Go to Home</Link>
        <Link to="/dashboard" className="btn btn-secondary">Dashboard</Link>
      </div>
    </div>
  );
}
