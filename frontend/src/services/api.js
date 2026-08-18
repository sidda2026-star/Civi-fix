import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Interceptor for error formatting
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.message ||
      'An unexpected error occurred. Please try again.';
    console.error('API Error:', message);
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },
};

export const issueApi = {
  getAll: async (params = {}) => {
    const res = await api.get('/issues', { params });
    return res.data;
  },
  getById: async (id) => {
    const res = await api.get(`/issues/${id}`);
    return res.data;
  },
  getMapPoints: async (params = {}) => {
    const res = await api.get('/issues/map', { params });
    return res.data;
  },
  create: async (issueData) => {
    const res = await api.post('/issues', issueData);
    return res.data;
  },
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/issues/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  getCategories: async () => {
    const res = await api.get('/categories');
    return res.data;
  },
};

export const adminApi = {
  getDashboard: async () => {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },
  getPriorityQueue: async () => {
    const res = await api.get('/admin/priority-queue');
    return res.data;
  },
  updateStatus: async (id, status, note, updatedBy = 'Civic Administrator') => {
    const res = await api.put(`/admin/issues/${id}/status`, {
      status,
      note,
      updated_by: updatedBy,
    });
    return res.data;
  },
  updatePriority: async (id, priorityData) => {
    const res = await api.put(`/admin/issues/${id}/priority`, priorityData);
    return res.data;
  },
  addNote: async (id, note, author = 'Civic Administrator') => {
    const res = await api.post(`/admin/issues/${id}/notes`, { note, author });
    return res.data;
  },
  seedData: async (force = true) => {
    const res = await api.post(`/admin/seed?force=${force}`);
    return res.data;
  },
};

export const aiApi = {
  analyze: async (data) => {
    const res = await api.post('/ai/analyze', data, { timeout: 20000 });
    return res.data;
  },
  getAdminBrief: async (data) => {
    const res = await api.post('/ai/admin-brief', data, { timeout: 20000 });
    return res.data;
  },
  improveDescription: async (data) => {
    // data: { title, description, category? }
    const res = await api.post('/ai/improve-description', data, { timeout: 20000 });
    return res.data;
  },
  checkDuplicates: async (data) => {
    // data: { title, description, category, latitude, longitude }
    const res = await api.post('/ai/check-duplicates', data, { timeout: 10000 });
    return res.data;
  },
  getDashboardOverview: async (statsPayload) => {
    // statsPayload: { total_reports, new_reports, in_progress, resolved, high_priority_count, category_counts, status_counts }
    const res = await api.post('/ai/dashboard-overview', statsPayload, { timeout: 20000 });
    return res.data;
  },
  getPriorityAssessment: async (data) => {
    const res = await api.post('/ai/priority-assessment', data, { timeout: 10000 });
    return res.data;
  },
};

export const notificationApi = {
  getAll: async (email = 'resident@civicfix.demo') => {
    const res = await api.get('/notifications', { params: { email } });
    return res.data;
  },
  markRead: async (id) => {
    const res = await api.put(`/notifications/${id}/read`);
    return res.data;
  },
  markAllRead: async (email = 'resident@civicfix.demo') => {
    const res = await api.put('/notifications/read-all', null, { params: { email } });
    return res.data;
  },
};

export default api;
