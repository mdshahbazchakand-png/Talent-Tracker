import { useState } from 'react';
import { api } from './api.js';

export default function Login({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    const body = Object.fromEntries(new FormData(e.target));
    try {
      const data = await api(isNew ? '/auth/register' : '/auth/login', { method: 'POST', body });
      onLogin(data.token);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="login">
      <h1>Talent Tracker</h1>
      <form onSubmit={submit}>
        {isNew && <input name="name" placeholder="Name" required />}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" minLength={8} required />
        {isNew && <input name="code" type="password" placeholder="Signup code" required />}
        <button>{isNew ? 'Register' : 'Log in'}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <button className="link" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'I already have an account' : 'Create an account'}
      </button>
    </main>
  );
}
