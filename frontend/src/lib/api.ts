import axios from 'axios';
import { API_BASE_URL, LOCAL_STORAGE_KEYS } from './constants';

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(LOCAL_STORAGE_KEYS.TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.TOKEN);
      localStorage.removeItem(LOCAL_STORAGE_KEYS.USER);
      window.location.href = '/auth/login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (data: RegisterRequest) => api.post<AuthResponse>('/api/auth/register', data).then(r => r.data),
  login: (data: LoginRequest) => api.post<AuthResponse>('/api/auth/login', data).then(r => r.data),
  forgotPassword: (data: ForgotPasswordRequest) => api.post<MessageResponse>('/api/auth/forgot-password', data).then(r => r.data),
  resetPassword: (data: ResetPasswordRequest) => api.post<MessageResponse>('/api/auth/reset-password', data).then(r => r.data),
};

export const snippetsApi = {
  list: (params?: SearchSnippetsQuery) => api.get<PaginatedResponse<Snippet>>('/api/snippets', { params }).then(r => r.data),
  getById: (id: string) => api.get<Snippet>(`/api/snippets/${id}`).then(r => r.data),
  create: (data: CreateSnippetRequest) => api.post<Snippet>('/api/snippets', data).then(r => r.data),
  update: (id: string, data: UpdateSnippetRequest) => api.patch<Snippet>(`/api/snippets/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/api/snippets/${id}`).then(r => r.data),
  createShareToken: (id: string, data?: CreateShareTokenRequest) => api.post<ShareTokenResponse>(`/api/snippets/${id}/share`, data).then(r => r.data),
  getShareTokens: (id: string) => api.get<ShareToken[]>(`/api/snippets/${id}/share`).then(r => r.data),
};

export const foldersApi = {
  list: () => api.get<Folder[]>('/api/folders').then(r => r.data),
  create: (data: CreateFolderRequest) => api.post<Folder>('/api/folders', data).then(r => r.data),
  update: (id: string, data: UpdateFolderRequest) => api.patch<Folder>(`/api/folders/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/api/folders/${id}`).then(r => r.data),
};

export const usersApi = {
  getProfile: () => api.get<User>('/api/users/me').then(r => r.data),
  updateProfile: (data: UpdateProfileRequest) => api.patch<User>('/api/users/me', data).then(r => r.data),
  changePassword: (data: ChangePasswordRequest) => api.patch<MessageResponse>('/api/users/me/password', data).then(r => r.data),
};

export const shareApi = {
  getByToken: (token: string) => api.get<Snippet>(`/api/share/${token}`).then(r => r.data),
};
