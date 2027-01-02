import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

const fields = [
  ['firstName', 'First name', 'text'],
  ['lastName', 'Last name', 'text'],
  ['employeeId', 'Employee ID', 'text'],
  ['email', 'Work email', 'email'],
  ['password', 'Password', 'password'],
  ['confirm', 'Confirm password', 'password'],
];

export default function Signup() {
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.target));
    if (values.password !== values.confirm) return setMessage('Passwords do not match.');

    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (res.ok) navigate('/login');
      else setMessage(data.error);
    } catch {
      setMessage('Could not reach the server.');
    }
  }

  return (
    <main>
      <h1>Create account</h1>
      <form onSubmit={handleSubmit}>
        {fields.map(([name, label, type]) => (
          <label key={name}>
            {label}
            <input name={name} type={type} required />
          </label>
        ))}
        <button>Create account</button>
      </form>
      <p role="alert">{message}</p>
      <p>Have an account? <Link to="/login">Log in</Link></p>
    </main>
  );
}