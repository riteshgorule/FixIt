import api from './api';

export async function loginRequest({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function registerRequest({ name, email, password, role, department }) {
  const { data } = await api.post('/auth/register', {
    name,
    email,
    password,
    role,
    department,
  });
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export async function fetchStaffUsers() {
  const { data } = await api.get('/auth/users');
  return (data.users || []).filter((u) => u.role === 'staff');
}
