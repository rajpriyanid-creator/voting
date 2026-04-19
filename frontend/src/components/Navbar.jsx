import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import NotificationBell from './NotificationBell';
import { Menu, Wifi, WifiOff } from 'lucide-react';
import './Navbar.css';

export default function Navbar({ onMenuToggle }) {
  const { user } = useAuth();
  const { connected } = useSocket();

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="navbar-menu-btn" onClick={onMenuToggle} aria-label="Toggle menu">
          <Menu size={20} />
        </button>
        <div className="navbar-breadcrumb">
          <span className="breadcrumb-app">VoteSecure</span>
          <span className="breadcrumb-version">V2</span>
        </div>
      </div>

      <div className="navbar-right">
        <div className={`connection-status ${connected ? 'online' : 'offline'}`} title={connected ? 'Connected' : 'Disconnected'}>
          {connected ? <Wifi size={14} /> : <WifiOff size={14} />}
        </div>
        <NotificationBell />
        <div className="navbar-user">
          <div className="navbar-avatar" style={{ background: user?.avatarColor || '#3b82f6' }}>
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <span className="navbar-user-name">{user?.firstName}</span>
        </div>
      </div>
    </header>
  );
}
