import { NavLink, Outlet } from 'react-router-dom';
import s from '../app.module.css';

const linkClass = ({ isActive }: { isActive: boolean }) => (isActive ? `${s.link} ${s.active}` : s.link);

export default function Layout() {
  return (
    <>
      <header className={s.header}>
        <strong>Neuron-to-neuron</strong>
        <nav className={s.nav}>
          <NavLink to="/" end className={linkClass}>Главная</NavLink>
          <NavLink to="/simulator" className={linkClass}>Симулятор</NavLink>
          <NavLink to="/lab" className={linkClass}>Лаборатория</NavLink>
          <NavLink to="/login" className={linkClass}>Вход</NavLink>
        </nav>
      </header>
      <main className={s.page}>
        <Outlet />
      </main>
    </>
  );
}