import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';

const activities = ['Patrol', 'Meeting', 'Event', 'Training', 'Break', 'Lunch'];

// Turn each tap into a block of time that ends at the next tap
function toBlocks(entries, now) {
  return entries
    .map((entry, i) => ({
      id: entry._id,
      activity: entry.activity,
      campus: entry.campus,
      start: new Date(entry.at),
      end: entries[i + 1] ? new Date(entries[i + 1].at) : now,
      ongoing: !entries[i + 1],
    }))
    .filter((block) => block.activity !== 'Off');
}

function totals(blocks, from) {
  const sums = { total: 0 };
  blocks.forEach((block) => {
    const ms = block.end - Math.max(block.start, from);
    if (ms <= 0) return;
    const key = block.activity === 'Start Shift' ? `Start Shift (${block.campus})` : block.activity;
    sums[key] = (sums[key] ?? 0) + ms;
    if (block.activity !== 'Lunch') sums.total += ms;
  });
  return sums;
}

function format(ms = 0) {
  const minutes = Math.floor(ms / 60000);
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function when(date) {
  return date.toLocaleString([], { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function Hours() {
  const [data, setData] = useState(null);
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
      .then((entries) => {
        const blocks = toBlocks(entries, now);
        setData({
          log: blocks.filter((block) => block.end > since).reverse(),
          columns: [day, week, month].map((from) => totals(blocks, from)),
        });
      })
      .catch(() => navigate('/login'));
  }, [navigate]);

  if (!data) return <main><p>Loading...</p></main>;

  const { log, columns } = data;
  const startRows = [...new Set(columns.flatMap((sums) => Object.keys(sums)))]
    .filter((key) => key.startsWith('Start Shift'));

  return (
    <main>
      <h1>My Hours</h1>

      <h2>Activity Log</h2>
      <div className="table-scroll" tabIndex={0}>
        <table>
          <thead>
            <tr><th>Activity</th><th>Campus</th><th>Start</th><th>End</th><th>Duration</th></tr>
          </thead>
          <tbody>
            {log.map((block) => (
              <tr key={block.id}>
                <td>{block.activity}</td>
                <td>{block.campus}</td>
                <td>{when(block.start)}</td>
                <td>{block.ongoing ? 'Now' : when(block.end)}</td>
                <td>{format(block.end - block.start)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Hours Worked</h2>
      <div className="table-scroll" tabIndex={0}>
        <table>
          <thead>
            <tr><th>Activity</th><th>Today</th><th>Week</th><th>Month</th></tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Total worked</th>
              {columns.map((sums, i) => <td key={i}><strong>{format(sums.total)}</strong></td>)}
            </tr>
            {[...startRows, ...activities].map((a) => (
              <tr key={a}>
                <th scope="row">{a}</th>
                {columns.map((sums, i) => <td key={i}>{format(sums[a])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p><Link to="/clock">Back to Clock</Link></p>
    </main>
  );
}