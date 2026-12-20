import api from './api';

export async function fetchUserDashboardStats() {
  const { data } = await api.get('/stats/user');
  return data;
}

export async function fetchStaffDashboardStats() {
  const { data } = await api.get('/stats/staff');
  return data;
}
