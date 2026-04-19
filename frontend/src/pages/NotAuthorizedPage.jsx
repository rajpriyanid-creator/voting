import { Link } from 'react-router-dom';

export default function NotAuthorizedPage() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-primary)', padding: '2rem', flexDirection: 'column', textAlign: 'center',
    }}>
      <div style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>🔒</div>
      <h1 style={{ marginBottom: '0.75rem' }}>Access Denied</h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: 400, marginBottom: '2rem' }}>
        You don't have permission to view this page. 
        Please contact the administrator if you believe this is an error.
      </p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
        <Link to="/" className="btn btn-secondary">Go to Home</Link>
      </div>
    </div>
  );
}
