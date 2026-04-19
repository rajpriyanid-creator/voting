import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/AppLayout';
import StatusBadge from '../components/StatusBadge';
import { format } from 'date-fns';

export default function ProfilePage() {
  const { user } = useAuth();

  const fields = [
    { label: 'Voter ID', value: user?.voterId },
    { label: 'First Name', value: user?.firstName },
    { label: 'Last Name', value: user?.lastName },
    { label: 'Email', value: user?.email },
    { label: 'Date of Birth', value: user?.dob },
    { label: 'Gender', value: user?.gender },
    { label: 'Constituency', value: user?.constituency },
    { label: 'Phone', value: user?.phone },
    { label: 'Address', value: user?.address },
  ];

  return (
    <AppLayout>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <div className="page-header">
          <h1>My Profile 👤</h1>
          <p>Your registered voter information from the electoral roll.</p>
        </div>

        {/* Profile Card */}
        <div className="card-elevated" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary-700), var(--accent-600))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', fontWeight: 700, color: '#fff', flexShrink: 0,
            }}>
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div>
              <h2 style={{ marginBottom: '0.25rem' }}>{user?.firstName} {user?.lastName}</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user?.email}</p>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                <StatusBadge status={user?.role} />
                {user?.isActive ? (
                  <span className="badge badge-approved">Active</span>
                ) : (
                  <span className="badge badge-rejected">Inactive</span>
                )}
              </div>
            </div>
          </div>

          <div className="divider" />

          <div className="voter-info-grid">
            {fields.map(f => f.value ? (
              <div key={f.label} className="voter-info-item">
                <label>{f.label}</label>
                <span>{f.value}</span>
              </div>
            ) : null)}
          </div>
        </div>

        {/* Account Info */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Account Info</h3>
          <div className="voter-info-grid">
            <div className="voter-info-item">
              <label>Account Created</label>
              <span>{user?.createdAt ? format(new Date(user.createdAt), 'PPP') : '—'}</span>
            </div>
            <div className="voter-info-item">
              <label>Last Login</label>
              <span>{user?.lastLogin ? format(new Date(user.lastLogin), 'PPP') : '—'}</span>
            </div>
          </div>
          <div className="alert alert-info" style={{ marginTop: '1rem' }}>
            ℹ️ Your voter information is read from the official electoral roll and cannot be changed here. Contact the electoral authority to update your record.
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
