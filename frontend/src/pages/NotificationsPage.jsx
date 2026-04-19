import { useNotifications } from '../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { formatDistanceToNow } from 'date-fns';

const typeIcon = { info: '📌', success: '✅', warning: '⚠️', election: '🗳️', request: '📋' };

export default function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1><Bell size={28} /> Notifications</h1>
          <p className="text-muted">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-secondary" onClick={markAllRead}><CheckCheck size={16} /> Mark All Read</button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">🔔</div><h3>All Caught Up</h3><p>You have no notifications.</p></div>
      ) : (
        <div className="notifications-list">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`notification-card ${n.isRead ? '' : 'unread'}`}
              onClick={() => {
                if (!n.isRead) markRead(n._id);
                if (n.link) navigate(n.link);
              }}
            >
              <div className="notification-icon">{typeIcon[n.type] || '📌'}</div>
              <div className="notification-body">
                <div className="notification-title">{n.title}</div>
                <div className="notification-message">{n.message}</div>
                <div className="notification-time">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</div>
              </div>
              {!n.isRead && (
                <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); markRead(n._id); }}>
                  <Check size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
