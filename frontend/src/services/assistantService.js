import api from './api';

export async function sendVoiceQuery({
  audioBlob,
  browserTranscript = '',
  browserLangHint = '',
  preferredLanguage = '',
}) {
  const formData = new FormData();
  if (audioBlob) {
    formData.append('audio', audioBlob, 'pilgrim_query.webm');
  }
  if (browserTranscript) {
    formData.append('browser_transcript', browserTranscript);
  }
  if (browserLangHint) {
    formData.append('browser_lang_hint', browserLangHint);
  }
  if (preferredLanguage && preferredLanguage !== 'auto') {
    formData.append('preferred_language', preferredLanguage);
  }
  const { data } = await api.post('/assistant/voice', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function sendTextQuery(query, languageHint = '') {
  const payload = { query };
  if (languageHint && languageHint !== 'auto') {
    payload.language_hint = languageHint;
  }
  const { data } = await api.post('/assistant/text', payload);
  return data;
}

export async function fetchSupportedLanguages() {
  const { data } = await api.get('/assistant/languages');
  return data.languages;
}

export async function fetchKbCategories() {
  const { data } = await api.get('/assistant/categories');
  return data.categories;
}
