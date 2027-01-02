import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';

const activities = ['Patrol', 'Meeting', 'Event', 'Training', 'Break', 'Lunch'];

function totals(entries, from, now) {
  const sums = {};
  entries.forEach((entry, i) => {
    const activity = entry.activity === 'Start Shift' ? `Start Shift (${entry.campus})` : entry.activity;
    const start = Math.max(new Date(entry.at).getTime(), from.getTime());
    const end = entries[i + 1] ? new Date(entries[i + 1].at).getTime() : now.getTime();
    if (end > start) sums[activity] = (sums[activity] ?? 0) + (end - start);
  });
  return sums;
}

function format(ms = 0) {
  const minutes = Math.floor(ms / 60000);
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export default function Hours() {
  const [columns, setColumns] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const now = new Date();
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const week = new Date(day);
    week.setDate(day.getDate() - day.getDay()); // Sunday
    const month = new Date(now.getFullYear(), now.getMonth(), 1);
    const since = week < month ? week : month;

    fetch(`/api/hours?since=${since.toISOString()}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((entries) => setColumns([day, week, month].map((from) => totals(entries, from, now))))
      .catch(() => navigate('/login'));
  }, [navigate]);

  if (!columns) return <main><p>Loading...</p></main>;

  const startRows = [...new Set(columns.flatMap((sums) => Object.keys(sums)))]
    .filter((key) => key.startsWith('Start Shift'));

  return (
    <main>
      <h1>My Hours</h1>
      <table>
        <thead>
          <tr><th>Activity</th><th>Today</th><th>Week</th><th>Month</th></tr>
        </thead>
        <tbody>
          {[...startRows, ...activities].map((a) => (
            <tr key={a}>
              <th scope="row">{a}</th>
              {columns.map((sums, i) => <td key={i}>{format(sums[a])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <p><Link to="/clock">Back to Clock</Link></p>
    </main>
  );
}