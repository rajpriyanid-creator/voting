import { useState, useEffect } from 'react';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/requests${filter !== 'all' ? `?status=${filter}` : ''}`);
      setRequests(res.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRequests(); }, [filter]);

  const handleReview = async (status) => {
    if (!reviewModal) return;
    setSubmitting(true);
    try {
      await api.put(`/requests/${reviewModal._id}/review`, { status, reviewNote });
      toast.success(`Request ${status}.`);
      setReviewModal(null);
      setReviewNote('');
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Review failed.');
    } finally { setSubmitting(false); }
  };

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Election Requests 📋</h1>
        <p>Review and respond to voter election requests.</p>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['pending', 'approved', 'rejected', 'all'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <Loader /> : requests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>No {filter} Requests</h3>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Requested By</th>
                <th>Constituency</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(r => (
                <tr key={r._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {r.description?.substring(0, 60)}...
                    </div>
                  </td>
                  <td>
                    {r.requestedBy?.firstName} {r.requestedBy?.lastName}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.requestedBy?.voterId}</div>
                  </td>
                  <td>{r.constituency || '—'}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {format(new Date(r.createdAt), 'MMM d, yyyy')}
                  </td>
                  <td>
                    {r.status === 'pending' ? (
                      <button className="btn btn-primary btn-sm" onClick={() => { setReviewModal(r); setReviewNote(''); }}>
                        Review
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {r.reviewNote || 'Reviewed'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="modal-backdrop" onClick={() => setReviewModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Review Request</h3>
              <button className="modal-close" onClick={() => setReviewModal(null)}>✕</button>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ marginBottom: '0.5rem' }}>{reviewModal.title}</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{reviewModal.description}</p>
              <div className="divider" />
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <strong>Reason:</strong> {reviewModal.reason}
              </p>
              {reviewModal.proposedStartDate && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  <strong>Proposed:</strong> {format(new Date(reviewModal.proposedStartDate), 'MMM d')} — {format(new Date(reviewModal.proposedEndDate || reviewModal.proposedStartDate), 'MMM d, yyyy')}
                </p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Review Note (optional)</label>
              <textarea
                className="form-input"
                rows={3}
                placeholder="Add a note for the voter..."
                value={reviewNote}
                onChange={e => setReviewNote(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-success btn-full" onClick={() => handleReview('approved')} disabled={submitting}>
                ✓ Approve
              </button>
              <button className="btn btn-danger btn-full" onClick={() => handleReview('rejected')} disabled={submitting}>
                ✕ Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
