import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/AppLayout';
import api from '../api/axios';
import { format } from 'date-fns';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';

export default function VoterDashboard() {
  const { user } = useAuth();
  const [elections, setElections] = useState([]);
  const [myVotes, setMyVotes] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [eRes, vRes, nRes] = await Promise.all([
          api.get('/elections?limit=5'),
          api.get('/votes/my'),
          api.get('/notifications'),
        ]);
        setElections(eRes.data.data);
        setMyVotes(vRes.data.data);
        setNotifications(nRes.data.data?.filter(n => !n.isRead).slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <AppLayout><Loader /></AppLayout>;

  const active = elections.filter(e => e.status === 'active');
  const upcoming = elections.filter(e => e.status === 'announced');

  return (
    <AppLayout>
      {/* Welcome Header */}
      <div className="page-header">
        <h1>Welcome back, {user?.firstName}! 👋</h1>
        <p>Here's an overview of your electoral activity.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">🗳️</div>
          <div>
            <div className="stat-number">{myVotes.length}</div>
            <div className="stat-label">Votes Cast</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div>
            <div className="stat-number">{active.length}</div>
            <div className="stat-label">Active Elections</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">📅</div>
          <div>
            <div className="stat-number">{upcoming.length}</div>
            <div className="stat-label">Upcoming</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">🔔</div>
          <div>
            <div className="stat-number">{notifications.length}</div>
            <div className="stat-label">Notifications</div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Active Elections */}
        <div>
          <div className="section-title">🔴 Active Elections</div>
          {active.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              No active elections right now.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {active.map(e => (
                <div key={e._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                  <div>
                    <StatusBadge status={e.status} />
                    <h4 style={{ marginTop: '0.5rem' }}>{e.title}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Ends {e.endDate ? format(new Date(e.endDate), 'MMM d, yyyy') : '—'}
                    </p>
                  </div>
                  <Link to={`/elections/${e._id}`} className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
                    Vote →
                  </Link>
                </div>
              ))}
            </div>
          )}
          <Link to="/elections" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
            View All Elections →
          </Link>
        </div>

        {/* Right Column */}
        <div>
          {/* Notifications */}
          <div className="section-title">🔔 Notifications</div>
          {notifications.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              No new notifications.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {notifications.map(n => (
                <div key={n._id} className="card" style={{ padding: '1rem 1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong style={{ fontSize: '0.875rem' }}>{n.title}</strong>
                    <span className={`badge badge-${n.type}`}>{n.type}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{n.message}</p>
                </div>
              ))}
            </div>
          )}

          {/* Voter Profile Quick */}
          <div style={{ marginTop: '1.5rem' }}>
            <div className="section-title">👤 Your Profile</div>
            <div className="card">
              <div className="voter-info-grid">
                <div className="voter-info-item">
                  <label>Voter ID</label>
                  <span>{user?.voterId}</span>
                </div>
                <div className="voter-info-item">
                  <label>Constituency</label>
                  <span>{user?.constituency || '—'}</span>
                </div>
                <div className="voter-info-item">
                  <label>Email</label>
                  <span style={{ fontSize: '0.85rem' }}>{user?.email}</span>
                </div>
                <div className="voter-info-item">
                  <label>Role</label>
                  <StatusBadge status={user?.role} />
                </div>
              </div>
              <Link to="/profile" className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>
                View Profile
              </Link>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ marginTop: '1.5rem' }}>
            <div className="section-title">⚡ Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link to="/request" className="btn btn-secondary btn-full" style={{ justifyContent: 'flex-start' }}>
                📋 Submit Election Request
              </Link>
              <Link to="/elections" className="btn btn-secondary btn-full" style={{ justifyContent: 'flex-start' }}>
                🗳️ Browse All Elections
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
