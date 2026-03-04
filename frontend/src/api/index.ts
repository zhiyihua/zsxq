import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (username: string, email: string, password: string) =>
    api.post('/auth/register', { username, email, password }),
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }),
  getMe: () => api.get('/auth/me')
};

export const planetAPI = {
  getAll: () => api.get('/planets'),
  create: (name: string, description: string) =>
    api.post('/planets', { name, description }),
  getCreated: () => api.get('/planets/created'),
  getJoined: () => api.get('/planets/joined'),
  join: (id: string) => api.post(`/planets/${id}/join`),
  leave: (id: string) => api.post(`/planets/${id}/leave`),
  delete: (id: string) => api.delete(`/planets/${id}`),
  update: (id: string, name: string, description: string) =>
    api.put(`/planets/${id}`, { name, description }),
  setAnswerers: (id: string, answererIds: string[]) =>
    api.put(`/planets/${id}/answerers`, { answererIds }),
  getById: (id: string) => api.get(`/planets/${id}`)
};

export const questionAPI = {
  create: (planetId: string, answererId: string, content: string) =>
    api.post('/questions', { planetId, answererId, content }),
  getByPlanet: (planetId: string) => api.get(`/questions/planet/${planetId}`),
  getAsked: () => api.get('/questions/asked'),
  getReceived: () => api.get('/questions/received'),
  getReceivedByPlanet: (planetId: string) =>
    api.get(`/questions/planet/${planetId}/received`),
  answer: (id: string, answer: string) => api.put(`/questions/${id}/answer`, { answer })
};

export default api;
