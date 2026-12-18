import { useEffect, useRef } from 'react';
import type { SimResult } from '../types';
import s from '../app.module.css';

const V_MIN = -75, V_MAX = 40; // Диапазон потенциала на графике, мВ

// График потенциалов сом A и B от времени
export default function Trace({ data }: { data: SimResult }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    const T = (data.a.length - 1) * data.dt;
    const X = (ms: number) => 50 + ms / T * 730;
    const Y = (v: number) => 20 + (V_MAX - v) / (V_MAX - V_MIN) * 250;
    const line = (x1: number, y1: number, x2: number, y2: number) => {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    };

    g.clearRect(0, 0, 800, 300);
    g.font = '13px sans-serif';
    g.lineWidth = 1;
    g.strokeStyle = g.fillStyle = '#333';
    line(50, 20, 50, 270); // оси
    line(50, 270, 780, 270);
    for (let v = -60; v <= 40; v += 20) {
      line(45, Y(v), 50, Y(v));
      g.fillText(String(v), 18, Y(v) + 4);
    }
    for (let k = 0; k <= 5; k++) {
      line(X(T * k / 5), 270, X(T * k / 5), 275);
      g.fillText(String(+(T * k / 5).toFixed(1)), X(T * k / 5) - 8, 290);
    }
    g.fillText('мВ', 6, 12);
    g.fillText('мс', 783, 274);

    const series: [number[], string, string][] = [[data.a, '#d33', 'A.soma'], [data.b, '#25c', 'B.soma']];
    series.forEach(([rows, color, name], k) => {
      g.strokeStyle = g.fillStyle = color;
      g.fillText(name, 70 + 90 * k, 12);
      g.beginPath();
      rows.forEach((v, f) => (f == 0 ? g.moveTo(X(0), Y(v)) : g.lineTo(X(f * data.dt), Y(v))));
      g.stroke();
    });
  }, [data]);

  return <canvas ref={ref} width={800} height={300} className={s.canvas} />;
}
