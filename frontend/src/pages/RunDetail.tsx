import { Link, useParams } from 'react-router-dom';

export default function RunDetail() {
  const { id } = useParams<{ id: string }>(); // параметры адреса всегда строки
  const runId = Number(id);

  if (Number.isNaN(runId)) {
    return (
      <>
        <h1>Некорректный номер прогона</h1>
        <p><Link to="/lab">Вернуться в лабораторию</Link></p>
      </>
    );
  }
  return <h1>Прогон № {runId}</h1>;
}