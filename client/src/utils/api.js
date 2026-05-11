const BASE = '/api';

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Notes
  getNotes: (q) => req('GET', `/notes${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  getNote: (id) => req('GET', `/notes/${id}`),
  createNote: (data) => req('POST', '/notes', data),
  updateNote: (id, data) => req('PUT', `/notes/${id}`, data),
  deleteNote: (id) => req('DELETE', `/notes/${id}`),

  // AI
  summarize: (id) => req('POST', `/ai/summarize/${id}`),
  flashcards: (id) => req('POST', `/ai/flashcards/${id}`),
  quiz: (id) => req('POST', `/ai/quiz/${id}`),
  expand: (id) => req('POST', `/ai/expand/${id}`),
  suggestTags: (id) => req('POST', `/ai/tags/${id}`)
};
