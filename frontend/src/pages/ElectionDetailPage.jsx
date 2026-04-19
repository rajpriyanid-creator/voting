import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { MessageSquare } from 'lucide-react';

export default function ElectionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/elections/${id}`)
      .then(r => setData(r.data.data))
      .catch(() => navigate('/elections'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <AppLayout><Loader /></AppLayout>;
  if (!data) return null;

  const { election, hasVoted, myVote } = data;
  const now = new Date();
  const isActive = election.status === 'active' && now >= new Date(election.startDate) && now <= new Date(election.endDate);
  const totalVotes = election.candidates.reduce((s, c) => s + (c.voteCount || 0), 0);

  return (
    <AppLayout>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* Back */}
        <Link to="/elections" className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem' }}>
          ← Back to Elections
        </Link>

        {/* Header */}
        <div className="card-elevated" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <StatusBadge status={election.status} />
            {election.constituency && election.constituency !== 'All' && (
              <span className="badge badge-voter">{election.constituency}</span>
            )}
            {hasVoted && <span className="badge badge-approved">✓ You Voted</span>}
          </div>

          <h1 style={{ marginBottom: '0.75rem' }}>{election.title}</h1>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{election.description}</p>

          <div className="divider" />

          <div className="voter-info-grid">
            <div className="voter-info-item">
              <label>Announcement Date</label>
              <span>{format(new Date(election.announcementDate), 'PPP')}</span>
            </div>
            <div className="voter-info-item">
              <label>Voting Start</label>
              <span>{format(new Date(election.startDate), 'PPP')}</span>
            </div>
            <div className="voter-info-item">
              <label>Voting End</label>
              <span>{format(new Date(election.endDate), 'PPP')}</span>
            </div>
            <div className="voter-info-item">
              <label>Total Votes So Far</label>
              <span>{election.totalVotes}</span>
            </div>
            <div className="voter-info-item" style={{ gridColumn: '1 / -1' }}>
              <label>Eligibility</label>
              <span>{election.eligibilityCriteria}</span>
            </div>
          </div>

          {isActive && !hasVoted && (
            <Link to={`/elections/${election._id}/vote`} className="btn btn-primary btn-lg" style={{ marginTop: '1.5rem' }}>
              🗳️ Cast Your Vote →
            </Link>
          )}

          {hasVoted && (
            <div className="alert alert-success" style={{ marginTop: '1.5rem' }}>
              ✅ You have already cast your vote in this election.
            </div>
          )}

          {election.status === 'announced' && (
            <div className="alert alert-info" style={{ marginTop: '1.5rem' }}>
              📅 Voting opens on {format(new Date(election.startDate), 'PPP')}.
            </div>
          )}

          {election.status === 'completed' && (
            <div className="alert alert-info" style={{ marginTop: '1.5rem' }}>
              🏁 This election has ended. Final results are shown below.
            </div>
          )}

          {/* V2: Discussion Room Link */}
          {election.status !== 'draft' && (
            <Link to={`/discussions/${election._id}`} className="btn btn-secondary btn-lg" style={{ marginTop: '1rem' }}>
              <MessageSquare size={18} /> Join Discussion →
            </Link>
          )}
        </div>

        {/* Candidates */}
        <h2 style={{ marginBottom: '1rem' }}>Candidates ({election.candidates.length})</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {election.candidates.map((c, i) => {
            const pct = totalVotes > 0 ? Math.round((c.voteCount / totalVotes) * 100) : 0;
            const isMyChoice = myVote && String(myVote) === String(c._id);
            return (
              <div key={c._id} className={`candidate-card ${isMyChoice ? 'selected' : ''}`} style={{ cursor: 'default' }}>
                <div className="candidate-avatar">
                  {c.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <h4 style={{ marginBottom: '0.2rem' }}>{c.name}</h4>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.party}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: 'var(--primary-400)' }}>{pct}%</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.voteCount} votes</div>
                    </div>
                  </div>
                  {(election.status === 'active' || election.status === 'completed') && (
                    <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  )}
                  {isMyChoice && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--success-500)', fontWeight: 600, marginTop: '0.4rem', display: 'block' }}>
                      ✓ Your vote
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
