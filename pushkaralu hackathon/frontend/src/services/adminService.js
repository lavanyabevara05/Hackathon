import api from './api';

export async function fetchVolunteerDashboard() {
  const { data } = await api.get('/volunteer/dashboard');
  return data;
}

export async function fetchAdminDashboard() {
  const { data } = await api.get('/admin/dashboard');
  return data;
}

export async function fetchVolunteers(params = {}) {
  const { data } = await api.get('/admin/volunteers', { params });
  return data;
}

export async function createVolunteer(payload) {
  const { data } = await api.post('/admin/volunteers', payload);
  return data.volunteer;
}

export async function updateVolunteer(volunteerId, payload) {
  const { data } = await api.put(`/admin/volunteers/${volunteerId}`, payload);
  return data.volunteer;
}

export async function resetVolunteerPassword(volunteerId, newPassword) {
  const { data } = await api.post(`/admin/volunteers/${volunteerId}/reset-password`, {
    new_password: newPassword,
  });
  return data;
}

export async function fetchVolunteerActivity(volunteerId) {
  const { data } = await api.get(`/admin/volunteers/${volunteerId}/activity`);
  return data;
}

export async function deleteVolunteer(volunteerId) {
  const { data } = await api.delete(`/admin/volunteers/${volunteerId}`);
  return data;
}

export async function fetchSharedKnowledgeBase(params = {}) {
  const { data } = await api.get('/knowledge-base', { params });
  return data;
}

export async function fetchAdminKnowledgeBase(params = {}) {
  const { data } = await api.get('/admin/knowledge-base', { params });
  return data;
}

export async function createKnowledgeEntry(payload) {
  const { data } = await api.post('/admin/knowledge-base', payload);
  return data.entry;
}

export async function updateKnowledgeEntry(entryId, payload) {
  const { data } = await api.put(`/admin/knowledge-base/${entryId}`, payload);
  return data.entry;
}

export async function deleteKnowledgeEntry(entryId) {
  const { data } = await api.delete(`/admin/knowledge-base/${entryId}`);
  return data;
}

export async function fetchSharedLocations(params = {}) {
  const { data } = await api.get('/locations', { params });
  return data;
}

export async function fetchAdminLocations(params = {}) {
  const { data } = await api.get('/admin/locations', { params });
  return data;
}

export async function createLocation(payload) {
  const { data } = await api.post('/admin/locations', payload);
  return data.location;
}

export async function updateLocation(locationId, payload) {
  const { data } = await api.put(`/admin/locations/${locationId}`, payload);
  return data.location;
}

export async function deleteLocation(locationId) {
  const { data } = await api.delete(`/admin/locations/${locationId}`);
  return data;
}

export async function fetchAdminReports() {
  const { data } = await api.get('/admin/reports');
  return data;
}

export async function fetchAdminSettings() {
  const { data } = await api.get('/admin/settings');
  return data;
}

export async function updateAdminSettings(payload) {
  const { data } = await api.put('/admin/settings', payload);
  return data;
}

export async function broadcastAnnouncement(payload) {
  const { data } = await api.post('/admin/announcements', payload);
  return data;
}

export async function fetchAnnouncements(limit = 30) {
  const { data } = await api.get('/announcements', { params: { limit } });
  return data;
}

export async function fetchEmergencyServices(params = {}) {
  const { data } = await api.get('/emergency', { params });
  return data;
}

export async function fetchAdminEmergencyServices(params = {}) {
  const { data } = await api.get('/admin/emergency', { params });
  return data;
}

export async function createEmergencyService(payload) {
  const { data } = await api.post('/admin/emergency', payload);
  return data.entry;
}

export async function updateEmergencyService(emergencyId, payload) {
  const { data } = await api.put(`/admin/emergency/${emergencyId}`, payload);
  return data.entry;
}

export async function deleteEmergencyService(emergencyId) {
  const { data } = await api.delete(`/admin/emergency/${emergencyId}`);
  return data;
}
