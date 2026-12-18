import type { SimParams } from './types';

export const DEFAULTS: SimParams = {
  amp: 0.6, dur: 1, delay: 5, weight: 20, syndelay: 1,
  echo: 20, use: 0.2, trec: 200, tstop: 150, celsius: 6.3,
};

// Подписи и допустимые диапазоны полей формы
export const FIELDS: { name: keyof SimParams; label: string; min: number; max: number }[] = [
  { name: 'amp', label: 'Ток стимула A, нА', min: 0, max: 5 },
  { name: 'dur', label: 'Длительность стимула, мс', min: 0.01, max: 100 },
  { name: 'delay', label: 'Задержка стимула, мс', min: 0, max: 500 },
  { name: 'weight', label: 'Вес синапса A->B, нСм', min: 0, max: 1000 },
  { name: 'syndelay', label: 'Задержка синапса, мс', min: 0, max: 50 },
  { name: 'echo', label: 'Вес обратной связи B->A, нСм', min: 0, max: 1000 },
  { name: 'use', label: 'U, доля выброса', min: 0, max: 1 },
  { name: 'trec', label: 'Восстановление синапса, мс', min: 1, max: 5000 },
  { name: 'tstop', label: 'Время расчёта, мс', min: 1, max: 3000 },
  { name: 'celsius', label: 'Температура, °C', min: 0, max: 40 },
];