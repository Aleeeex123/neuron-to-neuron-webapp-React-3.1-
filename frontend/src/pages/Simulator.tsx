import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Trace from '../components/Trace';
import { useFetch } from '../hooks/useFetch';
import { useSimulation } from '../hooks/useSimulation';
import { useAuthStore } from '../store/useAuthStore';
import { useRunStore } from '../store/useRunStore';
import { DEFAULTS, FIELDS } from '../simConfig';
import type { Preset, SimParams, SimResult } from '../types';
import s from '../app.module.css';

// Задержка первого спайка B после первого спайка A (null, если одного из них нет)
const delayAB = (r: SimResult) => (r.spikesA.length && r.spikesB.length ? r.spikesB[0] - r.spikesA[0] : null);

function summary(r: SimResult): string {
  if (r.spikesA.length == 0) return 'Нейрон A не сгенерировал спайк: увеличьте ток или длительность стимула.';
  if (r.spikesB.length == 0) return 'Спайк A не вызвал спайк B: увеличьте вес синапса.';
  return `Спайков: A — ${r.spikesA.length}, B — ${r.spikesB.length}. Задержка B после A: ${delayAB(r)!.toFixed(2)} мс.`;
}

export default function Simulator() {
  const [params, setParams] = useState<SimParams>(DEFAULTS);
  const [formError, setFormError] = useState('');
  const [savedResult, setSavedResult] = useState<SimResult | null>(null);
  const { state, run } = useSimulation();
  const presets = useFetch<Preset[]>('/presets');
  const isAuthenticated = useAuthStore((st) => st.isAuthenticated);
  const addRun = useRunStore((st) => st.addRun);
  const saved = state.status == 'success' && state.data === savedResult;

  useEffect(() => run(DEFAULTS), [run]);

  const handlePreset = (e: ChangeEvent<HTMLSelectElement>) => {
    if (presets.status != 'success') return;
    const preset = presets.data.find((p) => p.id === Number(e.target.value));
    if (preset) {
      setParams(preset.params);
      setFormError('');
      run(preset.params);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const bad = FIELDS.find((f) => !(params[f.name] >= f.min && params[f.name] <= f.max));
    if (bad) {
      setFormError(`Поле «${bad.label}»: нужно число от ${bad.min} до ${bad.max}.`);
      return;
    }
    setFormError('');
    run(params);
  };

  const handleSave = (r: SimResult) => {
    addRun({ id: Date.now(), params: r.params, spikesA: r.spikesA.length, spikesB: r.spikesB.length, delayAB: delayAB(r) });
    setSavedResult(r);
  };

  return (
    <>
      <h1>Симулятор</h1>
      <div className={s.form}>
        {presets.status == 'loading' && <p>Загрузка наборов параметров…</p>}
        {presets.status == 'error' && <p className={s.error}>Наборы параметров недоступны: {presets.message}</p>}
        {presets.status == 'success' && (
          <label className={s.field}>
            Готовый набор параметров
            <select defaultValue="" onChange={handlePreset}>
              <option value="" disabled>Выберите набор…</option>
              {presets.data.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        )}
      </div>
      <form className={s.form} onSubmit={handleSubmit} noValidate>
        {FIELDS.map((f) => (
          <label key={f.name} className={s.field}>
            {f.label}
            <input
              type="number"
              step="any"
              value={params[f.name]}
              onChange={(e) => setParams({ ...params, [f.name]: Number(e.target.value) })}
            />
          </label>
        ))}
        <div className={s.actions}>
          <button type="submit" className={s.button}>Рассчитать</button>
          <button type="button" className={s.button} onClick={() => setParams(DEFAULTS)}>По умолчанию</button>
        </div>
      </form>
      {formError && <p className={s.error}>{formError}</p>}

      {state.status == 'loading' && <p>Идёт расчёт…</p>}
      {state.status == 'error' && <p className={s.error}>Ошибка расчёта: {state.message}</p>}
      {state.status == 'success' && (
        <>
          <p>{summary(state.data)}</p>
          <Trace data={state.data} />
          {isAuthenticated
            ? <button className={s.button} disabled={saved} onClick={() => handleSave(state.data)}>
                {saved ? 'Сохранено' : 'Сохранить прогон'}
              </button>
            : <p><Link to="/login" state={{ from: '/simulator' }}>Войдите</Link>, чтобы сохранять прогоны.</p>}
          {saved && <> <Link to="/lab">Открыть лабораторию</Link></>}
        </>
      )}
    </>
  );
}