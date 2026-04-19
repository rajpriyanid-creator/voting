import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { Bell } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const ref = useRef(null);

  const handleClick = (notif) => {
    if (!notif.isRead) markRead(notif._id);
    if (notif.link) navigate(notif.link);
    setOpen(false);
  };

  return (
    <div className="notif-bell-container" ref={ref}>
      <button className="notif-bell-btn" onClick={() => setOpen(!open)} aria-label="Notifications">
        <Bell size={20} />
        {unreadCount > 0 && <span className="notif-bell-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {open && (
        <>
          <div className="notif-backdrop" onClick={() => setOpen(false)} />
          <div className="notif-dropdown">
            <div className="notif-dropdown-header">
              <h4>Notifications</h4>
              {unreadCount > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={markAllRead}>Mark all read</button>
              )}
            </div>
            <div className="notif-dropdown-list">
              {notifications.length === 0 ? (
                <div className="notif-empty">No notifications yet</div>
              ) : (
                notifications.slice(0, 10).map((n) => (
                  <div key={n._id} className={`notif-item ${n.isRead ? '' : 'unread'}`} onClick={() => handleClick(n)}>
                    <div className="notif-item-dot" />
                    <div className="notif-item-body">
                      <div className="notif-item-title">{n.title}</div>
                      <div className="notif-item-message">{n.message}</div>
                      <div className="notif-item-time">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="notif-dropdown-footer">
              <button className="btn btn-ghost btn-sm btn-full" onClick={() => { navigate('/notifications'); setOpen(false); }}>
                View All Notifications
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
