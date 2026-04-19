import { useState, useEffect } from 'react';
import { Shield, AlertTriangle, Eye, Trash2, Ban, X } from 'lucide-react';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function AdminModerationPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewData, setReviewData] = useState({ status: 'reviewed', action: 'none', reviewNote: '' });

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports?status=${filter}`);
      setReports(res.data.data || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchReports(); }, [filter]);

  const handleReview = async () => {
    try {
      await api.put(`/reports/${reviewModal._id}/review`, reviewData);
      toast.success('Report reviewed.');
      setReviewModal(null);
      fetchReports();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed.');
    }
  };

  const reasonColors = { spam: '#f59e0b', harassment: '#ef4444', misinformation: '#3b82f6', hate_speech: '#dc2626', inappropriate: '#8b5cf6', other: '#6b7280' };

  return (
    <AppLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div><h1><Shield size={28} /> Moderation Center</h1><p className="text-muted">Review reports and manage content.</p></div>
      </div>

      <div className="discussion-tabs" style={{ marginBottom: '1.5rem' }}>
        {['pending', 'reviewed', 'dismissed', 'actioned'].map((s) => (
          <button key={s} className={`discussion-tab ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <Loader /> : reports.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🛡️</div><h3>No Reports</h3><p>All clear for now.</p></div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead><tr><th>Reporter</th><th>Type</th><th>Reason</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r._id}>
                  <td>{r.reporter?.firstName} {r.reporter?.lastName}</td>
                  <td><span className="badge badge-draft">{r.targetType}</span></td>
                  <td><span style={{ color: reasonColors[r.reason] || '#fff', fontWeight: 600 }}>{r.reason.replace('_', ' ')}</span></td>
                  <td className="text-sm text-muted">{formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</td>
                  <td>
                    {r.status === 'pending' && (
                      <button className="btn btn-primary btn-sm" onClick={() => { setReviewModal(r); setReviewData({ status: 'reviewed', action: 'none', reviewNote: '' }); }}>
                        <Eye size={14} /> Review
                      </button>
                    )}
                    {r.status !== 'pending' && <span className="text-muted text-sm">{r.action || 'Reviewed'}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {reviewModal && (
        <div className="modal-backdrop" onClick={() => setReviewModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h3>Review Report</h3><button className="modal-close" onClick={() => setReviewModal(null)}><X size={18} /></button></div>
            <p className="text-muted mb-4" style={{ marginBottom: '1rem' }}>
              <strong>{reviewModal.reporter?.firstName}</strong> reported a <strong>{reviewModal.targetType}</strong> for <strong>{reviewModal.reason}</strong>
            </p>
            {reviewModal.description && <p className="text-sm mb-4" style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>"{reviewModal.description}"</p>}
            <div className="form-group">
              <label className="form-label">Action</label>
              <select className="form-input" value={reviewData.action} onChange={(e) => setReviewData({ ...reviewData, action: e.target.value })}>
                <option value="none">No Action</option>
                <option value="warn">Warn User</option>
                <option value="delete">Delete Content</option>
                <option value="ban">Ban User</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input" value={reviewData.status} onChange={(e) => setReviewData({ ...reviewData, status: e.target.value })}>
                <option value="reviewed">Reviewed</option>
                <option value="dismissed">Dismissed</option>
                <option value="actioned">Actioned</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Note</label>
              <textarea className="form-input" rows={2} value={reviewData.reviewNote} onChange={(e) => setReviewData({ ...reviewData, reviewNote: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-primary" onClick={handleReview}>Submit Review</button>
              <button className="btn btn-secondary" onClick={() => setReviewModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
