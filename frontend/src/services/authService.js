import api from './api';

export async function loginRequest(identifier, password) {
  const { data } = await api.post('/auth/login', { identifier, password });
  return data;
}

export async function logoutRequest() {
  const { data } = await api.post('/auth/logout');
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export async function forgotPasswordRequest(identifier) {
  const { data } = await api.post('/auth/forgot-password', { identifier });
  return data;
}

export async function changePasswordRequest(currentPassword, newPassword) {
  const { data } = await api.put('/auth/change-password', {
    current_password: currentPassword,
    new_password: newPassword,
  });
  return data;
}

export async function updateProfileRequest(payload) {
  const { data } = await api.put('/auth/profile', payload);
  return data.user;
}
