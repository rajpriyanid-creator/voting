import { useState, useEffect } from 'react';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import ElectionCard from '../components/ElectionCard';
import Loader from '../components/Loader';
import '../components/ElectionCard.css';

const STATUS_TABS = ['all', 'active', 'announced', 'completed'];

export default function ElectionListPage() {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchElections = async () => {
      setLoading(true);
      try {
        const params = activeTab !== 'all' ? `?status=${activeTab}` : '';
        const res = await api.get(`/elections${params}`);
        setElections(res.data.data);
      } catch (e) {
        console.error(e);
      } finally { setLoading(false); }
    };
    fetchElections();
  }, [activeTab]);

  const filtered = elections.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="page-header">
        <h1>Elections 🗳️</h1>
        <p>Browse and participate in available elections.</p>
      </div>

      {/* Search + Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          className="form-input"
          style={{ maxWidth: 280 }}
          placeholder="🔍 Search elections..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {STATUS_TABS.map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`btn btn-sm ${activeTab === t ? 'btn-primary' : 'btn-secondary'}`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🗳️</div>
          <h3>No Elections Found</h3>
          <p>
            {search ? 'Try a different search term.' : 'No elections in this category.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
          {filtered.map(e => <ElectionCard key={e._id} election={e} />)}
        </div>
      )}
    </AppLayout>
  );
}
