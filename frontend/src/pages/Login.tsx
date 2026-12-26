import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { errorText } from '../api/client';
import RegisterForm from '../components/RegisterForm';
import { useAuthStore } from '../store/useAuthStore';
import type { AsyncState } from '../types';
import s from '../app.module.css';

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validation, setValidation] = useState('');
  const [state, setState] = useState<AsyncState<null>>({ status: 'idle' });
  const { isAuthenticated, login } = useAuthStore();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/lab';

  // Уже вошли или только что вошли (вход или регистрация): уходим туда, куда шли изначально
  if (isAuthenticated) return <Navigate to={from} replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setValidation('Введите корректный email.');
    if (password.length < 6) return setValidation('Пароль: минимум 6 символов.');
    setValidation('');
    setState({ status: 'loading' });
    try {
      await login(email.trim(), password);
    } catch (error) {
      setState({ status: 'error', message: errorText(error) });
    }
  };

  return (
    <>
      <div className={s.tabs}>
        <button className={mode == 'login' ? `${s.tab} ${s.tabActive}` : s.tab} onClick={() => setMode('login')}>Вход</button>
        <button className={mode == 'register' ? `${s.tab} ${s.tabActive}` : s.tab} onClick={() => setMode('register')}>Регистрация</button>
      </div>
      {mode == 'register' ? <RegisterForm /> : (
        <>
          <h1>Вход</h1>
          <form className={s.form} onSubmit={handleSubmit} noValidate>
            <label className={s.field}>
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </label>
            <label className={s.field}>
              Пароль
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </label>
            <div className={s.actions}>
              <button type="submit" className={s.button} disabled={state.status == 'loading'}>
                {state.status == 'loading' ? 'Входим…' : 'Войти'}
              </button>
            </div>
          </form>
          {validation && <p className={s.error}>{validation}</p>}
          {state.status == 'error' && <p className={s.error}>Не удалось войти: {state.message}</p>}
          <p className={s.hint}>Тестовый пользователь: student@example.com / password123</p>
        </>
      )}
    </>
  );
}
