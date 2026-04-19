export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="spinner-overlay" style={{ flexDirection: 'column', gap: '1rem' }}>
      <div className="spinner"></div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{text}</p>
    </div>
  );
}
