import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProtectedRoute, AdminRoute, GuestRoute } from './routes/ProtectedRoute';

// V1 Pages
import HomePage from './pages/HomePage';
import SignUpPage from './pages/SignUpPage';
import SignInPage from './pages/SignInPage';
import VoterDashboard from './pages/VoterDashboard';
import ElectionListPage from './pages/ElectionListPage';
import ElectionDetailPage from './pages/ElectionDetailPage';
import VotePage from './pages/VotePage';
import ElectionRequestPage from './pages/ElectionRequestPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/AdminDashboard';
import AdminElectionsPage from './pages/AdminElectionsPage';
import AdminRequestsPage from './pages/AdminRequestsPage';
import AdminUsersPage from './pages/AdminUsersPage';
import NotAuthorizedPage from './pages/NotAuthorizedPage';
import NotFoundPage from './pages/NotFoundPage';

// V2 Pages
import DiscussionRoomPage from './pages/DiscussionRoomPage';
import PostDetailPage from './pages/PostDetailPage';
import NotificationsPage from './pages/NotificationsPage';
import AdminModerationPage from './pages/AdminModerationPage';
import AdminAnalyticsPage from './pages/AdminAnalyticsPage';

import './styles/global.css';

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <NotificationProvider>
          <Router>
            <Routes>
              {/* Public */}
              <Route path="/" element={<HomePage />} />
              <Route path="/unauthorized" element={<NotAuthorizedPage />} />

              {/* Guest only */}
              <Route path="/signup" element={<GuestRoute><SignUpPage /></GuestRoute>} />
              <Route path="/signin" element={<GuestRoute><SignInPage /></GuestRoute>} />

              {/* Voter routes */}
              <Route path="/dashboard" element={<ProtectedRoute><VoterDashboard /></ProtectedRoute>} />
              <Route path="/elections" element={<ProtectedRoute><ElectionListPage /></ProtectedRoute>} />
              <Route path="/elections/:id" element={<ProtectedRoute><ElectionDetailPage /></ProtectedRoute>} />
              <Route path="/elections/:id/vote" element={<ProtectedRoute><VotePage /></ProtectedRoute>} />
              <Route path="/request" element={<ProtectedRoute><ElectionRequestPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />

              {/* V2: Discussion */}
              <Route path="/discussions/:electionId" element={<ProtectedRoute><DiscussionRoomPage /></ProtectedRoute>} />
              <Route path="/posts/:postId" element={<ProtectedRoute><PostDetailPage /></ProtectedRoute>} />

              {/* Admin routes */}
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/admin/elections" element={<AdminRoute><AdminElectionsPage /></AdminRoute>} />
              <Route path="/admin/requests" element={<AdminRoute><AdminRequestsPage /></AdminRoute>} />
              <Route path="/admin/users" element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
              <Route path="/admin/moderation" element={<AdminRoute><AdminModerationPage /></AdminRoute>} />
              <Route path="/admin/analytics" element={<AdminRoute><AdminAnalyticsPage /></AdminRoute>} />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Router>

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1a2235',
                color: '#f1f5f9',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px',
                fontSize: '0.875rem',
                backdropFilter: 'blur(10px)',
              },
              success: { iconTheme: { primary: '#22c55e', secondary: '#1a2235' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#1a2235' } },
            }}
          />
        </NotificationProvider>
      </SocketProvider>
    </AuthProvider>
  );
}
