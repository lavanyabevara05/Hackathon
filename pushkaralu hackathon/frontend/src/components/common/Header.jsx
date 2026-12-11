import { useState } from 'react';
import { Bell, Menu, Wifi, WifiOff } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import NotificationPanel from '../dashboard/NotificationPanel';

export default function Header({ title, subtitle, onOpenMobileMenu, user }) {
  const { unreadCount, wsConnected } = useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-sandstone-200 bg-white/95 backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open sidebar"
            className="rounded-xl border border-sandstone-200 p-2 text-stone-700 hover:bg-sandstone-50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-godavari-900 sm:text-xl">{title}</h1>
            {subtitle && <p className="text-xs text-stone-500">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            title={wsConnected ? 'Live updates connected' : 'Reconnecting live updates'}
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:inline-flex ${
              wsConnected
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-700'
            }`}
          >
            {wsConnected ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {wsConnected ? 'Live' : 'Offline Sync'}
          </span>

          {user?.assigned_location && (
            <span className="hidden rounded-full border border-sandstone-200 bg-sandstone-50 px-3 py-1 text-xs font-medium text-stone-700 md:inline-block">
              {user.assigned_location}
            </span>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((p) => !p)}
              aria-label="Toggle notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-sandstone-200 bg-white text-stone-700 hover:bg-sandstone-50"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-saffron-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && <NotificationPanel onClose={() => setNotifOpen(false)} />}
          </div>
        </div>
      </div>
    </header>
  );
}
