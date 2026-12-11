import { Bell, CheckCheck, X } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { formatRelativeTime } from '../../utils/formatDate';

export default function NotificationPanel({ onClose }) {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  return (
    <div className="absolute right-0 mt-2 w-80 max-w-[92vw] rounded-2xl border border-sandstone-200 bg-white shadow-xl z-50">
      <div className="flex items-center justify-between border-b border-sandstone-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-deepteal-700" />
          <span className="text-sm font-bold text-stone-900">Notifications</span>
          {unreadCount > 0 && (
            <span className="rounded-full bg-saffron-100 px-2 py-0.5 text-[11px] font-bold text-saffron-800">
              {unreadCount} new
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              title="Mark all as read"
              className="rounded-lg p-1.5 text-xs font-medium text-deepteal-700 hover:bg-deepteal-50"
            >
              <CheckCheck className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="max-h-96 divide-y divide-sandstone-100 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-6 text-center text-xs text-stone-500">
            No notifications yet. Live announcements &amp; system updates appear here.
          </div>
        ) : (
          notifications.map((n) => (
            <button
              key={n.notification_id}
              type="button"
              onClick={() => !n.is_read && markRead(n.notification_id)}
              className={`block w-full px-4 py-3 text-left transition-colors hover:bg-sandstone-50 ${
                n.is_read ? 'bg-white' : 'bg-deepteal-50/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-stone-900">{n.title}</p>
                {!n.is_read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-saffron-500" />}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">{n.message}</p>
              <p className="mt-1.5 text-[10px] font-medium text-stone-400">
                {formatRelativeTime(n.created_at)}
              </p>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
