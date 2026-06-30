import axios from 'axios';

// Use the same API key as backend
const API_URL = 'http://localhost:3000/api';
const API_KEY = 'joJlNcStsmP5h0u8B1GFDbvq4HUzQEIX';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': API_KEY,
  },
});

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.config.url, response.data);
    return response;
  },
  (error) => {
    console.error('❌ API Error:', error.config?.url, error.message);
    return Promise.reject(error);
  }
);

// Projects
export const getProjects = async () => {
  const response = await api.get('/projects');
  return response.data.projects;
};

export const getProject = async (id: string) => {
  console.log('📡 API Call: getProject', id);
  try {
    const response = await api.get(`/projects/${id}`);
    console.log('📡 API Response:', response.data);
    return response.data.project;
  } catch (error) {
    console.error('❌ API Error:', error);
    throw error;
  }
};

export const createProject = async (data: { name: string; description?: string }) => {
  const response = await api.post('/projects', data);
  return response.data.project;
};

export const getProjectContext = async (id: string) => {
  const response = await api.get(`/projects/${id}/context`);
  return response.data.context;
};

// Snapshots
export const getSnapshots = async (projectId?: string) => {
  const url = projectId ? `/snapshots/${projectId}` : '/snapshots';
  const response = await api.get(url);
  return response.data.snapshots || [];
};

export const getLatestSnapshots = async () => {
  const response = await api.get('/snapshots/latest');
  return response.data.snapshots || [];
};

export const getProjectSnapshots = async (projectId: string) => {
  const response = await api.get(`/snapshots/${projectId}`);
  return response.data.snapshots || [];
};

export const generateSnapshot = async (projectId: string, events: any[]) => {
  const response = await api.post(`/snapshots/${projectId}`, { events });
  return response.data.snapshot;
};

export const getAllSnapshots = async () => {
  const response = await api.get('/snapshots');
  return response.data.snapshots || [];
};

// Decisions
export const getDecisions = async (projectId: string) => {
  const response = await api.get(`/decisions/${projectId}`);
  return response.data.decisions || [];
};

export const getProjectDecisions = async (projectId: string) => {
  const response = await api.get(`/decisions/${projectId}`);
  return response.data.decisions || [];
};

export const getAllDecisions = async () => {
  const response = await api.get('/decisions');
  return response.data.decisions || [];
};

export const createDecision = async (projectId: string, data: {
  decision: string;
  reason: string;
  alternatives?: string[];
  confidence?: number;
  context?: string;
}) => {
  const response = await api.post(`/decisions/${projectId}`, data);
  return response.data.decision;
};