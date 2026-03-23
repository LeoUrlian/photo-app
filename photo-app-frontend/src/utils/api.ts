import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 30_000,
});

if (import.meta.env.VITE_MOCK === 'true') {
  const { installMockInterceptor } = await import('@/utils/mockApi');
  installMockInterceptor(api);
}

api.interceptors.response.use(
  (res) => res,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem('nex_token');
      localStorage.removeItem('nex_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default api;
