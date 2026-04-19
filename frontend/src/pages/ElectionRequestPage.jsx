import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import Loader from '../components/Loader';

export default function ElectionRequestPage() {
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchRequests = async () => {
    try {
      const res = await api.get('/requests/my');
      setMyRequests(res.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRequests(); }, []);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await api.post('/requests', data);
      toast.success('Election request submitted successfully!');
      reset();
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed.');
    } finally { setSubmitting(false); }
  };

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Request an Election 📋</h1>
        <p>Submit a proposal for an election to the administration.</p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Form */}
        <div className="card-elevated">
          <h3 style={{ marginBottom: '1.5rem' }}>New Election Request</h3>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label className="form-label">Election Title *</label>
              <input
                className={`form-input ${errors.title ? 'error' : ''}`}
                placeholder="e.g. Student Union President Election"
                {...register('title', { required: 'Title is required.' })}
              />
              {errors.title && <span className="form-error">⚠ {errors.title.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                className={`form-input ${errors.description ? 'error' : ''}`}
                placeholder="Describe the election's purpose and scope..."
                rows={3}
                {...register('description', { required: 'Description is required.' })}
              />
              {errors.description && <span className="form-error">⚠ {errors.description.message}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Reason for Request *</label>
              <textarea
                className={`form-input ${errors.reason ? 'error' : ''}`}
                placeholder="Why is this election needed?"
                rows={3}
                {...register('reason', { required: 'Reason is required.' })}
              />
              {errors.reason && <span className="form-error">⚠ {errors.reason.message}</span>}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Proposed Start Date</label>
                <input type="date" className="form-input" {...register('proposedStartDate')} />
              </div>
              <div className="form-group">
                <label className="form-label">Proposed End Date</label>
                <input type="date" className="form-input" {...register('proposedEndDate')} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Constituency (Optional)</label>
              <input className="form-input" placeholder="e.g. North Delhi" {...register('constituency')} />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Submitting...' : '📋 Submit Request'}
            </button>
          </form>
        </div>

        {/* My Requests */}
        <div>
          <div className="section-title">Your Requests</div>
          {loading ? <Loader /> : myRequests.length === 0 ? (
            <div className="empty-state" style={{ padding: '3rem 1rem' }}>
              <div className="empty-icon">📋</div>
              <h3>No Requests Yet</h3>
              <p>Submit your first election request using the form.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {myRequests.map(r => (
                <div key={r._id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <h4 style={{ flex: 1 }}>{r.title}</h4>
                    <StatusBadge status={r.status} />
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    {r.description?.substring(0, 80)}...
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    Submitted: {format(new Date(r.createdAt), 'MMM d, yyyy')}
                  </p>
                  {r.reviewNote && (
                    <div className={`alert alert-${r.status === 'approved' ? 'success' : 'warning'}`} style={{ marginTop: '0.75rem' }}>
                      <strong>Admin Note:</strong> {r.reviewNote}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
