import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import s from '../app.module.css';

const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${s.link} ${s.active}` : s.link);

export default function Layout() {
  const isAuthenticated = useAuthStore((st) => st.isAuthenticated);
  const logout = useAuthStore((st) => st.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <header className={s.header}>
        <strong>Neuron-to-neuron</strong>
        <nav className={s.nav}>
          <NavLink to="/" end className={linkClass}>Главная</NavLink>
          <NavLink to="/simulator" className={linkClass}>Симулятор</NavLink>
          <NavLink to="/lab" className={linkClass}>Лаборатория</NavLink>
          {isAuthenticated
            ? <button className={s.button} onClick={handleLogout}>Выйти</button>
            : <NavLink to="/login" className={linkClass}>Аккаунт</NavLink>}
        </nav>
      </header>
      <main className={s.page}>
        <Outlet />
      </main>
    </>
  );
}