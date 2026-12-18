// Расчёт двух нейронов Ходжкина-Хаксли, связанных синапсами с депрессией (небольшая часть кода, которую почти не пришлось переписывать)
import type { SimParams, SimResult } from './types';

interface Seg { hh: boolean; area: number; C: number; R: number }
interface Neuron { V: number[]; m: number[]; h: number[]; n: number[] }
interface Synapse { g: number; x: number; last: number; queue: number[] }

const PARTS = [ // Число сегментов, длина (мкм), диаметр (мкм), есть ли каналы
  { n: 5, L: 200, d: 2, hh: false }, // дендрит
  { n: 1, L: 20, d: 20, hh: true }, // сома
  { n: 20, L: 1600, d: 1, hh: true }, // аксон
];
const SOMA = 5, END = 25; // Номер сомы и последнего сегмента аксона
const GNA = 0.12, GK = 0.036, GL = 0.0003; // Максимальные проводимости, См/см^2
const ENA = 50, EK = -77, EL = -54.3, EREST = -65; // Потенциалы равновесия, мВ
const RA = 35.4, CM = 1; // Сопротивление цитоплазмы (Ом*см), ёмкость мембраны (мкФ/см^2)
const DT = 0.005, EVERY = 50; // Шаг расчёта и запись каждые 0,25 мс
const TAU = 2; // Время спада проводимости синапса, мс

// Геометрия сегментов
const seg: Seg[] = [];
for (const part of PARTS) {
  for (let k = 0; k < part.n; k++) {
    const L = part.L / part.n * 1e-4, d = part.d * 1e-4; // см
    seg.push({
      hh: part.hh,
      area: Math.PI * d * L,
      C: CM * Math.PI * d * L * 1000,
      R: RA * L / (Math.PI * (d / 2) * (d / 2)),
    });
  }
}
const gax: number[] = []; // Проводимость между соседними сегментами, мкСм
for (let i = 0; i < seg.length - 1; i++) gax.push(1e6 / ((seg[i].R + seg[i + 1].R) / 2));

// Скорости ворот каналов HH
function rates(v: number) {
  let x = v + 40, y = v + 55;
  if (x == 0) x = 1e-6;
  if (y == 0) y = 1e-6;
  return {
    am: 0.1 * x / (1 - Math.exp(-x / 10)), bm: 4 * Math.exp(-(v + 65) / 18),
    ah: 0.07 * Math.exp(-(v + 65) / 20), bh: 1 / (1 + Math.exp(-(v + 35) / 10)),
    an: 0.01 * y / (1 - Math.exp(-y / 10)), bn: 0.125 * Math.exp(-(v + 65) / 80),
  };
}

function makeNeuron(): Neuron {
  const r = rates(-65);
  return {
    V: seg.map(() => -65),
    m: seg.map(() => r.am / (r.am + r.bm)),
    h: seg.map(() => r.ah / (r.ah + r.bh)),
    n: seg.map(() => r.an / (r.an + r.bn)),
  };
}

// Один шаг (0,005 мс) методом Эйлера
function step(nr: Neuron, q: number, iinj: number, gsyn: number) {
  const newV: number[] = [];
  for (let i = 0; i < seg.length; i++) {
    const v = nr.V[i], s = seg[i];
    let current: number; // нА
    if (s.hh) {
      const r = rates(v);
      nr.m[i] += DT * q * (r.am * (1 - nr.m[i]) - r.bm * nr.m[i]);
      nr.h[i] += DT * q * (r.ah * (1 - nr.h[i]) - r.bh * nr.h[i]);
      nr.n[i] += DT * q * (r.an * (1 - nr.n[i]) - r.bn * nr.n[i]);
      const gna = GNA * Math.pow(nr.m[i], 3) * nr.h[i] * s.area * 1e6; // мкСм
      const gk = GK * Math.pow(nr.n[i], 4) * s.area * 1e6;
      current = gna * (v - ENA) + gk * (v - EK) + GL * s.area * 1e6 * (v - EL);
    } else {
      current = GL * s.area * 1e6 * (v - EREST);
    }
    if (i == 0) current += gsyn * (v - 0); // Синапс на конце дендрита
    if (i == SOMA) current -= iinj; // стимул в соме
    if (i > 0) current += gax[i - 1] * (v - nr.V[i - 1]);
    if (i < seg.length - 1) current += gax[i] * (v - nr.V[i + 1]);
    newV.push(v - DT * current / s.C);
  }
  nr.V = newV;
}

const makeSynapse = (): Synapse => ({ g: 0, x: 1, last: 0, queue: [] });

// Срабатывание синапса с депрессией
function release(syn: Synapse, t: number, weight: number, p: SimParams) {
  syn.x = 1 - (1 - syn.x) * Math.exp(-(t - syn.last) / p.trec); // восстановление ресурсов
  syn.last = t;
  syn.g += weight * syn.x / 1000; // нСм -> мкСм
  syn.x -= p.use * syn.x; // трата ресурсов
}

// Времена спайков по потенциалу сомы
function spikes(v: number[], dt: number): number[] {
  const times: number[] = [];
  let inSpike = false;
  v.forEach((x, f) => {
    if (x > 0 && !inSpike) { inSpike = true; times.push(f * dt); }
    if (x < -20) inSpike = false;
  });
  return times;
}

function simulate(p: SimParams): SimResult {
  const q = Math.pow(3, (p.celsius - 6.3) / 10); // Q10 = 3
  const A = makeNeuron(), B = makeNeuron();
  const ab = makeSynapse(), ba = makeSynapse(); // A -> B, B -> A
  const decay = Math.exp(-DT / TAU);
  const dt = DT * EVERY;
  const a = [A.V[SOMA]], b = [B.V[SOMA]];
  const steps = Math.round(p.tstop / DT);

  for (let s = 1; s <= steps; s++) {
    const t = s * DT;
    if (ab.queue.length > 0 && ab.queue[0] <= t) { ab.queue.shift(); release(ab, t, p.weight, p); }
    if (ba.queue.length > 0 && ba.queue[0] <= t) { ba.queue.shift(); release(ba, t, p.echo, p); }

    const prevA = A.V[END], prevB = B.V[END];
    step(A, q, t > p.delay && t <= p.delay + p.dur ? p.amp : 0, ba.g);
    step(B, q, 0, ab.g);
    ab.g *= decay;
    ba.g *= decay;

    if (prevA < 0 && A.V[END] >= 0) ab.queue.push(t + p.syndelay); // спайк дошёл до конца аксона
    if (p.echo > 0 && prevB < 0 && B.V[END] >= 0) ba.queue.push(t + p.syndelay);
    if (s % EVERY == 0) { a.push(A.V[SOMA]); b.push(B.V[SOMA]); }
  }
  if (isNaN(A.V[0])) throw new Error('расчёт разошёлся (не число)');
  return { params: p, dt, a, b, spikesA: spikes(a, dt), spikesB: spikes(b, dt) };
}

onmessage = (e: MessageEvent<SimParams>) => {
  try {
    postMessage(simulate(e.data));
  } catch (err) {
    postMessage({ error: err instanceof Error ? err.message : 'ошибка расчёта' });
  }
};