import { useLocation, useNavigate } from 'react-router-dom';
import s from '../app.module.css';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/lab';

  const handleLogin = () => {
    localStorage.setItem('token', 'demo');
    navigate(from, { replace: true });
  };

  return (
    <>
      <h1>Вход</h1>
      <button className={s.button} onClick={handleLogin}>Войти</button>
    </>
  );
}