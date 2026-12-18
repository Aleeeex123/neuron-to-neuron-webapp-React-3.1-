import { Link } from 'react-router-dom';

export default function Lab() {
  return (
    <>
      <h1>Лаборатория (архив)</h1>
      <p>Пока здесь демонстрационные ссылки на страницу прогона:</p>
      <ul>
        <li><Link to="/runs/1">Прогон 1</Link></li>
        <li><Link to="/runs/2">Прогон 2</Link></li>
      </ul>
    </>
  );
}