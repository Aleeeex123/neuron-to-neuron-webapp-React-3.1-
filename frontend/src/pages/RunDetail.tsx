import { Link, useParams } from 'react-router-dom';
import { useRunStore } from '../store/useRunStore';
import { FIELDS } from '../simConfig';
import s from '../app.module.css';

export default function RunDetail() {
  const { id } = useParams<{ id: string }>();
  const run = useRunStore((st) => st.runs.find((r) => r.id === Number(id)));

  if (!run) {
    return (
      <>
        <h1>Прогон не найден</h1>
        <p><Link to="/lab">Вернуться в лабораторию</Link></p>
      </>
    );
  }

  return (
    <>
      <h1>Прогон от {new Date(run.id).toLocaleString('ru-RU')}</h1>
      <p>
        Спайков: A — {run.spikesA}, B — {run.spikesB}.{' '}
        {run.delayAB !== null && `Задержка B после A: ${run.delayAB.toFixed(2)} мс.`}
      </p>
      <table className={s.table}>
        <tbody>
          {FIELDS.map((f) => (
            <tr key={f.name}>
              <td>{f.label}</td>
              <td>{run.params[f.name]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p><Link to="/lab">← Все прогоны</Link></p>
    </>
  );
}