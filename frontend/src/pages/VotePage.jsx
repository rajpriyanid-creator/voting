import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function VotePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [election, setElection] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    api.get(`/elections/${id}`)
      .then(r => {
        setElection(r.data.data.election);
        setHasVoted(r.data.data.hasVoted);
        const now = new Date();
        const el = r.data.data.election;
        if (r.data.data.hasVoted) {
          toast.error('You have already voted in this election.');
          navigate(`/elections/${id}`);
        } else if (el.status !== 'active') {
          toast.error('This election is not currently active.');
          navigate(`/elections/${id}`);
        } else if (now < new Date(el.startDate)) {
          toast.error('Voting has not started yet.');
          navigate(`/elections/${id}`);
        } else if (now > new Date(el.endDate)) {
          toast.error('Voting period has ended.');
          navigate(`/elections/${id}`);
        }
      })
      .catch(() => navigate('/elections'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleVote = async () => {
    if (!selectedCandidate) {
      toast.error('Please select a candidate first.');
      return;
    }
    if (!confirmed) {
      setConfirmed(true);
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/votes', { electionId: id, candidateId: selectedCandidate });
      toast.success('🗳️ Vote cast successfully!');
      navigate(`/elections/${id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to cast vote.';
      toast.error(msg);
      setConfirmed(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <AppLayout><Loader /></AppLayout>;
  if (!election) return null;

  const selected = election.candidates.find(c => c._id === selectedCandidate);

  return (
    <AppLayout>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <Link to={`/elections/${id}`} className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem' }}>
          ← Back to Election
        </Link>

        <div className="card-elevated" style={{ marginBottom: '1.5rem' }}>
          <div style={{ marginBottom: '0.5rem' }}>
            <span className="badge badge-active">Active Election</span>
          </div>
          <h2 style={{ marginBottom: '0.5rem' }}>{election.title}</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Voting closes: {format(new Date(election.endDate), 'PPPp')}
          </p>
        </div>

        <div className="alert alert-info" style={{ marginBottom: '1.5rem' }}>
          🔒 Your vote is anonymous and encrypted. You can only vote once.
        </div>

        {/* Candidate Selection */}
        {!confirmed ? (
          <>
            <h3 style={{ marginBottom: '1rem' }}>Select a Candidate</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              {election.candidates.map(c => (
                <div
                  key={c._id}
                  className={`candidate-card ${selectedCandidate === c._id ? 'selected' : ''}`}
                  onClick={() => setSelectedCandidate(c._id)}
                >
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%',
                    border: `2px solid ${selectedCandidate === c._id ? 'var(--primary-500)' : 'var(--border-color)'}`,
                    background: selectedCandidate === c._id ? 'var(--primary-500)' : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, fontSize: '0.75rem', color: '#fff',
                  }}>
                    {selectedCandidate === c._id ? '✓' : ''}
                  </div>
                  <div className="candidate-avatar">
                    {c.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h4>{c.name}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.party}</p>
                    {c.description && (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                        {c.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              className="btn btn-primary btn-full btn-lg"
              onClick={handleVote}
              disabled={!selectedCandidate}
            >
              Continue to Confirm →
            </button>
          </>
        ) : (
          /* Confirmation Step */
          <div className="card-elevated fade-in">
            <h3 style={{ marginBottom: '1.5rem' }}>⚠️ Confirm Your Vote</h3>

            <div style={{
              background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.25)',
              borderRadius: 'var(--radius-xl)', padding: '1.5rem', marginBottom: '1.5rem',
            }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>You are voting for:</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div className="candidate-avatar">
                  {selected?.name.split(' ').map(w => w[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <h3>{selected?.name}</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>{selected?.party}</p>
                </div>
              </div>
            </div>

            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              <strong>This action cannot be undone.</strong> Once you submit your vote, it is final.
            </p>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-secondary btn-full" onClick={() => setConfirmed(false)} disabled={submitting}>
                ← Change Selection
              </button>
              <button className="btn btn-primary btn-full" onClick={handleVote} disabled={submitting}>
                {submitting ? 'Submitting...' : '✓ Submit Vote'}
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
