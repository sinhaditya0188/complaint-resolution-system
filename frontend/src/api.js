import axios from 'axios';

const API = axios.create({
  baseURL: 'http://127.0.0.1:8080',
});

// Har request mein JWT token automatically lagao
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);

// Complaint APIs
export const submitComplaint = (data) => API.post('/complaint/submit', data);
export const trackComplaint = (id) => API.get(`/complaint/track/${id}`);
export const getAllComplaints = () => API.get('/complaint/all');
export const updateStatus = (id, status) => API.patch(`/complaint/status/${id}`, { status });