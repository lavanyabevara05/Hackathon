import api from './api';

export async function fetchNotifications(limit = 50) {
  const { data } = await api.get('/notifications', { params: { limit } });
  return data;
}

export async function markNotificationRead(notificationId) {
  const { data } = await api.put(`/notifications/${notificationId}/read`);
  return data;
}

export async function markAllNotificationsRead() {
  const { data } = await api.put('/notifications/read-all');
  return data;
}
