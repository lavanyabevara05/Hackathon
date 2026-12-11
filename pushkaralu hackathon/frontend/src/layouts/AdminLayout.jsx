import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Siren,
  MapPin,
  MessageSquare,
  BarChart3,
  Settings,
  Bell,
  X,
} from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

export default function AdminLayout({ title = 'Admin Command Center', subtitle = 'Pushkaralu Sahayak Operations' }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { toast, dismissToast } = useNotifications();
  const navigate = useNavigate();

  const items = [
    { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/knowledge-base', label: 'Knowledge Base', icon: BookOpen },
    { to: '/admin/emergency', label: 'Emergency Management', icon: Siren },
    { to: '/admin/volunteers', label: 'Volunteer Management', icon: Users },
    { to: '/admin/locations', label: 'Location Management', icon: MapPin },
    { to: '/admin/conversations', label: 'Conversation History', icon: MessageSquare },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-cream-50">
      <Sidebar
        items={items}
        roleLabel="Administrator"
        userName={user?.name || 'Admin'}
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
          <div className="mx-4 mt-4 flex items-start justify-between gap-3 rounded-2xl border border-saffron-200 bg-saffron-50 px-4 py-3 text-sm text-stone-900 shadow-sm sm:mx-6">
            <div className="flex items-start gap-2.5">
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-saffron-700" />
              <div>
                <p className="font-bold">{toast.title}</p>
                <p className="text-xs text-stone-700">{toast.message}</p>
              </div>
            </div>
            <button type="button" onClick={dismissToast} className="text-stone-500 hover:text-stone-800">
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
