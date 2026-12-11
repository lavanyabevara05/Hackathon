import api from './api';

export async function fetchConversations(params = {}) {
  const { data } = await api.get('/conversations', { params });
  return data;
}

export async function fetchConversationById(id) {
  const { data } = await api.get(`/conversations/${id}`);
  return data.conversation;
}
