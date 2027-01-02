import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import TimesheetHeader from './TimesheetHeader.jsx';

const activities = ['Patrol', 'Meeting', 'Event', 'Training', 'Break', 'Lunch'];
const SECOND_LUNCH_PAID_AFTER = 10 * 60 * 60 * 1000; // 10 hours

// Turn each tap into a block of time that ends at the next tap
function toBlocks(entries, now) {
  let shift = 0;
  const blocks = entries
    .map((entry, i) => {
      if (entry.activity === 'Start Shift' || entries[i - 1]?.activity === 'Off') shift += 1;
      return {
        id: entry._id,
        shift,
        activity: entry.activity,
        campus: entry.campus,
        start: new Date(entry.at),
        end: entries[i + 1] ? new Date(entries[i + 1].at) : now,
        ongoing: !entries[i + 1],
      };
    })
    .filter((block) => block.activity !== 'Off');

  const worked = {};
  blocks.forEach((b) => {
    if (b.activity !== 'Lunch') worked[b.shift] = (worked[b.shift] ?? 0) + (b.end - b.start);
  });

  const lunches = {};
  return blocks.map((b) => {
    if (b.activity !== 'Lunch') return { ...b, paid: true };
    lunches[b.shift] = (lunches[b.shift] ?? 0) + 1;
    return { ...b, paid: lunches[b.shift] === 2 && worked[b.shift] > SECOND_LUNCH_PAID_AFTER };
  });
}

function totals(blocks, from) {
  const sums = { total: 0 };
  blocks.forEach((block) => {
    const ms = block.end - Math.max(block.start, from);
    if (ms <= 0) return;
    const key = block.activity === 'Start Shift' ? `Start Shift (${block.campus})` : block.activity;
    sums[key] = (sums[key] ?? 0) + ms;
    if (block.paid) sums.total += ms;
  });
  return sums;
}

function format(ms = 0) {
  if (ms > 0 && ms < 60000) return '<1m';
  const minutes = Math.floor(ms / 60000);
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

const day = (date) => date.toLocaleDateString([], { month: 'numeric', day: 'numeric' });
const time = (date) => date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export default function Hours() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const week = new Date(today);
    week.setDate(today.getDate() - today.getDay()); // Sunday
    const month = new Date(now.getFullYear(), now.getMonth(), 1);
    const since = week < month ? week : month;
    // Go back 2 extra days so a shift already in progress is counted whole
    const fetchFrom = new Date(since.getTime() - 48 * 60 * 60 * 1000);

    fetch(`/api/hours?since=${fetchFrom.toISOString()}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((entries) => {
        const blocks = toBlocks(entries, now);
        setData({
          log: blocks.filter((block) => block.end > since).reverse(),
          columns: [today, week, month].map((from) => totals(blocks, from)),
        });
      })
      .catch(() => navigate('/login'));
  }, [navigate]);

  if (!data) return <main><p>Loading...</p></main>;

  const { log, columns } = data;
  const startRows = [...new Set(columns.flatMap((sums) => Object.keys(sums)))]
    .filter((key) => key.startsWith('Start Shift'));
  const rows = [...startRows, ...activities].filter((a) => columns.some((sums) => sums[a]));

  return (
    <main>
      <h1>My Hours</h1>

      <h2>Activity Log</h2>
      <div className="table-scroll" tabIndex={0}>
        <table>
          <thead>
            <tr><th>Date</th><th>Activity</th><th>Campus</th><th>Start</th><th>End</th><th>Duration</th></tr>
          </thead>
          <tbody>
            {log.map((block) => (
              <tr key={block.id}>
                <td>{day(block.start)}</td>
                <td>
                  {block.activity}
                  {block.activity === 'Lunch' && (block.paid ? ' (paid)' : ' (unpaid)')}
                </td>
                <td>{block.campus}</td>
                <td>{time(block.start)}</td>
                <td>
                  {block.ongoing ? 'Now' : time(block.end)}
                  {!block.ongoing && day(block.end) !== day(block.start) && ` (${day(block.end)})`}
                </td>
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
            {rows.map((a) => (
              <tr key={a}>
                <th scope="row">{a}</th>
                {columns.map((sums, i) => <td key={i}>{format(sums[a])}</td>)}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total paid hours</th>
              {columns.map((sums, i) => <td key={i}><strong>{format(sums.total)}</strong></td>)}
            </tr>
          </tfoot>
        </table>
      </div>

      <p className="no-print"><Link to="/clock">Back to Clock</Link></p>
    </main>
  );
}