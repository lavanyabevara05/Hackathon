import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/common/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import About from './pages/About';
import Emergency from './pages/Emergency';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

import VolunteerLayout from './layouts/VolunteerLayout';
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import VoiceAssistantPage from './pages/volunteer/VoiceAssistantPage';
import Conversations from './pages/volunteer/Conversations';
import PushkaraluInfo from './pages/volunteer/PushkaraluInfo';
import VolunteerEmergency from './pages/volunteer/VolunteerEmergency';
import VolunteerAnnouncements from './pages/volunteer/VolunteerAnnouncements';
import VolunteerProfile from './pages/volunteer/VolunteerProfile';

import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageVolunteers from './pages/admin/ManageVolunteers';
import ManageKnowledgeBase from './pages/admin/ManageKnowledgeBase';
import ManageEmergency from './pages/admin/ManageEmergency';
import ManageLocations from './pages/admin/ManageLocations';
import ConversationHistory from './pages/admin/ConversationHistory';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PublicShell({ children }) {
  return (
    <div className="flex min-h-screen flex-col festival-pattern text-stone-900">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function LoginRedirect() {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/volunteer/dashboard'} replace />;
  }
  return <Login />;
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <LanguageProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Public Overview & Staff Login */}
              <Route path="/" element={<PublicShell><Home /></PublicShell>} />
              <Route path="/about" element={<PublicShell><About /></PublicShell>} />
              <Route path="/emergency" element={<PublicShell><Emergency /></PublicShell>} />
              <Route path="/login" element={<LoginRedirect />} />
              <Route path="/admin/login" element={<Navigate to="/login" replace />} />

              {/* Volunteer Portal */}
              <Route
                path="/volunteer"
                element={
                  <ProtectedRoute allowedRoles={['volunteer', 'admin']}>
                    <VolunteerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/volunteer/dashboard" replace />} />
                <Route path="dashboard" element={<VolunteerDashboard />} />
                <Route path="assistant" element={<VoiceAssistantPage />} />
                <Route path="conversations" element={<Conversations />} />
                <Route path="emergency" element={<VolunteerEmergency />} />
                <Route path="announcements" element={<VolunteerAnnouncements />} />
                <Route path="info" element={<PushkaraluInfo />} />
                <Route path="profile" element={<VolunteerProfile />} />
              </Route>

              {/* Admin Command Center */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="volunteers" element={<ManageVolunteers />} />
                <Route path="knowledge-base" element={<ManageKnowledgeBase />} />
                <Route path="emergency" element={<ManageEmergency />} />
                <Route path="locations" element={<ManageLocations />} />
                <Route path="conversations" element={<ConversationHistory />} />
                <Route path="reports" element={<Reports />} />
                <Route path="settings" element={<Settings />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </LanguageProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
