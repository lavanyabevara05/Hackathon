import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Mic,
  MessageSquare,
  BookOpen,
  Siren,
  Megaphone,
  UserCircle,
  Bell,
  X,
} from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

export default function VolunteerLayout({ title = 'Volunteer Portal', subtitle = 'Pilgrim Assistance Desk' }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { toast, dismissToast } = useNotifications();
  const navigate = useNavigate();

  const items = [
    { to: '/volunteer/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/volunteer/assistant', label: 'AI Voice Assistant', icon: Mic },
    { to: '/volunteer/emergency', label: 'Emergency Information', icon: Siren },
    { to: '/volunteer/conversations', label: 'Conversation History', icon: MessageSquare },
    { to: '/volunteer/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/volunteer/info', label: 'Pushkaralu Information', icon: BookOpen },
    { to: '/volunteer/profile', label: 'Profile', icon: UserCircle },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-cream-50">
      <Sidebar
        items={items}
        roleLabel="Volunteer Desk"
        userName={user?.name || 'Volunteer'}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={title}
          subtitle={subtitle}
          user={user}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        {toast && (
          <div className="mx-4 mt-4 flex items-start justify-between gap-3 rounded-2xl border border-deepteal-200 bg-deepteal-50 px-4 py-3 text-sm text-deepteal-900 shadow-sm sm:mx-6">
            <div className="flex items-start gap-2.5">
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-deepteal-700" />
              <div>
                <p className="font-bold">{toast.title}</p>
                <p className="text-xs text-deepteal-800">{toast.message}</p>
              </div>
            </div>
            <button type="button" onClick={dismissToast} className="text-deepteal-700 hover:text-deepteal-900">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
