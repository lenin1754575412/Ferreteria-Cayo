'use client';
import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { PersonFields } from './PersonFields';

export function AuthForm({ mode }: { mode: 'login' | 'register' | 'password' }) {
  const [data, setData] = useState<any>({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = { ...data };
    // Read the actual form, including values autofilled by the browser.
    new FormData(event.currentTarget).forEach((value, key) => {
      if (typeof value === 'string') payload[key] = value;
    });
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/auth/' + mode, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.error || 'No se pudo completar la operación.');
      if (mode === 'register') {
        window.location.assign('/login?registered=1');
      } else if (mode === 'password') {
        window.location.assign('/login?changed=1');
      } else {
        const staff = ['admin', 'vendedor'].includes(result.user?.role);
        const next = new URLSearchParams(window.location.search).get('next');
        // Only local, known routes. Never trust arbitrary redirect URLs.
        const allowed = ['/checkout', '/mis-pedidos', '/descuentos', '/cuenta'];
        const target = next === '/gestion' ? (staff ? '/gestion' : '/cuenta')
          : next && allowed.includes(next) ? next
          : staff ? '/gestion' : '/cuenta';
        window.location.assign(target);
      }
    } catch (e: any) {
      setError(e.message || 'Error de conexión. Intenta nuevamente.');
    } finally {
      setBusy(false);
    }
  }

  const pass = (key: string, label: string) => (
    <label>{label}
      <input name={key} type="password" required minLength={6} maxLength={50}
        autoComplete={key === 'currentPassword' || mode === 'login' ? 'current-password' : 'new-password'} />
    </label>
  );

  return (
    <form className="cayo-form" onSubmit={submit} aria-busy={busy}>
      <h1>{mode === 'register' ? 'Crear cuenta' : mode === 'password' ? 'Cambiar contraseña' : 'Iniciar sesión'}</h1>
      {mode === 'register' && <PersonFields value={data} onChange={setData} />}
      {mode === 'login' && (
        <label>Correo
          <input name="email" type="email" autoComplete="username" required maxLength={254} />
        </label>
      )}
      {mode === 'password'
        ? <>{pass('currentPassword', 'Contraseña actual')}{pass('newPassword', 'Nueva contraseña')}{pass('confirmPassword', 'Confirmar nueva contraseña')}</>
        : pass('password', 'Contraseña')}
      {mode !== 'login' && <p>Contraseña: 6 a 50 caracteres, al menos una mayúscula y un número.</p>}
      {error && <p role="alert" className="form-error">{error}</p>}
      <button type="submit" className="btn" disabled={busy}>{busy ? 'Procesando…' : mode === 'login' ? 'Iniciar sesión' : mode === 'register' ? 'Crear cuenta' : 'Guardar contraseña'}</button>
      {mode === 'login' && <p><Link href="/registro">Crear una cuenta</Link></p>}
    </form>
  );
}
