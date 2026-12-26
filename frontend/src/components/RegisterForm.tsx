import { useState } from 'react';
import type { FormEvent } from 'react';
import { errorText } from '../api/client';
import { useAuthStore } from '../store/useAuthStore';
import type { AsyncState } from '../types';
import s from '../app.module.css';

// Форма регистрации
export default function RegisterForm() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [repeat, setRepeat] = useState('');
    const [validation, setValidation] = useState('');
    const [state, setState] = useState<AsyncState<null>>({ status: 'idle' });
    const register = useAuthStore((st) => st.register);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (name.trim().length < 2) return setValidation('Имя: минимум 2 символа.');
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setValidation('Введите корректный email.');
        if (password.length < 6) return setValidation('Пароль: минимум 6 символов.');
        if (password !== repeat) return setValidation('Пароли не совпадают.');
        setValidation('');
        setState({ status: 'loading' });
        try {
            await register({ name: name.trim(), email: email.trim(), password });
        } catch (error) {
            setState({ status: 'error', message: errorText(error) });
        }
    };

    return (
        <>
            <form className={s.form} onSubmit={handleSubmit} noValidate>
                <label className={s.field}>
                    Имя
                    <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                </label>
                <label className={s.field}>
                    Email
                    <input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                </label>
                <label className={s.field}>
                    Пароль
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
                </label>
                <label className={s.field}>
                    Повторите пароль
                    <input type="password" value={repeat} onChange={(e) => setRepeat(e.target.value)} autoComplete="new-password" />
                </label>
                <div className={s.actions}>
                    <button type="submit" className={s.button} disabled={state.status == 'loading'}>
                        {state.status == 'loading' ? 'Регистрируем…' : 'Зарегистрироваться'}
                    </button>
                </div>
            </form>
            {validation && <p className={s.error}>{validation}</p>}
            {state.status == 'error' && <p className={s.error}>Не удалось зарегистрироваться: {state.message}</p>}
        </>
    );
}
