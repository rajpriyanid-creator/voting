import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Home, Vote, FileText, User, BarChart3, Users, Shield, MessageSquare, LogOut, ChevronRight } from 'lucide-react';
import './Sidebar.css';

const voterNav = [
  { path: '/dashboard', icon: Home, label: 'Dashboard' },
  { path: '/elections', icon: Vote, label: 'Elections' },
  { path: '/request', icon: FileText, label: 'Request Election' },
  { path: '/profile', icon: User, label: 'Profile' },
];

const adminNav = [
  { path: '/admin', icon: Home, label: 'Dashboard' },
  { path: '/admin/elections', icon: Vote, label: 'Elections' },
  { path: '/admin/requests', icon: FileText, label: 'Requests' },
  { path: '/admin/users', icon: Users, label: 'Voters' },
  { path: '/admin/moderation', icon: Shield, label: 'Moderation' },
  { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, isAdmin, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const location = useLocation();

  const navItems = isAdmin ? adminNav : voterNav;

  return (
    <>
      {mobileOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🗳️</div>
          <span className="sidebar-logo-text">VoteSecure</span>
          <span className="sidebar-version">V2</span>
        </div>

        {/* User Info */}
        <div className="sidebar-user">
          <div className="sidebar-avatar" style={{ background: user?.avatarColor || '#3b82f6' }}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.firstName} {user?.lastName}</div>
            <div className="sidebar-user-id">{user?.voterId}</div>
          </div>
          <span className={`badge badge-${user?.role}`}>{user?.role}</span>
        </div>

        <div className="sidebar-divider" />

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(({ path, icon: Icon, label }) => (
            <Link
              key={path}
              to={path}
              className={`sidebar-nav-item ${location.pathname === path ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="sidebar-nav-icon"><Icon size={18} /></span>
              <span className="sidebar-nav-label">{label}</span>
              {label === 'Dashboard' && unreadCount > 0 && (
                <span className="sidebar-badge">{unreadCount}</span>
              )}
              {label === 'Moderation' && (
                <ChevronRight size={14} className="sidebar-arrow" />
              )}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="sidebar-footer">
          <button className="sidebar-logout" onClick={logout}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
