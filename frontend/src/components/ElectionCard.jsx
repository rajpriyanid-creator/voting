import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { format } from 'date-fns';

export default function ElectionCard({ election }) {
  const start = election.startDate ? new Date(election.startDate) : null;
  const end = election.endDate ? new Date(election.endDate) : null;
  const totalVotes = election.totalVotes || 0;

  return (
    <div className="card election-card">
      <div className="election-card-header">
        <StatusBadge status={election.status} />
        {election.constituency && election.constituency !== 'All' && (
          <span className="badge badge-voter">{election.constituency}</span>
        )}
      </div>

      <h3 className="election-card-title">{election.title}</h3>
      <p className="election-card-desc">{election.description?.substring(0, 90)}...</p>

      <div className="election-card-meta">
        <div className="election-meta-item">
          <span className="meta-icon">📅</span>
          <span>{start ? format(start, 'MMM d, yyyy') : '—'}</span>
        </div>
        <div className="election-meta-item">
          <span className="meta-icon">⏰</span>
          <span>{end ? format(end, 'MMM d, yyyy') : '—'}</span>
        </div>
        <div className="election-meta-item">
          <span className="meta-icon">🗳️</span>
          <span>{totalVotes} votes</span>
        </div>
        <div className="election-meta-item">
          <span className="meta-icon">👥</span>
          <span>{election.candidates?.length || 0} candidates</span>
        </div>
      </div>

      <Link to={`/elections/${election._id}`} className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>
        View Details →
      </Link>
    </div>
  );
}
