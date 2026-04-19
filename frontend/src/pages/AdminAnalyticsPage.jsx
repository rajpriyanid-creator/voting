import { useState, useEffect } from 'react';
import { BarChart3, Users, MessageSquare, Flag, TrendingUp, Activity } from 'lucide-react';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import Loader from '../components/Loader';
import { formatDistanceToNow } from 'date-fns';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/admin/stats');
        setStats(res.data.data);
      } catch {} finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <AppLayout><Loader /></AppLayout>;
  if (!stats) return <AppLayout><div className="empty-state"><h3>Unable to load analytics</h3></div></AppLayout>;

  const maxVotes = Math.max(...(stats.electionParticipation?.map(e => e.totalVotes) || [1]), 1);

  return (
    <AppLayout>
      <div className="page-header"><h1><BarChart3 size={28} /> Analytics Dashboard</h1><p className="text-muted">Platform-wide metrics and insights.</p></div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon blue"><Users size={24} /></div><div><div className="stat-number">{stats.totalVoters}</div><div className="stat-label">Total Voters</div></div></div>
        <div className="stat-card"><div className="stat-icon purple"><Activity size={24} /></div><div><div className="stat-number">{stats.totalVotes}</div><div className="stat-label">Total Votes</div></div></div>
        <div className="stat-card"><div className="stat-icon green"><MessageSquare size={24} /></div><div><div className="stat-number">{stats.totalPosts}</div><div className="stat-label">Posts</div></div></div>
        <div className="stat-card"><div className="stat-icon amber"><MessageSquare size={24} /></div><div><div className="stat-number">{stats.totalMessages}</div><div className="stat-label">Chat Messages</div></div></div>
        <div className="stat-card"><div className="stat-icon red"><Flag size={24} /></div><div><div className="stat-number">{stats.pendingReports}</div><div className="stat-label">Pending Reports</div></div></div>
        <div className="stat-card"><div className="stat-icon blue"><TrendingUp size={24} /></div><div><div className="stat-number">{stats.totalRooms}</div><div className="stat-label">Discussion Rooms</div></div></div>
      </div>

      {/* Election Participation Chart */}
      <div className="analytics-section card-elevated">
        <h3 style={{ marginBottom: '1.5rem' }}>Election Participation</h3>
        {stats.electionParticipation?.length > 0 ? (
          <div className="bar-chart">
            {stats.electionParticipation.map((e) => (
              <div key={e._id} className="bar-chart-row">
                <span className="bar-chart-label" title={e.title}>{e.title?.length > 20 ? e.title.slice(0, 20) + '...' : e.title}</span>
                <div className="bar-chart-track">
                  <div className="bar-chart-fill" style={{ width: `${(e.totalVotes / maxVotes) * 100}%` }} />
                </div>
                <span className="bar-chart-value">{e.totalVotes} votes</span>
              </div>
            ))}
          </div>
        ) : <p className="text-muted">No election data yet.</p>}
      </div>

      {/* Recent Activity */}
      <div className="grid-2">
        <div className="card-elevated">
          <h3 style={{ marginBottom: '1rem' }}>Recent Audit Log</h3>
          {stats.recentActivity?.length > 0 ? (
            <div className="activity-list">
              {stats.recentActivity.slice(0, 8).map((a) => (
                <div key={a._id} className="activity-item">
                  <div className="activity-dot" />
                  <div>
                    <span className="text-sm"><strong>{a.actor?.firstName || 'System'}</strong> — {a.action}</span>
                    <div className="text-xs text-muted">{formatDistanceToNow(new Date(a.createdAt), { addSuffix: true })}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-muted text-sm">No activity yet.</p>}
        </div>

        <div className="card-elevated">
          <h3 style={{ marginBottom: '1rem' }}>Recent Moderation</h3>
          {stats.recentModActions?.length > 0 ? (
            <div className="activity-list">
              {stats.recentModActions.map((m) => (
                <div key={m._id} className="activity-item">
                  <div className="activity-dot mod" />
                  <div>
                    <span className="text-sm"><strong>{m.moderator?.firstName}</strong> — {m.actionType.replace(/_/g, ' ')}</span>
                    <div className="text-xs text-muted">{formatDistanceToNow(new Date(m.createdAt), { addSuffix: true })}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="text-muted text-sm">No moderation actions yet.</p>}
        </div>
      </div>
    </AppLayout>
  );
}
