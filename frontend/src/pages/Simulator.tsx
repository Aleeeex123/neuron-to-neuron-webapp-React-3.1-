import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Trace from '../components/Trace';
import { useSimulation } from '../hooks/useSimulation';
import { DEFAULTS, FIELDS } from '../simConfig';
import type { SimParams, SimResult } from '../types';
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
  const { state, run } = useSimulation();

  useEffect(() => run(DEFAULTS), [run]);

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

  return (
    <>
      <h1>Симулятор</h1>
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
        </>
      )}
    </>
  );
}