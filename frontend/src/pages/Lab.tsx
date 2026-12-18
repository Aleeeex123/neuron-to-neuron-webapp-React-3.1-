import { Link } from 'react-router-dom';
import { useRunStore } from '../store/useRunStore';
import s from '../app.module.css';

export default function Lab() {
  const runs = useRunStore((st) => st.runs);
  const removeRun = useRunStore((st) => st.removeRun);

  return (
    <>
      <h1>Лаборатория (архив)</h1>

      <h2>Сохранённые прогоны</h2>
      {runs.length == 0 && <p>Пока нет прогонов. Запустите <Link to="/simulator">симулятор</Link> и сохраните результат.</p>}
      <ul className={s.list}>
        {runs.map((r) => (
          <li key={r.id}>
            <Link to={`/runs/${r.id}`}>
              Прогон от {new Date(r.id).toLocaleString('ru-RU')}: спайков A — {r.spikesA}, B — {r.spikesB}
            </Link>
            <button className={s.button} onClick={() => removeRun(r.id)}>Удалить</button>
          </li>
        ))}
      </ul>
    </>
  );
}