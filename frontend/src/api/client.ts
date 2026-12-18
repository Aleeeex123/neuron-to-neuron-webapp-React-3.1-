import axios from 'axios';

// Адрес FastAPI-сервера
export const apiClient = axios.create({ baseURL: 'http://localhost:8000' });

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

// Текст ошибки для пользователя
export function errorText(error: unknown): string {
  if (axios.isAxiosError<{ detail?: string | unknown[] }>(error)) {
    if (!error.response) return 'Сервер недоступен. Запущен ли бэкенд на localhost:8000?';
    const detail = error.response.data?.detail;
    return typeof detail === 'string' ? detail : 'Некорректные данные запроса';
  }
  return 'Неизвестная ошибка';
}
