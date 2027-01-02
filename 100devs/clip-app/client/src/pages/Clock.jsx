import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';


const activities = ['Patrol', 'Meeting', 'Event', 'Training', 'Break', 'Lunch'];
const campuses = ['Bayfront', 'Chilco', 'Classic', 'Gateway', 'Willow', 'Events'];

export default function Clock() {
  const [name, setName] = useState('');
  const [campus, setCampus] = useState(campuses[0]);
  const [current, setCurrent] = useState('Off');
  const [today, setToday] = useState([]);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const loadEntries = useCallback(async () => {
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    const res = await fetch(`/api/entries?since=${midnight.toISOString()}`);
    if (!res.ok) throw new Error('Could not load entries');
    const data = await res.json();
    setCurrent(data.current);
    setToday(data.today);
  }, []);

  useEffect(() => {
    fetch('/api/me')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(async (data) => {
        await loadEntries();
        setName(data.firstName);
      })
      .catch(() => navigate('/login'));
  }, [navigate, loadEntries]);

  async function record(activity) {
    setMessage('');
    try {
      const res = await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activity, campus }),
      });
      if (!res.ok) throw new Error();
      await loadEntries();
    } catch {
      setMessage('That tap did not save. Try again.');
    }
  }

  async function logOut() {
    await fetch('/api/logout', { method: 'POST' });
    navigate('/login');
  }

  if (!name) return <main><p>Loading...</p></main>;

  const off = current === 'Off';

  return (
    <main>
      <h1>Hi, {name}</h1>
      <p>Current status: <strong>{off ? 'Off Shift' : current}</strong></p>
      <label>
        Campus
        <select value={campus} onChange={(e) => setCampus(e.target.value)}>
          {campuses.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <div className="grid">
        <button className="wide" disabled={!off} onClick={() => record('Start Shift')}>Start shift</button>
        {activities.map((a) => (
          <button
            key={a}
            className="secondary"
            disabled={off || current === a}
            onClick={() => record(a)}
          >
            {a}
          </button>
        ))}
        <button className="wide" disabled={off} onClick={() => record('Off')}>End shift</button>
      </div>
      <p role="alert">{message}</p>
      <h2>Attendance Record</h2>
      <div className="table-scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Activity</th>
              <th>Campus</th>
            </tr>
          </thead>
          <tbody>
            {today.map((entry) => (
              <tr key={entry._id}>
                <td>{new Date(entry.at).toLocaleDateString()}</td>
                <td>{new Date(entry.at).toLocaleTimeString()}</td>
                <td>{entry.activity === 'Off' ? 'End shift' : entry.activity}</td>
                <td>{entry.campus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p><Link to="/hours">My Hours</Link></p>
      <button className="secondary" onClick={logOut}>Log out</button>
    </main>
  );
}