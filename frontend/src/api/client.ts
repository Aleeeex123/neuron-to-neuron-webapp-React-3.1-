import axios from 'axios';

// Адрес FastAPI-сервера
export const apiClient = axios.create({ baseURL: 'http://localhost:8000' });

// Текст ошибки для пользователя
export function errorText(error: unknown): string {
  if (axios.isAxiosError<{ detail?: string | unknown[] }>(error)) {
    if (!error.response) return 'Сервер недоступен. Запущен ли бэкенд на localhost:8000?';
    const detail = error.response.data?.detail;
    return typeof detail === 'string' ? detail : 'Некорректные данные запроса';
  }
  return 'Неизвестная ошибка';
}
