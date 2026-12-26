// Параметры моделирования двух связанных нейронов (A -> B -> A)
export interface SimParams {
  amp: number; // ток стимула, нА
  dur: number; // длительность стимула, мс
  delay: number; // задержка стимула, мс
  weight: number; // вес синапса A -> B, нСм
  syndelay: number; // задержка синапса, мс
  echo: number; // вес обратной связи B -> A, нСм
  use: number; // доля выброса U (депрессия синапса)
  trec: number; // время восстановления синапса, мс
  tstop: number; // длительность расчёта, мс
  celsius: number; // температура, градусы Цельсия
}

// Результат расчёта из воркера
export interface SimResult {
  params: SimParams;
  dt: number; // шаг записи, мс
  a: number[]; // потенциал сомы A, мВ
  b: number[]; // потенциал сомы B, мВ
  spikesA: number[]; // времена спайков A, мс
  spikesB: number[]; // времена спайков B, мс
}

export interface Preset {
  id: number;
  name: string;
  params: SimParams;
}

// Профиль пользователя, ответ GET /auth/me
export interface User {
  id: number;
  email: string;
  name: string;
}

// Ответ POST /auth/login
export interface LoginResponse {
  access_token: string;
  token_type: string;
}

// Сохранённый прогон
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface Run {
  id: number;
  params: SimParams;
  spikesA: number;
  spikesB: number;
  delayAB: number | null; // задержка первого спайка B после первого спайка A, мс
}

// Состояние любого асинхронного действия: idle / loading / error / data
export type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };