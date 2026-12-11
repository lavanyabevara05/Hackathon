import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { useWebSocket } from '../hooks/useWebSocket';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { isAuthenticated, token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastEvent, setLastEvent] = useState(null);
  const [toast, setToast] = useState(null);

  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    try {
      const data = await fetchNotifications(50);
      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
    } catch {
      // Ignore transient poll errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadNotifications();
    if (!isAuthenticated) return undefined;
    const poll = window.setInterval(loadNotifications, 15000);
    return () => clearInterval(poll);
  }, [loadNotifications, isAuthenticated]);

  const handleWsEvent = useCallback((msg) => {
    if (!msg?.event || msg.event === 'connected') return;
    setLastEvent({ ...msg, receivedAt: Date.now() });

    if (msg.event === 'notification_received' && msg.data) {
      setNotifications((prev) => {
        if (prev.some((n) => n.notification_id === msg.data.notification_id)) return prev;
        return [msg.data, ...prev].slice(0, 60);
      });
      setUnreadCount((c) => c + 1);
      setToast({
        id: msg.data.notification_id || Date.now(),
        title: msg.data.title,
        message: msg.data.message,
      });
    } else if (msg.event === 'announcement_received' && msg.data) {
      setToast({
        id: msg.data.announcement_id || Date.now(),
        title: `Announcement: ${msg.data.title}`,
        message: msg.data.message,
      });
    }
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 5500);
    return () => clearTimeout(t);
  }, [toast]);

  const { connected } = useWebSocket({
    token,
    enabled: isAuthenticated,
    onEvent: handleWsEvent,
  });

  const markRead = useCallback(async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.notification_id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        wsConnected: connected,
        lastEvent,
        toast,
        dismissToast: () => setToast(null),
        refreshNotifications: loadNotifications,
        markRead,
        markAllRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider');
  return ctx;
}
