import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

export default function Login() {
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(event.target)));
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
      const data = await res.json();
      if (res.ok) navigate('/clock');
      else setMessage(data.error);
    } catch {
      setMessage('Could not reach the server.');
    }
  }

  return (
    <main>
      <h1>Log in</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Work email</label>
        <input id="email" name="email" type="email" required />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required />
        <button>Log in</button>
      </form>
      <p role="alert">{message}</p>
      <p>New here? <Link to="/signup">Create account</Link></p>
    </main>
  );
}