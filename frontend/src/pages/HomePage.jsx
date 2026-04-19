import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/global.css';

const features = [
  { icon: '🔐', title: 'Secure & Verified', desc: 'Only pre-registered voters from the electoral roll can participate, verified via secure Voter ID.' },
  { icon: '🗳️', title: 'Transparent Voting', desc: 'Every vote is encrypted, recorded, and tamper-proof. Results are published after elections close.' },
  { icon: '📋', title: 'Request Elections', desc: 'Registered voters can submit election requests for admin review and approval.' },
  { icon: '🛡️', title: 'Role-Based Access', desc: 'Distinct voter and admin roles ensure the right people have the right access at all times.' },
  { icon: '📊', title: 'Live Dashboard', desc: 'Real-time election status, vote counts, and beautiful analytics for admins and voters alike.' },
  { icon: '📱', title: 'Mobile Friendly', desc: 'Access the platform from any device — desktop, tablet, or phone — with a clean responsive UI.' },
];

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Public Navbar */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        padding: '0 2rem', height: '64px',
        background: 'rgba(15,17,23,0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, var(--primary-600), var(--accent-500))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
          }}>🗳️</div>
          <span style={{
            fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.15rem',
            background: 'linear-gradient(135deg, var(--primary-400), var(--accent-500))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>VoteSecure</span>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {isAuthenticated ? (
            <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary btn-sm">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/signin" className="btn btn-secondary btn-sm">Sign In</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section" style={{ paddingTop: '64px' }}>
        <div className="hero-bg" />
        <div className="hero-content">
          <div className="hero-badge">
            <span>🟢</span> Secure Online Voting Platform
          </div>
          <h1 className="hero-title">
            Democracy at Your<br />Fingertips
          </h1>
          <p className="hero-subtitle">
            A secure, transparent, and accessible online election platform. 
            Verified voters, real-time results, and complete auditability.
          </p>
          <div className="hero-actions">
            {isAuthenticated ? (
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary btn-lg">
                Go to Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/signup" className="btn btn-primary btn-lg">
                  Register to Vote →
                </Link>
                <Link to="/signin" className="btn btn-secondary btn-lg">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2>Everything You Need for Secure Elections</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.75rem' }}>
              Built with security and transparency at its core.
            </p>
          </div>
          <div className="features-grid">
            {features.map((f) => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        padding: '5rem 2rem', textAlign: 'center',
        background: 'linear-gradient(135deg, rgba(37,99,235,0.08), rgba(139,92,246,0.06))',
        borderTop: '1px solid var(--border-color)',
      }}>
        <h2 style={{ marginBottom: '1rem' }}>Ready to Make Your Voice Heard?</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Sign up with your Voter ID and participate in secure, transparent elections.
        </p>
        <Link to="/signup" className="btn btn-primary btn-lg">
          Get Started →
        </Link>
      </section>

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '1.5rem',
        color: 'var(--text-muted)', fontSize: '0.8rem',
        borderTop: '1px solid var(--border-color)',
        background: 'var(--bg-secondary)',
      }}>
        © 2024 VoteSecure. Built for transparent elections.
      </footer>
    </div>
  );
}
