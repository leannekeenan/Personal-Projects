import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

const activities = ['Patrol', 'Meeting', 'Event', 'Training', 'Break', 'Lunch'];

export default function Clock() {
  const [name, setName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/me')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setName(data.firstName))
      .catch(() => navigate('/login'));
  }, [navigate]);

  async function logOut() {
    await fetch('/api/logout', { method: 'POST' });
    navigate('/login');
  }

  if (!name) return <main><p>Loading...</p></main>;

  return (
    <main>
      <h1>Hi, {name}</h1>
      <div className="grid">
        <button className="wide">Start shift</button>
        {activities.map((activity) => (
          <button key={activity} className="secondary">{activity}</button>
        ))}
        <button className="wide">End shift</button>
      </div>
      <button className="secondary" onClick={logOut}>Log out</button>
    </main>
  );
}