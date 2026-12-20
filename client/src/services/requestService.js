import api from './api';

export async function fetchRequests(params = {}) {
  const { data } = await api.get('/requests', { params });
  return data.requests || [];
}

export async function fetchRequestById(id) {
  const { data } = await api.get(`/requests/${id}`);
  return data.request;
}

export async function createMaintenanceRequest(payload) {
  const { data } = await api.post('/requests', payload);
  return data.request;
}

export async function assignMaintenanceRequest(id, staffId) {
  const { data } = await api.patch(`/requests/${id}/assign`, { staffId: staffId || null });
  return data.request;
}

export async function updateMaintenanceStatus(id, status, note = '') {
  const { data } = await api.patch(`/requests/${id}/status`, { status, note });
  return data.request;
}

export async function saveMaintenanceResolution(id, resolutionNotes) {
  const { data } = await api.patch(`/requests/${id}/resolution`, { resolutionNotes });
  return data.request;
}

export async function addMaintenanceComment(id, text) {
  const { data } = await api.post(`/requests/${id}/comments`, { text });
  return data.request;
}
