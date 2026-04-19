import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { useForm, useFieldArray } from 'react-hook-form';
import { format } from 'date-fns';

export default function AdminElectionsPage() {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    defaultValues: {
      candidates: [{ name: '', party: '', description: '' }, { name: '', party: '', description: '' }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'candidates' });

  const fetchElections = async () => {
    setLoading(true);
    try {
      const res = await api.get('/elections');
      setElections(res.data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchElections(); }, []);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (editMode) {
        await api.put(`/elections/${editMode}`, data);
        toast.success('Election updated!');
      } else {
        await api.post('/elections', data);
        toast.success('Election created!');
      }
      setShowForm(false);
      setEditMode(null);
      reset();
      fetchElections();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed.');
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this election?')) return;
    try {
      await api.delete(`/elections/${id}`);
      toast.success('Election deleted.');
      fetchElections();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete.');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/elections/${id}`, { status });
      toast.success(`Status updated to ${status}.`);
      fetchElections();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update.');
    }
  };

  return (
    <AppLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1>Elections Management 🗳️</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Create, edit, and manage elections.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(s => !s); setEditMode(null); reset(); }}>
          {showForm ? '✕ Cancel' : '⊕ New Election'}
        </button>
      </div>

      {/* Create/Edit Form */}
      {showForm && (
        <div className="card-elevated fade-in" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>{editMode ? 'Edit Election' : 'Create New Election'}</h3>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid-2">
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Title *</label>
                <input className={`form-input ${errors.title ? 'error' : ''}`}
                  {...register('title', { required: 'Required.' })} placeholder="Election title" />
                {errors.title && <span className="form-error">⚠ {errors.title.message}</span>}
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Description *</label>
                <textarea className={`form-input ${errors.description ? 'error' : ''}`}
                  rows={3} {...register('description', { required: 'Required.' })} placeholder="Election description" />
                {errors.description && <span className="form-error">⚠ {errors.description.message}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Announcement Date *</label>
                <input type="date" className={`form-input ${errors.announcementDate ? 'error' : ''}`}
                  {...register('announcementDate', { required: 'Required.' })} />
              </div>
              <div className="form-group">
                <label className="form-label">Constituency</label>
                <input className="form-input" {...register('constituency')} placeholder="All" />
              </div>
              <div className="form-group">
                <label className="form-label">Start Date *</label>
                <input type="date" className={`form-input ${errors.startDate ? 'error' : ''}`}
                  {...register('startDate', { required: 'Required.' })} />
              </div>
              <div className="form-group">
                <label className="form-label">End Date *</label>
                <input type="date" className={`form-input ${errors.endDate ? 'error' : ''}`}
                  {...register('endDate', { required: 'Required.' })} />
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Eligibility Criteria</label>
                <input className="form-input" {...register('eligibilityCriteria')} placeholder="All registered voters are eligible." />
              </div>
            </div>

            {/* Candidates */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <label className="form-label" style={{ margin: 0 }}>Candidates * (min 2)</label>
                <button type="button" className="btn btn-secondary btn-sm"
                  onClick={() => append({ name: '', party: '', description: '' })}>
                  ⊕ Add Candidate
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {fields.map((field, idx) => (
                  <div key={field.id} style={{
                    background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
                    padding: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.75rem', alignItems: 'start',
                  }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label" style={{ textTransform: 'none', fontSize: '0.75rem' }}>Name *</label>
                      <input className="form-input" placeholder="Candidate name"
                        {...register(`candidates.${idx}.name`, { required: 'Name required.' })} />
                    </div>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label" style={{ textTransform: 'none', fontSize: '0.75rem' }}>Party</label>
                      <input className="form-input" placeholder="Party / Independent"
                        {...register(`candidates.${idx}.party`)} />
                    </div>
                    <button type="button" className="btn btn-danger btn-sm"
                      style={{ marginTop: '1.5rem' }}
                      onClick={() => fields.length > 2 && remove(idx)}
                      disabled={fields.length <= 2}>
                      🗑
                    </button>
                    <div className="form-group" style={{ margin: 0, gridColumn: '1 / 3' }}>
                      <label className="form-label" style={{ textTransform: 'none', fontSize: '0.75rem' }}>Description</label>
                      <input className="form-input" placeholder="Brief bio..."
                        {...register(`candidates.${idx}.description`)} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : editMode ? 'Update Election' : 'Create Election'}
              </button>
              <button type="button" className="btn btn-secondary"
                onClick={() => { setShowForm(false); setEditMode(null); reset(); }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Elections Table */}
      {loading ? <Loader /> : elections.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🗳️</div>
          <h3>No Elections Yet</h3>
          <p>Create your first election using the button above.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Candidates</th>
                <th>Votes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {elections.map(e => (
                <tr key={e._id}>
                  <td>
                    <Link to={`/elections/${e._id}`} style={{ color: 'var(--primary-400)', fontWeight: 600 }}>
                      {e.title}
                    </Link>
                  </td>
                  <td><StatusBadge status={e.status} /></td>
                  <td style={{ fontSize: '0.85rem' }}>{e.startDate ? format(new Date(e.startDate), 'MMM d, yyyy') : '—'}</td>
                  <td style={{ fontSize: '0.85rem' }}>{e.endDate ? format(new Date(e.endDate), 'MMM d, yyyy') : '—'}</td>
                  <td>{e.candidates?.length}</td>
                  <td>{e.totalVotes}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {e.status === 'draft' && (
                        <button className="btn btn-success btn-sm"
                          onClick={() => handleStatusUpdate(e._id, 'announced')}>Announce</button>
                      )}
                      {e.status !== 'active' && e.status !== 'completed' && e.status !== 'cancelled' && (
                        <button className="btn btn-secondary btn-sm"
                          onClick={() => { setEditMode(e._id); setShowForm(true); }}>Edit</button>
                      )}
                      {e.status !== 'completed' && e.status !== 'active' && (
                        <button className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(e._id)}>Delete</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppLayout>
  );
}
