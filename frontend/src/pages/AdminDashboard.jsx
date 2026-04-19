import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import Loader from '../components/Loader';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(r => setStats(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AppLayout><Loader /></AppLayout>;

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Admin Dashboard 📊</h1>
        <p>Overview of the election platform.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">👥</div>
          <div>
            <div className="stat-number">{stats?.totalVoters}</div>
            <div className="stat-label">Registered Voters</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">🗳️</div>
          <div>
            <div className="stat-number">{stats?.totalElections}</div>
            <div className="stat-label">Total Elections</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div>
            <div className="stat-number">{stats?.activeElections}</div>
            <div className="stat-label">Active Elections</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">📋</div>
          <div>
            <div className="stat-number">{stats?.pendingRequests}</div>
            <div className="stat-label">Pending Requests</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">🗳️</div>
          <div>
            <div className="stat-number">{stats?.totalVotes}</div>
            <div className="stat-label">Total Votes Cast</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">📋</div>
          <div>
            <div className="stat-number">{stats?.totalRequests}</div>
            <div className="stat-label">All Requests</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="section-title">⚡ Quick Actions</div>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        <Link to="/admin/elections" className="btn btn-primary">⊕ Create Election</Link>
        <Link to="/admin/requests" className="btn btn-secondary">📋 Review Requests</Link>
        <Link to="/admin/users" className="btn btn-secondary">👥 Manage Voters</Link>
      </div>

      {/* Recent Activity */}
      <div className="section-title">📜 Recent Activity</div>
      {stats?.recentActivity?.length === 0 ? (
        <div className="empty-state" style={{ padding: '2rem' }}>
          <div className="empty-icon">📭</div>
          <h3>No recent activity</h3>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Actor</th>
                <th>Role</th>
                <th>Status</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentActivity?.map(log => (
                <tr key={log._id}>
                  <td>
                    <code style={{ fontSize: '0.8rem', color: 'var(--primary-400)', background: 'rgba(59,130,246,0.1)', padding: '0.2rem 0.5rem', borderRadius: 4 }}>
                      {log.action}
                    </code>
                  </td>
                  <td>
                    {log.actor ? `${log.actor.firstName} ${log.actor.lastName}` : 'System'}
                  </td>
                  <td>
                    <span className={`badge badge-${log.actorRole}`}>{log.actorRole}</span>
                  </td>
                  <td>
                    <span className={`badge badge-${log.status === 'success' ? 'approved' : 'rejected'}`}>{log.status}</span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {format(new Date(log.createdAt), 'MMM d, hh:mm a')}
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
